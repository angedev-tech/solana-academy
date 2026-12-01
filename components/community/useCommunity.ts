"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { WalletContextState } from "@solana/wallet-adapter-react";
import type { PublicAccount, PublicChallenge } from "@/lib/community-store";

export type CommunitySnapshot = {
  wallet: string;
  account: PublicAccount | null;
  accounts: PublicAccount[];
  challenges: PublicChallenge[];
};

type CommunityAction =
  | { action: "create-account"; username: string }
  | { action: "create-challenge"; opponentUsername: string; missionId: number }
  | { action: "accept"; challengeId: string }
  | { action: "decline"; challengeId: string }
  | { action: "finish"; challengeId: string };

type CommunityLoadState = {
  wallet: string;
  data: CommunitySnapshot | null;
  errorCode: string | null;
};

type ActionError = {
  wallet: string;
  code: string;
};

class CommunityRequestError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

async function responseErrorCode(response: Response): Promise<string> {
  const payload: unknown = await response.json();
  if (
    typeof payload === "object" &&
    payload !== null &&
    "error" in payload &&
    typeof payload.error === "string"
  ) {
    return payload.error;
  }
  return "generic";
}

async function requestCommunityState(
  targetWallet: string,
): Promise<CommunityLoadState> {
  const response = await fetch("/api/community", { cache: "no-store" });
  if (!response.ok) {
    const code = await responseErrorCode(response);
    return {
      wallet: targetWallet,
      data: null,
      errorCode: code === "auth-required" ? null : code,
    };
  }

  const snapshot: unknown = await response.json();
  if (
    typeof snapshot !== "object" ||
    snapshot === null ||
    !("wallet" in snapshot) ||
    typeof snapshot.wallet !== "string"
  ) {
    throw new Error("Réponse communautaire invalide.");
  }
  const community = snapshot as CommunitySnapshot;
  if (community.wallet !== targetWallet) {
    const logoutResponse = await fetch("/api/auth/logout", { method: "POST" });
    if (!logoutResponse.ok) {
      throw new Error("La session du wallet précédent n’a pas pu être fermée.");
    }
    return { wallet: targetWallet, data: null, errorCode: null };
  }

  return { wallet: targetWallet, data: community, errorCode: null };
}

export default function useCommunity(
  wallet: string | null,
  signMessage: WalletContextState["signMessage"],
) {
  const [loadState, setLoadState] = useState<CommunityLoadState | null>(null);
  const [actionError, setActionError] = useState<ActionError | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const previousWallet = useRef(wallet);
  const loadSequence = useRef(0);
  const currentLoadState = loadState?.wallet === wallet ? loadState : null;
  const data = currentLoadState?.data ?? null;
  const isAuthenticated = Boolean(wallet && data?.wallet === wallet);
  const errorCode =
    actionError?.wallet === wallet
      ? actionError.code
      : currentLoadState?.errorCode ?? null;
  const isLoading = Boolean(wallet && !currentLoadState);

  const loadCommunity = useCallback(async (targetWallet: string): Promise<boolean> => {
    const requestId = ++loadSequence.current;
    const isCurrentRequest = () => loadSequence.current === requestId;

    try {
      const state = await requestCommunityState(targetWallet);
      if (!isCurrentRequest()) return false;
      setLoadState(state);
      if (state.data) setActionError(null);
      return state.data !== null;
    } catch {
      if (isCurrentRequest()) {
        setLoadState({ wallet: targetWallet, data: null, errorCode: "generic" });
      }
      return false;
    }
  }, []);

  useEffect(() => {
    const previous = previousWallet.current;
    previousWallet.current = wallet;

    if (!wallet) {
      loadSequence.current += 1;
      if (previous) {
        void fetch("/api/auth/logout", { method: "POST" }).catch((error: unknown) => {
          console.error("Could not close the community session.", error);
        });
      }
      return;
    }

    const requestId = ++loadSequence.current;
    void requestCommunityState(wallet)
      .then((state) => {
        if (loadSequence.current !== requestId) return;
        setLoadState(state);
        if (state.data) setActionError(null);
      })
      .catch(() => {
        if (loadSequence.current === requestId) {
          setLoadState({ wallet, data: null, errorCode: "generic" });
        }
      });
  }, [wallet]);

  const reload = useCallback(
    () => (wallet ? loadCommunity(wallet) : Promise.resolve(false)),
    [loadCommunity, wallet],
  );

  const authenticate = useCallback(async (): Promise<boolean> => {
    if (!wallet) {
      setActionError({ wallet: "", code: "wallet-invalid" });
      return false;
    }
    if (!signMessage) {
      setActionError({ wallet, code: "sign-message-unsupported" });
      return false;
    }

    setIsAuthenticating(true);
    setActionError(null);
    try {
      const challengeResponse = await fetch("/api/auth/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet }),
      });
      if (!challengeResponse.ok) {
        throw new CommunityRequestError(await responseErrorCode(challengeResponse));
      }
      const challenge: unknown = await challengeResponse.json();
      if (
        typeof challenge !== "object" ||
        challenge === null ||
        !("challengeId" in challenge) ||
        typeof challenge.challengeId !== "string" ||
        !("message" in challenge) ||
        typeof challenge.message !== "string"
      ) {
        throw new Error("Défi de connexion invalide.");
      }

      const signature = await signMessage(new TextEncoder().encode(challenge.message));
      let binarySignature = "";
      for (const byte of signature) {
        binarySignature += String.fromCharCode(byte);
      }

      const verifyResponse = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challengeId: challenge.challengeId,
          wallet,
          message: challenge.message,
          signature: window.btoa(binarySignature),
        }),
      });
      if (!verifyResponse.ok) {
        throw new CommunityRequestError(await responseErrorCode(verifyResponse));
      }

      const authenticated = await loadCommunity(wallet);
      if (!authenticated) {
        setActionError({ wallet, code: "auth-required" });
      }
      return authenticated;
    } catch (error) {
      const code =
        error instanceof CommunityRequestError
          ? error.code
          : error instanceof Error && /rejected|denied/i.test(error.message)
            ? "auth-rejected"
            : "generic";
      setActionError({ wallet, code });
      return false;
    } finally {
      setIsAuthenticating(false);
    }
  }, [loadCommunity, signMessage, wallet]);

  const act = useCallback(
    async (action: CommunityAction): Promise<boolean> => {
      if (!wallet) {
        setActionError({ wallet: "", code: "wallet-invalid" });
        return false;
      }
      if (!isAuthenticated) {
        setActionError({ wallet, code: "auth-required" });
        return false;
      }

      setIsSaving(true);
      setActionError(null);
      try {
        const response = await fetch("/api/community", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(action),
        });
        if (!response.ok) {
          throw new CommunityRequestError(await responseErrorCode(response));
        }
        return await reload();
      } catch (error) {
        setActionError({
          wallet,
          code:
            error instanceof CommunityRequestError ? error.code : "generic",
        });
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [isAuthenticated, reload, wallet],
  );

  return {
    data,
    errorCode,
    isAuthenticated,
    isAuthenticating,
    isLoading,
    isSaving,
    authenticate,
    act,
  };
}
