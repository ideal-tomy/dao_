import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate } from "../src/engine/evaluate.ts";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";
import { scenarioToEvaluationInput } from "../src/scenarios/index.ts";

const base = loadSkillTransferScenario();

test("pool 1000 staged at asOf 6 pays early then rejects late tranche", () => {
  const r = evaluate(
    scenarioToEvaluationInput(base, {
      asOf: 6,
      earlyPermille: 300,
      poolBudget: 1000,
    }),
  );
  assert.equal(r.tranches[0].failed, false);
  assert.equal(r.tranches[0].paidTotal, 915);
  assert.equal(r.tranches[1].failed, true);
  assert.equal(r.tranches[1].paidTotal, 0);
  assert.equal(r.poolRemaining, 85);
  for (const p of r.participants) {
    const late = p.lines.find((l) => l.phase === "late")!;
    assert.equal(late.status, "unallocated");
    assert.equal(late.paidAmount, 0);
  }
});

test("pool 500 staged rejects entire early tranche", () => {
  const r = evaluate(
    scenarioToEvaluationInput(base, {
      asOf: 6,
      earlyPermille: 300,
      poolBudget: 500,
    }),
  );
  assert.equal(r.tranches[0].failed, true);
  assert.equal(r.tranches[0].paidTotal, 0);
  for (const p of r.participants) {
    assert.equal(p.settledTotal, 0);
    assert.equal(p.netUtility, -p.actionCost);
    const early = p.lines.find((l) => l.phase === "early")!;
    assert.equal(early.status, "unallocated");
  }
});