import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import test from "node:test";
import { PublicKey } from "@solana/web3.js";
import {
  createSignInMessage,
  verifyWalletSignature,
} from "../lib/wallet-auth";

function createSignedMessage(message: string) {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const publicKeyBytes = publicKey.export({ format: "der", type: "spki" }).subarray(-32);
  const wallet = new PublicKey(publicKeyBytes).toBase58();
  const signature = sign(null, Buffer.from(message, "utf8"), privateKey).toString(
    "base64",
  );
  return { wallet, signature };
}

test("accepts a valid signature from the claimed wallet", () => {
  const message = "Solana Academy sign-in";
  const { wallet, signature } = createSignedMessage(message);

  assert.equal(verifyWalletSignature(wallet, message, signature), true);
});

test("rejects a signature when the message or wallet changes", () => {
  const message = "Solana Academy sign-in";
  const { wallet, signature } = createSignedMessage(message);
  const otherIdentity = createSignedMessage(message);

  assert.equal(verifyWalletSignature(wallet, `${message}!`, signature), false);
  assert.equal(verifyWalletSignature(otherIdentity.wallet, message, signature), false);
});

test("rejects malformed signatures and wallet addresses", () => {
  assert.equal(verifyWalletSignature("not-a-wallet", "message", "invalid"), false);
  assert.equal(
    verifyWalletSignature(
      new PublicKey(new Uint8Array(32).fill(1)).toBase58(),
      "message",
      Buffer.alloc(64).toString("base64"),
    ),
    false,
  );
});

test("sign-in messages are bound to their origin and wallet", () => {
  const message = createSignInMessage(
    "11111111111111111111111111111111",
    "https://academy.example",
    "a".repeat(36),
    new Date("2026-01-01T00:00:00.000Z"),
    new Date("2026-01-01T00:05:00.000Z"),
  );

  assert.match(message, /^academy\.example wants you to sign in/);
  assert.match(message, /URI: https:\/\/academy\.example/);
  assert.match(message, /Nonce: a{36}/);
  assert.match(message, /does not authorize or send a transaction/);
});
