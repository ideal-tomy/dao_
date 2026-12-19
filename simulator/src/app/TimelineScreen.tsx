"use client";

import { useMemo, useState } from "react";
import type { TimelineEvent } from "@/domain";
import { AS_OF_OPTIONS, dateLabelForMonth } from "./asOfOptions";

export type TimelineSnapshot = {
  asOf: number;
  events: TimelineEvent[];
};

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

export function TimelineScreen({ snapshots }: { snapshots: TimelineSnapshot[] }) {
  const [asOf, setAsOf] = useState(0);
  const snapshot = useMemo(
    () => snapshots.find((item) => item.asOf === asOf) ?? snapshots[0],
    [snapshots, asOf],
  );
  const option = AS_OF_OPTIONS.find((item) => item.asOf === asOf) ?? AS_OF_OPTIONS[0];
  const showLaterNote = asOf >= 12;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-8 text-text sm:px-6">
      <header className="flex flex-col gap-3">
        <p className="text-[15px] font-semibold">仮想データ　技能継承</p>
        <h1 className="font-mincho text-[2rem] font-bold leading-tight sm:text-[2.25rem]">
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
              aria-pressed={selected}
              onClick={() => setAsOf(item.asOf)}
              className={`min-h-11 min-w-16 border px-3 py-2 text-[15px] font-semibold text-text ${
                selected
                  ? "border-link bg-select-bg"
                  : "border-line bg-card"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      <section className="flex flex-col gap-3" aria-labelledby="records-heading">
        <h2 id="records-heading" className="text-lg font-bold">
          記録
        </h2>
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
      </section>
    </main>
  );
}
