"use client";

import { useSyncExternalStore } from "react";
import { BaseWalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useI18n } from "@/lib/i18n/LanguageProvider";

const subscribeToMount = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

type WalletConnectButtonProps = {
  className?: string;
};

const defaultClassName =
  "!h-9 !rounded-md !border !border-slate-700 !bg-slate-900 !px-3 !text-xs !font-medium !text-slate-100 hover:!bg-slate-800";

export default function WalletConnectButton({
  className = defaultClassName,
}: WalletConnectButtonProps) {
  const { t } = useI18n();
  const labels = {
    "change-wallet": t("wallet.change"),
    connecting: t("wallet.connecting"),
    "copy-address": t("wallet.copy"),
    copied: t("wallet.copied"),
    disconnect: t("wallet.disconnect"),
    "has-wallet": t("wallet.connect"),
    "no-wallet": t("wallet.connect"),
  };
  const isMounted = useSyncExternalStore(
    subscribeToMount,
    getClientSnapshot,
    getServerSnapshot,
  );

  if (!isMounted) {
    return (
      <button
        type="button"
        disabled
        aria-hidden="true"
        tabIndex={-1}
        className={`wallet-adapter-button ${className}`}
      >
        {t("wallet.connect")}
      </button>
    );
  }

  return <BaseWalletMultiButton labels={labels} className={className} />;
}
