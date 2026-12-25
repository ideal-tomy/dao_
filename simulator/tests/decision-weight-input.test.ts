import assert from "node:assert/strict";
import { test } from "node:test";
import { applyCurrentRules } from "../src/engine/applyCurrentRules.ts";
import { createAppeal } from "../src/engine/appeals.ts";
import {
  decisionWeightInputsAt,
  decisionWeightInputsFromApplication,
} from "../src/engine/decisionWeightInput.ts";
import { evaluateFromTimeline } from "../src/engine/fromTimeline.ts";
import { linkCandidatesAt } from "../src/engine/linkCandidates.ts";
import type { DecisionWeightInput, PolicyParams, ValidityAppeal } from "../src/domain/types.ts";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";
import { scenarioToTimeline } from "../src/scenarios/toTimeline.ts";

const scenario = loadSkillTransferScenario();
const events = scenarioToTimeline(scenario);
const OUTCOME_VALUES = [90, 10, 70, 0, 80];
const PARTICIPANT_IDS = ["A", "B", "C", "D", "E"];

function policy(): PolicyParams {
  return {
    ratePerPoint: scenario.ratePerPoint,
    poolBudget: scenario.poolBudget,
    earlyPermille: 300,
    outcomeObservationMonth: scenario.outcomeObservationMonth,
    proxyPointsCap: null,
  };
}

const FORBIDDEN_WEIGHT_KEYS = [
  "voteWeight",
  "votes",
  "coefficient",
  "currencyAmount",
  "weightYen",
  "netUtility",
  "paidAmount",
];

function assertWeightShapeOnly(row: DecisionWeightInput) {
  const keys = Object.keys(row).sort();
  assert.deepEqual(keys, [
    "actionId",
    "appealIds",
    "asOf",
    "outcomeId",
    "outcomePoints",
    "participantId",
  ]);
  for (const forbidden of FORBIDDEN_WEIGHT_KEYS) {
    assert.equal(forbidden in row, false);
  }
}

test("asOf 6 builds five weight inputs without vote conversion fields", () => {
  const inputs = decisionWeightInputsAt(events, [], 6, policy());
  assert.equal(inputs.length, 5);
  for (const row of inputs) {
    assert.equal(row.asOf, 6);
    assertWeightShapeOnly(row);
    assert.deepEqual(row.appealIds, []);
  }
});

test("asOf 6 maps each participant to baseline outcome points", () => {
  const inputs = decisionWeightInputsAt(events, [], 6, policy());
  for (let index = 0; index < PARTICIPANT_IDS.length; index += 1) {
    const participantId = PARTICIPANT_IDS[index]!;
    const row = inputs.find((entry) => entry.participantId === participantId)!;
    assert.equal(row.outcomePoints, OUTCOME_VALUES[index]);
    assert.equal(row.actionId, `action:${participantId}`);
    assert.equal(
      row.outcomeId,
      `outcome:${participantId}:${scenario.outcomeObservationMonth}`,
    );
  }
});

test("asOf 0 and 1 have no confirmed late weight inputs", () => {
  assert.deepEqual(decisionWeightInputsAt(events, [], 0, policy()), []);
  assert.deepEqual(decisionWeightInputsAt(events, [], 1, policy()), []);
});

test("asOf 0 and 1 do not expose month 6 outcome values in weight inputs", () => {
  for (const asOf of [0, 1]) {
    const points = decisionWeightInputsAt(events, [], asOf, policy()).map(
      (row) => row.outcomePoints,
    );
    for (const value of OUTCOME_VALUES) {
      assert.ok(!points.includes(value), `asOf ${asOf} must not include ${value}`);
    }
  }
});

test("D asOf 1 is excluded from confirmed weight inputs while D asOf 6 is observation zero", () => {
  assert.equal(
    decisionWeightInputsAt(events, [], 1, policy()).some((row) => row.participantId === "D"),
    false,
  );
  const d6 = decisionWeightInputsAt(events, [], 6, policy()).find(
    (row) => row.participantId === "D",
  )!;
  assert.equal(d6.outcomePoints, 0);
});

test("weight inputs follow applied late attributions not candidate-only rows", () => {
  const rule = policy();
  const candidates = linkCandidatesAt(events, 6);
  assert.equal(candidates.length, 5);
  assert.ok(candidates.every((row) => row.status === "candidate"));
  const { application } = applyCurrentRules(events, 6, rule);
  const fromApplication = decisionWeightInputsFromApplication(application, []);
  assert.equal(fromApplication.length, application.lateOutcomeAttributions.length);
  assert.deepEqual(
    decisionWeightInputsAt(events, [], 6, rule).map((row) => row.participantId),
    fromApplication.map((row) => row.participantId),
  );
  assert.deepEqual(decisionWeightInputsAt(events, [], 5, rule), []);
});

test("appeal ids attach without changing evaluation", () => {
  const appeals: ValidityAppeal[] = [
    createAppeal({
      id: "appeal:B",
      targetKind: "auto-adjustment",
      targetId: "attribution:B",
      participantId: "B",
      recordedMonth: 6,
      author: "mock",
      reason: "活動点と成果の関係を見直したい",
    })!,
  ];
  const inputs = decisionWeightInputsAt(events, appeals, 6, policy());
  const b = inputs.find((row) => row.participantId === "B")!;
  assert.deepEqual(b.appealIds, ["appeal:B"]);
  const ledger = evaluateFromTimeline(events, 6, policy());
  assert.equal(ledger.compareNetUtilityBA, -325);
});

test("baseline default appeals stay empty on weight inputs", () => {
  const inputs = decisionWeightInputsAt(events, [], 6, policy());
  assert.ok(inputs.every((row) => row.appealIds.length === 0));
});

test("research link events do not change weight inputs", () => {
  const rule = policy();
  const withLabels = decisionWeightInputsAt(events, [], 6, rule);
  const withoutLabels = decisionWeightInputsAt(
    events.filter((event) => event.kind !== "link"),
    [],
    6,
    rule,
  );
  assert.deepEqual(withoutLabels, withLabels);
});

test("decision weight inputs are deterministic", () => {
  const rule = policy();
  const first = decisionWeightInputsAt(events, [], 6, rule);
  const second = decisionWeightInputsAt(events, [], 6, rule);
  assert.deepEqual(first, second);
});

test("deriving weight inputs does not change evaluation ledger", () => {
  const rule = policy();
  const before = evaluateFromTimeline(events, 6, rule);
  decisionWeightInputsAt(events, [], 6, rule);
  const after = evaluateFromTimeline(events, 6, rule);
  assert.deepEqual(after, before);
});

test("asOf 12 and 36 match asOf 6 weight inputs", () => {
  const stripAsOf = (rows: DecisionWeightInput[]) =>
    rows.map(({ participantId, actionId, outcomeId, outcomePoints, appealIds }) => ({
      participantId,
      actionId,
      outcomeId,
      outcomePoints,
      appealIds,
    }));
  const rule = policy();
  const at6 = stripAsOf(decisionWeightInputsAt(events, [], 6, rule));
  assert.deepEqual(stripAsOf(decisionWeightInputsAt(events, [], 12, rule)), at6);
  assert.deepEqual(stripAsOf(decisionWeightInputsAt(events, [], 36, rule)), at6);
});