import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import ConnexionView from "./ConnexionView";

export const metadata: Metadata = {
  title: "Connexion | Solana Academy",
  description:
    "Connecte un wallet Phantom ou Solflare sur Devnet pour suivre ta progression.",
};

export default function ConnexionPage() {
  return (
    <main className="min-h-screen flex-1 bg-[#080b11] text-slate-100">
      <Header />
      <ConnexionView />
    </main>
  );
}
