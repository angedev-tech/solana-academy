"use client";

import { useSyncExternalStore } from "react";
import { BaseWalletMultiButton } from "@solana/wallet-adapter-react-ui";

const subscribeToMount = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

type WalletConnectButtonProps = {
  className?: string;
};

const defaultClassName =
  "!h-11 !min-h-11 !rounded-md !border !border-slate-700 !bg-slate-900 !px-3 !text-xs !font-medium !text-slate-100 hover:!bg-slate-800";

export default function WalletConnectButton({
  className = defaultClassName,
}: WalletConnectButtonProps) {
  const labels = {
    "change-wallet": "Connect Wallet",
    connecting: "Connecting...",
    "copy-address": "Copy Address",
    copied: "Copied",
    disconnect: "Disconnect",
    "has-wallet": "Connect Wallet",
    "no-wallet": "Connect Wallet",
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
        Connect Wallet
      </button>
    );
  }

  return <BaseWalletMultiButton labels={labels} className={className} />;
}
