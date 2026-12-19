const SCALE = 10_000;
const PREMIUM_LIMIT = 1_000;

const asInteger = (value, label) => {
  if (!Number.isSafeInteger(value)) throw new Error(`${label}は整数で指定してください。`);
  return value;
};

export function evaluateAxes(people, axisIndex, pool = 12_000) {
  if (!Number.isInteger(axisIndex) || axisIndex < 0 || axisIndex > 4) {
    throw new Error("重視する貢献軸を選んでください。");
  }
  asInteger(pool, "原資");
  if (pool < 0) throw new Error("原資は0以上で指定してください。");

  const rows = people.map((person) => {
    const scores = person.scores;
    if (!Array.isArray(scores) || scores.length !== 5) {
      throw new Error("各参加者に5軸の評価値が必要です。");
    }
    if (scores.some((score) => score === null || score === undefined)) {
      return { id: person.id, name: person.name, scores, numerator: null, score: null, amount: null };
    }
    if (scores.some((score) => !Number.isInteger(score) || score < 0 || score > 6)) {
      throw new Error("5軸の評価値は0〜6の整数で指定してください。");
    }
    const numerator = scores.reduce((sum, score) => sum + score, 0) + scores[axisIndex];
    return {
      id: person.id,
      name: person.name,
      scores: [...scores],
      numerator,
      score: numerator / 36 * 100,
      amount: 0,
    };
  });

  if (rows.some((row) => row.numerator === null)) {
    return { status: "pending", reason: "必要な根拠が未確認のため、この対象プールの相対配分を保留しています。", rows, pool, allocated: 0, remaining: pool };
  }
  const total = rows.reduce((sum, row) => sum + row.numerator, 0);
  if (total === 0) {
    return { status: "pending", reason: "確認済みの配分根拠がないため、原資を留保します。", rows, pool, allocated: 0, remaining: pool };
  }

  let allocated = 0;
  const ranked = rows.map((row) => {
    const exact = pool * row.numerator / total;
    const floor = Math.floor(exact);
    allocated += floor;
    return { row, floor, remainder: exact - floor };
  });
  const remaining = pool - allocated;
  const order = [...ranked].sort((a, b) =>
    b.remainder - a.remainder || a.row.id.localeCompare(b.row.id),
  );
  for (let index = 0; index < remaining; index += 1) order[index].floor += 1;
  for (const item of ranked) item.row.amount = item.floor;
  return { status: "ready", reason: "5軸の確認済み得点から比例配分しました。", rows, pool, allocated: pool, remaining: 0 };
}

export function activeDelta(events, month) {
  asInteger(month, "対象月");
  return events.reduce((sum, event) => {
    if (event.status !== "approved") return sum;
    if (month <= event.approvedMonth || month > event.expiresMonth) return sum;
    if (event.cancelledFromMonth !== undefined && month >= event.cancelledFromMonth) return sum;
    return sum + event.delta;
  }, 0);
}

export function rateAt(events, month) {
  const delta = activeDelta(events, month);
  return SCALE + Math.max(-PREMIUM_LIMIT, Math.min(PREMIUM_LIMIT, delta));
}

export function rateHistory(events, periods = 36, baseline = 100_000) {
  asInteger(periods, "期間");
  asInteger(baseline, "基準pt");
  if (periods < 0 || baseline < 0) throw new Error("期間と基準ptは0以上で指定してください。");
  return Array.from({ length: periods }, (_, index) => {
    const month = index + 1;
    const rate = rateAt(events, month);
    const amount = Math.floor((baseline * rate + SCALE / 2) / SCALE);
    return { month, rate, amount, delta: amount - baseline };
  });
}

export function fundingComparison(
  events,
  month,
  participants,
  poolMode = "additional",
  availableAdditional = Number.POSITIVE_INFINITY,
) {
  const rate = rateAt(events, month);
  const weights = participants.map((person) => {
    asInteger(person.baseline, "基準pt");
    if (person.baseline < 0) throw new Error("基準ptは0以上で指定してください。");
    const applies = person.id === "A";
    const weight = applies ? Math.floor((person.baseline * rate + SCALE / 2) / SCALE) : person.baseline;
    return { ...person, rate: applies ? rate : SCALE, weight };
  });

  if (poolMode === "additional") {
    if (availableAdditional !== Number.POSITIVE_INFINITY &&
      (!Number.isSafeInteger(availableAdditional) || availableAdditional < 0)) {
      throw new Error("追加原資は0以上の整数で指定してください。");
    }
    const requested = weights.reduce((sum, person) => sum + person.weight - person.baseline, 0);
    const canFundAll = requested <= availableAdditional;
    const rows = weights.map((person) => ({
      ...person,
      amount: person.baseline + (canFundAll ? person.weight - person.baseline : 0),
      delta: canFundAll ? person.weight - person.baseline : 0,
    }));
    return {
      mode: poolMode,
      rows,
      baselineTotal: weights.reduce((sum, person) => sum + person.baseline, 0),
      total: rows.reduce((sum, person) => sum + person.amount, 0),
      organizationDelta: rows.reduce((sum, person) => sum + person.delta, 0),
      requestedAdditional: requested,
      availableAdditional,
      pendingAdditional: canFundAll ? 0 : requested,
      status: canFundAll ? "ready" : "pending",
    };
  }

  if (poolMode !== "fixed") throw new Error("原資方式を選択してください。");
  const pool = weights.reduce((sum, person) => sum + person.baseline, 0);
  const totalWeight = weights.reduce((sum, person) => sum + person.weight, 0);
  if (totalWeight === 0) {
    return {
      mode: poolMode,
      rows: weights.map((person) => ({ ...person, amount: 0, delta: -person.baseline })),
      baselineTotal: pool,
      total: 0,
      organizationDelta: -pool,
      status: "pending",
    };
  }
  let allocated = 0;
  const shares = weights.map((person) => {
    const exact = pool * person.weight / totalWeight;
    const amount = Math.floor(exact);
    allocated += amount;
    return { person, amount, remainder: exact - amount };
  });
  const order = [...shares].sort((a, b) =>
    b.remainder - a.remainder || a.person.id.localeCompare(b.person.id),
  );
  for (let index = 0; index < pool - allocated; index += 1) order[index].amount += 1;
  const rows = shares.map(({ person, amount }) => ({
    ...person,
    amount,
    delta: amount - person.baseline,
  }));
  return {
    mode: poolMode,
    rows,
    baselineTotal: pool,
    total: pool,
    organizationDelta: 0,
    status: "ready",
  };
}

export function applyCorrection(events, eventId, effectiveMonth, reason) {
  asInteger(effectiveMonth, "訂正の適用月");
  if (!reason?.trim()) throw new Error("訂正理由を記録してください。");
  const target = events.find((event) => event.id === eventId);
  if (!target || target.status !== "approved") throw new Error("訂正する承認済み履歴が見つかりません。");
  if (target.cancelledFromMonth !== undefined) return events;
  return events.map((event) => event.id === eventId
    ? { ...event, cancelledFromMonth: effectiveMonth, correctionReason: reason.trim() }
    : event,
  );
}

export const v2Scale = Object.freeze({
  rateBase: SCALE,
  deltaLimit: PREMIUM_LIMIT,
  monthlyBaseline: 100_000,
  maxMonths: 12,
});
