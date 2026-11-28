"use client";

import { useMemo, type ReactNode } from "react";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react";
import AppWalletModalProvider from "@/components/wallet/AppWalletModalProvider";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-phantom";
import { SolflareWalletAdapter } from "@solana/wallet-adapter-solflare";
import { clusterApiUrl } from "@solana/web3.js";
import { reportWalletError } from "@/lib/wallet-notice";

type WalletProviderProps = {
  children: ReactNode;
};

export default function AppWalletProvider({ children }: WalletProviderProps) {
  const endpoint = useMemo(() => clusterApiUrl(WalletAdapterNetwork.Devnet), []);
  const wallets = useMemo(
    () => [new PhantomWalletAdapter(), new SolflareWalletAdapter()],
    [],
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect onError={reportWalletError}>
        <AppWalletModalProvider>{children}</AppWalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
