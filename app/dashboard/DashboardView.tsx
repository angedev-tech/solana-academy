"use client";

import Link from "next/link";
import { ArrowRight, Check, LockKeyhole } from "lucide-react";
import ProgressBar from "@/components/layout/ProgressBar";
import useWalletProgress from "@/components/progress/useWalletProgress";
import { missions } from "@/lib/missions";

function shortenAddress(address: string): string {
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

export default function DashboardView() {
  const {
    completedCount,
    isReady,
    missionStatuses,
    progressError,
    walletAddress,
  } = useWalletProgress();

  const nextIndex = missionStatuses.findIndex((status) => status === "available");
  const nextMission = nextIndex >= 0 ? missions[nextIndex] : null;
  const remaining = missions.length - completedCount;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-20 pt-12 sm:px-8 sm:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-300">
            Niveau 1
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
            {walletAddress
              ? `Progression du wallet ${shortenAddress(walletAddress)}.`
              : "Progression de cette session, avant connexion d’un wallet."}
          </p>
        </div>
        {!walletAddress && (
          <Link
            href="/connexion"
            className="inline-flex items-center gap-2 rounded-md border border-emerald-300/25 bg-emerald-300/10 px-4 py-2.5 text-sm font-medium text-emerald-200 transition hover:bg-emerald-300/15 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
          >
            Connecter un wallet
            <ArrowRight aria-hidden="true" size={16} />
          </Link>
        )}
      </div>

      {!isReady ? (
        <p role="status" className="mt-10 text-sm text-slate-400">
          Chargement de ta progression...
        </p>
      ) : (
        <>
          {progressError && (
            <p role="alert" className="mt-6 text-sm text-rose-300">
              {progressError}
            </p>
          )}

          <section
            aria-label="Résumé"
            className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            <SummaryStat label="Terminées" value={String(completedCount)} />
            <SummaryStat label="Restantes" value={String(remaining)} />
            <SummaryStat
              label="Mission en cours"
              value={nextMission ? String(nextMission.id).padStart(2, "0") : "—"}
            />
          </section>

          <section className="mt-3 rounded-md border border-slate-800/90 bg-slate-900/70 p-5 sm:p-6">
            <ProgressBar completed={completedCount} total={missions.length} />
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.13em] text-slate-500">
                  {nextMission ? "À continuer" : "Niveau 1 terminé"}
                </p>
                <p className="mt-1 text-sm font-medium text-white">
                  {nextMission
                    ? `Mission ${nextMission.id} · ${nextMission.title}`
                    : "Les dix missions sont validées."}
                </p>
              </div>
              <Link
                href={nextMission ? `/missions/${nextMission.id}` : "/"}
                className="inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-violet-500 to-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
              >
                {nextMission ? "Continuer" : "Revoir le parcours"}
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </div>
          </section>

          <section aria-labelledby="mission-list-heading" className="mt-10">
            <h2 id="mission-list-heading" className="text-lg font-semibold text-white">
              Missions
            </h2>
            <ol className="mt-4 divide-y divide-slate-800 overflow-hidden rounded-md border border-slate-800">
              {missions.map((mission, index) => {
                const status = missionStatuses[index] ?? "locked";
                const isLocked = status === "locked";
                const row = (
                  <>
                    <span className="w-8 shrink-0 font-mono text-xs text-slate-500">
                      {String(mission.id).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-slate-100">
                        {mission.title}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-slate-500">
                        {mission.description}
                      </span>
                    </span>
                    <StatusMark status={status} />
                  </>
                );

                return (
                  <li key={mission.id}>
                    {isLocked ? (
                      <div className="flex items-center gap-4 bg-slate-950/40 px-4 py-3.5 opacity-60">
                        {row}
                      </div>
                    ) : (
                      <Link
                        href={`/missions/${mission.id}`}
                        className="flex items-center gap-4 bg-slate-900/50 px-4 py-3.5 transition hover:bg-slate-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-300"
                      >
                        {row}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        </>
      )}
    </div>
  );
}

function SummaryStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-slate-800/90 bg-slate-900/70 px-5 py-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}

function StatusMark({
  status,
}: {
  status: "completed" | "available" | "locked";
}) {
  if (status === "completed") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.1em] text-emerald-300">
        <Check aria-hidden="true" size={14} />
        Terminée
      </span>
    );
  }

  if (status === "locked") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.1em] text-slate-500">
        <LockKeyhole aria-hidden="true" size={13} />
        Verrouillée
      </span>
    );
  }

  return (
    <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-violet-200">
      Disponible
    </span>
  );
}
