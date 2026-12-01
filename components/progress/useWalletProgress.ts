"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import {
  claimGuestProgress,
  getProgressErrorSnapshot,
  getMissionStatuses,
  getProgressSnapshot,
  getServerProgressSnapshot,
  markMissionCompleted,
  parseCompletedMissions,
  setProgressError,
  subscribeToProgressErrors,
  subscribeToProgress,
} from "@/lib/progress";

export default function useWalletProgress() {
  const { connecting, publicKey } = useWallet();
  const walletAddress = publicKey?.toBase58() ?? null;

  const subscribe = useCallback(
    (onChange: () => void) => subscribeToProgress(walletAddress, onChange),
    [walletAddress],
  );
  const getSnapshot = useCallback(
    () => getProgressSnapshot(walletAddress),
    [walletAddress],
  );
  const subscribeToErrors = useCallback(
    (onChange: () => void) => subscribeToProgressErrors(onChange),
    [],
  );
  const getErrorSnapshot = useCallback(
    () => getProgressErrorSnapshot(walletAddress),
    [walletAddress],
  );
  const progressSnapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerProgressSnapshot,
  );
  const progressError = useSyncExternalStore(
    subscribeToErrors,
    getErrorSnapshot,
    () => null,
  );

  useEffect(() => {
    if (!walletAddress) return;

    try {
      claimGuestProgress(walletAddress);
      setProgressError(walletAddress, null);
    } catch (error) {
      setProgressError(
        walletAddress,
        error instanceof Error
          ? error.message
          : "Impossible de restaurer la progression du wallet.",
      );
    }
  }, [walletAddress]);

  const markCompleted = useCallback(
    (missionId: number) => markMissionCompleted(walletAddress, missionId),
    [walletAddress],
  );
  const completedMissions = parseCompletedMissions(progressSnapshot);
  const missionStatuses = getMissionStatuses(completedMissions);
  const completedCount = missionStatuses.filter(
    (status) => status === "completed",
  ).length;
  const isReady = !connecting;

  return {
    completedMissions,
    completedCount,
    isReady,
    missionStatuses,
    progressError,
    walletAddress,
    markCompleted,
  };
}
