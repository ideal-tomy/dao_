/** 1000 parts per thousand represents the full share (100%). */
export const PERMILLE_FULL = 1000;

export function earlyPermilleFromShare(share: number): number {
  if (!Number.isFinite(share)) throw new Error("割合は数値で指定してください。");
  return Math.max(0, Math.min(PERMILLE_FULL, Math.round(share * PERMILLE_FULL)));
}
