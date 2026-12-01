"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { WalletName } from "@solana/wallet-adapter-base";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";

type ListedWallet = {
  readyState: string;
  adapter: {
    name: WalletName;
    icon: string;
  };
};

function phantomFirst(wallets: ListedWallet[]): ListedWallet[] {
  return [...wallets].sort((left, right) => {
    if (left.adapter.name === "Phantom") return -1;
    if (right.adapter.name === "Phantom") return 1;
    return 0;
  });
}

export default function PhantomFirstWalletModal() {
  const { wallets, select } = useWallet();
  const { setVisible } = useWalletModal();
  const [expanded, setExpanded] = useState(false);
  const [fadeIn, setFadeIn] = useState(false);

  const { listedWallets, collapsedWallets } = useMemo(() => {
    const ordered = phantomFirst(wallets as ListedWallet[]);
    const installed = ordered.filter((wallet) => wallet.readyState === "Installed");
    const others = ordered.filter((wallet) => wallet.readyState !== "Installed");
    const phantom = ordered.find((wallet) => wallet.adapter.name === "Phantom");
    const visible = phantom
      ? [phantom, ...installed.filter((wallet) => wallet.adapter.name !== "Phantom")]
      : installed;

    if (visible.length === 0) {
      return { listedWallets: others, collapsedWallets: [] as ListedWallet[] };
    }

    return {
      listedWallets: visible,
      collapsedWallets: others.filter((wallet) => wallet.adapter.name !== "Phantom"),
    };
  }, [wallets]);

  const hideModal = useCallback(() => {
    setFadeIn(false);
    window.setTimeout(() => setVisible(false), 150);
  }, [setVisible]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => setFadeIn(true));
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") hideModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [hideModal]);

  function chooseWallet(name: WalletName) {
    select(name);
    hideModal();
  }

  return (
    <div
      aria-labelledby="wallet-adapter-modal-title"
      aria-modal="true"
      className={`wallet-adapter-modal ${fadeIn ? "wallet-adapter-modal-fade-in" : ""}`}
      role="dialog"
    >
      <div className="wallet-adapter-modal-container">
        <div className="wallet-adapter-modal-wrapper">
          <button
            type="button"
            className="wallet-adapter-modal-button-close"
            aria-label="Fermer"
            onClick={hideModal}
          >
            <svg width="14" height="14" aria-hidden="true">
              <path d="M14 12.461 8.3 6.772l5.234-5.233L12.006 0 6.772 5.234 1.54 0 0 1.539l5.234 5.233L0 12.006l1.539 1.528L6.772 8.3l5.69 5.7L14 12.461z" />
            </svg>
          </button>
          <h1 id="wallet-adapter-modal-title" className="wallet-adapter-modal-title">
            Connect a wallet on Solana to continue
          </h1>
          <ul className="wallet-adapter-modal-list">
            {listedWallets.map((wallet) => (
              <li key={wallet.adapter.name}>
                <button
                  type="button"
                  className="wallet-adapter-button"
                  onClick={() => chooseWallet(wallet.adapter.name)}
                >
                  <i className="wallet-adapter-button-start-icon">
                    <img src={wallet.adapter.icon} alt="" width={28} height={28} />
                  </i>
                  {wallet.adapter.name}
                  {wallet.readyState === "Installed" && <span>Detected</span>}
                </button>
              </li>
            ))}
          </ul>
          {collapsedWallets.length > 0 && (
            <>
              <button
                type="button"
                className="wallet-adapter-modal-list-more"
                aria-expanded={expanded}
                onClick={() => setExpanded((current) => !current)}
              >
                <span>{expanded ? "Less " : "More "}options</span>
              </button>
              {expanded && (
                <ul className="wallet-adapter-modal-list">
                  {collapsedWallets.map((wallet) => (
                    <li key={wallet.adapter.name}>
                      <button
                        type="button"
                        className="wallet-adapter-button"
                        onClick={() => chooseWallet(wallet.adapter.name)}
                      >
                        <i className="wallet-adapter-button-start-icon">
                          <img src={wallet.adapter.icon} alt="" width={28} height={28} />
                        </i>
                        {wallet.adapter.name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
      <div className="wallet-adapter-modal-overlay" onMouseDown={hideModal} />
    </div>
  );
}
