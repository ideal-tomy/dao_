"use client";

import { paymentLabels } from "@/features/simulator/labels";
import type { LedgerLine, LedgerStatus } from "@/domain";
import { formatYen } from "../experience/format";
import { lateCellLabel } from "../experience/ledgerDisplay";
import { useResearch } from "./ResearchProvider";

const STATUS_SECTIONS: {
  status: LedgerStatus;
  title: string;
  bgClass: string;
}[] = [
  { status: "settled", title: paymentLabels.settled, bgClass: "bg-settled-bg" },
  { status: "pending", title: paymentLabels.pending, bgClass: "bg-pending-bg" },
  { status: "unallocated", title: paymentLabels.unallocated, bgClass: "bg-short-bg" },
];

function lineDescription(line: LedgerLine): string {
  if (line.status === "pending") {
    return paymentLabels.pending;
  }
  if (line.status === "unallocated") {
    return line.scheduledAmount
      ? `予定 ${formatYen(line.scheduledAmount)} · ${paymentLabels.unallocated}`
      : paymentLabels.unallocated;
  }
  if (line.phase === "late" && line.paidAmount === 0 && line.status === "settled") {
    return "0円";
  }
  if (line.status === "settled") {
    return formatYen(line.paidAmount);
  }
  return lateCellLabel(line);
}

export function ResearchLedger() {
  const { stagedResult } = useResearch();

  const allLines = stagedResult.participants.flatMap((p) =>
    p.lines.map((line) => ({ ...line, role: p.role })),
  );

  return (
    <div className="space-y-4">
      {STATUS_SECTIONS.map((section) => {
        const rows = allLines.filter((l) => l.status === section.status);
        return (
          <section
            key={section.status}
            className={`rounded-md border border-line p-3 ${section.bgClass}`}
            aria-labelledby={`ledger-${section.status}`}
          >
            <h2
              id={`ledger-${section.status}`}
              className="text-[14px] font-bold text-text"
            >
              {section.title}
              <span className="ml-2 tabular-nums text-[12px] font-semibold">
                {rows.length}件
              </span>
            </h2>
            {rows.length === 0 ? (
              <p className="mt-2 text-[12px] font-semibold text-text">
                該当する報酬はありません。
              </p>
            ) : (
              <ul className="mt-2 space-y-2 text-[13px]">
                {rows.map((line, index) => (
                  <li
                    key={`${line.participantId}-${line.phase}-${index}`}
                    className="rounded border border-line bg-card px-3 py-2"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-bold text-text">
                        {line.participantId} ·{" "}
                        {line.phase === "early" ? "活動分" : "成果分"}
                      </span>
                      <span className="font-bold tabular-nums text-text">
                        {lineDescription(line)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
      <p className="text-[12px] font-semibold text-text">
        差引額は支払済みの報酬から活動費を引いた金額です。予算が不足した場合、その回の報酬は全員が未配分になります。
      </p>
    </div>
  );
}