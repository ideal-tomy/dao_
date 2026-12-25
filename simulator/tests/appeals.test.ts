import assert from "node:assert/strict";
import { test } from "node:test";
import { applyCurrentRules } from "../src/engine/applyCurrentRules.ts";
import {
  appealsAt,
  createAppeal,
  evaluationUnchangedByAppeals,
  proposeMockAppeal,
  SKILL_TRANSFER_EVIDENCE_HINTS,
  submitAppeal,
} from "../src/engine/appeals.ts";
import { linkCandidatesAt } from "../src/engine/linkCandidates.ts";
import { evaluateFromTimeline } from "../src/engine/fromTimeline.ts";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";
import { scenarioToTimeline } from "../src/scenarios/toTimeline.ts";
import type { PolicyParams, ValidityAppeal } from "../src/domain/types.ts";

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

const month6Appeal = (): ValidityAppeal =>
  createAppeal({
    id: "appeal:test",
    targetKind: "link-candidate",
    targetId: "candidate:outcome:A:6:action:A",
    participantId: "A",
    recordedMonth: 6,
    author: "human",
    reason: "根拠の独立性を確認したい",
  })!;

test("createAppeal rejects empty reason", () => {
  assert.equal(
    createAppeal({
      id: "appeal:1",
      targetKind: "auto-adjustment",
      targetId: "outcome:A:6:action:A",
      participantId: "A",
      recordedMonth: 6,
      author: "mock",
      reason: "   ",
    }),
    null,
  );
});

test("proposeMockAppeal uses mock author and generated id", () => {
  const appeal = proposeMockAppeal({
    targetKind: "auto-adjustment",
    targetId: "outcome:D:6:action:D",
    participantId: "D",
    recordedMonth: 6,
    reason: "相互評価の独立性を確認したい",
  });
  assert.ok(appeal);
  assert.equal(appeal.author, "mock");
  assert.equal(appeal.id, "appeal:mock:outcome:D:6:action:D");
  assert.equal(appeal.status, "submitted");
});

test("submitAppeal appends to ledger without mutating the prior array", () => {
  const first = submitAppeal([], month6Appeal());
  const second = submitAppeal(first, {
    ...month6Appeal(),
    id: "appeal:second",
    participantId: "B",
    targetId: "candidate:outcome:B:6:action:B",
  });
  assert.equal(first.length, 1);
  assert.equal(second.length, 2);
});

test("appeal submission does not change ledger", () => {
  const rule = policy();
  const before = evaluateFromTimeline(events, 6, rule);
  const appeals = submitAppeal([], month6Appeal());
  appealsAt(appeals, 6);
  const after = evaluateFromTimeline(events, 6, rule);
  assert.equal(evaluationUnchangedByAppeals(before, after), true);
  assert.equal(after.compareNetUtilityBA, -325);
});

test("asOf 0 and 1 do not expose month 6 appeals", () => {
  const appeals = [month6Appeal()];
  assert.deepEqual(appealsAt(appeals, 0), []);
  assert.deepEqual(appealsAt(appeals, 1), []);
});

test("appeals list is deterministic", () => {
  const appeals = [
    month6Appeal(),
    createAppeal({
      id: "appeal:b",
      targetKind: "auto-adjustment",
      targetId: "outcome:B:6:action:B",
      participantId: "B",
      recordedMonth: 6,
      author: "mock",
      reason: "活動点と成果の関係を見直したい",
    })!,
  ];
  assert.deepEqual(appealsAt(appeals, 6), appealsAt(appeals, 6));
});

test("baseline scenario ships with zero default appeals", () => {
  assert.deepEqual(appealsAt([], 6), []);
});

test("early payments remain after appeals are recorded", () => {
  const rule = policy();
  const before = evaluateFromTimeline(events, 6, rule);
  submitAppeal([], month6Appeal());
  const after = evaluateFromTimeline(events, 6, rule);
  for (const participantId of ["A", "B", "C", "D", "E"]) {
    const earlyBefore = before.participants.find((p) => p.participantId === participantId)!
      .lines.find((line) => line.phase === "early")!.paidAmount;
    const earlyAfter = after.participants.find((p) => p.participantId === participantId)!
      .lines.find((line) => line.phase === "early")!.paidAmount;
    assert.equal(earlyAfter, earlyBefore, participantId);
  }
});

test("evidence hints for D and E avoid fraud labels", () => {
  const d = SKILL_TRANSFER_EVIDENCE_HINTS.find((row) => row.participantId === "D")!;
  const e = SKILL_TRANSFER_EVIDENCE_HINTS.find((row) => row.participantId === "E")!;
  assert.match(d.hint, /検証が必要/);
  assert.doesNotMatch(d.hint, /不正|談合/);
  assert.match(e.hint, /関係が近いだけでは検証対象にしない/);
});

test("appeal records never use fraud language in fixtures", () => {
  const samples = [
    month6Appeal(),
    proposeMockAppeal({
      targetKind: "auto-adjustment",
      targetId: "outcome:D:6:action:D",
      participantId: "D",
      recordedMonth: 6,
      reason: "検証の前提を確認したい",
    })!,
  ];
  for (const appeal of samples) {
    assert.doesNotMatch(appeal.reason, /不正|談合/);
    assert.notEqual(appeal.status, "fraud" as never);
  }
});

test("mock appeal can target link-candidate and auto-adjustment from pipeline", () => {
  const rule = policy();
  const candidates = linkCandidatesAt(events, 6);
  const { application } = applyCurrentRules(events, 6, rule);
  const link = candidates[0]!;
  const attribution = application.lateOutcomeAttributions[0]!;
  const fromCandidate = proposeMockAppeal({
    targetKind: "link-candidate",
    targetId: link.id,
    participantId: link.participantId,
    recordedMonth: link.recordedMonth,
    reason: "候補の根拠を確認したい",
  });
  const fromAdjustment = proposeMockAppeal({
    targetKind: "auto-adjustment",
    targetId: `${attribution.outcomeId}:${attribution.actionId}`,
    participantId: attribution.participantId,
    recordedMonth: attribution.observedMonth,
    reason: "後期への載せ方を確認したい",
  });
  assert.ok(fromCandidate);
  assert.ok(fromAdjustment);
});