import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import DashboardView from "./DashboardView";

export const metadata: Metadata = {
  title: "Dashboard | Solana Academy",
  description: "Suis ta progression sur les missions du niveau 1.",
};

export default function DashboardPage() {
  return (
    <main className="min-h-screen flex-1 bg-[#080b11] text-slate-100">
      <Header />
      <DashboardView />
    </main>
  );
}
