/** ソース静査用。実ブラウザの computed style は verification-notes の手順で別途確認する。 */

const FORBIDDEN_LITERAL_PATTERNS = [
  /#525252/i,
  /#6b7280/i,
  /#64748b/i,
  /#94a3b8/i,
  /text-muted/i,
  /text-opacity-/i,
  /disabled:opacity-/i,
  /\bopacity:\s*0\./i,
  /color:\s*[^;]*rgba\([^)]*,\s*0\./i,
];

export function auditTextColorSource(source: string): string[] {
  const violations: string[] = [];
  for (const pattern of FORBIDDEN_LITERAL_PATTERNS) {
    if (pattern.test(source)) {
      violations.push(pattern.source);
    }
  }
  return violations;
}

export const TEXT_COLOR_FIXTURES = {
  badLightGray: ".label { color: #6b7280; }",
  badParentOpacity: ".wrap { opacity: 0.5; } .wrap span { color: #18232b; }",
  badTextOpacity: ".hint { color: rgba(24, 35, 43, 0.55); }",
  goodTextToken: ".body { color: var(--text); }",
  goodPlaceholder: "input::placeholder { color: var(--text); opacity: 1; }",
  goodDisabled: "input:disabled { color: var(--text); opacity: 1; }",
  goodDanger: ".err { color: var(--danger); }",
  goodLink: "a { color: var(--link); }",
} as const;