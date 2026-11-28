import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import CompteView from "./CompteView";

export const metadata: Metadata = {
  title: "Compte | Solana Academy",
  description: "Crée un compte lié à ton wallet pour participer aux défis.",
};

export default function ComptePage() {
  return (
    <main className="min-h-screen flex-1 bg-[#080b11] text-slate-100">
      <Header />
      <CompteView />
    </main>
  );
}
