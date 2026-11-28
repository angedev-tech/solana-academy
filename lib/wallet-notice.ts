const NOTICE_EVENT = "solana-academy-wallet-notice";

let notice: string | null = null;

export function reportWalletError(error: unknown): void {
  const raw = error instanceof Error ? error.message : String(error);
  if (/user rejected|rejected the request|denied/i.test(raw)) {
    notice = "rejected";
  } else if (/not (installed|detected)|wallet not ready|no provider/i.test(raw)) {
    notice = "missing";
  } else if (/429|403|failed to fetch|network|timeout|blockhash/i.test(raw)) {
    notice = "rpc";
  } else {
    notice = "generic";
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(NOTICE_EVENT));
  }
}

export function clearWalletNotice(): void {
  notice = null;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(NOTICE_EVENT));
  }
}

export function getWalletNotice(): string | null {
  return notice;
}

export function subscribeWalletNotice(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(NOTICE_EVENT, onChange);
  return () => window.removeEventListener(NOTICE_EVENT, onChange);
}
