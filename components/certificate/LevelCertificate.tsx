"use client";

import SolanaLogo from "@/components/brand/SolanaLogo";
import { useI18n } from "@/lib/i18n/LanguageProvider";

type LevelCertificateProps = {
  earned: boolean;
  address?: string | null;
};

function shortenAddress(address: string): string {
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

export default function LevelCertificate({ earned, address }: LevelCertificateProps) {
  const { t } = useI18n();

  return (
    <article
      className={`overflow-hidden rounded-md border bg-slate-950 ${
        earned ? "border-emerald-300/30" : "border-slate-800"
      }`}
    >
      <div className="bg-black px-5 py-6 sm:px-6">
        <SolanaLogo variant="wordmark" alt="Solana" className="h-14 w-auto" />
        <div className="mt-5 min-w-0">
          <h3 className="text-lg font-semibold text-white">{t("cert.title")}</h3>
          <p className="mt-1 text-sm leading-6 text-slate-400">
            {earned ? t("cert.body") : t("cert.pending")}
          </p>
          {earned && address && (
            <p className="mt-2 font-mono text-xs text-emerald-300">
              {t("cert.holder", { address: shortenAddress(address) })}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
