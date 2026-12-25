import type { ValidityAppeal } from "@/domain";
import {
  earlyPermilleAt,
  evaluateGovernance,
  futureCoefficientStatusLabel,
  SKILL_TRANSFER_EVIDENCE_HINTS,
  type GovernanceState,
  type Proposal,
} from "@/engine";
import type { ReactNode } from "react";
import { AS_OF_OPTIONS, dateLabelForMonth } from "./asOfOptions";
import type { TimelineSnapshot } from "./buildSnapshots";
import { CoefficientMark, NetBar, SplitMeter, VotePie } from "./MeasureCharts";
import {
  coefficientLabel,
  eventDetail,
  kindLabel,
  lateLineLabel,
  ledgerStatusLabel,
  weightOutcomeLabel,
  yen,
} from "./screenFormat";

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
      className={`flex flex-col gap-2 rounded border border-line bg-card p-3 sm:p-4 ${className ?? ""}`}
      aria-labelledby={id}
    >
      <h2 id={id} className="text-base font-bold [word-break:keep-all]">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function AdminPanel({
  snapshot,
  governance,
  asOf,
  showLaterNote,
  hasPipeline,
  evidenceHints,
  governanceResult,
  currentProposal,
  yesVotes,
  noVotes,
  remainingVotes,
  className,
}: {
  snapshot: TimelineSnapshot;
  governance: GovernanceState;
  asOf: number;
  showLaterNote: boolean;
  hasPipeline: boolean;
  evidenceHints: typeof SKILL_TRANSFER_EVIDENCE_HINTS;
  governanceResult: ReturnType<typeof evaluateGovernance>;
  currentProposal: Proposal | undefined;
  yesVotes: number;
  noVotes: number;
  remainingVotes: number;
  className?: string;
}) {
  const earlyPercent = earlyPermilleAt(governance.editions, asOf) / 10;
  const currentStep = AS_OF_OPTIONS.find((item) => item.asOf === asOf);
  const pendingLate = governanceResult.participants.filter((participant) => {
    const late = participant.lines.find((line) => line.phase === "late");
    return late?.status === "pending";
  }).length;
  const pool = governanceResult.policy.poolBudget;
  const paid = Math.max(0, pool - governanceResult.poolRemaining);
  const netMax = Math.max(
    1,
    ...governanceResult.participants.map((participant) => Math.abs(participant.netUtility)),
  );
  const latestDecision = governance.decisions.at(-1);
  const pieYes = currentProposal ? yesVotes : (latestDecision?.yes ?? 0);
  const pieNo = currentProposal ? noVotes : (latestDecision?.no ?? 0);
  const pieRemain = currentProposal ? remainingVotes : 0;
  const pieActive = currentProposal !== undefined || latestDecision !== undefined;

  return (
    <div className={`grid items-start gap-3 xl:grid-cols-2 ${className ?? ""}`}>
      <Section id="management-heading" title="運営画面" className="xl:col-span-2">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[13px] leading-6">プロジェクト概要</p>
            <h3 className="font-mincho text-[1.75rem] font-bold leading-tight [word-break:keep-all]">
              技能継承
            </h3>
          </div>
          <p className="text-[13px] leading-6">
            いまの時点　{currentStep?.label ?? `${asOf}か月`}　{currentStep?.dateLabel}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex min-w-[16rem] flex-1 flex-col gap-2">
            <p className="text-[13px] font-semibold leading-5">BとAの純便益差</p>
            <p className="font-mincho text-5xl font-bold leading-none tabular-nums text-link">
              {yen(governanceResult.compareNetUtilityBA)}
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              <p className="text-[13px] font-semibold leading-5">
                いまの初期割合
                <strong className="mt-0.5 block text-2xl font-bold tabular-nums">{earlyPercent}%</strong>
              </p>
              <p className="text-[13px] font-semibold leading-5">
                原資の残り
                <strong className="mt-0.5 block text-2xl font-bold tabular-nums">
                  {yen(governanceResult.poolRemaining)}
                </strong>
              </p>
              <p className="text-[13px] font-semibold leading-5">
                投票の残り
                <strong className="mt-0.5 block text-2xl font-bold tabular-nums">
                  {currentProposal ? `${remainingVotes}人` : "議案なし"}
                </strong>
              </p>
            </div>
            <SplitMeter paid={paid} total={pool} />
            <p className="text-[13px] leading-6">
              支払済み {yen(paid)}　原資 {yen(pool)}　活動ログ {snapshot.events.length}件
            </p>
          </div>
          <div className="flex min-w-[16rem] flex-1 items-center justify-between gap-4">
            <div className="flex flex-col gap-2">
              <p className="text-[13px] font-semibold leading-6">議決</p>
              <p className="text-[15px] font-bold leading-6 [word-break:keep-all]">
                {currentProposal
                  ? currentProposal.target
                  : latestDecision
                    ? `${latestDecision.passed ? "可決" : "否決"}　${latestDecision.proposal.target}`
                    : "提案はまだありません。"}
              </p>
              <div className="grid grid-cols-3 gap-2" aria-label="投票の集計">
                <p className="text-[13px] font-semibold">
                  賛成
                  <strong
                    className={`block tabular-nums text-link ${
                      pieActive ? "text-2xl" : "whitespace-nowrap text-[15px]"
                    }`}
                  >
                    {pieActive ? pieYes : "まだない"}
                  </strong>
                </p>
                <p className="text-[13px] font-semibold">
                  反対
                  <strong
                    className={`block tabular-nums text-danger ${
                      pieActive ? "text-2xl" : "whitespace-nowrap text-[15px]"
                    }`}
                  >
                    {pieActive ? pieNo : "まだない"}
                  </strong>
                </p>
                <p className="text-[13px] font-semibold">
                  残り
                  <strong
                    className={`block tabular-nums ${
                      currentProposal ? "text-2xl" : "whitespace-nowrap text-[15px]"
                    }`}
                  >
                    {currentProposal ? pieRemain : "まだない"}
                  </strong>
                </p>
              </div>
            </div>
            <VotePie yes={pieYes} no={pieNo} remaining={pieRemain} active={pieActive} />
          </div>
        </div>
        <div>
          <p className="text-[13px] font-semibold leading-6">時点の流れ</p>
          <ol className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5" aria-label="時点の流れ">
            {AS_OF_OPTIONS.map((item, index) => {
              const reached = asOf >= item.asOf;
              return (
                <li
                  key={item.asOf}
                  className={`rounded border px-2 py-1.5 text-[13px] leading-5 ${
                    reached ? "border-link bg-select-bg" : "border-line bg-card"
                  }`}
                >
                  <span className="font-semibold">
                    {index + 1}　{item.label}
                  </span>
                  <span className="block">{reached ? "見えている" : "まだない"}</span>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[13px] font-semibold leading-6">
          <p className="flex items-center gap-2">
            <span className="inline-block size-3 rounded-full bg-link" aria-hidden="true" />
            賛成
          </p>
          <p className="flex items-center gap-2">
            <span className="inline-block size-3 rounded-full bg-danger" aria-hidden="true" />
            反対
          </p>
          <p className="flex items-center gap-2">
            <span className="inline-block size-3 rounded-full border border-line bg-line" aria-hidden="true" />
            残り
          </p>
        </div>
        <ol className="flex flex-col gap-2">
          {governance.proposals.length === 0 ? (
            <li className="text-[15px] leading-6">提案はまだありません。</li>
          ) : (
            governance.proposals.map((proposal) => {
              const decision = governance.decisions.find(
                (item) => item.proposal.id === proposal.id,
              );
              const ballots = governance.ballots.filter(
                (item) => item.proposalId === proposal.id,
              );
              const passedPolicy =
                decision?.passed &&
                proposal.kind === "policy-change" &&
                proposal.earlyPermille === 1000;
              return (
                <li
                  key={proposal.id}
                  className="grid gap-1 border-b border-line py-2 text-[15px] sm:grid-cols-[1fr_auto]"
                >
                  <span className="font-semibold leading-6">
                    {proposal.target}　{proposal.reason}
                  </span>
                  <span className="leading-6">
                    {decision
                      ? `${decision.passed ? "可決" : "否決"}　賛成 ${decision.yes}／反対 ${decision.no}${passedPolicy ? "　次の時点から適用" : ""}`
                      : proposal.status === "pending"
                        ? "内容の確認待ち"
                        : `投票 ${ballots.length}人　投票中`}
                  </span>
                </li>
              );
            })
          )}
        </ol>
        {governance.log.length > 0 ? (
          <p className="border-t border-line pt-3 text-[15px] leading-6">
            直近の操作：{governance.log.at(-1)}
          </p>
        ) : null}
        <p className="text-[13px] leading-6">
          後期が未確認の人　{pendingLate === 0 ? "まだない" : `${pendingLate}人`}
        </p>
      </Section>

      <Section id="auto-heading" title="貢献の自動加算">
        <p className="text-[13px] font-semibold leading-6">ルールベースのモック</p>
        <p className="text-[13px] leading-6">左がマイナス、右がプラス。長さは確定分の純便益です。</p>
        <ol className="flex flex-col gap-2">
          {governanceResult.participants.map((participant) => {
            const late = participant.lines.find((line) => line.phase === "late");
            const early = participant.lines.find((line) => line.phase === "early");
            return (
              <li
                key={participant.participantId}
                className="flex flex-col gap-1 border-b border-line py-1.5"
              >
                <div className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-2">
                  <span className="text-[15px] font-semibold leading-6">
                    {participant.participantId}
                  </span>
                  <NetBar net={participant.netUtility} max={netMax} />
                  <span className="text-[15px] font-semibold leading-6 tabular-nums">
                    確定分の純便益　{yen(participant.netUtility)}
                  </span>
                </div>
                <span className="text-[15px] leading-6">
                  初期　{early ? yen(early.paidAmount) : "まだない"}　
                  {early ? ledgerStatusLabel(early.status) : ""}
                </span>
                <span className="text-[15px] leading-6">
                  後期　{lateLineLabel(late)}　
                  {late ? ledgerStatusLabel(late.status) : ""}
                </span>
              </li>
            );
          })}
        </ol>
        {hasPipeline ? (
          evidenceHints.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {evidenceHints.map((hint) => (
                <li key={hint.participantId} className="text-[13px] font-semibold leading-6">
                  {hint.participantId}　{hint.hint}
                </li>
              ))}
            </ul>
          ) : null
        ) : (
          <p className="text-[15px] leading-6">成果の確認前は、後期は未確認です。</p>
        )}
      </Section>

      <Section id="future-heading" title="将来係数">
        <p className="text-[13px] leading-6">
          体験用の変数です。円の支払とは別に、確認済みの貢献が次の期間へ残ります。
        </p>
        <div className="flex justify-between text-[13px] font-semibold tabular-nums">
          <span>0.900</span>
          <span>1.000</span>
          <span>1.100</span>
        </div>
        <ol className="flex flex-col gap-2">
          {snapshot.futureCoefficients.map((row) => (
            <li key={row.participantId} className="flex flex-col gap-1 border-b border-line py-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[15px] font-semibold">{row.participantId}</span>
                <span className="text-[15px] leading-6 tabular-nums">
                  {coefficientLabel(row.coefficientMilli)}　
                  {futureCoefficientStatusLabel(row.status)}
                </span>
              </div>
              <CoefficientMark coefficientMilli={row.coefficientMilli} />
            </li>
          ))}
        </ol>
      </Section>

      <Section id="activity-log-heading" title="活動ログ" className="xl:col-span-2">
        <p className="text-[13px] font-semibold leading-6">最近の活動</p>
        <ol className="grid gap-2 md:grid-cols-2">
          {snapshot.events.map((event) => (
            <li
              key={event.id}
              className="flex flex-col gap-0.5 rounded border border-line bg-band p-2"
            >
              <span className="text-[13px] font-semibold tabular-nums">
                {dateLabelForMonth(event.recordedMonth)}　{kindLabel(event.kind)}
              </span>
              <span className="text-[15px] leading-6">{eventDetail(event)}</span>
            </li>
          ))}
        </ol>
        {snapshot.candidates.length > 0 ? (
          <ol className="grid gap-2 border-t border-line pt-3 md:grid-cols-2">
            {snapshot.candidates.map((candidate) => (
              <li
                key={candidate.id}
                className="flex flex-col gap-0.5 rounded border border-line bg-card p-2"
              >
                <span className="text-[13px] font-semibold tabular-nums">
                  {dateLabelForMonth(candidate.recordedMonth)}　候補
                </span>
                <span className="text-[15px] leading-6">
                  {candidate.participantId}
                  　行動と確認成果の関係候補
                </span>
              </li>
            ))}
          </ol>
        ) : null}
        {showLaterNote ? (
          <p className="text-[15px] leading-6">6か月より後の成果はない</p>
        ) : null}
      </Section>

      <Section id="appeals-heading" title="妥当性への異議">
        {snapshot.appeals.length === 0 ? (
          <p className="text-[15px] leading-6">まだない</p>
        ) : (
          <ol className="flex flex-col gap-2">
            {snapshot.appeals.map((appeal: ValidityAppeal) => (
              <li key={appeal.id} className="border-b border-line py-2 text-[15px] leading-6">
                {appeal.participantId}　{appeal.reason}　記録済み
              </li>
            ))}
          </ol>
        )}
        <p className="text-[13px] leading-6">
          異議を出しても、貢献の自動加算と純便益差は変わりません。
        </p>
      </Section>

      <Section id="weight-heading" title="次の判断の重みの入力">
        <p className="text-[13px] leading-6">票の強さには使いません。票数の欄はありません。</p>
        {snapshot.weightInputs.length === 0 ? (
          <p className="text-[15px] leading-6">まだない</p>
        ) : (
          <ol className="flex flex-col gap-2">
            {snapshot.weightInputs.map((row) => (
              <li
                key={`${row.participantId}-${row.outcomeId}`}
                className="flex flex-col gap-1 border-b border-line py-2 text-[15px] leading-6"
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
  );
}
