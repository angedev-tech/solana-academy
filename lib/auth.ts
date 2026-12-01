import {
  createHash,
  randomBytes,
  randomUUID,
} from "node:crypto";
import { cookies } from "next/headers";
import type { PoolClient, QueryResultRow } from "pg";
import { query, withTransaction } from "@/lib/database";
import {
  AuthenticationError,
  createSignInMessage,
  normalizeWalletAddress,
  verifyWalletSignature,
} from "@/lib/wallet-auth";

const SESSION_COOKIE = "solana_academy_session";
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;
const CHALLENGE_TTL_MILLISECONDS = 5 * 60 * 1000;

type AuthChallengeRow = QueryResultRow & {
  wallet: string;
  message: string;
};

type SessionRow = QueryResultRow & {
  wallet: string;
};

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function requireSameOrigin(request: Request): void {
  const requestOrigin = request.headers.get("origin");
  if (!requestOrigin) {
    throw new AuthenticationError("origin-invalid", 403);
  }

  try {
    if (new URL(requestOrigin).origin !== new URL(request.url).origin) {
      throw new AuthenticationError("origin-invalid", 403);
    }
  } catch (error) {
    if (error instanceof AuthenticationError) throw error;
    throw new AuthenticationError("origin-invalid", 403);
  }
}

export async function createSignInChallenge(
  walletInput: string,
  origin: string,
): Promise<{ challengeId: string; message: string }> {
  const wallet = normalizeWalletAddress(walletInput);
  const issuedAt = new Date();
  const expiresAt = new Date(issuedAt.getTime() + CHALLENGE_TTL_MILLISECONDS);
  const nonce = randomBytes(18).toString("hex");
  const message = createSignInMessage(wallet, origin, nonce, issuedAt, expiresAt);
  const challengeId = randomUUID();

  await query("DELETE FROM academy_auth_challenges WHERE expires_at <= NOW()");
  await query(
    `INSERT INTO academy_auth_challenges (id, wallet, message, expires_at)
     VALUES ($1, $2, $3, $4)`,
    [challengeId, wallet, message, expiresAt],
  );

  return { challengeId, message };
}

async function consumeChallenge(
  client: PoolClient,
  challengeId: string,
  wallet: string,
  message: string,
  signature: string,
): Promise<void> {
  const result = await client.query<AuthChallengeRow>(
    `SELECT wallet, message
     FROM academy_auth_challenges
     WHERE id = $1 AND wallet = $2 AND expires_at > NOW()
     FOR UPDATE`,
    [challengeId, wallet],
  );
  const challenge = result.rows[0];
  if (!challenge || challenge.message !== message) {
    throw new AuthenticationError("auth-required", 401);
  }
  if (!verifyWalletSignature(wallet, message, signature)) {
    throw new AuthenticationError("signature-invalid", 401);
  }

  await client.query("DELETE FROM academy_auth_challenges WHERE id = $1", [challengeId]);
}

export async function verifySignIn(
  challengeId: string,
  walletInput: string,
  message: string,
  signature: string,
): Promise<string> {
  const wallet = normalizeWalletAddress(walletInput);
  const sessionToken = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(sessionToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  await withTransaction(async (client) => {
    await consumeChallenge(client, challengeId, wallet, message, signature);
    await client.query("DELETE FROM academy_auth_sessions WHERE expires_at <= NOW()");
    await client.query(
      `INSERT INTO academy_auth_sessions (token_hash, wallet, expires_at)
       VALUES ($1, $2, $3)`,
      [tokenHash, wallet, expiresAt],
    );
  });

  return sessionToken;
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    maxAge: SESSION_TTL_SECONDS,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}

export async function getAuthenticatedWallet(): Promise<string> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) {
    throw new AuthenticationError("auth-required", 401);
  }

  const result = await query<SessionRow>(
    `SELECT wallet
     FROM academy_auth_sessions
     WHERE token_hash = $1 AND expires_at > NOW()`,
    [hashToken(token)],
  );
  const session = result.rows[0];
  if (!session) {
    throw new AuthenticationError("auth-required", 401);
  }
  return session.wallet;
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await query("DELETE FROM academy_auth_sessions WHERE token_hash = $1", [
      hashToken(token),
    ]);
  }
  cookieStore.delete(SESSION_COOKIE);
}
