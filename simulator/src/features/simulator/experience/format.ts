export function formatYen(amount: number): string {
  return `${amount.toLocaleString("ja-JP")}円`;
}

export function formatSignedYen(amount: number): string {
  const sign = amount > 0 ? "+" : "";
  return `${sign}${formatYen(amount)}`;
}

export function formatPermilleAsPercent(permille: number): string {
  return `${permille / 10}%`;
}