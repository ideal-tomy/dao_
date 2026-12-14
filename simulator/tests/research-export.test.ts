import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate } from "../src/engine/evaluate.ts";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";
import { scenarioToEvaluationInput } from "../src/scenarios/toEvaluationInput.ts";
import { applyDataVariant } from "../src/scenarios/variants.ts";
import {
  assertExportSnapshotClean,
  buildExportSnapshot,
  parseImportSnapshot,
} from "../src/features/simulator/research/storage.ts";

test("export JSON excludes research labels and xi", () => {
  const scenario = applyDataVariant(loadSkillTransferScenario(), "baseline");
  const result = evaluate(
    scenarioToEvaluationInput(scenario, { asOf: 6, earlyPermille: 300 }),
  );
  const snapshot = buildExportSnapshot(scenario, "baseline", result, {
    ruleVersionId: "rule-v1",
    parentRuleVersionId: null,
    proxyPointsCap: null,
  });
  const json = JSON.stringify(snapshot);
  assertExportSnapshotClean(json);
  assert.equal(snapshot.seed, null);
  assert.ok(!json.includes("strategyLabels"));
  assert.ok(!json.includes("researchOnly"));
});

test("import snapshot round-trip keeps evaluation numbers", () => {
  const scenario = loadSkillTransferScenario();
  const result = evaluate(
    scenarioToEvaluationInput(scenario, { asOf: 6, earlyPermille: 300 }),
  );
  const snapshot = buildExportSnapshot(scenario, "baseline", result, {
    ruleVersionId: "rule-v1",
    parentRuleVersionId: null,
    proxyPointsCap: null,
  });
  const loaded = parseImportSnapshot(JSON.stringify(snapshot));
  const replay = evaluate(
    scenarioToEvaluationInput(
      { ...scenario, participants: loaded.participants, observations: loaded.observations },
      {
        asOf: loaded.asOf,
        earlyPermille: loaded.earlyPermille,
        ratePerPoint: loaded.ratePerPoint,
        poolBudget: loaded.poolBudget,
        proxyPointsCap: loaded.proxyPointsCap,
      },
    ),
  );
  assert.equal(replay.compareNetUtilityBA, loaded.evaluation.compareNetUtilityBA);
  assert.equal(replay.poolRemaining, loaded.evaluation.poolRemaining);
});