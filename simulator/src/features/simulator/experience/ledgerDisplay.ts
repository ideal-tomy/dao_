import { paymentLabels } from "@/features/simulator/labels";
import type { LedgerLine } from "@/domain";
import { PERMILLE_FULL } from "@/domain";

export function hasLatePhase(earlyPermille: number): boolean {
  return earlyPermille < PERMILLE_FULL;
}

export function lateCellLabel(line: LedgerLine | undefined): string {
  if (!line) {
    return "—";
  }
  if (line.status === "pending") {
    return paymentLabels.pending;
  }
  if (line.status === "unallocated") {
    return paymentLabels.unallocated;
  }
  if (line.status === "settled" && line.paidAmount === 0) {
    return "0円";
  }
  return `${line.paidAmount}`;
}