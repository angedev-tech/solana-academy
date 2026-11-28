"use client";

import { useCallback, useEffect, useState } from "react";
import type { PublicAccount, PublicChallenge } from "@/lib/community-store";

export type CommunitySnapshot = {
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

export default function useCommunity(wallet: string | null) {
  const [data, setData] = useState<CommunitySnapshot | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const reload = useCallback(async () => {
    if (!wallet) {
      setData(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/community?wallet=${encodeURIComponent(wallet)}`,
        { cache: "no-store" },
      );
      if (!response.ok) {
        setErrorCode("generic");
        return;
      }
      const snapshot: CommunitySnapshot = await response.json();
      setData(snapshot);
      setErrorCode(null);
    } catch {
      setErrorCode("generic");
    } finally {
      setIsLoading(false);
    }
  }, [wallet]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const act = useCallback(
    async (action: CommunityAction) => {
      if (!wallet) {
        setErrorCode("wallet-invalid");
        return false;
      }

      setIsSaving(true);
      setErrorCode(null);
      try {
        const response = await fetch("/api/community", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wallet, ...action }),
        });
        const payload: { error?: string } = await response.json();
        if (!response.ok) {
          setErrorCode(payload.error ?? "generic");
          return false;
        }
        await reload();
        return true;
      } catch {
        setErrorCode("generic");
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [reload, wallet],
  );

  return { data, errorCode, isLoading, isSaving, act };
}
