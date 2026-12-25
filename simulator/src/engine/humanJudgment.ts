/** 人が扱う範囲。毎件の採点は含めない。 */
export const HUMAN_JUDGMENT_SCOPES = [
  "validity-appeal",
  "policy-change",
  "sanction",
] as const;

export type HumanJudgmentScope = (typeof HUMAN_JUDGMENT_SCOPES)[number];

export function isHumanJudgmentScope(value: string): value is HumanJudgmentScope {
  return (HUMAN_JUDGMENT_SCOPES as readonly string[]).includes(value);
}