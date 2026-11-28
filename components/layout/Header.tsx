"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap } from "lucide-react";
import WalletConnectButton from "@/components/wallet/WalletConnectButton";

const navLinks = [
  { href: "/", label: "Parcours" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/connexion", label: "Connexion" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="mx-auto flex h-[76px] w-full max-w-6xl items-center justify-between gap-4 border-b border-white/[0.07] px-5 sm:px-8">
      <Link
        href="/"
        className="flex shrink-0 items-center gap-2.5"
        aria-label="Solana Academy, accueil"
      >
        <span className="flex size-8 items-center justify-center rounded-md bg-gradient-to-br from-violet-500 to-emerald-300 text-slate-950">
          <GraduationCap aria-hidden="true" size={18} strokeWidth={2.2} />
        </span>
        <span className="hidden text-sm font-semibold tracking-wide sm:inline">
          SOLANA ACADEMY
        </span>
      </Link>

      <nav aria-label="Navigation principale" className="flex items-center gap-1 sm:gap-2">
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
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition sm:px-3 sm:text-sm ${
                isActive
                  ? "bg-slate-800 text-white"
                  : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex shrink-0 items-center gap-3">
        <span className="hidden items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.08] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-emerald-300 md:inline-flex">
          <span className="size-1.5 rounded-full bg-emerald-300" />
          Devnet
        </span>
        <WalletConnectButton />
      </div>
    </header>
  );
}
