"use client";

import { useState, type ReactNode } from "react";
import { WalletModalContext } from "@solana/wallet-adapter-react-ui";
import PhantomFirstWalletModal from "@/components/wallet/PhantomFirstWalletModal";

export default function AppWalletModalProvider({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);

  return (
    <WalletModalContext.Provider value={{ visible, setVisible }}>
      {children}
      {visible ? <PhantomFirstWalletModal /> : null}
    </WalletModalContext.Provider>
  );
}
