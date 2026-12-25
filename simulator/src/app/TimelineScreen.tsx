"use client";

import type { PolicyParams, TimelineEvent, ValidityAppeal } from "@/domain";
import {
  activeParticipantsAt,
  applyCurrentRules,
  appealTargetsFromPipeline,
  castBallot,
  createGovernanceProposal,
  earlyPermilleAt,
  evaluateGovernance,
  initialGovernanceState,
  prepareForVote,
  proposeAppeal,
  SKILL_TRANSFER_EVIDENCE_HINTS,
  submitAppeal,
  type GovernanceState,
  type ProposalKind,
} from "@/engine";
import { useMemo, useState, type ReactNode } from "react";
import { AS_OF_OPTIONS, dateLabelForMonth } from "./asOfOptions";
import { buildTimelineSnapshots } from "./buildSnapshots";

function yen(value: number): string {
  return `${value.toLocaleString("ja-JP")}円`;
}

function kindLabel(kind: TimelineEvent["kind"]): string {
  if (kind === "action") return "行動";
  if (kind === "exit") return "退会";
  if (kind === "outcome") return "成果";
  return "紐づけ";
}

function eventDetail(event: TimelineEvent): string {
  if (event.kind === "action") {
    return `${event.participantId}　${event.role}　P ${event.proxyPoints}　行動コスト ${yen(event.actionCost)}`;
  }
  if (event.kind === "exit") {
    return `${event.participantId}　${event.role}　退会`;
  }
  if (event.kind === "outcome") {
    if (event.confirmedOutcomePoints === 0) {
      return `${event.participantId}　${event.role}　観測値ゼロ`;
    }
    return `${event.participantId}　${event.role}　確認成果 ${event.confirmedOutcomePoints}`;
  }
  return `${event.participantId}　${event.role}　行動と確認成果を記録`;
}

function ledgerStatusLabel(status: "settled" | "pending" | "unallocated"): string {
  if (status === "settled") return "支払済み";
  if (status === "pending") return "未確定";
  return "未配分";
}

function lateLineLabel(
  late: { status: string; outcomePoints?: number | null; paidAmount: number } | undefined,
): string {
  if (late === undefined) {
    return "まだない";
  }
  if (late.status === "pending") {
    return "未確認";
  }
  if (late.outcomePoints === 0) {
    return `観測値ゼロ　${yen(late.paidAmount)}`;
  }
  return `${late.outcomePoints ?? "まだない"}点　${yen(late.paidAmount)}`;
}

function weightOutcomeLabel(points: number): string {
  if (points === 0) {
    return "観測値ゼロ";
  }
  return `確認成果 ${points}`;
}

function Section({
  id,
  title,
  children,
  className,
}: {
  id: string;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`flex flex-col gap-3 rounded border border-line bg-card p-4 sm:p-5 ${className ?? ""}`}
      aria-labelledby={id}
    >
      <h2 id={id} className="text-lg font-bold [word-break:keep-all]">
        {title}
      </h2>
      {children}
    </section>
  );
}

type AppealTargetOption = {
  key: string;
  targetKind: ValidityAppeal["targetKind"];
  targetId: string;
  participantId: string;
  recordedMonth: number;
  label: string;
};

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
  const [governanceFeedback, setGovernanceFeedback] = useState("");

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
  const latestOpenProposal = [...governance.proposals].reverse().find((item) => !governance.decisions.some((decision) => decision.proposal.id === item.id));
  const currentProposal = latestOpenProposal?.status === "ready-for-vote" ? latestOpenProposal : undefined;
  const reviewProposal = latestOpenProposal?.status === "pending" ? latestOpenProposal : undefined;
  const votingAsOf = currentProposal?.recordedMonth ?? asOf;
  const votingParticipants = applyCurrentRules(events, votingAsOf, policy).input.participants;
  const activeVoters = activeParticipantsAt(votingParticipants, votingAsOf);
  const currentBallots = currentProposal ? governance.ballots.filter((ballot) => ballot.proposalId === currentProposal.id) : [];
  const yesVotes = currentBallots.filter((ballot) => ballot.stance === "yes").length;
  const noVotes = currentBallots.filter((ballot) => ballot.stance === "no").length;
  const remainingVotes = Math.max(0, activeVoters.length - yesVotes - noVotes);
  const currentDecision = [...governance.decisions].reverse()[0];
  const governanceResult = evaluateGovernance(events, currentInput, policy, governance.editions, asOf);

  const evidenceHints = useMemo(() => {
    if (!hasPipeline) {
      return [];
    }
    return SKILL_TRANSFER_EVIDENCE_HINTS;
  }, [hasPipeline]);

  function handleAppealSubmit() {
    const target = appealTargets.find((row) => row.key === appealTargetKey);
    if (target === undefined || appealReason.trim().length === 0) {
      return;
    }
    const beforeCompare = snapshot.evaluation.compareNetUtilityBA;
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
        setGovernanceFeedback("異議を記録しました。対象と理由を確認して議案へ進めます。");
      } catch (error) {
        setGovernanceFeedback(error instanceof Error ? error.message : "異議を議案へ進められませんでした。");
      }
    }
    setAppealReason("");
    setAppealTargetKey("");
    const afterSnapshot = buildTimelineSnapshots(events, [asOf], policy, next)[0]!;
    setAppealFeedback(
      afterSnapshot.evaluation.compareNetUtilityBA === beforeCompare
        ? "異議を記録しました。確定分の純便益は変わりません。"
        : "異議を記録しました。",
    );
  }

  function handleCreateProposal() {
    try {
      const result = createGovernanceProposal(governance, {
        kind: proposalKind,
        target: proposalKind === "policy-change" ? "初期の分配割合" : proposalKind === "validity-appeal" ? "記録の妥当性" : "後期成果の確認",
        reason: proposalReason,
        author: "human",
        recordedMonth: asOf,
        ...(proposalKind === "policy-change" ? { earlyPermille: 1000 as const } : {}),
      });
      setGovernance(result.state);
      setProposalReason("");
      setGovernanceFeedback("提案を記録しました。対象と理由を確認してください。");
    } catch (error) {
      setGovernanceFeedback(error instanceof Error ? error.message : "議案を登録できませんでした。");
    }
  }

  function handleVote() {
    if (!currentProposal || !voterId) return;
    try {
      const result = castBallot(governance, votingParticipants, currentProposal.id, voterId, stance, votingAsOf);
      setGovernance(result.state);
      setGovernanceFeedback(result.decision
        ? `${result.decision.passed ? "可決" : "否決"}しました。賛成 ${result.decision.yes}人、反対 ${result.decision.no}人。`
        : "投票を記録しました。残りの人の投票を待っています。");
    } catch (error) {
      setGovernanceFeedback(error instanceof Error ? error.message : "投票を記録できませんでした。");
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-screen-xl flex-1 flex-col gap-6 px-4 py-8 text-text sm:px-6">
      <header className="flex flex-col gap-3">
        <p className="text-[15px] font-semibold">仮想データ　技能継承</p>
        <h1 className="font-mincho text-[2rem] font-bold leading-tight [word-break:keep-all] sm:text-[2.25rem]">
          {option.dateLabel}
        </h1>
        <p className="text-[15px] leading-7">
          基準日までに記録された行動と、
          <br />
          その後に確認された成果だけを出します。
        </p>
      </header>

      <nav aria-label="時点" className="flex flex-wrap gap-2">
        {AS_OF_OPTIONS.map((item) => {
          const selected = item.asOf === asOf;
          return (
            <button
              key={item.asOf}
              type="button"
              data-as-of={item.asOf}
              aria-pressed={selected}
              onClick={() => {
                setAsOf(item.asOf);
                setAppealFeedback("");
              }}
              className={`min-h-11 min-w-16 border px-3 py-2 text-[15px] font-semibold text-text ${
                selected ? "border-link bg-select-bg" : "border-line bg-card"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="grid gap-3 rounded border border-line bg-card p-4 sm:grid-cols-[1fr_auto_auto] sm:items-end">
        <label className="flex flex-col gap-2 text-[13px] font-semibold">操作する人
          <select className="min-h-11 border border-line bg-card px-3 text-[15px] text-text" value={voterId} onChange={(event) => setVoterId(event.target.value)}>
            <option value="">選択してください</option>
            {activeVoters.filter((person) => !currentProposal || !governance.ballots.some((ballot) => ballot.proposalId === currentProposal.id && ballot.participantId === person.id)).map((person) => <option key={person.id} value={person.id}>{person.id}</option>)}
          </select>
        </label>
        <p className="text-[13px] leading-6"><span className="block font-semibold">開始状態</span>既定の技能継承シナリオ</p>
        <button type="button" onClick={() => { setAsOf(0); setAppeals([]); setAppealTargetKey(""); setAppealReason(""); setAppealFeedback(""); setGovernance(initialGovernanceState()); setProposalKind("policy-change"); setProposalReason(""); setStance("yes"); setVoterId(""); setGovernanceFeedback(""); }} className="min-h-11 border border-line bg-card px-4 text-[15px] font-semibold">体験を最初に戻す</button>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(340px,420px)_minmax(0,1fr)]">
      <Section id="management-heading" title="運営画面" className="lg:col-start-2 lg:row-start-1">
        <p className="text-[13px] leading-6">現在の記録と測定は、参加者の操作に合わせて更新されます。</p>
        <ol className="flex flex-col gap-2">
          {governance.proposals.length === 0 ? <li className="text-[15px]">提案はまだありません。</li> : governance.proposals.map((proposal) => {
            const decision = governance.decisions.find((item) => item.proposal.id === proposal.id);
            const ballots = governance.ballots.filter((item) => item.proposalId === proposal.id);
            return <li key={proposal.id} className="grid gap-1 border-b border-line py-2 text-[15px] sm:grid-cols-[1fr_auto] sm:items-center"><span className="font-semibold">{proposal.target}　{proposal.reason}</span><span>{decision ? `${decision.passed ? "可決" : "否決"}　賛成 ${decision.yes}／反対 ${decision.no}` : proposal.status === "pending" ? "内容の確認待ち" : `投票 ${ballots.length}人　投票中`}</span></li>;
          })}
        </ol>
        {governance.log.length > 0 ? <p className="border-t border-line pt-3 text-[13px] leading-6">最新の記録：{governance.log.at(-1)}</p> : null}
      </Section>

      <Section id="records-heading" title="記録" className="lg:col-start-2">
        <ol className="flex flex-col gap-2">
          {snapshot.events.map((event) => (
            <li
              key={event.id}
              className="flex flex-col gap-1 border-b border-line py-2 sm:flex-row sm:items-baseline sm:gap-4"
            >
              <span className="w-28 shrink-0 text-[13px] font-semibold tabular-nums">
                {dateLabelForMonth(event.recordedMonth)}
              </span>
              <span className="w-16 shrink-0 text-[13px] font-bold">
                {kindLabel(event.kind)}
              </span>
              <span className="text-[15px] leading-7">{eventDetail(event)}</span>
            </li>
          ))}
        </ol>
        {showLaterNote ? (
          <p className="text-[15px] leading-7">6か月より後の成果はない</p>
        ) : null}
      </Section>

      <Section id="candidates-heading" title="候補" className="lg:col-start-2">
        {snapshot.candidates.length === 0 ? (
          <p className="text-[15px] leading-7">まだない</p>
        ) : (
          <ol className="flex flex-col gap-2">
            {snapshot.candidates.map((candidate) => (
              <li
                key={candidate.id}
                className="flex flex-col gap-1 border-b border-line py-2 sm:flex-row sm:items-baseline sm:gap-4"
              >
                <span className="w-28 shrink-0 text-[13px] font-semibold tabular-nums">
                  {dateLabelForMonth(candidate.recordedMonth)}
                </span>
                <span className="w-16 shrink-0 text-[13px] font-bold">候補</span>
                <span className="text-[15px] leading-7">
                  {candidate.participantId}
                  　行動と確認成果の関係候補
                </span>
              </li>
            ))}
          </ol>
        )}
      </Section>

      <Section id="auto-heading" title="現行ルールの自動処理" className="lg:col-start-2">
        <p className="text-[13px] font-semibold leading-6">ルールベースのモック</p>
        {hasPipeline ? (
          <>
            <ol className="flex flex-col gap-2">
              {snapshot.evaluation.participants.map((participant) => {
                const late = participant.lines.find((line) => line.phase === "late");
                const early = participant.lines.find((line) => line.phase === "early");
                return (
                  <li
                    key={participant.participantId}
                    className="flex flex-col gap-1 border-b border-line py-2"
                  >
                    <span className="text-[15px] font-semibold leading-7">
                      {participant.participantId}
                    </span>
                    <span className="text-[15px] leading-7">
                      初期　{early ? yen(early.paidAmount) : "まだない"}　
                      {early ? ledgerStatusLabel(early.status) : ""}
                    </span>
                    <span className="text-[15px] leading-7">
                      後期　{lateLineLabel(late)}　
                      {late ? ledgerStatusLabel(late.status) : ""}
                    </span>
                    <span className="text-[15px] font-semibold leading-7 tabular-nums">
                      確定分の純便益　{yen(participant.netUtility)}
                    </span>
                  </li>
                );
              })}
            </ol>
            {evidenceHints.length > 0 ? (
              <ul className="flex flex-col gap-2">
                {evidenceHints.map((hint) => (
                  <li key={hint.participantId} className="text-[13px] font-semibold leading-6">
                    {hint.participantId}　{hint.hint}
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        ) : (
          <p className="text-[15px] leading-7">成果の確認前は、後期は未確認です。</p>
        )}
      </Section>

      <Section id="governance-heading" title="提案と投票" className="order-first mx-auto w-full max-w-[420px] rounded-[2rem] border-[6px] border-[#24343D] bg-card p-4 shadow-lg lg:order-none lg:col-start-1 lg:row-start-1 lg:row-span-6">
        <div aria-hidden="true" className="mx-auto h-1.5 w-16 rounded-full bg-[#24343D]" />
        <p className="text-[15px] leading-7">制度を変える案を出し、全員の投票結果を確認できます。投票する人は提案時点の在籍者で固定します。投票が終わるまで、今の金額は変わりません。</p>
        <div className="grid gap-3 rounded border border-line bg-select-bg p-4 sm:grid-cols-3" aria-label="現在の投票状況">
          <p className="text-[15px] leading-7"><span className="block text-[13px] font-semibold">対象の人</span>{activeVoters.length}人</p>
          <p className="text-[15px] leading-7"><span className="block text-[13px] font-semibold">初期の割合</span>{earlyPermilleAt(governance.editions, asOf) / 10}%</p>
          <p className="text-[15px] leading-7"><span className="block text-[13px] font-semibold">現時点の比較</span>{yen(governanceResult.compareNetUtilityBA)}</p>
        </div>
        {reviewProposal ? (
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            <h3 className="text-base font-bold">提案の内容を確認</h3>
            <p className="text-[15px] leading-7">{reviewProposal.target}：{reviewProposal.reason}</p>
            {reviewProposal.kind === "policy-change" ? <div className="grid grid-cols-2 gap-2" aria-label="制度変更の前後"><p className="border border-line bg-card p-3 text-[15px]">現在<br /><strong>初期30%</strong></p><p className="border border-line bg-select-bg p-3 text-[15px]">提案<br /><strong>初期100%</strong></p></div> : <p className="text-[15px] leading-7">対象の記録と理由を確認します。可決しても、この案だけで金額は変わりません。</p>}
            <p className="text-[13px] leading-6">いまの記録：{snapshot.events.length}件　確認できた候補：{snapshot.candidates.length}件</p>
            <button type="button" onClick={() => { setGovernance(prepareForVote(governance, reviewProposal.id)); setGovernanceFeedback("議案を確認しました。投票できます。"); }} className="min-h-11 w-fit border border-link bg-select-bg px-4 font-semibold text-link">内容を確認して議決へ進む</button>
          </div>
        ) : !currentProposal ? (
          <form className="flex flex-col gap-3 border-t border-line pt-4" onSubmit={(event) => { event.preventDefault(); handleCreateProposal(); }}>
            <label className="flex flex-col gap-2 text-[15px] leading-7">提案の種類
              <select className="min-h-11 border border-line bg-card px-3 text-text" value={proposalKind} onChange={(event) => setProposalKind(event.target.value as ProposalKind)}>
                <option value="policy-change">初期の分配割合を100%にする</option>
                <option value="late-review">後から確認された成果を見直す</option>
              </select>
            </label>
            <p className="text-[13px] leading-6">{proposalKind === "policy-change" ? "可決した場合、投票の次の時点から適用します。すでに確定した支払いは変わりません。" : "この案は記録の確認を始めます。金額や投票の重みは変えません。"}</p>
            <label className="flex flex-col gap-2 text-[15px] leading-7">提案する理由
              <textarea className="min-h-20 border border-line bg-card px-3 py-2 text-text" value={proposalReason} onChange={(event) => setProposalReason(event.target.value)} placeholder="何を確かめたいか書いてください" />
            </label>
            <button type="submit" disabled={!proposalReason.trim()} className="min-h-11 w-fit border border-link bg-select-bg px-4 font-semibold text-link disabled:border-line disabled:bg-card disabled:text-text">議案を登録して確認する</button>
          </form>
        ) : (
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            <h3 className="text-base font-bold">投票する案</h3>
            <p className="text-[15px] leading-7">{currentProposal.target}：{currentProposal.reason}</p>
            <p className="text-[13px] leading-6">体験用の可決条件：提案時点の在籍者の過半数が賛成</p>
            <div className="grid grid-cols-3 gap-2" aria-label="投票の集計">
              <p className="border border-line bg-card p-2 text-center text-[13px]">賛成<strong className="block text-xl tabular-nums">{yesVotes}</strong></p>
              <p className="border border-line bg-card p-2 text-center text-[13px]">反対<strong className="block text-xl tabular-nums">{noVotes}</strong></p>
              <p className="border border-line bg-card p-2 text-center text-[13px]">未投票<strong className="block text-xl tabular-nums">{remainingVotes}</strong></p>
            </div>
            <div aria-hidden="true" className="flex h-3 overflow-hidden rounded bg-line">
              <span className="bg-link" style={{ width: `${activeVoters.length ? (yesVotes / activeVoters.length) * 100 : 0}%` }} />
              <span className="bg-[#A3432B]" style={{ width: `${activeVoters.length ? (noVotes / activeVoters.length) * 100 : 0}%` }} />
            </div>
            <ol className="grid gap-2 sm:grid-cols-2" aria-label="投票済みの人">
              {activeVoters.map((participant) => {
                const ballot = governance.ballots.find((item) => item.proposalId === currentProposal.id && item.participantId === participant.id);
                return <li key={participant.id} className="border border-line bg-card px-3 py-2 text-[15px]">{participant.id}　{ballot ? (ballot.stance === "yes" ? "賛成" : "反対") : "未投票"}</li>;
              })}
            </ol>
            <div className="border-t border-line pt-3">
              <p className="text-[13px] font-semibold leading-6">参考：確認成果（票の強さには使いません）</p>
              {snapshot.weightInputs.length ? <ul className="grid gap-1 text-[13px] sm:grid-cols-2">{snapshot.weightInputs.map((row) => <li key={`${row.participantId}-${row.outcomeId}`}>{row.participantId}　{weightOutcomeLabel(row.outcomePoints)}</li>)}</ul> : <p className="text-[13px] leading-6">まだ確認されていません。</p>}
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="flex flex-col gap-2 text-[15px]">意思
                <select className="min-h-11 border border-line bg-card px-3 text-text" value={stance} onChange={(event) => setStance(event.target.value as "yes" | "no")}><option value="yes">賛成</option><option value="no">反対</option></select>
              </label>
              <button type="button" disabled={!voterId} onClick={handleVote} className="min-h-11 self-end border border-link bg-select-bg px-4 font-semibold text-link disabled:border-line disabled:bg-card disabled:text-text">この内容で投票する</button>
            </div>
          </div>
        )}
        {currentDecision ? <p className="border-l-4 border-link bg-select-bg p-3 text-[15px] font-bold" role="status">前回の結果：{currentDecision.passed ? "可決" : "否決"}　賛成 {currentDecision.yes}人／反対 {currentDecision.no}人</p> : null}
        {governanceFeedback ? <p className="text-[15px] font-semibold leading-7" role="status">{governanceFeedback}</p> : null}
      </Section>

      <Section id="appeals-heading" title="妥当性への異議" className="lg:col-start-2">
        {snapshot.appeals.length === 0 ? (
          <p className="text-[15px] leading-7">まだない</p>
        ) : (
          <ol className="flex flex-col gap-2">
            {snapshot.appeals.map((appeal) => (
              <li key={appeal.id} className="border-b border-line py-2 text-[15px] leading-7">
                {appeal.participantId}　{appeal.reason}
              </li>
            ))}
          </ol>
        )}

        {hasPipeline ? (
          <form
            className="flex flex-col gap-3 border-t border-line pt-4"
            aria-labelledby="appeals-heading"
            onSubmit={(event) => {
              event.preventDefault();
              handleAppealSubmit();
            }}
          >
            <p className="text-[15px] font-semibold leading-7">異議を出す</p>
            <label className="flex flex-col gap-2 text-[15px] leading-7">
              対象
              <select
                className="min-h-11 border border-line bg-card px-3 py-2 text-[15px] text-text"
                value={appealTargetKey}
                onChange={(event) => setAppealTargetKey(event.target.value)}
              >
                <option value="">選択してください</option>
                {appealTargets.map((target) => (
                  <option key={target.key} value={target.key}>
                    {target.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-[15px] leading-7">
              理由
              <textarea
                className="min-h-24 border border-line bg-card px-3 py-2 text-[15px] leading-7 text-text"
                value={appealReason}
                onChange={(event) => setAppealReason(event.target.value)}
                placeholder="確認したい前提を書く"
              />
            </label>
            <button
              type="submit"
              disabled={!canSubmitAppeal}
              className={`min-h-11 w-fit border px-4 py-2 text-[15px] font-semibold ${
                canSubmitAppeal
                  ? "border-link bg-select-bg text-link"
                  : "border-line bg-card text-text"
              }`}
              style={canSubmitAppeal ? { color: "#005445" } : { color: "#18232B" }}
            >
              {canSubmitAppeal ? "記録する" : "対象と理由が必要"}
            </button>
            {appealFeedback ? (
              <p
                className="text-[15px] font-semibold leading-7 text-link"
                style={{ color: "#005445" }}
                role="status"
              >
                {appealFeedback}
              </p>
            ) : null}
          </form>
        ) : null}
      </Section>

      <Section id="weight-heading" title="次の判断の重みの入力" className="lg:col-start-2">
        {snapshot.weightInputs.length === 0 ? (
          <p className="text-[15px] leading-7">まだない</p>
        ) : (
          <ol className="flex flex-col gap-2">
            {snapshot.weightInputs.map((row) => (
              <li
                key={`${row.participantId}-${row.outcomeId}`}
                className="flex flex-col gap-1 border-b border-line py-2 text-[15px] leading-7"
              >
                <span className="font-semibold">{row.participantId}</span>
                <span>
                  {weightOutcomeLabel(row.outcomePoints)}
                  　異議{" "}
                  {row.appealIds.length === 0 ? "まだない" : row.appealIds.join("、")}
                </span>
              </li>
            ))}
          </ol>
        )}
      </Section>
      </div>
    </main>
  );
}
