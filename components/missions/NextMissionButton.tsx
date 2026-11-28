"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/LanguageProvider";
import { missionMessageKey } from "@/lib/i18n/messages";
import { missions } from "@/lib/missions";
import { getMissionStatus } from "@/lib/progress";
import useWalletProgress from "@/components/progress/useWalletProgress";

type NextMissionButtonProps = {
  missionId: number;
};

export default function NextMissionButton({ missionId }: NextMissionButtonProps) {
  const { t } = useI18n();
  const { completedMissions } = useWalletProgress();
  const missionCompleted =
    getMissionStatus(missionId, completedMissions) === "completed";

  if (!missionCompleted) return null;

  const nextMission = missions.find((mission) => mission.id === missionId + 1);

  return (
    <div
      aria-live="polite"
      className="mt-6 flex justify-end border-t border-slate-800 pt-5"
    >
      <Link
        href={nextMission ? `/missions/${nextMission.id}` : "/"}
        aria-label={
          nextMission
            ? t("next.toMission", {
                id: nextMission.id,
                title: t(missionMessageKey(nextMission.id, "title")),
              })
            : t("next.back")
        }
        className="inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-violet-500 to-emerald-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300 active:scale-[0.98]"
      >
        {nextMission ? t("next.next") : t("next.back")}
        <ArrowRight aria-hidden="true" size={16} />
      </Link>
    </div>
  );
}
