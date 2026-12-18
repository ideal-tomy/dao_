// 教材内の相対日。発生と報告・確認を別の時点として管理する。
export const settings = {
  skill: [
    "半年後、新人が品質を保って一人で作業できる",
    "青木さん",
    "現場責任者",
    "半年後",
    180,
    "自力で品質合格",
    [true, false, true],
    "作業チェック表",
    "新人",
    "練習記録",
    "佐藤さん",
    "手順書の改訂履歴",
  ],
  medical: [
    "使い勝手の改善を再試作で確かめる",
    "佐藤さん",
    "森さん",
    "翌月",
    30,
    "検証完了・採用・改善",
    [true, true, null],
    "採用議事録",
    "伊藤さん",
    "設計変更",
    "現場担当",
    "検証への協力",
  ],
  care: [
    "本人が望む外出を支える",
    "花さん",
    "橋本さん",
    "12月21日",
    7,
    "希望に沿った外出日",
    ["12/21"],
    "訪問記録",
    "ご本人",
    "希望の表明",
    "付き添い担当",
    "外出の支援",
  ],
  learn: [
    "他の学習者が自力で応用できる",
    "質問者",
    "教材担当者",
    "翌週",
    7,
    "改訂反映・応用合格",
    [true, null],
    "改訂履歴",
    "回答者",
    "解説の補足",
    "学習者",
    "復習記録",
  ],
  fan: [
    "初参加者が安心して再参加できる",
    "受付係",
    "運営担当",
    "翌月",
    30,
    "声が届いた開催回",
    ["第1回"],
    "アンケート",
    "主催者",
    "会場設計",
    "参加者",
    "再参加の声",
  ],
  farm: [
    "当番を越えて生育を支える",
    "水管理の代行者",
    "管理者",
    "収穫時",
    90,
    "当季の生育・翌季の再現",
    [true, null],
    "生育表",
    "土地提供者",
    "区画の提供",
    "当番",
    "道具と日々の作業",
  ],
  stars: [
    "字幕で上映に参加できる人を増やす",
    "提案した市民",
    "上映担当",
    "試写後",
    30,
    "試写利用・本上映利用",
    [true, null],
    "利用記録",
    "制作担当",
    "字幕制作",
    "協賛者",
    "費用負担",
  ],
  oss: [
    "同じ問題の再発を減らす",
    "保守担当",
    "利用者",
    "翌週",
    7,
    "解決・再発減少",
    [true, null],
    "返信",
    "開発者",
    "修正履歴",
    "利用者",
    "動作確認",
  ],
  shops: [
    "地域内で複数の店を回ってもらう",
    "紹介元の店",
    "事務局",
    "翌日",
    1,
    "利用を確認した紹介先",
    ["店舗A"],
    "利用明細",
    "受入店",
    "来店記録",
    "住民",
    "混雑の報告",
  ],
  grants: [
    "整備後も使われる公園を増やす",
    "提案住民",
    "事務局",
    "月末",
    30,
    "支援者と整備後の利用",
    [10, null],
    "支援台帳",
    "支援者",
    "少額支援",
    "公園利用者",
    "利用調査",
  ],
  recovery: [
    "配送先が変わっても物資を届ける",
    "事業者",
    "地区代表",
    "訓練後",
    1,
    "受領・別班で再現",
    [true, null],
    "受領記録",
    "住民",
    "道案内",
    "自治体",
    "受入調整",
  ],
};
export function scenario(c) {
  const [
    goal,
    actor,
    reviewer,
    when,
    day,
    unit,
    values,
    source,
    second,
    note,
    third,
    work,
  ] = settings[c.id];
  const action = {
    id: c.actionId,
    caseId: c.id,
    actor,
    at: 0,
    logged: 0,
    burden: c.id === "skill" ? "2時間" : "未計測",
  };
  const roles = [
    [actor, c.action],
    [second, note],
    [third, work],
  ].map(([person, reason], i) => ({ person, reason, id: c.id + "-role-" + i }));
  const observation = {
    id: c.id + "-obs",
    target: action.id,
    occurred: day - 1,
    known: day,
    reviewer,
    source,
    unit,
    values,
    other: c.other,
    complete: !values.includes(null),
    evidenceId: c.id + "-file",
    period: when,
  };
  return {
    goal,
    actor,
    reviewer,
    when,
    day,
    action,
    roles,
    observation,
    unit,
    source,
  };
}
export function records(c, split = false, extra = false) {
  const report = (n, action = c.actionId) => ({
    id: c.id + "-report-" + n,
    action,
    kind: "報告",
    source: c.report,
    scope: "組織",
    day: 0,
  });
  return [
    report(1),
    {
      ...report("file"),
      source: c.id === "skill" ? "教材" : settings[c.id][7],
      kind: "添付",
      id: c.id + "-file",
    },
    ...(split ? [report(2), report(3)] : []),
    ...(extra ? [report(4, c.id + "-02")] : []),
  ];
}
export function count(log, day) {
  const reports = new Map();
  for (const r of log)
    if (
      r.kind === "報告" &&
      r.scope === "組織" &&
      r.day <= day &&
      !reports.has(r.id)
    )
      reports.set(r.id, r.action);
  return { reports: reports.size, actions: new Set(reports.values()).size };
}
export function follow(edges, root, day) {
  const seen = new Set([root]),
    found = [];
  function walk(id) {
    for (const edge of edges) {
      if (
        edge.from !== id ||
        edge.known > day ||
        edge.at > day ||
        seen.has(edge.to) ||
        edge.state === "関連なし"
      )
        continue;
      seen.add(edge.to);
      found.push(edge);
      walk(edge.to);
    }
  }
  walk(root);
  return found;
}
export function timeline(c, day) {
  const m = scenario(c),
    obs = m.observation;
  const edges = [
    {
      from: c.actionId,
      to: obs.id,
      at: obs.occurred,
      known: obs.known,
      state: "関連確認",
      title: m.when,
      text: c.evidence,
    },
  ];
  if (c.id === "skill")
    edges.push(
      {
        from: obs.id,
        to: "mentor",
        at: 365,
        known: 365,
        state: "確認中",
        title: "1年後",
        text: "新人が次の新人を指導した。",
      },
      {
        from: c.actionId,
        to: "reuse",
        at: 1095,
        known: 1095,
        state: "確認中",
        title: "3年後",
        text: "別部署が手順書を利用した。",
      },
    );
  return follow(edges, c.actionId, day);
}
export function subsequent(id, obs) {
  const values =
    id === "skill"
      ? [true, true, true]
      : ["care", "shops", "fan"].includes(id)
        ? ["1", "2"]
        : obs.values.map((x) => (x === null ? true : x));
  return {
    ...obs,
    id: obs.id + "-next",
    values,
    complete: true,
    period: obs.complete ? "次期" : "追加確認",
    known: obs.known + 1,
    occurred: obs.known + 1,
  };
}
export function assess(id, obs, rule, asOf) {
  if (obs.known > asOf || obs.occurred > asOf) return null;
  const v = obs.values,
    strict = rule === "B";
  if (id === "skill") {
    if (!strict && v.includes(true)) return true;
    if (v.length < 3 || v.slice(-3).includes(null)) return null;
    return strict ? v.slice(-3).every(Boolean) : false;
  }
  if (["care", "shops", "fan"].includes(id)) {
    if (new Set(v.filter(Boolean)).size >= (strict ? 2 : 1)) return true;
    return obs.complete ? false : null;
  }
  const a =
    id === "medical" ? v[0] && v[1] : id === "grants" ? v[0] >= 10 : v[0];
  return strict ? (a ? v.at(-1) : a) : a;
}
export function future([met, pending, hours]) {
  if (
    ![met, pending, hours].every((n) => Number.isSafeInteger(n) && n >= 0) ||
    met + pending > 10
  )
    throw Error(
      "達成は確認済みの対象数以内、時間は0以上の整数で入力してください。",
    );
  return { met, pending, missed: 10 - met - pending, hours };
}
export function certify(entries, c, role, reason, period) {
  if (!reason.trim()) throw Error("寄与を確認できた理由を選んでください。");
  const key = [c.id, role.id, c.actionId, c.reward, period].join("/");
  if (entries.some((x) => x.key === key)) return entries;
  return [
    ...entries,
    {
      key,
      reason,
      reviewer: scenario(c).reviewer,
      person: role.person,
      period,
      activity: c.actionId,
      type: c.reward,
    },
  ];
}
export function disclosure(c, consent = false, version = 2) {
  const view = {
    goal: scenario(c).goal,
    version,
    applies: version === 1 ? "当期" : "次期開始日",
    rule: version === 1 ? "報告ごとに集計" : "同じ行動は1回として集計",
    reason: version === 1 ? "活動の記録を残す" : "分割による重複を防ぐ",
    approval: "担当者が確認し、参加者の合意を記録",
    total: "非公開（少数）",
  };
  if (consent && c.id !== "care")
    view.achievement =
      c.id === "skill" ? "技能指導の実施を確認" : "共同活動への参加を確認";
  return view;
}
export const matchesCopy = (copy, shown) =>
  JSON.stringify(copy) === JSON.stringify(shown);
export function production(hours) {
  return (8 - hours) * 10;
}
