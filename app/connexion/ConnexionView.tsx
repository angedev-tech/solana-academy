"use client";

import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import { ArrowRight, ShieldCheck, Wallet } from "lucide-react";
import WalletConnectButton from "@/components/wallet/WalletConnectButton";

function shortenAddress(address: string): string {
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

export default function ConnexionView() {
  const { connected, connecting, publicKey } = useWallet();
  const address = publicKey?.toBase58() ?? null;

  return (
    <div className="mx-auto w-full max-w-xl px-5 pb-20 pt-12 sm:px-8 sm:pt-16">
      <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-300">
        Devnet
      </p>
      <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        Connexion
      </h1>
      <p className="mt-3 text-sm leading-6 text-slate-400 sm:text-base">
        Solana Academy n’utilise pas de mot de passe. Tu te connectes avec un
        wallet Phantom ou Solflare, sur le réseau de test Devnet.
      </p>

      <section className="mt-8 rounded-md border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-emerald-300/15 bg-emerald-300/[0.06] text-emerald-200">
            <Wallet aria-hidden="true" size={18} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-white">Ton wallet</h2>
            <p className="mt-1 text-sm leading-6 text-slate-400">
              {connected && address
                ? "Le wallet est connecté. Ta progression est associée à cette adresse."
                : "Choisis un wallet installé dans le navigateur, puis confirme la connexion."}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <WalletConnectButton className="!h-11 !w-full !justify-center !rounded-md !border !border-emerald-300/25 !bg-emerald-300/10 !px-4 !text-sm !font-medium !text-emerald-100 hover:!bg-emerald-300/15" />
        </div>

        {connecting && (
          <p role="status" className="mt-4 text-sm text-slate-400">
            Connexion au wallet en cours...
          </p>
        )}

        {connected && address && (
          <div
            role="status"
            className="mt-4 space-y-4 rounded-md border border-emerald-400/20 bg-emerald-400/[0.06] p-4"
          >
            <p className="text-sm text-emerald-200">
              Connecté :{" "}
              <span className="font-mono text-emerald-100">
                {shortenAddress(address)}
              </span>
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-violet-500 to-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
              >
                Ouvrir le dashboard
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
              <Link
                href="/"
                className="inline-flex items-center rounded-md border border-slate-700 bg-slate-950/60 px-4 py-2.5 text-sm text-slate-200 transition hover:bg-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
              >
                Reprendre le parcours
              </Link>
            </div>
          </div>
        )}
      </section>

      <section className="mt-4 rounded-md border border-slate-800/80 bg-slate-950/40 p-5">
        <div className="flex items-center gap-2 text-slate-200">
          <ShieldCheck aria-hidden="true" size={16} className="text-violet-200" />
          <h2 className="text-sm font-semibold">Avant de connecter</h2>
        </div>
        <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-400">
          <li>Vérifie que le wallet affiche Devnet, pas Mainnet.</li>
          <li>Ne partage jamais ta phrase secrète ni ta clé privée.</li>
          <li>Les SOL de test n’ont pas de valeur réelle.</li>
        </ul>
      </section>
    </div>
  );
}
