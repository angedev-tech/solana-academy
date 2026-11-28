"use client";

import { useSyncExternalStore } from "react";
import { BaseWalletMultiButton } from "@solana/wallet-adapter-react-ui";

const subscribeToMount = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const labels = {
  "change-wallet": "Changer de wallet",
  connecting: "Connexion...",
  "copy-address": "Copier l'adresse",
  copied: "Copié",
  disconnect: "Déconnecter",
  "has-wallet": "Connecter le wallet",
  "no-wallet": "Connecter le wallet",
};

type WalletConnectButtonProps = {
  className?: string;
};

const defaultClassName =
  "!h-9 !rounded-md !border !border-slate-700 !bg-slate-900 !px-3 !text-xs !font-medium !text-slate-100 hover:!bg-slate-800";

export default function WalletConnectButton({
  className = defaultClassName,
}: WalletConnectButtonProps) {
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
        Connecter le wallet
      </button>
    );
  }

  return <BaseWalletMultiButton labels={labels} className={className} />;
}
