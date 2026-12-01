"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import SolanaLogo from "@/components/brand/SolanaLogo";
import CommunitySignIn from "@/components/community/CommunitySignIn";
import useCommunity from "@/components/community/useCommunity";
import { useI18n } from "@/lib/i18n/LanguageProvider";
import type { MessageKey } from "@/lib/i18n/messages";

function errorKey(code: string | null): MessageKey {
  const key = `error.${code ?? "generic"}` as MessageKey;
  return key.startsWith("error.") ? key : "error.generic";
}

export default function CompteView() {
  const { publicKey, signMessage } = useWallet();
  const wallet = publicKey?.toBase58() ?? null;
  const { t } = useI18n();
  const {
    data,
    errorCode,
    isAuthenticated,
    isAuthenticating,
    isLoading,
    isSaving,
    authenticate,
    act,
  } = useCommunity(wallet, signMessage);
  const [username, setUsername] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const created = await act({ action: "create-account", username });
    if (created) setUsername("");
  }

  return (
    <div className="mx-auto w-full max-w-xl px-5 pb-20 pt-12 sm:px-8 sm:pt-16">
      <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-300">
        <SolanaLogo size={18} alt="" />
        {t("account.kicker")}
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        {t("account.title")}
      </h1>
      <p className="mt-3 text-sm leading-6 text-slate-400 sm:text-base">{t("account.lead")}</p>

      {!wallet ? (
        <div className="mt-8 space-y-4 rounded-md border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-sm text-slate-300">{t("account.needWallet")}</p>
          <Link
            href="/connexion"
            className="inline-flex rounded-md border border-emerald-300/25 bg-emerald-300/10 px-4 py-2.5 text-sm font-medium text-emerald-200"
          >
            {t("account.goLogin")}
          </Link>
        </div>
      ) : isLoading ? (
        <p className="mt-8 text-sm text-slate-400">{t("account.loading")}</p>
      ) : !isAuthenticated ? (
        <CommunitySignIn
          errorText={
            errorCode && errorCode !== "auth-required"
              ? t(errorKey(errorCode))
              : null
          }
          isAuthenticating={isAuthenticating}
          onAuthenticate={() => void authenticate()}
        />
      ) : data?.account ? (
        <section className="mt-8 space-y-4 rounded-md border border-emerald-400/20 bg-emerald-400/[0.06] p-5">
          <p className="text-sm text-emerald-100">
            {t("account.ready", { username: data.account.username })}
          </p>
          <Link
            href="/defis"
            className="inline-flex rounded-md bg-gradient-to-r from-violet-500 to-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950"
          >
            {t("account.challenges")}
          </Link>
        </section>
      ) : (
        <form onSubmit={onSubmit} className="mt-8 space-y-4 rounded-md border border-slate-800 bg-slate-900/70 p-5">
          <label className="block text-sm text-slate-200" htmlFor="username">
            {t("account.username")}
          </label>
          <input
            id="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            minLength={3}
            maxLength={16}
            pattern="[A-Za-z0-9_]{3,16}"
            required
            className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <p className="text-xs text-slate-500">{t("account.rules")}</p>
          {errorCode && (
            <p role="alert" className="text-sm text-rose-300">
              {t(errorKey(errorCode))}
            </p>
          )}
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-md border border-emerald-300/25 bg-emerald-300/10 px-4 py-2.5 text-sm font-medium text-emerald-200 disabled:opacity-50"
          >
            {isSaving ? t("account.saving") : t("account.create")}
          </button>
        </form>
      )}
    </div>
  );
}
