export type PolicyVersion = {
  id: string;
  parentId: string | null;
  /** 画面表示用の適用日（例 2026/10/01） */
  appliedAtLabel: string;
  earlyPermille: number;
  proxyPointsCap: number | null;
  ratePerPoint: number;
  poolBudget: number;
  /** 保存時の案名 */
  sourceProposalTitle: string;
};

export type PolicyRuleParams = {
  earlyPermille: number;
  proxyPointsCap: number | null;
  ratePerPoint: number;
  poolBudget: number;
};

export function diffPolicyVersions(
  from: PolicyRuleParams,
  to: PolicyRuleParams,
): string[] {
  const lines: string[] = [];
  if (from.earlyPermille !== to.earlyPermille) {
    lines.push(
      `活動の割合 ${from.earlyPermille / 10}% → ${to.earlyPermille / 10}%`,
    );
  }
  const capLabel = (c: number | null) =>
    c === null ? "なし" : `${c}点`;
  if (from.proxyPointsCap !== to.proxyPointsCap) {
    lines.push(
      `活動の点数の上限 ${capLabel(from.proxyPointsCap)} → ${capLabel(to.proxyPointsCap)}`,
    );
  }
  if (from.ratePerPoint !== to.ratePerPoint) {
    lines.push(`1点あたりの金額（円） ${from.ratePerPoint} → ${to.ratePerPoint}`);
  }
  if (from.poolBudget !== to.poolBudget) {
    lines.push(`予算（円） ${from.poolBudget} → ${to.poolBudget}`);
  }
  if (lines.length === 0) {
    lines.push("設定に変更はありません");
  }
  return lines;
}

export function nextPolicyVersionId(existing: PolicyVersion[]): string {
  const n = existing.length + 1;
  return `rule-v${n}`;
}