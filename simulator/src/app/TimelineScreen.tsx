"use client";

import type { PolicyParams, TimelineEvent, ValidityAppeal } from "@/domain";
import {
  appealTargetsFromPipeline,
  SKILL_TRANSFER_EVIDENCE_HINTS,
  submitAppeal,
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
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      className="flex flex-col gap-3 rounded border border-line bg-card p-4 sm:p-5"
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
    setAppealReason("");
    setAppealTargetKey("");
    const afterSnapshot = buildTimelineSnapshots(events, [asOf], policy, next)[0]!;
    setAppealFeedback(
      afterSnapshot.evaluation.compareNetUtilityBA === beforeCompare
        ? "異議を記録しました。確定分の純便益は変わりません。"
        : "異議を記録しました。",
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 text-text sm:px-6">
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

      <Section id="records-heading" title="記録">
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

      <Section id="candidates-heading" title="候補">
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

      <Section id="auto-heading" title="現行ルールの自動処理">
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

      <Section id="appeals-heading" title="妥当性への異議">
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

      <Section id="weight-heading" title="次の判断の重みの入力">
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
    </main>
  );
}