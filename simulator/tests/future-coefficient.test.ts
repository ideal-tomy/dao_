import assert from "node:assert/strict";
import { test } from "node:test";
import { submitAppeal } from "../src/engine/appeals.ts";
import { evaluateFromTimeline } from "../src/engine/fromTimeline.ts";
import {
  futureCoefficientsAt,
  futureCoefficientsFromApplication,
} from "../src/engine/futureCoefficient.ts";
import { applyCurrentRules } from "../src/engine/applyCurrentRules.ts";
import type { PolicyParams } from "../src/domain/types.ts";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";
import { scenarioToTimeline } from "../src/scenarios/toTimeline.ts";

const scenario = loadSkillTransferScenario();
const events = scenarioToTimeline(scenario);

function policy(): PolicyParams {
  return {
    ratePerPoint: scenario.ratePerPoint,
    poolBudget: scenario.poolBudget,
    earlyPermille: 300,
    outcomeObservationMonth: scenario.outcomeObservationMonth,
    proxyPointsCap: null,
  };
}

test("asOf 0 and 1 keep future coefficient unconfirmed at 1.000", () => {
  for (const asOf of [0, 1]) {
    const rows = futureCoefficientsAt(events, asOf, policy());
    assert.equal(rows.length, 5);
    for (const row of rows) {
      assert.equal(row.coefficientMilli, 1000);
      assert.equal(row.status, "unconfirmed");
    }
  }
});

test("asOf 6 updates confirmed positive outcomes and holds D at observation zero", () => {
  const rows = futureCoefficientsAt(events, 6, policy());
  const byId = Object.fromEntries(rows.map((row) => [row.participantId, row]));
  for (const id of ["A", "B", "C", "E"]) {
    assert.equal(byId[id]?.coefficientMilli, 1001);
    assert.equal(byId[id]?.status, "updated");
  }
  assert.equal(byId.D?.coefficientMilli, 1000);
  assert.equal(byId.D?.status, "held-observation-zero");
});

test("asOf 12 and 36 keep the month-6 coefficients", () => {
  const at6 = futureCoefficientsAt(events, 6, policy());
  for (const asOf of [12, 36]) {
    const later = futureCoefficientsAt(events, asOf, policy());
    assert.deepEqual(
      later.map((row) => [row.participantId, row.coefficientMilli, row.status]),
      at6.map((row) => [row.participantId, row.coefficientMilli, row.status]),
    );
  }
});

test("appeals do not change yen compare or future coefficients", () => {
  const beforeYen = evaluateFromTimeline(events, 6, policy()).compareNetUtilityBA;
  const beforeRate = futureCoefficientsAt(events, 6, policy());
  const { application } = applyCurrentRules(events, 6, policy());
  const appeals = submitAppeal([], {
    id: "appeal:human:test",
    targetKind: "link-candidate",
    targetId: "candidate:A",
    participantId: "A",
    recordedMonth: 6,
    author: "human",
    reason: "独立性の前提を確認したい",
  });
  assert.equal(appeals.length, 1);
  assert.equal(evaluateFromTimeline(events, 6, policy()).compareNetUtilityBA, beforeYen);
  assert.equal(beforeYen, -325);
  assert.deepEqual(
    futureCoefficientsFromApplication(
      application,
      beforeRate.map((row) => row.participantId),
    ),
    beforeRate,
  );
});
