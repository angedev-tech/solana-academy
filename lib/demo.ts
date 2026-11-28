const DEMO_KEY = "solana-academy-demo-mode";
const DEMO_EVENT = "solana-academy-demo-change";

export function isDemoMode(): boolean {
  if (typeof window === "undefined") return false;

  try {
    return window.localStorage.getItem(DEMO_KEY) === "1";
  } catch {
    return false;
  }
}

export function getDemoSnapshot(): string {
  return isDemoMode() ? "1" : "0";
}

export function getServerDemoSnapshot(): string {
  return "0";
}

export function setDemoMode(enabled: boolean): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(DEMO_KEY, enabled ? "1" : "0");
    window.dispatchEvent(new Event(DEMO_EVENT));
  } catch {
    window.dispatchEvent(new Event(DEMO_EVENT));
  }
}

export function subscribeToDemoMode(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === DEMO_KEY) onChange();
  };

  window.addEventListener("storage", onStorage);
  window.addEventListener(DEMO_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(DEMO_EVENT, onChange);
  };
}
