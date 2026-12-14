import type { AsOfMonth } from "@/domain";

const BASE_LABELS: Record<number, string> = {
  0: "2026/04/01",
  1: "2026/05/01",
  6: "2026/10/01",
  12: "2027/04/01",
  36: "2029/04/01",
};

export function asOfToDateLabel(asOf: AsOfMonth): string {
  if (BASE_LABELS[asOf]) {
    return BASE_LABELS[asOf];
  }
  if (asOf > 0 && asOf < 6) {
    const day = String(4 + asOf).padStart(2, "0");
    return `2026/${day}/01`;
  }
  return `${asOf}か月後`;
}

export const ASOF_SEGMENT_OPTIONS = [
  { value: 0, label: "当日" },
  { value: 1, label: "1か月" },
  { value: 6, label: "6か月" },
] as const;

export const ASOF_EXTENDED_OPTIONS = [
  { value: 12, label: "1年" },
  { value: 36, label: "3年" },
] as const;