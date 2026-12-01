"use client";

import { useI18n } from "@/lib/i18n/LanguageProvider";

type CommunitySignInProps = {
  errorText: string | null;
  isAuthenticating: boolean;
  onAuthenticate: () => void;
};

export default function CommunitySignIn({
  errorText,
  isAuthenticating,
  onAuthenticate,
}: CommunitySignInProps) {
  const { t } = useI18n();

  return (
    <section className="mt-8 space-y-4 rounded-md border border-slate-800 bg-slate-900/70 p-5">
      <p className="text-sm leading-6 text-slate-300">{t("community.signInHint")}</p>
      {errorText && (
        <p role="alert" className="text-sm text-rose-300">
          {errorText}
        </p>
      )}
      <button
        type="button"
        onClick={onAuthenticate}
        disabled={isAuthenticating}
        className="min-h-11 rounded-md border border-emerald-300/25 bg-emerald-300/10 px-4 py-2.5 text-sm font-medium text-emerald-200 disabled:opacity-50"
      >
        {isAuthenticating ? t("community.signing") : t("community.signIn")}
      </button>
    </section>
  );
}
