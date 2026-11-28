"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  getDemoSnapshot,
  getServerDemoSnapshot,
  setDemoMode,
  subscribeToDemoMode,
} from "@/lib/demo";

export default function useDemoMode() {
  const subscribe = useCallback(
    (onChange: () => void) => subscribeToDemoMode(onChange),
    [],
  );
  const enabled = useSyncExternalStore(
    subscribe,
    getDemoSnapshot,
    getServerDemoSnapshot,
  ) === "1";

  return {
    demoMode: enabled,
    setDemoMode,
  };
}
