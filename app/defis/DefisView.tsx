"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import SolanaLogo from "@/components/brand/SolanaLogo";
import CommunitySignIn from "@/components/community/CommunitySignIn";
import useCommunity from "@/components/community/useCommunity";
import useWalletProgress from "@/components/progress/useWalletProgress";
import { useI18n } from "@/lib/i18n/LanguageProvider";
import { missionMessageKey, type MessageKey } from "@/lib/i18n/messages";
import { missions } from "@/lib/missions";
import type { PublicChallenge } from "@/lib/community-store";

function errorKey(code: string | null): MessageKey {
  return `error.${code ?? "generic"}` as MessageKey;
}

export default function DefisView() {
  const { publicKey, signMessage } = useWallet();
  const wallet = publicKey?.toBase58() ?? null;
  const { t } = useI18n();
  const { completedMissions } = useWalletProgress();
  const {
    data,
    errorCode,
    isAuthenticated,
    isAuthenticating,
    isLoading,
    isSaving,
    authenticate,
    act,
  } = useCommunity(wallet, signMessage);
  const [opponentUsername, setOpponentUsername] = useState("");
  const [missionId, setMissionId] = useState(1);

  const opponents = (data?.accounts ?? []).filter((account) => account.wallet !== wallet);
  const challenges = data?.challenges ?? [];
  const incoming = challenges.filter(
    (challenge) => challenge.status === "pending" && challenge.opponentWallet === wallet,
  );
  const outgoing = challenges.filter(
    (challenge) =>
      challenge.challengerWallet === wallet &&
      (challenge.status === "pending" || challenge.status === "active"),
  );
  const activeIncoming = challenges.filter(
    (challenge) => challenge.status === "active" && challenge.opponentWallet === wallet,
  );
  const history = challenges.filter(
    (challenge) => challenge.status === "completed" || challenge.status === "declined",
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await act({
      action: "create-challenge",
      opponentUsername,
      missionId,
    });
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-12 sm:px-8 sm:pt-16">
      <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-300">
        <SolanaLogo size={18} alt="" />
        {t("challenge.kicker")}
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        {t("challenge.title")}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
        {t("challenge.lead")}
      </p>

      {!wallet ? (
        <div className="mt-8 space-y-4 rounded-md border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-sm text-slate-300">{t("account.needWallet")}</p>
          <Link
            href="/connexion"
            className="inline-flex rounded-md border border-emerald-300/25 bg-emerald-300/10 px-4 py-2.5 text-sm font-medium text-emerald-200"
          >
            {t("account.goLogin")}
          </Link>
        </div>
      ) : isLoading ? (
        <p role="status" className="mt-8 text-sm text-slate-400">
          {t("account.loading")}
        </p>
      ) : !isAuthenticated ? (
        <CommunitySignIn
          errorText={
            errorCode && errorCode !== "auth-required"
              ? t(errorKey(errorCode))
              : null
          }
          isAuthenticating={isAuthenticating}
          onAuthenticate={() => void authenticate()}
        />
      ) : !data?.account ? (
        <div className="mt-8 space-y-4 rounded-md border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-sm text-slate-300">{t("challenge.needAccount")}</p>
          <Link
            href="/compte"
            className="inline-flex rounded-md border border-emerald-300/25 bg-emerald-300/10 px-4 py-2.5 text-sm font-medium text-emerald-200"
          >
            {t("challenge.goAccount")}
          </Link>
        </div>
      ) : (
        <>
          <form onSubmit={onSubmit} className="mt-8 space-y-4 rounded-md border border-slate-800 bg-slate-900/70 p-5">
            {opponents.length === 0 ? (
              <p className="text-sm text-slate-400">{t("challenge.none")}</p>
            ) : (
              <>
                <label className="block text-sm text-slate-200" htmlFor="opponent">
                  {t("challenge.opponent")}
                </label>
                <select
                  id="opponent"
                  value={opponentUsername}
                  onChange={(event) => setOpponentUsername(event.target.value)}
                  required
                  className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                >
                  <option value="">{t("challenge.opponent")}</option>
                  {opponents.map((account) => (
                    <option key={account.wallet} value={account.username}>
                      {account.username}
                    </option>
                  ))}
                </select>
                <label className="block text-sm text-slate-200" htmlFor="mission">
                  {t("challenge.mission")}
                </label>
                <select
                  id="mission"
                  value={missionId}
                  onChange={(event) => setMissionId(Number(event.target.value))}
                  className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                >
                  {missions.map((mission) => (
                    <option key={mission.id} value={mission.id}>
                      {mission.id}. {t(missionMessageKey(mission.id, "title"))}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  disabled={isSaving || !opponentUsername}
                  className="rounded-md border border-emerald-300/25 bg-emerald-300/10 px-4 py-2.5 text-sm font-medium text-emerald-200 disabled:opacity-50"
                >
                  {isSaving ? t("challenge.sending") : t("challenge.send")}
                </button>
              </>
            )}
            {errorCode && (
              <p role="alert" className="text-sm text-rose-300">
                {t(errorKey(errorCode))}
              </p>
            )}
          </form>

          {isLoading && <p className="mt-6 text-sm text-slate-400">{t("account.loading")}</p>}

          <ChallengeList
            title={t("challenge.incoming")}
            items={[...incoming, ...activeIncoming]}
            empty={t("challenge.empty")}
            wallet={wallet}
            completedMissions={completedMissions}
            isSaving={isSaving}
            onAccept={(challengeId) => void act({ action: "accept", challengeId })}
            onDecline={(challengeId) => void act({ action: "decline", challengeId })}
            onFinish={(challengeId) => void act({ action: "finish", challengeId })}
          />
          <ChallengeList
            title={t("challenge.outgoing")}
            items={outgoing}
            empty={t("challenge.empty")}
            wallet={wallet}
            completedMissions={completedMissions}
            isSaving={isSaving}
            onFinish={(challengeId) => void act({ action: "finish", challengeId })}
          />
          <ChallengeList
            title={t("challenge.history")}
            items={history}
            empty={t("challenge.empty")}
            wallet={wallet}
            completedMissions={completedMissions}
            isSaving={isSaving}
          />
        </>
      )}
    </div>
  );
}

function ChallengeList({
  title,
  items,
  empty,
  wallet,
  completedMissions,
  isSaving,
  onAccept,
  onDecline,
  onFinish,
}: {
  title: string;
  items: PublicChallenge[];
  empty: string;
  wallet: string;
  completedMissions: number[];
  isSaving: boolean;
  onAccept?: (id: string) => void;
  onDecline?: (id: string) => void;
  onFinish?: (id: string) => void;
}) {
  const { t } = useI18n();

  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">{empty}</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {items.map((challenge) => {
            const missionDone = completedMissions.includes(challenge.missionId);
            const isOpponent = challenge.opponentWallet === wallet;
            const finishedAt = isOpponent
              ? challenge.opponentFinishedAt
              : challenge.challengerFinishedAt;
            return (
              <li key={challenge.id} className="rounded-md border border-slate-800 bg-slate-900/60 p-4">
                <p className="text-sm text-slate-200">
                  {t("challenge.line", {
                    from: challenge.challengerUsername,
                    to: challenge.opponentUsername,
                    mission: t(missionMessageKey(challenge.missionId, "title")),
                  })}
                </p>
                <p className="mt-1 text-xs uppercase tracking-wider text-slate-500">
                  {t(`challenge.${challenge.status}` as MessageKey)}
                </p>
                {challenge.winnerUsername && (
                  <p className="mt-2 text-sm text-emerald-200">
                    {t("challenge.winner", { name: challenge.winnerUsername })}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {challenge.status === "pending" && isOpponent && onAccept && onDecline && (
                    <>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => onAccept(challenge.id)}
                        className="rounded-md border border-emerald-300/25 bg-emerald-300/10 px-3 py-2 text-xs text-emerald-200"
                      >
                        {t("challenge.accept")}
                      </button>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => onDecline(challenge.id)}
                        className="rounded-md border border-slate-700 px-3 py-2 text-xs text-slate-300"
                      >
                        {t("challenge.decline")}
                      </button>
                    </>
                  )}
                  {challenge.status === "active" && onFinish && !finishedAt && (
                    <button
                      type="button"
                      disabled={isSaving || !missionDone}
                      onClick={() => onFinish(challenge.id)}
                      title={missionDone ? undefined : t("challenge.finishLocked")}
                      className="rounded-md border border-violet-300/25 bg-violet-300/10 px-3 py-2 text-xs text-violet-100 disabled:opacity-50"
                    >
                      {missionDone ? t("challenge.finish") : t("challenge.finishLocked")}
                    </button>
                  )}
                  {finishedAt && challenge.status === "active" && (
                    <p className="text-xs text-slate-400">{t("challenge.youFinished")}</p>
                  )}
                  {challenge.status === "pending" && !isOpponent && (
                    <p className="text-xs text-slate-400">{t("challenge.waiting")}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
