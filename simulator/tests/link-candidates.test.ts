import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluateFromTimeline } from "../src/engine/fromTimeline.ts";
import { linkCandidatesAt } from "../src/engine/linkCandidates.ts";
import type { LinkCandidate, PolicyParams } from "../src/domain/types.ts";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";
import { scenarioToTimeline } from "../src/scenarios/toTimeline.ts";
import { applyDataVariant } from "../src/scenarios/variants.ts";

const scenario = loadSkillTransferScenario();
const events = scenarioToTimeline(scenario);
const OUTCOME_VALUES = [90, 10, 70, 0, 80];
const PARTICIPANT_IDS = ["A", "B", "C", "D", "E"];

function policy(earlyPermille: number): PolicyParams {
  return {
    ratePerPoint: scenario.ratePerPoint,
    poolBudget: scenario.poolBudget,
    earlyPermille,
    outcomeObservationMonth: scenario.outcomeObservationMonth,
    proxyPointsCap: null,
  };
}

function candidateIdsAt(asOf: number): string[] {
  return linkCandidatesAt(events, asOf).map((candidate) => candidate.id);
}

test("baseline asOf 6 yields five same-person action-outcome candidates", () => {
  const candidates = linkCandidatesAt(events, 6);
  assert.equal(candidates.length, 5);

  for (const participantId of PARTICIPANT_IDS) {
    const row = candidates.find((c) => c.participantId === participantId);
    assert.ok(row, participantId);
    assert.equal(row.status, "candidate");
    assert.equal(row.actionId, `action:${participantId}`);
    assert.equal(
      row.outcomeId,
      `outcome:${participantId}:${scenario.outcomeObservationMonth}`,
    );
    assert.equal(row.recordedMonth, scenario.outcomeObservationMonth);
    assert.equal(row.basis.sameParticipant, true);
    assert.equal(row.basis.actionRecordedMonth, 0);
    assert.equal(row.basis.outcomeRecordedMonth, scenario.outcomeObservationMonth);
  }
});

test("each outcome appears once in candidates", () => {
  const candidates = linkCandidatesAt(events, 6);
  const outcomeIds = candidates.map((c) => c.outcomeId);
  assert.equal(new Set(outcomeIds).size, outcomeIds.length);
  assert.equal(outcomeIds.length, 5);
});

test("asOf 0 and 1 expose no candidates or outcome values", () => {
  for (const asOf of [0, 1]) {
    const candidates = linkCandidatesAt(events, asOf);
    assert.deepEqual(candidates, []);
    for (const value of OUTCOME_VALUES) {
      assert.equal(
        candidates.some((c) => c.outcomeId.includes(`:${value}`)),
        false,
        `asOf ${asOf} must not expose outcome ${value}`,
      );
    }
  }
});

test("asOf 12 and 36 match asOf 6 candidates", () => {
  const at6 = linkCandidatesAt(events, 6);
  const at12 = linkCandidatesAt(events, 12);
  const at36 = linkCandidatesAt(events, 36);
  assert.deepEqual(at12, at6);
  assert.deepEqual(at36, at6);
});

test("E links only to E and never to another participant outcome", () => {
  const candidates = linkCandidatesAt(events, 6);
  const eRows = candidates.filter((c) => c.participantId === "E");
  assert.equal(eRows.length, 1);
  assert.equal(eRows[0]?.actionId, "action:E");
  assert.equal(
    candidates.every(
      (c) => c.participantId === c.actionId.replace("action:", ""),
    ),
    true,
  );
});

test("D outcome zero still has one candidate after exit", () => {
  const candidates = linkCandidatesAt(events, 6);
  const d = candidates.find((c) => c.participantId === "D");
  assert.ok(d);
  assert.equal(d.status, "candidate");
  assert.notEqual(d.status, "unconfirmed");
});

test("link candidates are deterministic", () => {
  const first = linkCandidatesAt(events, 6);
  const second = linkCandidatesAt(events, 6);
  assert.deepEqual(first, second);
});

test("candidates ignore research labels and match variant shape", () => {
  const variant = applyDataVariant(scenario, "a-outcome-35");
  const variantEvents = scenarioToTimeline(variant);
  const baseline = linkCandidatesAt(events, 6);
  const changed = linkCandidatesAt(variantEvents, 6);

  assert.equal(baseline.length, changed.length);
  for (let index = 0; index < baseline.length; index += 1) {
    assert.equal(changed[index]?.participantId, baseline[index]?.participantId);
    assert.equal(changed[index]?.actionId, baseline[index]?.actionId);
    assert.equal(changed[index]?.outcomeId, baseline[index]?.outcomeId);
  }
});

test("emitting candidates does not change evaluateFromTimeline ledger", () => {
  linkCandidatesAt(events, 6);
  const ledger = evaluateFromTimeline(events, 6, policy(300));
  assert.equal(ledger.compareNetUtilityBA, -325);
});

test("variant b-outcome-40 keeps five candidates", () => {
  const variant = applyDataVariant(scenario, "b-outcome-40");
  const variantEvents = scenarioToTimeline(variant);
  assert.equal(linkCandidatesAt(variantEvents, 6).length, 5);
});

function stripForCompare(candidates: LinkCandidate[]) {
  return candidates.map((c) => ({
    outcomeId: c.outcomeId,
    actionId: c.actionId,
    participantId: c.participantId,
    recordedMonth: c.recordedMonth,
    status: c.status,
  }));
}

test("candidate ids are stable across asOf 6 12 36", () => {
  assert.deepEqual(candidateIdsAt(6), candidateIdsAt(12));
  assert.deepEqual(candidateIdsAt(6), candidateIdsAt(36));
});

test("no cross-participant links in baseline data", () => {
  const candidates = linkCandidatesAt(events, 6);
  for (const candidate of candidates) {
    const actionOwner = candidate.actionId.replace("action:", "");
    const outcomeOwner = candidate.outcomeId.split(":")[1];
    assert.equal(actionOwner, outcomeOwner);
    assert.equal(candidate.participantId, actionOwner);
  }
});

test("link candidate output shape matches plan fields", () => {
  const sample = linkCandidatesAt(events, 6)[0]!;
  assert.equal(typeof sample.id, "string");
  assert.equal(typeof sample.outcomeId, "string");
  assert.equal(typeof sample.actionId, "string");
  assert.equal(typeof sample.participantId, "string");
  assert.equal(sample.status, "candidate");
  assert.deepEqual(stripForCompare([sample]), [
    {
      outcomeId: sample.outcomeId,
      actionId: sample.actionId,
      participantId: sample.participantId,
      recordedMonth: sample.recordedMonth,
      status: "candidate",
    },
  ]);
});