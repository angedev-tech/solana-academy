import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import DefisView from "./DefisView";

export const metadata: Metadata = {
  title: "Défis | Solana Academy",
  description: "Défie un autre joueur et termine une mission avant lui.",
};

export default function DefisPage() {
  return (
    <main className="min-h-screen flex-1 bg-[#080b11] text-slate-100">
      <Header />
      <DefisView />
    </main>
  );
}
