"use client";

import Link from "next/link";
import { ArrowRight, Check, LockKeyhole } from "lucide-react";
import SolanaLogo from "@/components/brand/SolanaLogo";
import useDemoMode from "@/components/demo/useDemoMode";
import LevelCertificate from "@/components/certificate/LevelCertificate";
import ProgressBar from "@/components/layout/ProgressBar";
import useWalletProgress from "@/components/progress/useWalletProgress";
import { useI18n } from "@/lib/i18n/LanguageProvider";
import { missionMessageKey, type MessageKey } from "@/lib/i18n/messages";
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
  const { t } = useI18n();
  const { demoMode } = useDemoMode();
  const earnedSkills = missions.filter((_, index) => missionStatuses[index] === "completed");

  const nextIndex = missionStatuses.findIndex((status) => status === "available");
  const nextMission = nextIndex >= 0 ? missions[nextIndex] : null;
  const remaining = missions.length - completedCount;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-20 pt-12 sm:px-8 sm:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-300">
            <SolanaLogo size={18} alt="Solana" />
            {t("badge.level")}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {t("dash.title")}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
            {walletAddress
              ? t("dash.withWallet", { address: shortenAddress(walletAddress) })
              : t("dash.guest")}
          </p>
        </div>
        {!walletAddress && (
          <Link
            href="/connexion"
            className="inline-flex items-center gap-2 rounded-md border border-emerald-300/25 bg-emerald-300/10 px-4 py-2.5 text-sm font-medium text-emerald-200 transition hover:bg-emerald-300/15 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
          >
            {t("dash.connect")}
            <ArrowRight aria-hidden="true" size={16} />
          </Link>
        )}
      </div>

      {!isReady ? (
        <p role="status" className="mt-10 text-sm text-slate-400">
          {t("dash.loading")}
        </p>
      ) : (
        <>
          {progressError && (
            <p role="alert" className="mt-6 text-sm text-rose-300">
              {progressError}
            </p>
          )}

          <section
            aria-label={t("dash.summary")}
            className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            <SummaryStat label={t("dash.done")} value={String(completedCount)} />
            <SummaryStat label={t("dash.left")} value={String(remaining)} />
            <SummaryStat
              label={t("dash.current")}
              value={nextMission ? String(nextMission.id).padStart(2, "0") : "—"}
            />
          </section>

          {remaining === 0 && (
            <div className="mt-8">
              <LevelCertificate earned address={walletAddress} />
            </div>
          )}

          <p className="mt-3 text-xs leading-5 text-slate-500">{t("dash.localNote")}</p>

          <section aria-labelledby="skills-heading" className="mt-6">
            <h2 id="skills-heading" className="text-sm font-semibold text-white">
              {t("dash.skills")}
            </h2>
            {earnedSkills.length === 0 ? (
              <p className="mt-2 text-sm text-slate-400">{t("dash.noSkills")}</p>
            ) : (
              <ul className="mt-3 flex flex-wrap gap-2">
                {earnedSkills.map((mission) => (
                  <li
                    key={mission.id}
                    className="rounded-full border border-emerald-300/25 bg-emerald-300/10 px-3 py-1 text-xs text-emerald-100"
                  >
                    {t(`skill.${mission.id}` as MessageKey)}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="mt-6 rounded-md border border-slate-800/90 bg-slate-900/70 p-5 sm:p-6">
            <ProgressBar completed={completedCount} total={missions.length} />
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.13em] text-slate-500">
                  {nextMission ? t("dash.continueLabel") : t("dash.levelDone")}
                </p>
                <p className="mt-1 text-sm font-medium text-white">
                  {nextMission
                    ? t("dash.missionLine", {
                        id: nextMission.id,
                        title: t(missionMessageKey(nextMission.id, "title")),
                      })
                    : t("dash.allDone")}
                </p>
              </div>
              <Link
                href={nextMission ? `/missions/${nextMission.id}` : "/"}
                className="inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-violet-500 to-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
              >
                {nextMission ? t("dash.continue") : t("dash.review")}
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </div>
          </section>

          <section aria-labelledby="mission-list-heading" className="mt-10">
            <h2 id="mission-list-heading" className="text-lg font-semibold text-white">
              {t("dash.missions")}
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
                        {t(missionMessageKey(mission.id, "title"))}
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-500">
                        {isLocked
                          ? t("dash.unlock", { id: Math.max(1, mission.id - 1) })
                          : t(missionMessageKey(mission.id, "description"))}
                      </span>
                    </span>
                    <StatusMark status={status} />
                  </>
                );

                return (
                  <li key={mission.id}>
                    {isLocked && !demoMode ? (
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
  const { t } = useI18n();
  if (status === "completed") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.1em] text-emerald-300">
        <Check aria-hidden="true" size={14} />
        {t("card.done")}
      </span>
    );
  }

  if (status === "locked") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.1em] text-slate-500">
        <LockKeyhole aria-hidden="true" size={13} />
        {t("card.locked")}
      </span>
    );
  }

  return (
    <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-violet-200">
      {t("card.available")}
    </span>
  );
}
