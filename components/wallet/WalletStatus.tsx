"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { getBalance } from "@/lib/solana";
import {
  clearWalletNotice,
  getWalletNotice,
  reportWalletError,
  subscribeWalletNotice,
} from "@/lib/wallet-notice";
import { useI18n } from "@/lib/i18n/LanguageProvider";
import WalletConnectButton from "@/components/wallet/WalletConnectButton";

function shortenAddress(address: string): string {
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

export default function WalletStatus() {
  const { t } = useI18n();
  const { connected, connecting, disconnect, publicKey, wallet, wallets } = useWallet();
  const address = publicKey?.toBase58() ?? null;
  const [balanceResult, setBalanceResult] = useState<{
    address: string;
    value: number | null;
    error: boolean;
  } | null>(null);
  const notice = useSyncExternalStore(
    subscribeWalletNotice,
    getWalletNotice,
    () => null,
  );
  const walletInstalled = wallets.some(
    (item) => item.readyState === "Installed" || item.readyState === "Loadable",
  );

  useEffect(() => {
    if (!publicKey) return;

    let cancelled = false;
    getBalance(publicKey)
      .then((value) => {
        if (cancelled) return;
        setBalanceResult({ address: publicKey.toBase58(), value, error: false });
      })
      .catch(() => {
        if (cancelled) return;
        setBalanceResult({
          address: publicKey.toBase58(),
          value: null,
          error: true,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [publicKey]);
  const hasCurrentBalance = Boolean(
    address && balanceResult?.address === address,
  );
  const balanceState = !address
    ? "idle"
    : !hasCurrentBalance
      ? "loading"
      : balanceResult?.error
        ? "error"
        : "idle";
  const balance = hasCurrentBalance ? balanceResult?.value ?? null : null;

  const noticeText =
    notice === "rejected"
      ? t("wallet.rejected")
      : notice === "missing" || (!walletInstalled && !connected)
        ? t("wallet.noWallet")
        : notice === "rpc"
          ? t("wallet.rpc")
          : notice === "generic"
            ? t("wallet.generic")
            : null;

  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs uppercase tracking-[0.12em] text-slate-500">
            {t("wallet.state")}
          </dt>
          <dd className="mt-1 font-medium text-slate-100">
            {connecting
              ? t("login.connecting")
              : connected
                ? t("wallet.connected")
                : t("wallet.disconnected")}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.12em] text-slate-500">
            {t("wallet.network")}
          </dt>
          <dd className="mt-1 font-medium text-emerald-200">Devnet</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.12em] text-slate-500">
            {t("wallet.address")}
          </dt>
          <dd className="mt-1 break-all font-mono text-xs text-slate-200">
            {address ? shortenAddress(address) : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.12em] text-slate-500">
            {t("wallet.balance")}
          </dt>
          <dd className="mt-1 text-slate-200">
            {balanceState === "loading"
              ? t("wallet.balanceLoading")
              : balanceState === "error"
                ? t("wallet.balanceError")
                : balance === null
                  ? "—"
                  : `${balance.toLocaleString("fr-FR", { maximumFractionDigits: 4 })} SOL`}
          </dd>
        </div>
      </dl>

      {wallet?.adapter.name && connected && (
        <p className="text-xs text-slate-400">
          {t("wallet.adapter", { name: wallet.adapter.name })}
        </p>
      )}

      {noticeText && (
        <p role="alert" className="text-sm text-rose-300">
          {noticeText}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <WalletConnectButton className="!h-11 !min-h-11 !w-full !justify-center !rounded-md !border !border-emerald-300/25 !bg-emerald-300/10 !px-4 !text-sm !font-medium !text-emerald-100 hover:!bg-emerald-300/15 sm:!w-auto" />
        {connected && (
          <button
            type="button"
            onClick={() => {
              clearWalletNotice();
              void disconnect().catch((error: unknown) => {
                reportWalletError(error);
              });
            }}
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-slate-700 px-4 text-sm text-slate-100 hover:bg-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
          >
            {t("wallet.disconnect")}
          </button>
        )}
      </div>
    </div>
  );
}
