import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate } from "../src/engine/evaluate.ts";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";
import { scenarioToEvaluationInput } from "../src/scenarios/toEvaluationInput.ts";

test("proxy cap 60 at asOf 6 early 100% matches 08 mock B−A 200", () => {
  const scenario = loadSkillTransferScenario();
  const result = evaluate(
    scenarioToEvaluationInput(scenario, {
      asOf: 6,
      earlyPermille: 1000,
      proxyPointsCap: 60,
    }),
  );
  assert.equal(result.compareNetUtilityBA, 200);
});