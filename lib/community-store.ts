import { randomUUID } from "node:crypto";
import { PublicKey } from "@solana/web3.js";
import type { PoolClient, QueryResultRow } from "pg";
import { query, withTransaction } from "@/lib/database";
import { missions } from "@/lib/missions";

export type Account = {
  wallet: string;
  username: string;
  createdAt: string;
};

export type ChallengeStatus = "pending" | "active" | "completed" | "declined";

export type Challenge = {
  id: string;
  missionId: number;
  challengerWallet: string;
  opponentWallet: string;
  status: ChallengeStatus;
  createdAt: string;
  winnerWallet: string | null;
  challengerFinishedAt: string | null;
  opponentFinishedAt: string | null;
};

export class CommunityError extends Error {
  constructor(public code: string) {
    super(code);
    this.name = "CommunityError";
  }
}

const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,16}$/;

export type PublicAccount = {
  wallet: string;
  username: string;
};

export type PublicChallenge = {
  id: string;
  missionId: number;
  status: ChallengeStatus;
  challengerWallet: string;
  opponentWallet: string;
  challengerUsername: string;
  opponentUsername: string;
  winnerUsername: string | null;
  createdAt: string;
  challengerFinishedAt: string | null;
  opponentFinishedAt: string | null;
};

type AccountRow = QueryResultRow & {
  wallet: string;
  username: string;
  created_at: Date;
};

type ChallengeRow = QueryResultRow & {
  id: string;
  mission_id: number;
  status: ChallengeStatus;
  challenger_wallet: string;
  opponent_wallet: string;
  winner_wallet: string | null;
  created_at: Date;
  challenger_finished_at: Date | null;
  opponent_finished_at: Date | null;
  challenger_username: string;
  opponent_username: string;
  winner_username: string | null;
};

function normalizeWallet(wallet: string): string {
  try {
    const publicKey = new PublicKey(wallet.trim());
    const normalizedWallet = publicKey.toBase58();
    if (normalizedWallet !== wallet.trim()) {
      throw new CommunityError("wallet-invalid");
    }
    return normalizedWallet;
  } catch (error) {
    if (error instanceof CommunityError) throw error;
    throw new CommunityError("wallet-invalid");
  }
}

function publicAccount(account: AccountRow): PublicAccount {
  return { wallet: account.wallet, username: account.username };
}

function publicChallenge(challenge: ChallengeRow): PublicChallenge {
  return {
    id: challenge.id,
    missionId: challenge.mission_id,
    status: challenge.status,
    challengerWallet: challenge.challenger_wallet,
    opponentWallet: challenge.opponent_wallet,
    challengerUsername: challenge.challenger_username,
    opponentUsername: challenge.opponent_username,
    winnerUsername: challenge.winner_username,
    createdAt: challenge.created_at.toISOString(),
    challengerFinishedAt: challenge.challenger_finished_at?.toISOString() ?? null,
    opponentFinishedAt: challenge.opponent_finished_at?.toISOString() ?? null,
  };
}

async function findChallenge(
  client: PoolClient,
  challengeId: string,
  lock = false,
): Promise<ChallengeRow | null> {
  const result = await client.query<ChallengeRow>(
    `SELECT
       challenge.id,
       challenge.mission_id,
       challenge.status,
       challenge.challenger_wallet,
       challenge.opponent_wallet,
       challenge.winner_wallet,
       challenge.created_at,
       challenge.challenger_finished_at,
       challenge.opponent_finished_at,
       challenger.username AS challenger_username,
       opponent.username AS opponent_username,
       winner.username AS winner_username
     FROM academy_challenges AS challenge
     JOIN academy_accounts AS challenger
       ON challenger.wallet = challenge.challenger_wallet
     JOIN academy_accounts AS opponent
       ON opponent.wallet = challenge.opponent_wallet
     LEFT JOIN academy_accounts AS winner
       ON winner.wallet = challenge.winner_wallet
     WHERE challenge.id = $1
     ${lock ? "FOR UPDATE OF challenge" : ""}`,
    [challengeId],
  );
  return result.rows[0] ?? null;
}

function uniqueConstraint(error: unknown): string | null {
  if (
    typeof error !== "object" ||
    error === null ||
    !("code" in error) ||
    error.code !== "23505" ||
    !("constraint" in error) ||
    typeof error.constraint !== "string"
  ) {
    return null;
  }
  return error.constraint;
}

export async function readCommunity(wallet: string | null): Promise<{
  account: PublicAccount | null;
  accounts: PublicAccount[];
  challenges: PublicChallenge[];
}> {
  const accountsResult = await query<AccountRow>(
    "SELECT wallet, username, created_at FROM academy_accounts ORDER BY LOWER(username)",
  );
  const account = wallet
    ? accountsResult.rows.find((item) => item.wallet === wallet) ?? null
    : null;
  const challengesResult = wallet
    ? await query<ChallengeRow>(
        `SELECT
           challenge.id,
           challenge.mission_id,
           challenge.status,
           challenge.challenger_wallet,
           challenge.opponent_wallet,
           challenge.winner_wallet,
           challenge.created_at,
           challenge.challenger_finished_at,
           challenge.opponent_finished_at,
           challenger.username AS challenger_username,
           opponent.username AS opponent_username,
           winner.username AS winner_username
         FROM academy_challenges AS challenge
         JOIN academy_accounts AS challenger
           ON challenger.wallet = challenge.challenger_wallet
         JOIN academy_accounts AS opponent
           ON opponent.wallet = challenge.opponent_wallet
         LEFT JOIN academy_accounts AS winner
           ON winner.wallet = challenge.winner_wallet
         WHERE challenge.challenger_wallet = $1
            OR challenge.opponent_wallet = $1
         ORDER BY challenge.created_at DESC`,
        [wallet],
      )
    : null;

  return {
    account: account ? publicAccount(account) : null,
    accounts: accountsResult.rows.map(publicAccount),
    challenges: challengesResult?.rows.map(publicChallenge) ?? [],
  };
}

export async function createAccount(
  wallet: string,
  username: string,
): Promise<PublicAccount> {
  const normalizedWallet = normalizeWallet(wallet);
  const displayName = username.trim();
  if (!USERNAME_PATTERN.test(displayName)) {
    throw new CommunityError("username-invalid");
  }

  try {
    const result = await query<AccountRow>(
      `INSERT INTO academy_accounts (wallet, username)
       VALUES ($1, $2)
       RETURNING wallet, username, created_at`,
      [normalizedWallet, displayName],
    );
    return publicAccount(result.rows[0]);
  } catch (error) {
    const constraint = uniqueConstraint(error);
    if (constraint === "academy_accounts_username_ci_unique") {
      throw new CommunityError("username-taken");
    }
    if (constraint === "academy_accounts_pkey") {
      throw new CommunityError("wallet-taken");
    }
    throw error;
  }
}

export async function createChallenge(
  wallet: string,
  opponentUsername: string,
  missionId: number,
): Promise<PublicChallenge> {
  const normalizedWallet = normalizeWallet(wallet);
  if (!missions.some((mission) => mission.id === missionId)) {
    throw new CommunityError("mission-invalid");
  }

  return withTransaction(async (client) => {
    const challengerResult = await client.query<AccountRow>(
      "SELECT wallet, username, created_at FROM academy_accounts WHERE wallet = $1",
      [normalizedWallet],
    );
    const challenger = challengerResult.rows[0];
    if (!challenger) {
      throw new CommunityError("account-required");
    }

    const opponentResult = await client.query<AccountRow>(
      `SELECT wallet, username, created_at
       FROM academy_accounts
       WHERE LOWER(username) = LOWER($1)`,
      [opponentUsername.trim()],
    );
    const opponent = opponentResult.rows[0];
    if (!opponent) {
      throw new CommunityError("opponent-not-found");
    }
    if (opponent.wallet === challenger.wallet) {
      throw new CommunityError("self-challenge");
    }

    try {
      const insertResult = await client.query<{ id: string }>(
        `INSERT INTO academy_challenges
           (id, mission_id, challenger_wallet, opponent_wallet, status)
         VALUES ($1, $2, $3, $4, 'pending')
         RETURNING id`,
        [randomUUID(), missionId, challenger.wallet, opponent.wallet],
      );
      const challenge = await findChallenge(client, insertResult.rows[0].id);
      if (!challenge) {
        throw new Error("Le défi créé est introuvable.");
      }
      return publicChallenge(challenge);
    } catch (error) {
      if (uniqueConstraint(error) === "academy_challenges_open_pair_unique") {
        throw new CommunityError("duplicate");
      }
      throw error;
    }
  });
}

export async function respondToChallenge(
  wallet: string,
  challengeId: string,
  accept: boolean,
): Promise<PublicChallenge> {
  const normalizedWallet = normalizeWallet(wallet);

  return withTransaction(async (client) => {
    const challenge = await findChallenge(client, challengeId, true);
    if (!challenge) {
      throw new CommunityError("not-found");
    }
    if (challenge.opponent_wallet !== normalizedWallet) {
      throw new CommunityError("forbidden");
    }
    if (challenge.status !== "pending") {
      throw new CommunityError("not-pending");
    }

    await client.query(
      "UPDATE academy_challenges SET status = $1 WHERE id = $2",
      [accept ? "active" : "declined", challengeId],
    );
    const updated = await findChallenge(client, challengeId);
    if (!updated) {
      throw new Error("Le défi mis à jour est introuvable.");
    }
    return publicChallenge(updated);
  });
}

export async function finishChallenge(
  wallet: string,
  challengeId: string,
): Promise<PublicChallenge> {
  const normalizedWallet = normalizeWallet(wallet);

  return withTransaction(async (client) => {
    const challenge = await findChallenge(client, challengeId, true);
    if (!challenge) {
      throw new CommunityError("not-found");
    }
    if (challenge.status !== "active") {
      throw new CommunityError("not-active");
    }

    const isChallenger = challenge.challenger_wallet === normalizedWallet;
    const isOpponent = challenge.opponent_wallet === normalizedWallet;
    if (!isChallenger && !isOpponent) {
      throw new CommunityError("forbidden");
    }

    const finishedAt = isChallenger
      ? challenge.challenger_finished_at
      : challenge.opponent_finished_at;
    if (finishedAt) {
      throw new CommunityError("already-finished");
    }

    const participantColumn = isChallenger
      ? "challenger_finished_at"
      : "opponent_finished_at";
    await client.query(
      `UPDATE academy_challenges
       SET ${participantColumn} = NOW(),
           winner_wallet = $1,
           status = 'completed'
       WHERE id = $2`,
      [normalizedWallet, challengeId],
    );

    const updated = await findChallenge(client, challengeId);
    if (!updated) {
      throw new Error("Le défi mis à jour est introuvable.");
    }
    return publicChallenge(updated);
  });
}
