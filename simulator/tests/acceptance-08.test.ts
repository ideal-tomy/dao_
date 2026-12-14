/**
 * 08「試験」節のうち、単体で固定できる項目を一括で断言する。
 * ブラウザ操作は simulator/docs/verification-notes.md に記録する。
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { generateProposals } from "../src/assistant/generateProposals.ts";
import { buildProposalMockInput } from "../src/assistant/buildMockInput.ts";
import { evaluate } from "../src/engine/evaluate.ts";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";
import { applyDataVariant } from "../src/scenarios/variants.ts";
import { scenarioToEvaluationInput } from "../src/scenarios/toEvaluationInput.ts";
import { assertExportSnapshotClean, buildExportSnapshot } from "../src/features/simulator/research/storage.ts";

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

test("08: proposal four options use engine only", () => {
  const baseInput = scenarioToEvaluationInput(scenario, {
    asOf: 6,
    earlyPermille: 300,
  });
  const current = evaluate(baseInput);
  const mock = buildProposalMockInput({
    asOf: 6,
    earlyPermille: 300,
    proxyPointsCap: null,
    ratePerPoint: scenario.ratePerPoint,
    poolBudget: scenario.poolBudget,
    currentResult: current,
  });
  const out = generateProposals(mock, baseInput);
  assert.equal(out.options.length, 4);
  const cap60 = out.options.find((o) => o.id === "cap-60")!;
  const cap60Engine = evaluate(
    scenarioToEvaluationInput(scenario, {
      asOf: 6,
      earlyPermille: cap60.earlyPermille,
      proxyPointsCap: cap60.proxyPointsCap,
    }),
  );
  assert.equal(cap60.compareBA, cap60Engine.compareNetUtilityBA);
});

test("08: export JSON omits research labels and xi", () => {
  const result = evaluate(
    scenarioToEvaluationInput(scenario, { asOf: 6, earlyPermille: 300 }),
  );
  const json = JSON.stringify(
    buildExportSnapshot(scenario, "baseline", result, {
      ruleVersionId: "rule-v1",
      parentRuleVersionId: null,
      proxyPointsCap: null,
    }),
  );
  assertExportSnapshotClean(json);
});