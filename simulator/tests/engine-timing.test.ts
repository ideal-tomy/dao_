import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate } from "../src/engine/evaluate.ts";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";
import { scenarioToEvaluationInput } from "../src/scenarios/index.ts";

const base = loadSkillTransferScenario();

const OUTCOME_VALUES = [90, 10, 70, 0, 80];

function lateOutcomePointsExposed(result: ReturnType<typeof evaluate>) {
  return result.participants.flatMap((p) =>
    p.lines
      .filter((l) => l.phase === "late" && l.outcomePoints !== undefined)
      .map((l) => l.outcomePoints as number),
  );
}

test("asOf 0 and 1 do not expose future outcome points on late lines", () => {
  for (const asOf of [0, 1]) {
    const r = evaluate(
      scenarioToEvaluationInput(base, { asOf, earlyPermille: 300 }),
    );
    const exposed = lateOutcomePointsExposed(r);
    for (const v of OUTCOME_VALUES) {
      assert.equal(
        exposed.includes(v),
        false,
        `asOf ${asOf} must not expose outcome ${v}`,
      );
    }
    for (const p of r.participants) {
      const late = p.lines.find((l) => l.phase === "late");
      assert.ok(late);
      assert.equal(late.status, "pending");
      assert.equal(late.paidAmount, 0);
    }
  }
});

test("asOf 0 staged net utility uses settled early only", () => {
  const r = evaluate(
    scenarioToEvaluationInput(base, { asOf: 0, earlyPermille: 300 }),
  );
  const a = r.participants.find((p) => p.participantId === "A")!;
  assert.equal(a.settledTotal, 150);
  assert.equal(a.netUtility, -50);
});

test("asOf 1 D exited with early retained and late pending", () => {
  const r = evaluate(
    scenarioToEvaluationInput(base, { asOf: 1, earlyPermille: 300 }),
  );
  const d = r.participants.find((p) => p.participantId === "D")!;
  assert.equal(d.membershipStatus, "exited");
  assert.equal(d.settledTotal, 300);
  const late = d.lines.find((l) => l.phase === "late")!;
  assert.equal(late.status, "pending");
});

test("pending late is not counted in net utility", () => {
  const r = evaluate(
    scenarioToEvaluationInput(base, { asOf: 0, earlyPermille: 300 }),
  );
  for (const p of r.participants) {
    const settledOnly = p.lines
      .filter((l) => l.status === "settled")
      .reduce((s, l) => s + l.paidAmount, 0);
    assert.equal(p.netUtility, settledOnly - p.actionCost);
  }
});