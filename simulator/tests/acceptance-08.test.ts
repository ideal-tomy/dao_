/**
 * 08「試験」節のうち、エンジン単体で固定できる項目を断言する。
 * 提案モックと書き出しの検査は、旧画面と一緒に archive へ移した。
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate } from "../src/engine/evaluate.ts";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";
import { applyDataVariant } from "../src/scenarios/variants.ts";
import { scenarioToEvaluationInput } from "../src/scenarios/toEvaluationInput.ts";

const scenario = loadSkillTransferScenario();

test("08: asOf 0/1 does not expose future O values on late lines", () => {
  for (const asOf of [0, 1]) {
    const result = evaluate(
      scenarioToEvaluationInput(scenario, { asOf, earlyPermille: 300 }),
    );
    for (const p of result.participants) {
      for (const line of p.lines) {
        if (line.phase === "late" && line.outcomePoints !== undefined) {
          assert.fail(`future O leaked at asOf ${asOf}`);
        }
      }
    }
  }
});

test("08: pending late excluded from net utility", () => {
  const at0 = evaluate(
    scenarioToEvaluationInput(scenario, { asOf: 0, earlyPermille: 300 }),
  );
  const b = at0.participants.find((p) => p.participantId === "B")!;
  const early = b.lines.find((l) => l.phase === "early")!.paidAmount;
  assert.equal(b.netUtility, early - b.actionCost);
});

test("08: failure variants B−A at asOf 6 early 30%", () => {
  const run = (variant: "baseline" | "a-outcome-35" | "b-outcome-40") =>
    evaluate(
      scenarioToEvaluationInput(applyDataVariant(scenario, variant), {
        asOf: 6,
        earlyPermille: 300,
      }),
    ).compareNetUtilityBA;

  assert.equal(run("baseline"), -325);
  assert.equal(run("a-outcome-35"), 60);
  assert.equal(run("b-outcome-40"), -115);
});
