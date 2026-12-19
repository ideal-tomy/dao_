export const AS_OF_OPTIONS = [
  { asOf: 0, label: "当日", dateLabel: "2026/04/01" },
  { asOf: 1, label: "1か月", dateLabel: "2026/05/01" },
  { asOf: 6, label: "6か月", dateLabel: "2026/10/01" },
  { asOf: 12, label: "1年", dateLabel: "2027/04/01" },
  { asOf: 36, label: "3年", dateLabel: "2029/04/01" },
] as const;

export type AsOfOption = (typeof AS_OF_OPTIONS)[number];

export function dateLabelForMonth(month: number): string {
  const match = AS_OF_OPTIONS.find((option) => option.asOf === month);
  if (match) {
    return match.dateLabel;
  }
  return `${month}か月`;
}
