"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import SolanaLogo from "@/components/brand/SolanaLogo";
import useDemoMode from "@/components/demo/useDemoMode";
import WalletConnectButton from "@/components/wallet/WalletConnectButton";
import { useI18n } from "@/lib/i18n/LanguageProvider";
import { localeLabels, locales, missionMessageKey, type MessageKey } from "@/lib/i18n/messages";
import { missions } from "@/lib/missions";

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
  const { demoMode, setDemoMode } = useDemoMode();

  return (
    <header className="mx-auto w-full max-w-6xl border-b border-white/[0.07] px-5 py-3 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5"
          aria-label={t("brand.aria")}
        >
          <SolanaLogo size={32} alt="" />
          <span className="hidden text-sm font-semibold tracking-wide sm:inline">
            SOLANA ACADEMY
          </span>
        </Link>

        <div className="flex min-w-0 flex-wrap items-center justify-end gap-2 sm:shrink-0 sm:flex-nowrap">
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
            className="h-11 rounded-md border border-slate-700 bg-slate-900 px-2 text-xs text-slate-100 sm:h-9"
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
          <button
            type="button"
            aria-pressed={demoMode}
            onClick={() => setDemoMode(!demoMode)}
            className={`inline-flex min-h-11 items-center rounded-md border px-2.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300 sm:min-h-9 ${
              demoMode
                ? "border-amber-300/40 bg-amber-300/15 text-amber-100"
                : "border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
            }`}
          >
            {t("demo.toggle")}
          </button>
          <WalletConnectButton />
        </div>
      </div>
      {demoMode && (
        <div className="mt-3 rounded-md border border-amber-300/25 bg-amber-300/[0.06] p-3">
          <p className="text-xs leading-5 text-amber-100">{t("demo.banner")}</p>
          <nav aria-label={t("demo.nav")} className="mt-2 flex gap-1 overflow-x-auto pb-1">
            {missions.map((mission) => (
              <Link
                key={mission.id}
                href={`/missions/${mission.id}`}
                className="inline-flex min-h-11 shrink-0 items-center rounded-md border border-slate-700 bg-slate-950 px-3 text-xs text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
              >
                {String(mission.id).padStart(2, "0")}{" "}
                {t(missionMessageKey(mission.id, "title"))}
              </Link>
            ))}
          </nav>
        </div>
      )}

      <nav aria-label={t("nav.aria")} className="mt-3 flex min-w-0 gap-1 overflow-x-auto">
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
              className={`inline-flex min-h-11 shrink-0 items-center rounded-md px-2.5 py-1.5 text-xs font-medium transition sm:px-3 sm:text-sm ${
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
