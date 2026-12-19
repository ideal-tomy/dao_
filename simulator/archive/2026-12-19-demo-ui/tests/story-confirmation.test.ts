import assert from "node:assert/strict";
import { test } from "node:test";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";
import {
  confirmationLabel,
  markCountFromPoints,
  nextStoryAsOf,
  personStoryState,
} from "../src/features/simulator/story/confirmation.ts";
import { storyDisplayCorpus } from "../src/features/simulator/story/people.ts";

const scenario = loadSkillTransferScenario();

test("asOf 0: all unconfirmed, D still active", () => {
  for (const id of ["A", "B", "C", "D", "E"]) {
    const state = personStoryState(scenario, id, 0);
    assert.equal(state.confirmation, "unconfirmed");
    assert.equal(state.confirmMarks, null);
    assert.equal(state.membership, "active");
  }
});

test("asOf 1: D exited, confirmation still unconfirmed", () => {
  const d = personStoryState(scenario, "D", 1);
  assert.equal(d.membership, "exited");
  assert.equal(d.confirmation, "unconfirmed");
  assert.equal(d.confirmMarks, null);

  const a = personStoryState(scenario, "A", 1);
  assert.equal(a.membership, "active");
  assert.equal(a.confirmation, "unconfirmed");
});

test("asOf 6: confirmed or observed_zero from JSON points", () => {
  assert.equal(personStoryState(scenario, "A", 6).confirmation, "confirmed");
  assert.equal(personStoryState(scenario, "A", 6).confirmMarks, 90);
  assert.equal(personStoryState(scenario, "B", 6).confirmation, "confirmed");
  assert.equal(personStoryState(scenario, "B", 6).confirmMarks, 10);
  assert.equal(personStoryState(scenario, "C", 6).confirmation, "confirmed");
  assert.equal(personStoryState(scenario, "D", 6).confirmation, "observed_zero");
  assert.equal(personStoryState(scenario, "D", 6).confirmMarks, 0);
  assert.equal(personStoryState(scenario, "D", 6).membership, "exited");
  assert.equal(personStoryState(scenario, "E", 6).confirmation, "confirmed");
});

test("asOf 12 and 36 reuse month-6 confirmation", () => {
  for (const asOf of [12, 36] as const) {
    assert.equal(
      personStoryState(scenario, "A", asOf).confirmation,
      "confirmed",
    );
    assert.equal(
      personStoryState(scenario, "D", asOf).confirmation,
      "observed_zero",
    );
  }
});

test("nextStoryAsOf advances along story steps", () => {
  assert.equal(nextStoryAsOf(0), 1);
  assert.equal(nextStoryAsOf(1), 6);
  assert.equal(nextStoryAsOf(6), 12);
  assert.equal(nextStoryAsOf(12), 36);
  assert.equal(nextStoryAsOf(36), 36);
});

test("confirmation labels are everyday Japanese", () => {
  assert.equal(confirmationLabel("unconfirmed"), "未確認");
  assert.equal(confirmationLabel("confirmed"), "確認済み");
  assert.equal(confirmationLabel("observed_zero"), "確認済み（0点）");
});

test("markCountFromPoints is staged", () => {
  assert.equal(markCountFromPoints(0), 0);
  assert.equal(markCountFromPoints(10), 1);
  assert.equal(markCountFromPoints(50), 3);
  assert.equal(markCountFromPoints(100), 6);
});

test("story display copy has no research terms", () => {
  const corpus = storyDisplayCorpus();
  const forbidden = [
    "代理指標",
    "value_creation",
    "proxy_optimization",
    "collusion",
    "戦略",
    "差引額",
  ];
  for (const term of forbidden) {
    assert.equal(corpus.includes(term), false, term);
  }
  assert.match(corpus, /青木/);
  assert.doesNotMatch(corpus, /\bA\b/);
});
