"use client";

import type { PolicyParams, TimelineEvent, ValidityAppeal } from "@/domain";
import {
  activeParticipantsAt,
  applyCurrentRules,
  appealTargetsFromPipeline,
  castBallot,
  createGovernanceProposal,
  evaluateGovernance,
  initialGovernanceState,
  prepareForVote,
  proposeAppeal,
  SKILL_TRANSFER_EVIDENCE_HINTS,
  submitAppeal,
  type GovernanceState,
  type ProposalKind,
} from "@/engine";
import { useEffect, useMemo, useState } from "react";
import { AdminPanel } from "./AdminPanel";
import { AS_OF_OPTIONS } from "./asOfOptions";
import { buildTimelineSnapshots } from "./buildSnapshots";
import { PhonePane, type AppealTargetOption } from "./PhonePane";
import type { ActionFeedback, PhoneView } from "./screenFormat";

function buildAppealTargetOptions(
  candidates: ReturnType<typeof buildTimelineSnapshots>[number]["candidates"],
  application: ReturnType<typeof buildTimelineSnapshots>[number]["application"],
): AppealTargetOption[] {
  return appealTargetsFromPipeline(candidates, application).map((target) => {
    const kindLabel =
      target.targetKind === "link-candidate" ? "紐づけ候補" : "自動加減算";
    return {
      ...target,
      key: `${target.targetKind}:${target.targetId}`,
      label: `${target.participantId}　${kindLabel}`,
    };
  });
}

function peopleFromEvents(events: TimelineEvent[]): { id: string; role: string }[] {
  const people = new Map<string, string>();
  for (const event of events) {
    if (event.kind === "action") {
      people.set(event.participantId, event.role);
    }
  }
  return [...people.entries()].map(([id, role]) => ({ id, role }));
}

export function TimelineScreen({
  events,
  policy,
}: {
  events: TimelineEvent[];
  policy: PolicyParams;
}) {
  const [asOf, setAsOf] = useState(0);
  const [appeals, setAppeals] = useState<ValidityAppeal[]>([]);
  const [appealTargetKey, setAppealTargetKey] = useState("");
  const [appealReason, setAppealReason] = useState("");
  const [appealFeedback, setAppealFeedback] = useState("");
  const [governance, setGovernance] = useState<GovernanceState>(initialGovernanceState);
  const [proposalKind, setProposalKind] = useState<ProposalKind>("policy-change");
  const [proposalReason, setProposalReason] = useState("");
  const [voterId, setVoterId] = useState("");
  const [stance, setStance] = useState<"yes" | "no">("yes");
  const [actionFeedback, setActionFeedback] = useState<ActionFeedback | null>(null);
  const [phoneView, setPhoneView] = useState<PhoneView>("home");
  const [adminDetailsOpen, setAdminDetailsOpen] = useState(false);
  const people = useMemo(() => peopleFromEvents(events), [events]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const sync = () => setAdminDetailsOpen(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const snapshots = useMemo(
    () =>
      buildTimelineSnapshots(
        events,
        AS_OF_OPTIONS.map((option) => option.asOf),
        policy,
        appeals,
      ),
    [events, policy, appeals],
  );

  const snapshot = useMemo(
    () => snapshots.find((item) => item.asOf === asOf) ?? snapshots[0]!,
    [snapshots, asOf],
  );

  const option = AS_OF_OPTIONS.find((item) => item.asOf === asOf) ?? AS_OF_OPTIONS[0];
  const showLaterNote = asOf >= 12;
  const hasPipeline = snapshot.candidates.length > 0;
  const appealTargets = useMemo(
    () => buildAppealTargetOptions(snapshot.candidates, snapshot.application),
    [snapshot.candidates, snapshot.application],
  );
  const canSubmitAppeal =
    hasPipeline && appealTargetKey.length > 0 && appealReason.trim().length > 0;
  const currentInput = applyCurrentRules(events, asOf, policy).input;
  const latestOpenProposal = [...governance.proposals]
    .reverse()
    .find((item) => !governance.decisions.some((decision) => decision.proposal.id === item.id));
  const currentProposal =
    latestOpenProposal?.status === "ready-for-vote" ? latestOpenProposal : undefined;
  const reviewProposal = latestOpenProposal?.status === "pending" ? latestOpenProposal : undefined;
  const votingAsOf = currentProposal?.recordedMonth ?? asOf;
  const votingParticipants = applyCurrentRules(events, votingAsOf, policy).input.participants;
  const activeVoters = activeParticipantsAt(votingParticipants, votingAsOf);
  const currentBallots = currentProposal
    ? governance.ballots.filter((ballot) => ballot.proposalId === currentProposal.id)
    : [];
  const yesVotes = currentBallots.filter((ballot) => ballot.stance === "yes").length;
  const noVotes = currentBallots.filter((ballot) => ballot.stance === "no").length;
  const remainingVotes = Math.max(0, activeVoters.length - yesVotes - noVotes);
  const currentDecision = [...governance.decisions].reverse()[0];
  const governanceResult = evaluateGovernance(
    events,
    currentInput,
    policy,
    governance.editions,
    asOf,
  );

  const evidenceHints = useMemo(() => {
    if (!hasPipeline) {
      return [];
    }
    return SKILL_TRANSFER_EVIDENCE_HINTS;
  }, [hasPipeline]);

  const visibleActivities = useMemo(() => {
    if (!voterId) {
      return snapshot.events;
    }
    return snapshot.events.filter((event) => event.participantId === voterId);
  }, [snapshot.events, voterId]);

  const pendingLateCount = governanceResult.participants.filter((participant) => {
    const late = participant.lines.find((line) => line.phase === "late");
    return late?.status === "pending";
  }).length;

  const voterRole = people.find((person) => person.id === voterId)?.role ?? "";

  function handleAsOfChange(nextAsOf: number) {
    const label = AS_OF_OPTIONS.find((item) => item.asOf === nextAsOf)?.label ?? "時点";
    setAsOf(nextAsOf);
    setAppealFeedback("");
    const openVote = governance.proposals.some(
      (proposal) =>
        proposal.status === "ready-for-vote" &&
        !governance.decisions.some((decision) => decision.proposal.id === proposal.id),
    );
    setActionFeedback({
      action: `${label}の時点を開きました`,
      changed: "管理画面の活動ログと貢献の自動加算が、この時点の内容に更新されました",
      pending: openVote
        ? "投票が終わるまで、ルールと今の時点の測定は変わりません"
        : "この時点で見える活動と貢献だけを表示しています",
    });
  }

  function handleAppealSubmit() {
    const target = appealTargets.find((row) => row.key === appealTargetKey);
    if (target === undefined || appealReason.trim().length === 0) {
      return;
    }
    const beforeCompare = governanceResult.compareNetUtilityBA;
    const beforeCoefficient = snapshot.futureCoefficients
      .map((row) => `${row.participantId}:${row.coefficientMilli}`)
      .join(",");
    const next = submitAppeal(appeals, {
      id: `appeal:human:${target.targetId}`,
      targetKind: target.targetKind,
      targetId: target.targetId,
      participantId: target.participantId,
      recordedMonth: target.recordedMonth,
      author: "human",
      reason: appealReason.trim(),
    });
    setAppeals(next);
    const recordedAppeal = next[next.length - 1];
    if (recordedAppeal) {
      try {
        setGovernance(proposeAppeal(governance, recordedAppeal).state);
      } catch {
        /* 議案へ進めなくても異議記録は残る */
      }
    }
    setAppealReason("");
    setAppealTargetKey("");
    const afterSnapshot = buildTimelineSnapshots(events, [asOf], policy, next)[0]!;
    const afterGovernance = evaluateGovernance(
      events,
      applyCurrentRules(events, asOf, policy).input,
      policy,
      governance.editions,
      asOf,
    );
    const unchangedYen = afterGovernance.compareNetUtilityBA === beforeCompare;
    const afterCoefficient = afterSnapshot.futureCoefficients
      .map((row) => `${row.participantId}:${row.coefficientMilli}`)
      .join(",");
    const unchangedRate = afterCoefficient === beforeCoefficient;
    setAppealFeedback(
      unchangedYen
        ? "異議を記録しました。確定分の純便益は変わりません。"
        : "異議を記録しました。",
    );
    setActionFeedback({
      action: "妥当性への異議を記録しました",
      changed: "管理画面の異議一覧に1件追加されました",
      pending:
        unchangedYen && unchangedRate
          ? "確定分の純便益と将来係数は変わりません"
          : "金額と係数はこの操作だけでは変わりません",
    });
  }

  function handleCreateProposal() {
    try {
      const result = createGovernanceProposal(governance, {
        kind: proposalKind,
        target: proposalKind === "policy-change" ? "初期の分配割合" : "後期成果の確認",
        reason: proposalReason,
        author: "human",
        recordedMonth: asOf,
        ...(proposalKind === "policy-change" ? { earlyPermille: 1000 as const } : {}),
      });
      setGovernance(result.state);
      setProposalReason("");
      setPhoneView("propose");
      setActionFeedback({
        action: "初期割合を100%にする提案を出しました",
        changed: "管理画面に議案が表示されました",
        pending: "内容を確認するまで投票はできません。ルールと金額はまだ変わりません",
      });
    } catch (error) {
      setActionFeedback({
        action: "提案を出そうとしました",
        changed: error instanceof Error ? error.message : "議案を登録できませんでした",
        pending: "理由を書き直してから、もう一度出してください",
      });
    }
  }

  function handlePrepareVote() {
    if (!reviewProposal) return;
    setGovernance(prepareForVote(governance, reviewProposal.id));
    setPhoneView("vote");
    setActionFeedback({
      action: "提案の内容を確認しました",
      changed: "議決に進み、左の画面から投票できます",
      pending: "投票が終わるまで、ルールと金額は変わりません",
    });
  }

  function handleVote() {
    if (!currentProposal || !voterId) return;
    try {
      const result = castBallot(
        governance,
        votingParticipants,
        currentProposal.id,
        voterId,
        stance,
        votingAsOf,
      );
      setGovernance(result.state);
      setVoterId("");
      const nextBallots = result.state.ballots.filter(
        (ballot) => ballot.proposalId === currentProposal.id,
      );
      const nextYes = nextBallots.filter((ballot) => ballot.stance === "yes").length;
      const nextNo = nextBallots.filter((ballot) => ballot.stance === "no").length;
      const nextRemaining = Math.max(0, activeVoters.length - nextYes - nextNo);
      if (result.decision) {
        setPhoneView("home");
        setActionFeedback({
          action: result.decision.passed ? "議案が可決されました" : "議案が否決されました",
          changed: result.decision.passed
            ? `賛成 ${result.decision.yes}人、反対 ${result.decision.no}人。管理画面に次の時点から適用と出ます`
            : `賛成 ${result.decision.yes}人、反対 ${result.decision.no}人。ルールは現行のままです`,
          pending: result.decision.passed
            ? "いまの時点の測定と支払は変わりません。時点を進めると測定が変わります"
            : "測定と支払は現行ルールのままです",
        });
      } else {
        setActionFeedback({
          action: `${voterId}が${stance === "yes" ? "賛成" : "反対"}しました`,
          changed: `管理画面の賛成 ${nextYes}、反対 ${nextNo}、残り ${nextRemaining} に更新されました`,
          pending: "残りの人の投票を待っています。可否が出るまでルールと金額は変わりません",
        });
      }
    } catch (error) {
      setActionFeedback({
        action: "投票しようとしました",
        changed: error instanceof Error ? error.message : "投票を記録できませんでした",
        pending: "別の人を選ぶか、同じ議案でやり直してください",
      });
    }
  }

  function handleReset() {
    setAsOf(0);
    setAppeals([]);
    setAppealTargetKey("");
    setAppealReason("");
    setAppealFeedback("");
    setGovernance(initialGovernanceState());
    setProposalKind("policy-change");
    setProposalReason("");
    setStance("yes");
    setVoterId("");
    setPhoneView("home");
    setActionFeedback({
      action: "体験を最初に戻しました",
      changed: "提案、投票、時点、活動ログ、貢献の自動加算を初期状態に戻しました",
      pending: "左の画面から活動を見て、提案と投票を試せます",
    });
  }

  return (
    <main className="flex min-h-full flex-1 flex-col text-text">
      <header className="sim-header flex flex-col gap-2">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="font-mincho text-[1.5rem] font-bold leading-tight text-on-dark [word-break:keep-all] sm:text-[1.75rem]">
              技能継承の貢献測定
            </h1>
            <p className="mt-1 text-[13px] leading-5 text-on-dark">
              <span className="block sm:inline">左のスマホで活動と提案を操作し、</span>
              <span className="block sm:inline">右の管理画面にログと貢献の結果が出ます。</span>
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <label className="flex min-w-40 flex-col gap-1 text-[13px] font-semibold text-on-dark">
              操作する人
              <select
                className="min-h-11 border border-line bg-card px-3 text-[15px] text-text"
                value={voterId}
                onChange={(event) => setVoterId(event.target.value)}
              >
                <option value="">選択してください</option>
                {activeVoters
                  .filter(
                    (person) =>
                      !currentProposal ||
                      !governance.ballots.some(
                        (ballot) =>
                          ballot.proposalId === currentProposal.id &&
                          ballot.participantId === person.id,
                      ),
                  )
                  .map((person) => (
                    <option key={person.id} value={person.id}>
                      {person.id}
                    </option>
                  ))}
              </select>
            </label>
            <label className="flex min-w-36 flex-col gap-1 text-[13px] font-semibold text-on-dark">
              時点
              <select
                className="min-h-11 border border-line bg-card px-3 text-[15px] text-text"
                value={asOf}
                onChange={(event) => handleAsOfChange(Number(event.target.value))}
              >
                {AS_OF_OPTIONS.map((item) => (
                  <option key={item.asOf} value={item.asOf}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <nav aria-label="時点" className="flex flex-wrap gap-2">
              {AS_OF_OPTIONS.map((item) => {
                const selected = item.asOf === asOf;
                return (
                  <button
                    key={item.asOf}
                    type="button"
                    data-as-of={item.asOf}
                    aria-pressed={selected}
                    onClick={() => handleAsOfChange(item.asOf)}
                    className={`min-h-11 border px-2 py-2 text-[13px] font-semibold sm:min-w-16 sm:px-3 sm:text-[15px] ${
                      selected
                        ? "border-link bg-select-bg text-text"
                        : "border-line bg-card text-text"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <p className="whitespace-nowrap text-[13px] leading-6 text-on-dark" data-current-date={option.dateLabel}>
              <span className="block font-semibold">開始状態</span>
              既定の技能継承シナリオ
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-11 border border-line bg-card px-4 text-[15px] font-semibold text-text"
            >
              体験を最初に戻す
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2" aria-label="参加者">
          {activeVoters.map((person) => {
            const voted =
              currentProposal !== undefined &&
              governance.ballots.some(
                (ballot) =>
                  ballot.proposalId === currentProposal.id &&
                  ballot.participantId === person.id,
              );
            const selected = voterId === person.id;
            return (
              <button
                key={person.id}
                type="button"
                disabled={voted}
                aria-pressed={selected}
                onClick={() => setVoterId(person.id)}
                className={`min-h-11 border px-3 py-2 text-[13px] font-semibold ${
                  selected
                    ? "border-link bg-select-bg text-text"
                    : "border-line bg-card text-text"
                }`}
              >
                {person.id}（{person.role}）{voted ? "　投票済み" : ""}
              </button>
            );
          })}
        </div>
      </header>

      <div className="grid w-full items-start gap-4 px-4 py-3 lg:grid-cols-[390px_minmax(0,1fr)] sm:px-6">
        <div className="lg:sticky lg:top-3">
        <PhonePane
          optionLabel={option.label}
          dateLabel={option.dateLabel}
          voterId={voterId}
          voterRole={voterRole}
          snapshot={snapshot}
          visibleActivities={visibleActivities}
          pendingLateCount={pendingLateCount}
          reviewProposal={reviewProposal}
          currentProposal={currentProposal}
          proposalKind={proposalKind}
          setProposalKind={setProposalKind}
          proposalReason={proposalReason}
          setProposalReason={setProposalReason}
          stance={stance}
          setStance={setStance}
          phoneView={phoneView}
          setPhoneView={setPhoneView}
          hasPipeline={hasPipeline}
          appealTargets={appealTargets}
          appealTargetKey={appealTargetKey}
          setAppealTargetKey={setAppealTargetKey}
          appealReason={appealReason}
          setAppealReason={setAppealReason}
          canSubmitAppeal={canSubmitAppeal}
          appealFeedback={appealFeedback}
          currentDecision={currentDecision}
          actionFeedback={actionFeedback}
          onCreateProposal={handleCreateProposal}
          onPrepareVote={handlePrepareVote}
          onVote={handleVote}
          onAppealSubmit={handleAppealSubmit}
        />
        </div>

        <details
          className="order-last rounded border border-line bg-card p-4 lg:order-none lg:border-0 lg:bg-transparent lg:p-0"
          open={adminDetailsOpen}
          onToggle={(event) => {
            if (window.matchMedia("(min-width: 1024px)").matches) {
              return;
            }
            setAdminDetailsOpen(event.currentTarget.open);
          }}
        >
          <summary className="cursor-pointer text-[15px] font-semibold leading-6 lg:hidden">
            管理画面を見る
          </summary>
          <AdminPanel
            snapshot={snapshot}
            governance={governance}
            asOf={asOf}
            showLaterNote={showLaterNote}
            hasPipeline={hasPipeline}
            evidenceHints={evidenceHints}
            governanceResult={governanceResult}
            currentProposal={currentProposal}
            yesVotes={yesVotes}
            noVotes={noVotes}
            remainingVotes={remainingVotes}
            className="mt-4 lg:mt-0"
          />
        </details>
      </div>
    </main>
  );
}
