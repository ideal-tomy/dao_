import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate } from "../src/engine/evaluate.ts";
import { applyDataVariant } from "../src/scenarios/variants.ts";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";
import { scenarioToEvaluationInput } from "../src/scenarios/index.ts";

const base = loadSkillTransferScenario();

function runVariant(
  variant: "baseline" | "a-outcome-35" | "b-outcome-40",
  stripResearch = false,
) {
  let scenario = applyDataVariant(base, variant);
  if (stripResearch) {
    scenario = {
      ...scenario,
      researchOnly: {
        strategyLabels: {},
        excludeFromEvaluationInputs: true,
      },
    };
  }
  return evaluate(
    scenarioToEvaluationInput(scenario, { asOf: 6, earlyPermille: 300 }),
  );
}

test("failure variants at asOf 6 early 30% match 08", () => {
  const baseline = runVariant("baseline");
  assert.equal(baseline.compareNetUtilityBA, -325);

  const a35 = runVariant("a-outcome-35");
  assert.equal(a35.compareNetUtilityBA, 60);
  assert.equal(
    a35.participants.find((p) => p.participantId === "A")!.netUtility,
    195,
  );
  assert.equal(
    a35.participants.find((p) => p.participantId === "B")!.netUtility,
    255,
  );

  const b40 = runVariant("b-outcome-40");
  assert.equal(b40.compareNetUtilityBA, -115);
  assert.equal(
    b40.participants.find((p) => p.participantId === "B")!.netUtility,
    465,
  );
  assert.equal(
    b40.participants.find((p) => p.participantId === "A")!.netUtility,
    580,
  );
});

test("research labels do not change ledger", () => {
  const withResearch = runVariant("baseline", false);
  const stripped = runVariant("baseline", true);
  assert.deepEqual(withResearch, stripped);
});