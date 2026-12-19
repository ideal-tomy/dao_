import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate } from "../src/engine/evaluate.ts";
import {
  evaluateFromTimeline,
  evaluationInputFromTimeline,
} from "../src/engine/fromTimeline.ts";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";
import { scenarioToEvaluationInput } from "../src/scenarios/toEvaluationInput.ts";
import { scenarioToTimeline } from "../src/scenarios/toTimeline.ts";
import { applyDataVariant } from "../src/scenarios/variants.ts";
import type { PolicyParams } from "../src/domain/types.ts";

const scenario = loadSkillTransferScenario();
const events = scenarioToTimeline(scenario);

function policy(earlyPermille: number, poolBudget = scenario.poolBudget): PolicyParams {
  return {
    ratePerPoint: scenario.ratePerPoint,
    poolBudget,
    earlyPermille,
    outcomeObservationMonth: scenario.outcomeObservationMonth,
    proxyPointsCap: null,
  };
}

test("timeline-derived input hides later outcomes at asOf 0 and 1", () => {
  for (const asOf of [0, 1]) {
    const input = evaluationInputFromTimeline(events, asOf, policy(300));
    assert.deepEqual(input.observations, []);
    for (const value of [90, 10, 70, 0, 80]) {
      assert.equal(
        input.observations.some((o) => o.confirmedOutcomePoints === value),
        false,
      );
    }
  }
});

test("timeline evaluation matches the previous P/O path at each asOf", () => {
  for (const asOf of [0, 1, 6, 12, 36]) {
    for (const earlyPermille of [1000, 300]) {
      const fromRecords = evaluateFromTimeline(
        events,
        asOf,
        policy(earlyPermille),
      );
      const fromTable = evaluate(
        scenarioToEvaluationInput(scenario, { asOf, earlyPermille }),
      );
      assert.deepEqual(fromRecords, fromTable);
    }
  }
});

test("changing a recorded outcome changes the ledger", () => {
  const variant = applyDataVariant(scenario, "a-outcome-35");
  const variantEvents = scenarioToTimeline(variant);
  const baseline = evaluateFromTimeline(events, 6, policy(300));
  const changed = evaluateFromTimeline(variantEvents, 6, policy(300));
  assert.equal(baseline.compareNetUtilityBA, -325);
  assert.equal(changed.compareNetUtilityBA, 60);
  const a = changed.participants.find((p) => p.participantId === "A")!;
  const late = a.lines.find((line) => line.phase === "late")!;
  assert.equal(late.outcomePoints, 35);
});

test("links do not change the ledger", () => {
  const withoutLinks = events.filter((event) => event.kind !== "link");
  assert.deepEqual(
    evaluateFromTimeline(withoutLinks, 6, policy(300)),
    evaluateFromTimeline(events, 6, policy(300)),
  );
});

test("future records in the full list do not enter asOf 0 evaluation", () => {
  const at0 = evaluateFromTimeline(events, 0, policy(300));
  const latePoints = at0.participants.flatMap((p) =>
    p.lines
      .filter((line) => line.phase === "late" && line.outcomePoints !== undefined)
      .map((line) => line.outcomePoints),
  );
  assert.deepEqual(latePoints, []);
  const d = at0.participants.find((p) => p.participantId === "D")!;
  assert.equal(d.membershipStatus, "active");
});
