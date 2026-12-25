import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyCurrentRules,
  evaluateCurrentRules,
  evaluateWithCurrentRules,
  observationsFromCurrentRules,
} from "../src/engine/applyCurrentRules.ts";
import { HUMAN_JUDGMENT_SCOPES } from "../src/engine/humanJudgment.ts";
import { evaluateFromTimeline } from "../src/engine/fromTimeline.ts";
import { evaluate } from "../src/engine/evaluate.ts";
import type { PolicyParams } from "../src/domain/types.ts";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";
import { scenarioToEvaluationInput } from "../src/scenarios/toEvaluationInput.ts";
import { scenarioToTimeline } from "../src/scenarios/toTimeline.ts";
import { applyDataVariant } from "../src/scenarios/variants.ts";

const scenario = loadSkillTransferScenario();
const events = scenarioToTimeline(scenario);

function policy(earlyPermille: number): PolicyParams {
  return {
    ratePerPoint: scenario.ratePerPoint,
    poolBudget: scenario.poolBudget,
    earlyPermille,
    outcomeObservationMonth: scenario.outcomeObservationMonth,
    proxyPointsCap: null,
  };
}

test("asOf 6 staged 30% matches 08 net utilities via link candidates", () => {
  const result = evaluateFromTimeline(events, 6, policy(300));
  const expected: Record<string, number> = {
    A: 580,
    B: 255,
    C: 415,
    D: 220,
    E: 445,
  };
  for (const [participantId, netUtility] of Object.entries(expected)) {
    const row = result.participants.find((p) => p.participantId === participantId)!;
    assert.equal(row.netUtility, netUtility, participantId);
  }
  assert.equal(result.compareNetUtilityBA, -325);
});

test("asOf 6 early 100% compare B−A is 550", () => {
  const result = evaluateFromTimeline(events, 6, policy(1000));
  assert.equal(result.compareNetUtilityBA, 550);
});

test("failure variants B−A at asOf 6 early 30%", () => {
  const run = (variant: "baseline" | "a-outcome-35" | "b-outcome-40") => {
    const data =
      variant === "baseline" ? scenario : applyDataVariant(scenario, variant);
  return evaluateFromTimeline(scenarioToTimeline(data), 6, policy(300))
      .compareNetUtilityBA;
  };
  assert.equal(run("baseline"), -325);
  assert.equal(run("a-outcome-35"), 60);
  assert.equal(run("b-outcome-40"), -115);
});

test("asOf 0 and 1 hide late outcome points and keep late pending", () => {
  for (const asOf of [0, 1]) {
    const result = evaluateFromTimeline(events, asOf, policy(300));
    for (const participant of result.participants) {
      const late = participant.lines.find((line) => line.phase === "late")!;
      assert.equal(late.status, "pending");
      assert.equal(late.outcomePoints, undefined);
    }
  }
});

test("asOf 0 net utility uses settled early only", () => {
  const at0 = evaluateFromTimeline(events, 0, policy(300));
  const b = at0.participants.find((p) => p.participantId === "B")!;
  const early = b.lines.find((line) => line.phase === "early")!.paidAmount;
  assert.equal(b.netUtility, early - b.actionCost);
});

test("asOf 1 D exited with early retained and late pending", () => {
  const at1 = evaluateFromTimeline(events, 1, policy(300));
  const d = at1.participants.find((p) => p.participantId === "D")!;
  assert.equal(d.membershipStatus, "exited");
  assert.equal(d.lines.find((line) => line.phase === "early")!.paidAmount, 300);
  assert.equal(d.lines.find((line) => line.phase === "late")!.status, "pending");
});

test("asOf 6 D late zero is settled observation zero not pending", () => {
  const at6 = evaluateFromTimeline(events, 6, policy(300));
  const d = at6.participants.find((p) => p.participantId === "D")!;
  const late = d.lines.find((line) => line.phase === "late")!;
  assert.equal(late.status, "settled");
  assert.equal(late.outcomePoints, 0);
  assert.equal(late.paidAmount, 0);
});

test("candidate path observations match scenario table at asOf 6", () => {
  const fromRules = observationsFromCurrentRules(events, 6).observations;
  const fromTable = scenarioToEvaluationInput(scenario, {
    asOf: 6,
    earlyPermille: 300,
  }).observations;
  assert.deepEqual(fromRules, fromTable);
});

test("each attributed outcome is used once", () => {
  const { attributions } = observationsFromCurrentRules(events, 6);
  const ids = attributions.map((row) => row.outcomeId);
  assert.equal(new Set(ids).size, ids.length);
});

test("without a linked outcome late O does not load as zero for that person", () => {
  const withoutOutcomeA = events.filter(
    (event) => !(event.kind === "outcome" && event.participantId === "A"),
  );
  const at6 = evaluateFromTimeline(withoutOutcomeA, 6, policy(300));
  const a = at6.participants.find((p) => p.participantId === "A")!;
  const late = a.lines.find((line) => line.phase === "late")!;
  assert.equal(late.status, "pending");
  assert.equal(late.outcomePoints, undefined);
});

test("outcome without a visible qualifying action yields no observation", () => {
  const outcomeOnly = events.filter(
    (event) => event.kind === "outcome" && event.participantId === "A",
  );
  assert.deepEqual(observationsFromCurrentRules(outcomeOnly, 6).observations, []);
});

test("early payments stay the same when outcomes arrive at month 6", () => {
  const earlyAt0 = evaluateFromTimeline(events, 0, policy(300));
  const earlyAt6 = evaluateFromTimeline(events, 6, policy(300));
  for (const participantId of ["A", "B", "C", "D", "E"]) {
    const at0 = earlyAt0.participants.find((p) => p.participantId === participantId)!;
    const at6 = earlyAt6.participants.find((p) => p.participantId === participantId)!;
    assert.equal(
      at6.lines.find((line) => line.phase === "early")!.paidAmount,
      at0.lines.find((line) => line.phase === "early")!.paidAmount,
      participantId,
    );
  }
});

test("applyCurrentRules records rule-based mock without human review", () => {
  const rule = policy(300);
  const { application } = applyCurrentRules(events, 6, rule);
  assert.equal(application.source, "rule-based-mock");
  assert.equal(application.humanReviewedEachCase, false);
  assert.equal(application.candidateCount, 5);
  assert.equal(application.lateOutcomeAttributions.length, 5);
  assert.deepEqual(application.policy, rule);
});

test("evaluateCurrentRules returns result and application together", () => {
  const rule = policy(300);
  const bundle = evaluateCurrentRules(events, 6, rule);
  assert.equal(bundle.result.compareNetUtilityBA, -325);
  assert.equal(bundle.application.lateOutcomeAttributions.length, 5);
  assert.deepEqual(bundle.application.policy, rule);
});

test("human judgment scopes exclude per-case scoring", () => {
  assert.deepEqual(HUMAN_JUDGMENT_SCOPES, [
    "validity-appeal",
    "policy-change",
    "sanction",
  ]);
  assert.equal(HUMAN_JUDGMENT_SCOPES.includes("per-case-scoring" as never), false);
});

test("current rules evaluation is deterministic", () => {
  const rule = policy(300);
  const first = evaluateCurrentRules(events, 6, rule);
  const second = evaluateCurrentRules(events, 6, rule);
  assert.deepEqual(first, second);
});

test("timeline path matches direct table evaluation at each asOf", () => {
  for (const asOf of [0, 1, 6, 12, 36]) {
    for (const earlyPermille of [1000, 300]) {
      const fromTimeline = evaluateFromTimeline(events, asOf, policy(earlyPermille));
      const fromTable = evaluate(
        scenarioToEvaluationInput(scenario, { asOf, earlyPermille }),
      );
      assert.deepEqual(fromTimeline, fromTable);
    }
  }
});

test("research labels do not change ledger with current rules", () => {
  const withLabels = evaluateWithCurrentRules(events, 6, policy(300));
  const withoutLabels = evaluateWithCurrentRules(
    events.filter((event) => event.kind !== "link"),
    6,
    policy(300),
  );
  assert.deepEqual(withLabels, withoutLabels);
});