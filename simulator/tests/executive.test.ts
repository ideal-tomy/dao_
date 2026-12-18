import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cases } from "../src/executive/cases.mjs";
import {
  applyCorrection,
  evaluateAxes,
  fundingComparison,
  rateHistory,
  rateAt,
  v2Scale,
} from "../src/executive/model-v2.mjs";
import { v2SkillPeople } from "../src/executive/v2-axes.mjs";
import {
  scenario,
  records,
  count,
  timeline,
  assess,
  subsequent,
  future,
  certify,
  disclosure,
  matchesCopy,
  production,
  follow,
} from "../src/executive/model.mjs";
const spec = JSON.parse(
  readFileSync("docs/DAO_Executive_Demo_Kit/cases.json", "utf8"),
);
assert.equal(cases.length, 11);
for (const c of cases)
  test("経営者体験 " + c.name, () => {
    const { atReview, ...rest } = spec.find(
      (v: { id: string }) => v.id === c.id,
    );
    const { v2Axes, v2People, ...legacyCase } = c;
    assert.deepEqual(rest, legacyCase);
    assert.equal(v2Axes.length, 5);
    assert.ok(v2Axes.every((axis: { name: string; evidence: string; unit: string; condition: string; scope: string; reviewer: string; risk: string; reward: string }) =>
      [axis.name, axis.evidence, axis.unit, axis.condition, axis.scope, axis.reviewer, axis.risk, axis.reward].every(Boolean),
    ));
    assert.equal(v2People.length, 3);
    const m = scenario(c),
      obs = m.observation;
    assert.deepEqual(count(records(c), 0), { reports: 1, actions: 1 });
    const log = records(c, true, true);
    assert.deepEqual(count([...log, log[0]], 0), { reports: 4, actions: 2 });
    assert.deepEqual(count(records(c, true), 0), { reports: 3, actions: 1 });
    assert.equal(timeline(c, 0).length, 0);
    for (const rule of ["A", "B"]) {
      assert.equal(assess(c.id, obs, rule, m.day - 1), null);
      assert.equal(assess(c.id, obs, rule, m.day), atReview[rule]);
      const later = subsequent(c.id, obs);
      assert.equal(assess(c.id, later, rule, m.day), null);
      assert.equal(assess(c.id, later, rule, m.day + 1), true);
    }
    for (const v of Object.values(c.future)) {
      const { met, pending, missed } = future(v);
      assert.equal(met + pending + missed, 10);
    }
    const fake = {
      ...c,
      privateNote: "SECRET",
      name: "SECRET",
      photo: "SECRET",
      memo: "SECRET",
    };
    const view = disclosure(fake);
    assert.doesNotMatch(JSON.stringify(view), /SECRET/);
    assert.deepEqual(disclosure(fake, false), view);
    assert.equal(matchesCopy(view, disclosure(c, true)), c.id === "care");
    assert.equal(matchesCopy(view, disclosure(c, false, 1)), false);
  });
test("個人への反映・再送・時点・循環・仮定編集", () => {
  const c = cases[0],
    m = scenario(c);
  assert.equal(production(0) - production(2), 20);
  assert.equal(
    assess("skill", { ...m.observation, values: [true, true] }, "B", 180),
    null,
  );
  assert.equal(timeline(c, 1095).length, 3);
  assert.equal(timeline(c, 180).length, 1);
  assert.equal(
    follow(
      [
        { from: 1, to: 2 },
        { from: 2, to: 1 },
      ],
      1,
      0,
    ).length,
    1,
  );
  const a = certify([], c, m.roles[0], "実演", "当期");
  assert.equal(certify(a, c, m.roles[0], "第三者確認", "当期").length, 1);
  assert.throws(() => certify([], c, m.roles[0], "", "当期"));
  for (const invalid of [
    [9, 2, 1],
    [1, 0, -1],
    [0, 2, 0.1],
    [NaN, 2, 1],
  ])
    assert.throws(() => future(invalid));
});

test("v2 5軸の評価と最大剰余配分が仕様値に一致する", () => {
  const expected = [
    [4091, 4091, 3818],
    [3818, 4091, 4091],
    [4000, 4000, 4000],
    [4500, 3600, 3900],
    [3628, 4186, 4186],
  ];
  for (let axis = 0; axis < 5; axis += 1) {
    const result = evaluateAxes(v2SkillPeople, axis);
    assert.equal(result.status, "ready");
    assert.deepEqual(result.rows.map((row: { amount: number }) => row.amount), expected[axis]);
    assert.equal(result.rows.reduce((sum: number, row: { amount: number }) => sum + row.amount, 0), 12_000);
  }
  const hold = evaluateAxes([{ id: "A", name: "A", scores: [6, null, 6, 6, 2] }], 0);
  assert.equal(hold.status, "pending");
  assert.equal(hold.remaining, 12_000);
  assert.equal(evaluateAxes([{ id: "A", name: "A", scores: [0, 0, 0, 0, 0] }], 0).status, "pending");
});

test("v2 将来率は翌月開始・12か月期限・更新履歴の合計で再計算する", () => {
  const positive = [{ id: "p1", participantId: "A", delta: 10, status: "approved", approvedMonth: 0, expiresMonth: 12 }];
  assert.equal(rateAt(positive, 0), 10_000);
  assert.equal(rateAt(positive, 1), 10_010);
  assert.equal(rateAt(positive, 12), 10_010);
  assert.equal(rateAt(positive, 13), 10_000);
  const one = rateHistory(positive, 36, v2Scale.monthlyBaseline);
  assert.equal(one[0].delta, 100);
  assert.equal(one.reduce((sum: number, row: { delta: number }) => sum + row.delta, 0), 1200);
  const renewed = [0, 12, 24].map((approvedMonth, i) => ({
    id: `p${i}`,
    participantId: "A",
    delta: 10,
    status: "approved",
    approvedMonth,
    expiresMonth: approvedMonth + 12,
  }));
  assert.equal(rateHistory(renewed, 36, 100_000).reduce((sum: number, row: { delta: number }) => sum + row.delta, 0), 3600);
  const cancelled = applyCorrection(positive, "p1", 7, "誤帰属を確認");
  assert.equal(rateHistory(cancelled, 36, 100_000).reduce((sum: number, row: { delta: number }) => sum + row.delta, 0), 600);
  assert.throws(() => applyCorrection(positive, "p1", 7, ""));
  const negative = [{ id: "n1", participantId: "A", delta: -10, status: "approved", approvedMonth: 0, expiresMonth: 12 }];
  assert.equal(rateHistory(negative, 36, 100_000).reduce((sum: number, row: { delta: number }) => sum + row.delta, 0), -1200);
});

test("v2 原資方式は組織負担と参加者間の移転を分けて計算する", () => {
  const events = [{ id: "p1", participantId: "A", delta: 10, status: "approved", approvedMonth: 0, expiresMonth: 12 }];
  const people = [
    { id: "A", name: "青木さん", baseline: 100_000 },
    { id: "B", name: "Bさん", baseline: 100_000 },
    { id: "C", name: "Cさん", baseline: 100_000 },
  ];
  const additional = fundingComparison(events, 1, people, "additional");
  assert.deepEqual(additional.rows.map((row: { amount: number }) => row.amount), [100_100, 100_000, 100_000]);
  assert.equal(additional.organizationDelta, 100);
  const shortfall = fundingComparison(events, 1, people, "additional", 50);
  assert.equal(shortfall.status, "pending");
  assert.equal(shortfall.pendingAdditional, 100);
  assert.deepEqual(shortfall.rows.map((row: { amount: number }) => row.amount), [100_000, 100_000, 100_000]);
  const fixed = fundingComparison(events, 1, people, "fixed");
  assert.deepEqual(fixed.rows.map((row: { amount: number }) => row.amount), [100_066, 99_967, 99_967]);
  assert.equal(fixed.total, 300_000);
  assert.equal(fixed.organizationDelta, 0);
  const flat = fundingComparison([], 1, people, "fixed");
  assert.deepEqual(flat.rows.map((row: { amount: number }) => row.amount), [100_000, 100_000, 100_000]);
});

test('経営者画面の色トークンと透過を検査する',()=>{
 const rules=readFileSync('src/executive/executive.css','utf8')
 const view=readFileSync('src/executive/demo.mjs','utf8')
 for(const [property,token] of [['text','#18232b'],['link','#005445'],['danger','#862820'],['on-dark','#fff']]){
   assert.ok(rules.toLowerCase().includes('--'+property+': '+token+';'))
 }
 for(const css of [rules,...Array.from(view.matchAll(/style="([^"]*)"/g),m=>m[1])]){
 for(const match of css.matchAll(/(?<![\w-])(color|opacity|-webkit-text-fill-color|fill|stroke)\s*:\s*([^;}]+)/g)){
 assert.match(match[2].trim(),/^(?:1|currentColor|inherit|var\(--(?:text|link|danger|on-dark)\))$/,match[0])
 }
 }
 assert.doesNotMatch(view,/text-(?:gray|neutral|slate)-|text-opacity-|disabled:opacity-/)
})
