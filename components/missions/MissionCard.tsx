"use client";

import { Check, LockKeyhole } from "lucide-react";
import Link from "next/link";
import useDemoMode from "@/components/demo/useDemoMode";
import { useI18n } from "@/lib/i18n/LanguageProvider";
import { missionMessageKey } from "@/lib/i18n/messages";
import type { Mission } from "@/lib/missions";
import type { MissionProgressStatus } from "@/lib/progress";

type MissionCardProps = {
  mission: Mission;
  status: MissionProgressStatus;
};

export default function MissionCard({ mission, status }: MissionCardProps) {
  const { t } = useI18n();
  const { demoMode } = useDemoMode();
  const Icon = mission.icon;
  const title = t(missionMessageKey(mission.id, "title"));
  const description = t(missionMessageKey(mission.id, "description"));
  const isCompleted = status === "completed";
  const isLocked = status === "locked";
  const statusLabel = isCompleted
    ? t("card.done")
    : isLocked
      ? t("card.locked")
      : t("card.available");
  const cardContent = (
    <>
      <div className="mt-5 flex size-11 items-center justify-center rounded-md bg-gradient-to-br from-violet-500/15 to-emerald-300/10 text-emerald-200 ring-1 ring-white/5">
        <Icon aria-hidden="true" size={21} strokeWidth={1.8} />
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        <h3 className="text-base font-semibold text-slate-100">{title}</h3>
        <p className="mt-1.5 text-sm leading-5 text-slate-400">
          {description}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span
          className={`w-fit rounded-sm border px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${
            mission.type === "theorie"
              ? "border-violet-400/20 bg-violet-400/5 text-violet-200"
              : "border-emerald-300/20 bg-emerald-300/5 text-emerald-200"
          }`}
        >
          {mission.type === "theorie" ? t("card.theory") : t("card.practice")}
        </span>
        <span
          className={`text-[10px] font-medium uppercase tracking-[0.1em] ${
            isCompleted
              ? "text-emerald-300"
              : isLocked
                ? "text-slate-500"
                : "text-violet-200"
          }`}
        >
          {statusLabel}
        </span>
        {isLocked && demoMode && (
          <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-amber-200">
            {t("demo.preview")}
          </span>
        )}
      </div>
    </>
  );

  return (
    <article
      className={`group flex min-h-56 w-full flex-col rounded-md border bg-slate-900 p-5 transition duration-200 ${
        isCompleted
          ? "border-emerald-400/70 shadow-[0_0_24px_rgba(74,222,128,0.08)]"
          : isLocked
            ? demoMode
              ? "border-amber-300/30 hover:-translate-y-0.5 hover:border-amber-200/40"
              : "cursor-not-allowed border-slate-800 opacity-60"
            : "border-slate-800 hover:-translate-y-0.5 hover:border-slate-600"
      }`}
    >
      <div className="flex w-full items-start justify-between">
        <span className="font-mono text-xs tracking-[0.12em] text-slate-500">
          {t("card.mission", { id: String(mission.id).padStart(2, "0") })}
        </span>
        <span
          role="img"
          aria-label={t("card.status", { status: statusLabel.toLowerCase() })}
          className={`flex size-7 items-center justify-center rounded-full ${
            isCompleted
              ? "bg-emerald-400/15 text-emerald-300"
              : isLocked
                ? "border border-slate-700 text-slate-500"
                : "border border-violet-400/30 text-violet-200"
          }`}
        >
          {isCompleted ? (
            <Check aria-hidden="true" size={15} strokeWidth={2.5} />
          ) : isLocked ? (
            <LockKeyhole aria-hidden="true" size={13} />
          ) : (
            <span className="size-1.5 rounded-full bg-current" />
          )}
        </span>
      </div>

      {isLocked && !demoMode ? (
        <div aria-disabled="true" className="flex flex-1 flex-col">
          {cardContent}
        </div>
      ) : (
        <Link
          href={`/missions/${mission.id}`}
          aria-label={t("card.open", { id: mission.id, title })}
          className="flex flex-1 flex-col rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
        >
          {cardContent}
        </Link>
      )}
    </article>
  );
}
