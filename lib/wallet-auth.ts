import { createPublicKey, verify as verifySignature } from "node:crypto";
import { PublicKey } from "@solana/web3.js";

const ED25519_SPKI_PREFIX = Buffer.from("302a300506032b6570032100", "hex");

export class AuthenticationError extends Error {
  constructor(
    public code: string,
    public status: number,
  ) {
    super(code);
    this.name = "AuthenticationError";
  }
}

export function normalizeWalletAddress(wallet: string): string {
  try {
    const normalized = new PublicKey(wallet.trim()).toBase58();
    if (normalized !== wallet.trim()) {
      throw new AuthenticationError("wallet-invalid", 400);
    }
    return normalized;
  } catch (error) {
    if (error instanceof AuthenticationError) throw error;
    throw new AuthenticationError("wallet-invalid", 400);
  }
}

export function createSignInMessage(
  wallet: string,
  origin: string,
  nonce: string,
  issuedAt: Date,
  expiresAt: Date,
): string {
  const uri = new URL(origin);
  return `${uri.host} wants you to sign in with your Solana account:
${wallet}

Sign in to Solana Academy. This message does not authorize or send a transaction.

URI: ${uri.origin}
Version: 1
Chain ID: solana:devnet
Nonce: ${nonce}
Issued At: ${issuedAt.toISOString()}
Expiration Time: ${expiresAt.toISOString()}`;
}

export function verifyWalletSignature(
  walletAddress: string,
  message: string,
  signatureBase64: string,
): boolean {
  try {
    const wallet = new PublicKey(walletAddress);
    if (wallet.toBase58() !== walletAddress) return false;

    const signature = Buffer.from(signatureBase64, "base64");
    if (signature.length !== 64 || signature.toString("base64") !== signatureBase64) {
      return false;
    }

    const publicKey = createPublicKey({
      key: Buffer.concat([ED25519_SPKI_PREFIX, wallet.toBuffer()]),
      format: "der",
      type: "spki",
    });
    return verifySignature(null, Buffer.from(message, "utf8"), publicKey, signature);
  } catch {
    return false;
  }
}
