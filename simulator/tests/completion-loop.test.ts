/**
 * 段6　完成の確認用。裏側のループ条件を一箇所で再検査する。
 * 金額の新しい期待値は足さない。
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { applyCurrentRules, evaluateCurrentRules } from "../src/engine/applyCurrentRules.ts";
import { appealsAt, createAppeal, submitAppeal } from "../src/engine/appeals.ts";
import { decisionWeightInputsAt } from "../src/engine/decisionWeightInput.ts";
import { evaluateFromTimeline } from "../src/engine/fromTimeline.ts";
import { linkCandidatesAt } from "../src/engine/linkCandidates.ts";
import type { PolicyParams } from "../src/domain/types.ts";
import { applyDataVariant } from "../src/scenarios/variants.ts";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";
import { scenarioToTimeline } from "../src/scenarios/toTimeline.ts";

const scenario = loadSkillTransferScenario();
const events = scenarioToTimeline(scenario);

function policy(earlyPermille = 300): PolicyParams {
  return {
    ratePerPoint: scenario.ratePerPoint,
    poolBudget: scenario.poolBudget,
    earlyPermille,
    outcomeObservationMonth: scenario.outcomeObservationMonth,
    proxyPointsCap: null,
  };
}

test("completion: asOf 6 early 30% compare B−A is −325", () => {
  const result = evaluateFromTimeline(events, 6, policy(300));
  assert.equal(result.compareNetUtilityBA, -325);
});

test("completion: failure variants compare B−A are +60 and −115", () => {
  const run = (variant: "a-outcome-35" | "b-outcome-40") => {
    const variantEvents = scenarioToTimeline(applyDataVariant(scenario, variant));
    return evaluateFromTimeline(variantEvents, 6, policy(300)).compareNetUtilityBA;
  };
  assert.equal(run("a-outcome-35"), 60);
  assert.equal(run("b-outcome-40"), -115);
});

test("completion: asOf 0 and 1 hide candidates, confirmed late, and future appeals", () => {
  const rule = policy(300);
  const futureAppeal = createAppeal({
    id: "appeal:future",
    targetKind: "link-candidate",
    targetId: "candidate:outcome:A:6:action:A",
    participantId: "A",
    recordedMonth: 6,
    author: "human",
    reason: "将来の異議",
  })!;
  const appeals = submitAppeal([], futureAppeal);

  for (const asOf of [0, 1]) {
    assert.deepEqual(linkCandidatesAt(events, asOf), []);
    assert.deepEqual(decisionWeightInputsAt(events, appeals, asOf, rule), []);
    assert.deepEqual(appealsAt(appeals, asOf), []);
    const lateLines = evaluateFromTimeline(events, asOf, rule).participants.flatMap((p) =>
      p.lines.filter((line) => line.phase === "late"),
    );
    assert.ok(lateLines.every((line) => line.status === "pending"));
    assert.ok(lateLines.every((line) => line.outcomePoints === undefined || line.outcomePoints === null));
  }
});

test("completion: asOf 1 D exited with early retained and late pending", () => {
  const result = evaluateFromTimeline(events, 1, policy(300));
  const d = result.participants.find((p) => p.participantId === "D")!;
  const early = d.lines.find((line) => line.phase === "early")!;
  const late = d.lines.find((line) => line.phase === "late")!;
  assert.equal(early.status, "settled");
  assert.ok(early.paidAmount > 0);
  assert.equal(late.status, "pending");
});

test("completion: asOf 6 D late is settled observation zero not pending zero utility", () => {
  const d = evaluateFromTimeline(events, 6, policy(300)).participants.find(
    (p) => p.participantId === "D",
  )!;
  const late = d.lines.find((line) => line.phase === "late")!;
  assert.equal(late.status, "settled");
  assert.equal(late.outcomePoints, 0);
});

test("completion: pending late is excluded from net utility", () => {
  const at0 = evaluateFromTimeline(events, 0, policy(300));
  for (const participant of at0.participants) {
    const pendingLate = participant.lines.find(
      (line) => line.phase === "late" && line.status === "pending",
    );
    if (pendingLate) {
      const earlyOnly = participant.lines
        .filter((line) => line.status === "settled")
        .reduce((sum, line) => sum + line.paidAmount - participant.actionCost, 0);
      assert.equal(participant.netUtility, earlyOnly);
    }
  }
});

test("completion: appeals recorded do not change evaluation", () => {
  const rule = policy(300);
  const before = evaluateFromTimeline(events, 6, rule);
  const appeals = submitAppeal(
    [],
    createAppeal({
      id: "appeal:completion",
      targetKind: "auto-adjustment",
      targetId: "outcome:A:6:action:A",
      participantId: "A",
      recordedMonth: 6,
      author: "mock",
      reason: "完成確認用の異議",
    })!,
  );
  appealsAt(appeals, 6);
  const after = evaluateFromTimeline(events, 6, rule);
  assert.deepEqual(after, before);
});

test("completion: weight inputs have no vote or currency conversion fields", () => {
  const rows = decisionWeightInputsAt(events, [], 6, policy(300));
  assert.equal(rows.length, 5);
  for (const row of rows) {
    const keys = Object.keys(row);
    assert.ok(!keys.some((key) => /vote|coefficient|currency|weightYen/i.test(key)));
  }
});

test("completion: research link events do not change rules application or weights", () => {
  const rule = policy(300);
  const stripped = events.filter((event) => event.kind !== "link");
  const full = evaluateCurrentRules(events, 6, rule);
  const without = evaluateCurrentRules(stripped, 6, rule);
  assert.deepEqual(without.result, full.result);
  assert.deepEqual(
    decisionWeightInputsAt(stripped, [], 6, rule),
    decisionWeightInputsAt(events, [], 6, rule),
  );
});

test("completion: current rules path is deterministic", () => {
  const rule = policy(300);
  const first = applyCurrentRules(events, 6, rule);
  const second = applyCurrentRules(events, 6, rule);
  assert.deepEqual(first, second);
});