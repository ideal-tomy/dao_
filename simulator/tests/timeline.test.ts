import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluateFromTimeline } from "../src/engine/fromTimeline.ts";
import { timelineAt } from "../src/engine/timeline.ts";
import { loadSkillTransferScenario } from "../src/scenarios/loadSkillTransfer.ts";
import { scenarioToTimeline } from "../src/scenarios/toTimeline.ts";
import type { TimelineEvent } from "../src/domain/types.ts";

const scenario = loadSkillTransferScenario();
const events = scenarioToTimeline(scenario);
const OUTCOME_VALUES = [90, 10, 70, 0, 80];

function outcomePointsOf(visible: TimelineEvent[]): number[] {
  return visible
    .filter((event) => event.kind === "outcome")
    .map((event) => event.confirmedOutcomePoints);
}

function evaluateAt(asOf: number) {
  return evaluateFromTimeline(events, asOf, {
    ratePerPoint: scenario.ratePerPoint,
    poolBudget: scenario.poolBudget,
    earlyPermille: 300,
    outcomeObservationMonth: scenario.outcomeObservationMonth,
    proxyPointsCap: null,
  });
}

test("scenario timeline has actions, D exit, outcomes, and links from JSON only", () => {
  assert.equal(events.filter((e) => e.kind === "action").length, 5);
  assert.deepEqual(
    events.filter((e) => e.kind === "exit").map((e) => e.participantId),
    ["D"],
  );
  assert.equal(events.find((e) => e.kind === "exit")?.recordedMonth, 1);
  assert.deepEqual(outcomePointsOf(events).sort((a, b) => a - b), [0, 10, 70, 80, 90]);
  assert.equal(events.filter((e) => e.kind === "link").length, 5);
  for (const link of events.filter((e) => e.kind === "link")) {
    assert.equal(link.status, "recorded");
    assert.equal(link.actionMonth, 0);
    assert.equal(link.recordedMonth, scenario.outcomeObservationMonth);
  }
});

test("asOf 0 and 1 hide later outcome points and links", () => {
  for (const asOf of [0, 1]) {
    const visible = timelineAt(events, asOf);
    const points = outcomePointsOf(visible);
    for (const value of OUTCOME_VALUES) {
      assert.equal(
        points.includes(value),
        false,
        `asOf ${asOf} must not expose outcome ${value}`,
      );
    }
    assert.equal(visible.some((event) => event.kind === "link"), false);
    assert.equal(visible.some((event) => event.kind === "outcome"), false);
  }
});

test("asOf 1 adds only D exit compared with day 0", () => {
  const day0 = timelineAt(events, 0);
  const month1 = timelineAt(events, 1);
  assert.equal(day0.every((event) => event.kind === "action"), true);
  assert.equal(day0.length, 5);

  const added = month1.filter(
    (event) => !day0.some((prev) => prev.id === event.id),
  );
  assert.equal(added.length, 1);
  assert.equal(added[0]?.kind, "exit");
  assert.equal(added[0]?.participantId, "D");
});

test("asOf 6 and later show outcomes and links; year 1 and 3 add no rows", () => {
  const at6 = timelineAt(events, 6);
  const at12 = timelineAt(events, 12);
  const at36 = timelineAt(events, 36);

  assert.equal(at6.some((event) => event.kind === "outcome"), true);
  assert.equal(at6.some((event) => event.kind === "link"), true);
  assert.deepEqual(
    outcomePointsOf(at6).sort((a, b) => a - b),
    [0, 10, 70, 80, 90],
  );
  assert.deepEqual(
    at12.map((event) => event.id),
    at6.map((event) => event.id),
  );
  assert.deepEqual(
    at36.map((event) => event.id),
    at6.map((event) => event.id),
  );
});

test("visible outcome points match evaluate observations at the same asOf", () => {
  for (const asOf of [0, 1, 6, 12, 36]) {
    const visiblePoints = outcomePointsOf(timelineAt(events, asOf)).sort(
      (a, b) => a - b,
    );
    const result = evaluateAt(asOf);
    const enginePoints = result.participants
      .flatMap((p) =>
        p.lines
          .filter((line) => line.phase === "late" && line.outcomePoints !== undefined)
          .map((line) => line.outcomePoints as number),
      )
      .sort((a, b) => a - b);

    if (asOf < scenario.outcomeObservationMonth) {
      assert.deepEqual(visiblePoints, []);
      assert.deepEqual(enginePoints, []);
    } else {
      assert.deepEqual(visiblePoints, enginePoints);
    }
  }
});
