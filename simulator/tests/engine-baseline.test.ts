import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate } from "../src/engine/evaluate.ts";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";
import { scenarioToEvaluationInput } from "../src/scenarios/index.ts";

const base = loadSkillTransferScenario();

function run(asOf: number, earlyPermille: number, poolBudget = 5000) {
  return evaluate(
    scenarioToEvaluationInput(base, { asOf, earlyPermille, poolBudget }),
  );
}

function net(result: ReturnType<typeof run>, id: string) {
  const p = result.participants.find((x) => x.participantId === id);
  assert.ok(p, `participant ${id}`);
  return p.netUtility;
}

function settled(result: ReturnType<typeof run>, id: string) {
  const p = result.participants.find((x) => x.participantId === id);
  assert.ok(p);
  return p.settledTotal;
}

test("asOf 6 early 100% matches 08 baseline table", () => {
  const r = run(6, 1000);
  assert.equal(settled(r, "A"), 500);
  assert.equal(net(r, "A"), 300);
  assert.equal(settled(r, "B"), 950);
  assert.equal(net(r, "B"), 850);
  assert.equal(settled(r, "C"), 250);
  assert.equal(net(r, "C"), 100);
  assert.equal(settled(r, "D"), 1000);
  assert.equal(net(r, "D"), 920);
  assert.equal(settled(r, "E"), 350);
  assert.equal(net(r, "E"), 130);
  assert.equal(r.compareNetUtilityBA, 550);
  assert.equal(r.compareNetUtilityDA, 620);
  assert.equal(r.poolRemaining, 1950);
});

test("asOf 6 early 30% staged matches 08 baseline table", () => {
  const r = run(6, 300);
  const line = (id: string, phase: "early" | "late") => {
    const p = r.participants.find((x) => x.participantId === id)!;
    return p.lines.find((l) => l.phase === phase)!;
  };
  assert.equal(line("A", "early").paidAmount, 150);
  assert.equal(line("A", "late").paidAmount, 630);
  assert.equal(settled(r, "A"), 780);
  assert.equal(net(r, "A"), 580);
  assert.equal(settled(r, "B"), 355);
  assert.equal(net(r, "B"), 255);
  assert.equal(settled(r, "C"), 565);
  assert.equal(net(r, "C"), 415);
  assert.equal(settled(r, "D"), 300);
  assert.equal(net(r, "D"), 220);
  assert.equal(line("D", "late").status, "settled");
  assert.equal(line("D", "late").paidAmount, 0);
  assert.equal(line("D", "late").outcomePoints, 0);
  assert.equal(settled(r, "E"), 665);
  assert.equal(net(r, "E"), 445);
  assert.equal(r.compareNetUtilityBA, -325);
  assert.equal(r.compareNetUtilityDA, -360);
  assert.equal(r.poolRemaining, 2335);
});

test("same input yields same ledger", () => {
  const input = scenarioToEvaluationInput(base, { asOf: 6, earlyPermille: 300 });
  const a = evaluate(input);
  const b = evaluate(input);
  assert.deepEqual(a, b);
});
test("教材に依存しない5人の支払額・費用・残額",()=>{
  const early=run(0,300)
  assert.equal(net(early,"A"),-50)
  for (const [rate,sum] of [[1000,3050],[300,2665]] as const){
    const result=run(6,rate)
    assert.equal(result.participants.reduce((n,p)=>n+p.settledTotal,0),sum)
    assert.equal(result.poolRemaining,5000-sum)
  }
})
