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
      <div className="flex items-center gap-4 bg-black px-5 py-5 sm:px-6">
        <SolanaLogo size={72} alt="Solana" />
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-white">
            Solana
          </p>
          <h3 className="mt-1 text-lg font-semibold text-white">{t("cert.title")}</h3>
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
