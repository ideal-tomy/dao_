import assert from "node:assert/strict";
import { test } from "node:test";
import { generateProposals } from "../src/assistant/generateProposals.ts";
import { buildProposalMockInput } from "../src/assistant/buildMockInput.ts";
import { observationLine } from "../src/assistant/opening.ts";
import { evaluate } from "../src/engine/evaluate.ts";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";
import { scenarioToEvaluationInput } from "../src/scenarios/toEvaluationInput.ts";
import { appendPolicyVersion } from "../src/features/simulator/policy/policyStore.ts";

const scenario = loadSkillTransferScenario();

function proposalsAt(
  asOf: number,
  earlyPermille: number,
  proxyPointsCap: number | null,
) {
  const baseInput = scenarioToEvaluationInput(scenario, {
    asOf,
    earlyPermille,
    proxyPointsCap,
  });
  const current = evaluate(baseInput);
  const mock = buildProposalMockInput({
    asOf,
    earlyPermille,
    proxyPointsCap,
    ratePerPoint: scenario.ratePerPoint,
    poolBudget: scenario.poolBudget,
    currentResult: current,
  });
  return generateProposals(mock, baseInput);
}

test("four proposals match engine at asOf 6 early 30%", () => {
  const out = proposalsAt(6, 300, null);
  assert.equal(out.options.length, 4);

  const early50 = out.options.find((o) => o.id === "early-50")!;
  assert.equal(early50.compareBA, -75);
  assert.equal(
    early50.evaluation.participants.find((p) => p.participantId === "A")!
      .netUtility,
    500,
  );
  assert.equal(
    early50.evaluation.participants.find((p) => p.participantId === "B")!
      .netUtility,
    425,
  );
});

test("cap 60 early 100% shows B−A 200 and does not hide reversal", () => {
  const out = proposalsAt(6, 1000, null);
  const cap = out.options.find((o) => o.id === "cap-60")!;
  assert.equal(cap.compareBA, 200);
  assert.equal(cap.proxyPointsCap, 60);
});

test("observation avoids 100% wording when a is already low", () => {
  const line = observationLine(-325, 300);
  assert.ok(!line.includes("100%"));
});

test("trial generation does not append policy versions", () => {
  const state = {
    versions: [
      {
        id: "rule-v1",
        parentId: null,
        appliedAtLabel: "2026/04/01",
        earlyPermille: 300,
        proxyPointsCap: null,
        ratePerPoint: 10,
        poolBudget: 5000,
        sourceProposalTitle: "初期",
      },
    ],
    activeVersionId: "rule-v1",
  };
  proposalsAt(6, 300, null);
  const next = appendPolicyVersion(
    state,
    {
      earlyPermille: 500,
      proxyPointsCap: null,
      ratePerPoint: 10,
      poolBudget: 5000,
    },
    "2026/10/01",
    "初期50%",
  );
  assert.equal(state.versions.length, 1);
  assert.equal(next.versions.length, 2);
});