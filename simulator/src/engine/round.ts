/** 非負の四捨五入。（numerator + 500) / 1000 の切り捨て */
export function roundPermille(
  rate: number,
  permille: number,
  points: number,
): number {
  const numerator = rate * permille * points;
  if (numerator <= 0) {
    return 0;
  }
  return Math.floor((numerator + 500) / 1000);
}