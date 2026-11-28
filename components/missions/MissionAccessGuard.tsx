"use client";

import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/LanguageProvider";
import { missionMessageKey } from "@/lib/i18n/messages";
import { missions } from "@/lib/missions";
import { getMissionStatus } from "@/lib/progress";
import useDemoMode from "@/components/demo/useDemoMode";
import useWalletProgress from "@/components/progress/useWalletProgress";

type MissionAccessGuardProps = {
  missionId: number;
  children: ReactNode;
};

export default function MissionAccessGuard({
  missionId,
  children,
}: MissionAccessGuardProps) {
  const {
    completedMissions,
    isReady,
    progressError,
    walletAddress,
  } = useWalletProgress();
  const { t } = useI18n();
  const { demoMode } = useDemoMode();
  const status = getMissionStatus(missionId, completedMissions);

  if (!isReady) {
    return (
      <section
        role="status"
        aria-busy="true"
        className="mt-6 rounded-md border border-slate-800 bg-slate-900/70 p-6 text-sm text-slate-400"
      >
        {t("guard.loading")}
      </section>
    );
  }

  if (status === "locked" && demoMode) {
    return (
      <Fragment key={walletAddress ?? "guest"}>
        <p role="status" className="mt-6 rounded-md border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">
          {t("demo.lockedNote")}
        </p>
        {children}
      </Fragment>
    );
  }

  if (status === "locked") {
    const mission = missions.find(({ id }) => id === missionId);
    const previousMission = missions.find(({ id }) => id === missionId - 1);

    return (
      <section className="mt-6 space-y-4 rounded-md border border-amber-300/20 bg-slate-900/70 p-6 sm:p-8">
        {progressError && (
          <p role="alert" className="text-sm text-rose-300">
            {progressError}
          </p>
        )}
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-amber-200">
          {t("guard.eyebrow")}
        </p>
        <h1 className="text-xl font-semibold text-white">
          {previousMission && mission
            ? t("guard.locked", {
                previous: previousMission.id,
                title: t(missionMessageKey(mission.id, "title")),
              })
            : t("guard.lockedGeneric")}
        </h1>
        <div className="flex flex-wrap gap-3">
          {previousMission && (
            <Link
              href={`/missions/${previousMission.id}`}
              className="rounded-md bg-gradient-to-r from-violet-500 to-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
            >
              {t("guard.continue")}
            </Link>
          )}
          <Link
            href="/"
            className="rounded-md border border-slate-700 bg-slate-950/60 px-4 py-2.5 text-sm text-slate-200 transition hover:bg-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
          >
            {t("guard.see")}
          </Link>
        </div>
      </section>
    );
  }

  return (
    <Fragment key={walletAddress ?? "guest"}>
      {progressError && (
        <p role="alert" className="mt-4 text-sm text-rose-300">
          {progressError}
        </p>
      )}
      {children}
    </Fragment>
  );
}
