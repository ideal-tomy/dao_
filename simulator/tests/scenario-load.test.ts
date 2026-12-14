import assert from "node:assert/strict";
import { test } from "node:test";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";

test("parent skill-transfer JSON loads with MVP constants", () => {
  const scenario = loadSkillTransferScenario();

  assert.equal(scenario.scenarioId, "skill-transfer-01");
  assert.equal(scenario.synthetic, true);
  assert.equal(scenario.participants.length, 5);
  assert.equal(scenario.ratePerPoint, 10);
  assert.equal(scenario.poolBudget, 5000);
  assert.equal(scenario.outcomeObservationMonth, 6);
  assert.equal(scenario.observations.length, 5);
  assert.equal(scenario.researchOnly.excludeFromEvaluationInputs, true);
});
