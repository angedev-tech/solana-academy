"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap } from "lucide-react";
import SolanaLogo from "@/components/brand/SolanaLogo";
import WalletConnectButton from "@/components/wallet/WalletConnectButton";
import { useI18n } from "@/lib/i18n/LanguageProvider";
import { localeLabels, locales, type MessageKey } from "@/lib/i18n/messages";

const navLinks: { href: string; label: MessageKey }[] = [
  { href: "/", label: "nav.parcours" },
  { href: "/dashboard", label: "nav.dashboard" },
  { href: "/defis", label: "nav.challenges" },
  { href: "/compte", label: "nav.account" },
  { href: "/connexion", label: "nav.login" },
];

export default function Header() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useI18n();

  return (
    <header className="mx-auto w-full max-w-6xl border-b border-white/[0.07] px-5 py-3 sm:px-8">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5"
          aria-label={t("brand.aria")}
        >
          <span className="flex size-8 items-center justify-center rounded-md bg-gradient-to-br from-violet-500 to-emerald-300 text-slate-950">
            <GraduationCap aria-hidden="true" size={18} strokeWidth={2.2} />
          </span>
          <span className="hidden text-sm font-semibold tracking-wide sm:inline">
            SOLANA ACADEMY
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          <label className="sr-only" htmlFor="language-select">
            {t("lang.label")}
          </label>
          <select
            id="language-select"
            value={locale}
            onChange={(event) => {
              const next = event.target.value;
              if (locales.includes(next as (typeof locales)[number])) {
                setLocale(next as (typeof locales)[number]);
              }
            }}
            className="h-9 rounded-md border border-slate-700 bg-slate-900 px-2 text-xs text-slate-100"
          >
            {locales.map((item) => (
              <option key={item} value={item}>
                {localeLabels[item]}
              </option>
            ))}
          </select>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.08] py-1 pl-1 pr-3 font-mono text-[10px] uppercase tracking-[0.12em] text-emerald-300">
            <SolanaLogo size={18} alt="Solana" />
            Devnet
          </span>
          <WalletConnectButton />
        </div>
      </div>

      <nav aria-label={t("nav.aria")} className="mt-3 flex gap-1 overflow-x-auto">
        {navLinks.map((link) => {
          const isActive =
            link.href === "/"
              ? pathname === "/"
              : pathname === link.href || pathname.startsWith(`${link.href}/`);

          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive ? "page" : undefined}
              className={`shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium transition sm:px-3 sm:text-sm ${
                isActive
                  ? "bg-slate-800 text-white"
                  : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
              }`}
            >
              {t(link.label)}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
