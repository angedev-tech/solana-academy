import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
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

type Store = {
  accounts: Account[];
  challenges: Challenge[];
};

const storePath = path.join(process.cwd(), "data", "academy.json");

export class CommunityError extends Error {
  constructor(public code: string) {
    super(code);
    this.name = "CommunityError";
  }
}

const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,16}$/;
const WALLET_PATTERN = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

let queue: Promise<void> = Promise.resolve();

function emptyStore(): Store {
  return { accounts: [], challenges: [] };
}

async function readStore(): Promise<Store> {
  try {
    const raw = await readFile(storePath, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return emptyStore();
    const record = parsed as Partial<Store>;
    return {
      accounts: Array.isArray(record.accounts) ? record.accounts : [],
      challenges: Array.isArray(record.challenges) ? record.challenges : [],
    };
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return emptyStore();
    }
    throw error;
  }
}

async function writeStore(store: Store): Promise<void> {
  await mkdir(path.dirname(storePath), { recursive: true });
  await writeFile(storePath, JSON.stringify(store, null, 2), "utf8");
}

function withStore<T>(update: (store: Store) => T): Promise<T> {
  const run = queue.then(async () => {
    const store = await readStore();
    const result = update(store);
    await writeStore(store);
    return result;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function requireWallet(wallet: string): string {
  const value = wallet.trim();
  if (!WALLET_PATTERN.test(value)) {
    throw new CommunityError("wallet-invalid");
  }
  return value;
}

function usernameOf(store: Store, wallet: string): string {
  return store.accounts.find((account) => account.wallet === wallet)?.username ?? wallet;
}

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

function presentChallenge(store: Store, challenge: Challenge): PublicChallenge {
  return {
    id: challenge.id,
    missionId: challenge.missionId,
    status: challenge.status,
    challengerWallet: challenge.challengerWallet,
    opponentWallet: challenge.opponentWallet,
    challengerUsername: usernameOf(store, challenge.challengerWallet),
    opponentUsername: usernameOf(store, challenge.opponentWallet),
    winnerUsername: challenge.winnerWallet
      ? usernameOf(store, challenge.winnerWallet)
      : null,
    createdAt: challenge.createdAt,
    challengerFinishedAt: challenge.challengerFinishedAt,
    opponentFinishedAt: challenge.opponentFinishedAt,
  };
}

export async function readCommunity(wallet: string | null): Promise<{
  account: PublicAccount | null;
  accounts: PublicAccount[];
  challenges: PublicChallenge[];
}> {
  const store = await readStore();
  const account = wallet
    ? store.accounts.find((item) => item.wallet === wallet) ?? null
    : null;

  return {
    account: account
      ? { wallet: account.wallet, username: account.username }
      : null,
    accounts: store.accounts.map(({ wallet: accountWallet, username }) => ({
      wallet: accountWallet,
      username,
    })),
    challenges: wallet
      ? store.challenges
          .filter(
            (challenge) =>
              challenge.challengerWallet === wallet ||
              challenge.opponentWallet === wallet,
          )
          .map((challenge) => presentChallenge(store, challenge))
          .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
      : [],
  };
}

export async function createAccount(
  wallet: string,
  username: string,
): Promise<PublicAccount> {
  const normalizedWallet = requireWallet(wallet);
  const displayName = username.trim();
  if (!USERNAME_PATTERN.test(displayName)) {
    throw new CommunityError("username-invalid");
  }

  return withStore((store) => {
    const existingWallet = store.accounts.find(
      (account) => account.wallet === normalizedWallet,
    );
    if (existingWallet) {
      throw new CommunityError("wallet-taken");
    }

    const key = displayName.toLowerCase();
    const taken = store.accounts.some(
      (account) => account.username.toLowerCase() === key,
    );
    if (taken) {
      throw new CommunityError("username-taken");
    }

    const account: Account = {
      wallet: normalizedWallet,
      username: displayName,
      createdAt: new Date().toISOString(),
    };
    store.accounts.push(account);
    return { wallet: account.wallet, username: account.username };
  });
}

export async function createChallenge(
  wallet: string,
  opponentUsername: string,
  missionId: number,
): Promise<PublicChallenge> {
  const normalizedWallet = requireWallet(wallet);
  if (!missions.some((mission) => mission.id === missionId)) {
    throw new CommunityError("mission-invalid");
  }

  return withStore((store) => {
    const challenger = store.accounts.find(
      (account) => account.wallet === normalizedWallet,
    );
    if (!challenger) {
      throw new CommunityError("account-required");
    }

    const opponent = store.accounts.find(
      (account) =>
        account.username.toLowerCase() === opponentUsername.trim().toLowerCase(),
    );
    if (!opponent) {
      throw new CommunityError("opponent-not-found");
    }
    if (opponent.wallet === challenger.wallet) {
      throw new CommunityError("self-challenge");
    }

    const duplicate = store.challenges.some(
      (challenge) =>
        challenge.missionId === missionId &&
        (challenge.status === "pending" || challenge.status === "active") &&
        ((challenge.challengerWallet === challenger.wallet &&
          challenge.opponentWallet === opponent.wallet) ||
          (challenge.challengerWallet === opponent.wallet &&
            challenge.opponentWallet === challenger.wallet)),
    );
    if (duplicate) {
      throw new CommunityError("duplicate");
    }

    const challenge: Challenge = {
      id: randomUUID(),
      missionId,
      challengerWallet: challenger.wallet,
      opponentWallet: opponent.wallet,
      status: "pending",
      createdAt: new Date().toISOString(),
      winnerWallet: null,
      challengerFinishedAt: null,
      opponentFinishedAt: null,
    };
    store.challenges.push(challenge);
    return presentChallenge(store, challenge);
  });
}

export async function respondToChallenge(
  wallet: string,
  challengeId: string,
  accept: boolean,
): Promise<PublicChallenge> {
  const normalizedWallet = requireWallet(wallet);

  return withStore((store) => {
    const challenge = store.challenges.find((item) => item.id === challengeId);
    if (!challenge) {
      throw new CommunityError("not-found");
    }
    if (challenge.opponentWallet !== normalizedWallet) {
      throw new CommunityError("forbidden");
    }
    if (challenge.status !== "pending") {
      throw new CommunityError("not-pending");
    }

    challenge.status = accept ? "active" : "declined";
    return presentChallenge(store, challenge);
  });
}

export async function finishChallenge(
  wallet: string,
  challengeId: string,
): Promise<PublicChallenge> {
  const normalizedWallet = requireWallet(wallet);

  return withStore((store) => {
    const challenge = store.challenges.find((item) => item.id === challengeId);
    if (!challenge) {
      throw new CommunityError("not-found");
    }
    if (challenge.status !== "active") {
      throw new CommunityError("not-active");
    }

    const isChallenger = challenge.challengerWallet === normalizedWallet;
    const isOpponent = challenge.opponentWallet === normalizedWallet;
    if (!isChallenger && !isOpponent) {
      throw new CommunityError("forbidden");
    }

    const finishedAt = isChallenger
      ? challenge.challengerFinishedAt
      : challenge.opponentFinishedAt;
    if (finishedAt) {
      throw new CommunityError("already-finished");
    }

    const now = new Date().toISOString();
    if (isChallenger) {
      challenge.challengerFinishedAt = now;
    } else {
      challenge.opponentFinishedAt = now;
    }

    if (!challenge.winnerWallet) {
      challenge.winnerWallet = normalizedWallet;
      challenge.status = "completed";
    }

    return presentChallenge(store, challenge);
  });
}
