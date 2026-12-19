import { cases } from "./cases.mjs";
import {
  firstTourAxes,
  caseGroups,
  guidedFacts,
  questions,
  processes,
  routeMap,
} from "./first-tour.mjs";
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
} from "./model.mjs";
import {
  applyCorrection,
  evaluateAxes,
  fundingComparison,
  rateHistory,
  rateAt,
  v2Scale,
} from "./model-v2.mjs";
const html = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const verdict = (x) => (x === null ? "未確認" : x ? "達成" : "未達");
const titles = [
  "現行制度",
  "現行制度",
  "影響を追う",
  "数え方を点検",
  "基準を比べる",
  "来期を考える",
  "見直し案",
  "公開見本",
  "現場の記録",
  "事例を選ぶ",
  "5軸の評価基準",
  "同じ履歴で配分を比較",
  "将来還元率と貢献履歴",
  "原資と参加者への影響",
  "責任・異議・まとめ",
  "仕事を見る",
  "その後を知る",
  "評価を比べる",
  "人に伝える",
];
const options = {
  baseline: "現行指標を優先",
  volume: "報告件数を重視",
  impact: "成果を重視",
};
function initial(id) {
  return {
    id,
    step: 15,
    choice: 0,
    day: 0,
    role: 0,
    rule: "A",
    entries: [],
    plan: "impact",
    view: 0,
    edits: {},
    appeal: 0,
    v2Axis: null,
    v2RateMode: "hold",
    v2FundingMode: "additional",
    v2AdditionalBudget: 100,
    v2Responsibility: "implementation",
    tourAxis: null,
    tourCompare: null,
    tourDay: 0,
    tourAction: null,
    libraryPreview: null,
    tourExplain: false,
    tourOrigin: 15,
    tourReturn: null,
  };
}
export function mount(root, host = "skill", fieldURL = "/") {
  const key = "contribution-executive-v1-" + host;
  let s = { ...initial(host), step: cases.length > 1 ? 9 : 15 },
    undo = [],
    memo = "",
    handlers = [],
    error = "",
    notice = "",
    restore = null;
  try {
    const cached = JSON.parse(sessionStorage.getItem(key));
    if (
      cached &&
      cases.some((c) => c.id === cached.id) &&
      titles[cached.step]
    ) {
      s = cached;
      restore = s.scroll;
    }
  } catch {}
  if (
    s.v2Axis !== null &&
    (!Number.isInteger(s.v2Axis) || s.v2Axis < 0 || s.v2Axis > 4)
  )
    s.v2Axis = null;
  if (
    !["hold", "approved", "corrected", "negative", "renewed"].includes(
      s.v2RateMode,
    )
  )
    s.v2RateMode = "hold";
  if (!["additional", "fixed"].includes(s.v2FundingMode))
    s.v2FundingMode = "additional";
  if (![50, 100].includes(s.v2AdditionalBudget)) s.v2AdditionalBudget = 100;
  if (!["implementation", "decision-info"].includes(s.v2Responsibility))
    s.v2Responsibility = "implementation";
  const primary = (label, fn, disabled = false) =>
    button(label, fn, "primary", disabled);
  function button(label, fn, cls = "", disabled = false, pressed) {
    const i = handlers.push(fn) - 1;
    return `<button type="button" data-x="${i}" class="${cls}" ${disabled ? "disabled" : ""} ${pressed === undefined ? "" : 'aria-pressed="' + pressed + '"'}>${label}</button>`;
  }
  const tab = (label, selected, fn) =>
    button(label, fn, selected ? "active" : "", false, selected);
  const line = (key, value) =>
    `<div class="row"><span>${key}</span><b>${value}</b></div>`;
  const box = (title, body) => `<section><h2>${title}</h2>${body}</section>`;
  const detail = (title, body) =>
    `<details><summary>${title}</summary>${body}</details>`;
  const grid = (left, right) => `<div class="split">${left}${right}</div>`;
  const info = (message) => `<p class="info">${message}</p>`;
  function reset(id) {
    s = { ...initial(id), category: s.category, listY: s.listY };
    undo = [];
    memo = "";
  }
  function go(step) {
    if (step === 9 && s.step !== 9) s.libraryFrom = s.step;
    if (step >= 7 && step !== 9 && s.step < 7) s.origin = s.step;
    if (step >= 15) s.tourReturn = null;
    if (step === 7) s.changed = false;
    s.step = step;
  }
  function back() {
    if (s.step === 15) {
      go(9);
      return;
    }
    if (s.step >= 15 && s.step <= 18) go(s.step - 1);
    else if (s.step === 9) go(s.libraryFrom ?? 15);
    else if (s.step >= 10) go(s.step === 10 ? (s.origin ?? 4) : s.step - 1);
    else go(s.step >= 7 ? (s.origin ?? 0) : s.step - 1);
  }
  function store() {
    sessionStorage.setItem(key, JSON.stringify(s));
  }
  function render() {
    handlers = [];
    const c = cases.find((x) => x.id === s.id),
      m = scenario(c),
      skill = c.id === "skill",
      local = c.id === host;
    const { step, day } = s,
      role = m.roles[s.role],
      obs = m.observation,
      atReview = day >= m.day;
    const target = s.more ? subsequent(c.id, obs) : obs;
    const met = assess(c.id, target, s.rule, target.known);
    const current = skill ? "生産を優先する" : c.baseline,
      alternative = skill ? "2時間を指導に使う" : c.action;
    const picked =
      s.choice === null
        ? "未選択（行動は設定しません）"
        : s.choice
          ? alternative
          : current;
    const actionName = skill ? "指導" : c.id === "care" ? "支援" : "活動";
    const first = skill
      ? "新人に仕事を教えると、今月の生産実績が下がります。あなたならどうしますか？"
      : c.question;
    const choices = [current, alternative];
    const badge =
      step > 1 && step < 7
        ? `<div class="context">最初の選択　${picked}${!s.choice ? "　／　以下は別案を選んだ場合の仮定" : ""}</div>`
        : "";
    const roles = () =>
      `<div class="tabs">${m.roles
        .map((r, i) =>
          tab(r.person, s.role === i, () => {
            s.role = i;
            s.reason = "";
          }),
        )
        .join(
          "",
        )}</div>${line("注目する人", role.person)}<p>${role.reason}</p>`;
    const logs = records(c, s.split, s.extra),
      stats = count(logs, 0);
    const plan = (k) => future(s.edits[k] || c.future[k]);
    const planId = (k) => (k === "impact" && s.delay ? "delay" : k);
    const chosen = plan(planId(s.plan));
    const bodyUnit = skill ? "人" : c.id === "care" ? "回" : "件";
    const risk = (k) =>
      k === "volume"
        ? c.riskA
        : k === "impact"
          ? c.riskB
          : "指標に出ない仕事が見落とされる";
    const v2EvidenceEvents = () => {
      const axis = c.v2Axes[s.v2Axis];
      if (!axis) return [];
      const event = (
        id,
        delta,
        approvedMonth,
        expiresMonth,
        reason,
        status = "approved",
      ) => ({
        id: `${c.id}-${id}`,
        participantId: "A",
        axisId: axis.name,
        delta,
        approvedMonth,
        expiresMonth,
        status,
        reason,
        evidence: axis.evidence,
        scope: axis.scope,
        decisionMaker: "制度を承認した代表者・役員（架空）",
        implementer: scenario(c).actor,
        reviewer: axis.reviewer,
      });
      if (s.v2RateMode === "approved") {
        return [
          event(
            "impact-01",
            10,
            0,
            12,
            "翌年の別部署での利用を独立した記録で確認",
          ),
        ];
      }
      if (s.v2RateMode === "corrected") {
        return applyCorrection(
          [event("impact-01", 10, 0, 12, "誤って本人へ帰属した利用記録")],
          `${c.id}-impact-01`,
          7,
          "別部署の記録を再確認し、寄与の帰属が誤りと判明",
        );
      }
      if (s.v2RateMode === "negative") {
        return [
          event(
            "impact-negative-01",
            -10,
            0,
            12,
            "独立審査で本人の責任範囲にある悪影響を確認",
          ),
        ];
      }
      if (s.v2RateMode === "renewed") {
        return [
          event("impact-year-1", 10, 0, 12, "初年度の別部署利用を確認"),
          event("impact-year-2", 10, 12, 24, "2年目に新しい拠点での利用を確認"),
          event("impact-year-3", 10, 24, 36, "3年目に別の独立した効果を確認"),
        ];
      }
      return [
        event(
          "impact-pending",
          10,
          0,
          12,
          "成果と個人への帰属は未確認",
          "pending",
        ),
      ];
    };
    const v2Events = v2EvidenceEvents();
    const v2Axes = c.v2Axes.map((axis, index) => ({
      axis,
      result: evaluateAxes(c.v2People, index),
    }));
    const v2Selected = v2Axes[s.v2Axis];
    const v2MonthOne = rateAt(v2Events, 1);
    const v2History = rateHistory(v2Events, 36, v2Scale.monthlyBaseline);
    const v2TotalDelta = v2History.reduce((sum, row) => sum + row.delta, 0);
    const v2Participants = [
      { id: "A", name: "青木さん", baseline: 100_000 },
      { id: "B", name: "Bさん", baseline: 100_000 },
      { id: "C", name: "Cさん", baseline: 100_000 },
    ];
    const v2Funding = fundingComparison(
      v2Events,
      1,
      v2Participants,
      s.v2FundingMode,
      s.v2FundingMode === "additional"
        ? s.v2AdditionalBudget
        : Number.POSITIVE_INFINITY,
    );
    const localContext = {
      learn: "葵さんの質問と、回答・教材改訂の履歴を相談画面で確認します。",
      fan: "美咲さんの会場案内。主催とレーベルを越えて使える特典の範囲は現場で確認します。",
      farm: "東区画の水やり。土地・道具・作業の記録をたどり、分配の総箱数は農園で確認します。",
      shops: "紹介元と受入店を地図で確かめ、住民の混雑負担も点検します。",
      grants:
        "青葉地区の公園整備。応援額が同じでも支援者数で配分案が変わります。",
      oss: "審査権には期限を設定します。解決件数だけで権限を与えません。",
      recovery: "自治体の受入と住民の協力履歴を別々に残します。",
      stars: "協賛者の招待席と、市民の番組投票は別に扱います。",
      medical:
        "操作パネルの改良。未提出なら報告案を開きます。活動承認と議決権の付与は別です。",
      care: "小川家の生活記録。未共有の日記は花さんだけが確認できます。",
    };
    const publicButton = () =>
      button(
        "公開見本",
        () => {
          s.view = 2;
          go(7);
        },
        "link",
      );
    const field = () =>
      local && host !== "skill"
        ? `<a href="${fieldURL}?executiveField=1">現場で確かめる ↗</a>`
        : button("現場で確かめる", () => go(8), "link");
    const next = (label, n = step + 1) =>
      primary(label + "　→", () => {
        if (n === 3) {
          s.day = m.day;
          s.split = false;
          s.extra = false;
          s.group = false;
        }
        if (n === 4) {
          s.split = s.extra = s.group = false;
        }
        go(n);
      });
    function table(o) {
      const values = o.values;
      if (skill)
        return `<p>指導前は毎回、助言が必要でした。</p><div class="checks">${values.map((v, i) => `<div class="${v ? "ok" : "warn"}">${i + 1}回目<b>${v ? "自力" : "助言あり"}</b>品質合格</div>`).join("")}</div><p>同じ条件で自力合格　<b>${values.filter(Boolean).length} / ${values.length} 回</b></p>`;
      return (
        line(
          o.unit,
          values
            .map((v) =>
              v === true ? "確認済み" : v === null ? "未確認" : html(v),
            )
            .join(" ／ "),
        ) + `<p>${s.more ? c.ruleB + "を確認した場合の例" : c.evidence}</p>`
      );
    }
    const trail = () =>
      timeline(c, day)
        .map(
          (e) =>
            `<div class="event ${e.state === "確認中" ? "tentative" : ""}"><b>${e.title}${e.state === "確認中" ? " ・ 関連は仮説" : ""}</b><p>${e.to === obs.id && !skill ? m.reviewer + "が" + m.source + "を確認" : e.text}</p>${detail("関連の根拠と別の要因", `<p>${e.state === "確認中" ? "波及の仮説。出来事との因果は未確認です。" : "関連する資料　" + obs.source + " ／ " + m.reviewer + "が確認"}</p><p>ほかの要因　${c.other}</p>`)}</div>`,
        )
        .join("");
    const time = () =>
      `<div class="tabs">${[
        [0, "当日"],
        [m.day, m.when],
        ...(skill
          ? [
              [365, "1年後"],
              [1095, "3年後"],
            ]
          : []),
      ]
        .map(([v, t]) => tab(t, v === day, () => (s.day = v)))
        .join("")}</div>`;
    const linkResearch = () =>
      host === "skill" && skill
        ? `<a href="/research/ledger?executive=${day >= 1095 ? 36 : day >= 365 ? 12 : atReview ? 6 : 0}">5人の報酬試算を見る ↗</a><small>研究用の別データです。青木さんの50点・90点は試算用の仮定です。観察の回数から点には換算しません。</small>`
        : "";
    function tour() {
      const axes = c.v2Axes.map((axis, i) => {
        const copy = firstTourAxes[c.id][i];
        return Array.isArray(copy)
          ? copy
          : [copy, `${axis.evidence}で確認します。`];
      });
      const selected = s.tourAxis;
      const axis = c.v2Axes[selected];
      const recovery = c.id === "recovery";
      const scene = skill
        ? "青木さんは普段、8時間で部品を80個作ります。この日は新人に教えるために2時間を使い、生産数は60個でした。"
        : recovery
          ? "災害に備えた配送訓練で、物資の届け先が急に変わりました。配送を担当した事業者は、地域の住民と道を確かめ、別の避難所へ向かいました。"
          : c.id === "medical"
            ? "手袋をしたままではボタンを押しにくい。そんな声を受け、佐藤さんは夜勤のスタッフが試作品を使えるよう日程を調整しました。"
            : `${c.action}場面です。記録に残ったのは「${c.report}」です。`;
      const diagram = skill
        ? `<div class="hours"><b>いつもの日　80個</b><div>生産 8時間</div><b>教えた日　60個</b><div>生産 6時間<span>指導 2時間</span></div></div>`
        : recovery
          ? `<figure>${routeMap}<figcaption>${step === 15 ? "予定経路" : "訓練の経路"}　物資集積所から変更後の避難所へ</figcaption></figure>`
          : `<div class="process" aria-label="確認する流れ">${processes[c.id].map((x) => `<b>${x}</b>`).join(" → ")}</div>`;
      if (step === 15)
        return `<div class="duo"><div><h1>${questions[c.id].replace(/、(.+?)？$/, "、<wbr><em>$1？</em>")}</h1><p>${html(scene)}</p>${diagram}
        ${button("現場の判断から試す", () => go(0), "quiet")}
        ${
          skill
            ? `<details class="tour-action"><summary>生産と指導のどちらを優先するか考える</summary><p>この選択は場面の違いを見るためのものです。評価基準とは別に選べます。</p>${button(
                "8時間すべてを生産に使う",
                () => {
                  s.tourAction = "production";
                },
              )}${button("2時間を指導に使う", () => {
                s.tourAction = "teaching";
              })}${s.tourAction ? `<p>選択した場面：${s.tourAction === "production" ? "8時間を生産に使う" : "2時間を指導に使う"}</p>` : ""}</details>`
            : c.id === "medical"
              ? `<details class="tour-action"><summary>次の試作を誰と決めるか考える</summary><p>誰の意見を話し合いに含めるかという選択です。評価基準や議決の権利とは分けて考えます。</p>${button(
                  "資金を出した人だけで決める",
                  () => {
                    s.tourAction = "medical-funder";
                  },
                )}${button("現場で試した人も交えて決める", () => {
                  s.tourAction = "medical-field";
                })}${s.tourAction?.startsWith("medical-") ? `<p>今の選択：${s.tourAction === "medical-funder" ? "資金を出した人だけで決める" : "現場で試した人も交えて決める"}</p>` : ""}</details>`
              : ""
        }</div>
        <div><fieldset class="picks"><legend>いちばん重視する点を1つ選んでください。</legend>
        ${axes.map(([name, evidence], i) => `<label><input type="radio" name="tour-axis" value="${i}" ${selected === i ? "checked" : ""}><span><b>${html(name)}</b><small>${html(evidence)}</small></span></label>`).join("")}</fieldset>
        ${primary(
          skill
            ? "半年後の様子を見る"
            : recovery
              ? "訓練の結果を見る"
              : "その後の様子を見る",
          () => {
            if (skill && !s.visitedFacts) s.tourDay = 1;
            s.visitedFacts = true;
            go(16);
          },
          selected === null,
        )}</div></div>`;
      const facts = skill
        ? guidedFacts.skill
        : [
            {
              label: "確認記録",
              fact: recovery
                ? "変更後の避難所に、物資が届きました。"
                : c.evidence + "。",
              history: recovery ? c.evidence + "。" : c.other,
            },
          ];
      const chosen = facts[s.tourDay] || facts[0];
      const pending =
        recovery && selected === 2
          ? "到着の確認だけでは、引き継ぎは確認できません。次の班が手順を受け取り、実際に使った記録を確認します。"
          : skill && selected === 3 && s.tourDay < 2
            ? "次の人に教えた記録はまだありません。1年後の指導記録を確認します。"
            : `${axis.reviewer}が確認する項目は「${axis.condition}」です。${axes[selected][1]}`;
      if (step === 16)
        return `${
          skill
            ? `<div class="tabs">${facts
                .map((f, i) =>
                  tab(f.label, s.tourDay === i, () => {
                    s.tourDay = i;
                  }),
                )
                .join("")}</div>`
            : ""
        }
        <div class="finding"><div><b>${chosen.label}　分かったこと</b><h1>${html(chosen.fact.split("。")[0])}。</h1>${html(chosen.fact.split("。").slice(1).join("。"))}</div>${skill ? `<div class="process">${facts.map((f, i) => `<b class="${i === s.tourDay ? "now" : ""}">${f.label}</b>`).join(" → ")}</div>` : diagram}</div>
        ${c.id === "medical" ? info("試用の機会を作っても、投票権は自動では決まりません。") : ""}${s.tourAction === "production" ? info("ここでは2時間を指導に使った場合を見ています。") : ""}
        <div class="tour-findings"><div><h2>01　分かったこと</h2>${html(chosen.history)}
        ${detail("確認に使う記録を見る", line("活動", html(c.action)) + line("確認者", html(axis.reviewer)) + line("時点", chosen.label) + line("資料", html(c.report)) + line("ほかの要因", html(c.other)))}</div>
        <div><h2>02　これから確かめること</h2>${html(pending)}</div></div>
        <div class="end">重視した点　${html(axes[selected][0])}${primary("評価の違いを比べる", () => go(17))}</div>`;
      const compare =
        Number.isInteger(s.tourCompare) && s.tourCompare !== selected
          ? s.tourCompare
          : selected === 3
            ? 1
            : 3;
      const evaluations = [selected, compare].map((i) =>
        evaluateAxes(c.v2People, i),
      );
      const ready = evaluations.every((x) => x.status === "ready");
      const [baseline, alternative] = evaluations;
      const values = ready
        ? evaluations.map((x) => x.rows.find((r) => r.id === "A").amount)
        : [];
      const delta = ready ? values[1] - values[0] : null;
      const fmt = (n) => n.toLocaleString("ja-JP");
      const change =
        delta === 0
          ? "変わりません"
          : delta === null
            ? "確認待ち"
            : fmt(Math.abs(delta)) + "ポイント" + (delta > 0 ? "増" : "減");
      const reason = ready
        ? "選んだ項目の得点だけを2倍にします。全員の合計得点に占める青木さんの割合で配分が決まります。"
        : "確認済みの得点がそろうまで配分は保留です。";
      if (step === 17)
        return `<h1>重視する点を変えると、<wbr><em>${ready ? "青木さんの配分は？" : "必要な記録は？"}</em></h1>
        <p>${ready ? `3人に分ける合計${fmt(baseline.rows.reduce((a, r) => a + r.amount, 0))}ポイントと、仕事の記録は同じです。` : "同じ仕事を、2つの基準で見比べます。"}</p>
        <div class="comparison"><div class="difference"><b>${ready ? "青木さんの配分の変化" : "配分の試算"}</b>
        <strong>${ready && delta !== 0 ? `<span>${delta > 0 ? "+" : "−"}${fmt(Math.abs(delta))}</span> ポイント` : change}</strong>${reason}</div>
        <div>${[selected, compare]
          .map(
            (
              i,
              j,
            ) => `<div class="measure"><small>${j ? "比較する基準" : "最初の基準"}</small>　<b>${html(axes[i][0])}</b>
        ${ready ? `<div><i><u style="width:${(values[j] * 100) / Math.max(1, ...values)}%"></u></i>${fmt(values[j])}</div>` : `<p>${html(axes[i][1])}</p>`}</div>`,
          )
          .join("")}
        <label>別の基準を選ぶ<select data-tour-compare>${axes.map(([name], i) => (i === selected ? "" : `<option value="${i}" ${i === compare ? "selected" : ""}>${html(name)}</option>`)).join("")}</select></label>
        ${
          ready
            ? `${detail(
                "全員の内訳を見る",
                `<div class="v2-allocation-table">${alternative.rows
                  .map((row) => {
                    const prev = baseline.rows.find((x) => x.id === row.id);
                    return `<div class="v2-allocation-row"><b>${html(row.name)}</b><span>${prev.amount.toLocaleString("ja-JP")} → ${row.amount.toLocaleString("ja-JP")} pt</span><strong>${row.amount - prev.amount > 0 ? "+" : ""}${row.amount - prev.amount} pt</strong></div>`;
                  })
                  .join("")}</div>`,
              )}${detail("計算方法を見る", "選んだ項目だけ得点を2倍にし、ほかの項目は同じ重みで計算します。架空の3人分の比較用記録を使った試算です。半年後の2回／3回の確認から3工程の記録を導いたものではありません。")}`
            : ""
        }</div></div>
        <div class="end">${ready ? "配分の変化は、組織の成果の増加を意味しません。" : "確認待ちの項目は0点として扱いません。"}${primary("結果をまとめる", () => go(18))}</div>`;
      const result =
        `「${axes[selected][0]}」から「${axes[compare][0]}」に変えると、` +
        (ready
          ? `青木さんの配分は${change}${delta === 0 ? "" : "となります"}。`
          : `確認する資料は${c.v2Axes[compare].evidence}です。${reason}`);
      const rows = [
        ["その日の仕事", scene],
        ["後から分かったこと", chosen.fact],
        ["評価を変えた結果", result],
      ];
      const question = "皆さんの職場では、どんな仕事が評価から漏れていますか？";
      const share = [
        c.name + "の架空の事例による試算です。",
        ...rows.map((r) => r.join("　")),
        question,
      ].join("\n");
      const copy = async () => {
        try {
          await navigator.clipboard.writeText(share);
          notice = "説明文をコピーしました";
        } catch {
          notice = "文章を選んでコピーしてください";
        }
        render();
        if (notice.startsWith("文章")) {
          const field = root.querySelector("[data-share-text]");
          field.closest("details").open = true;
          field.select();
        }
      };
      return `<div class="duo"><div><h1>${skill ? "新人に教えた<wbr><em>2時間の、その後。</em>" : html(c.name) + "を振り返る"}</h1><p>会議で伝えるポイントを3つにまとめました。</p>
        ${primary("説明文をコピーする", copy)}
        ${button(
          s.large ? "元の大きさに戻す" : "大きく表示する",
          () => {
            s.large = !s.large;
          },
          "quiet",
        )}
        ${detail("説明文を選択する", `<textarea aria-label="説明文" readonly data-share-text>${html(share)}</textarea>`)}</div>
        <div class="recap ${s.large ? "large" : ""}">${rows.map(([k, v], i) => `<div><b>0${i + 1}　${k}</b><p>${html(v)}</p></div>`).join("")}</div></div>
        <div class="end meeting">${question}${button("別の事例で試す", () => go(9), "quiet")}</div>
        ${detail("初めて聞く人への30秒の例", html([scene, chosen.fact, result, question].join("")))}${button("同じ事例を最初から見る", () => reset(c.id), "quiet")}${detail(
          "さらに詳しく試す",
          `${button("現場の判断から見る", () => {
            s.tourReturn = 18;
            go(0);
          })}${button("同じ履歴で5軸を比較する", () => {
            s.v2Axis = selected;
            s.origin = 15;
            s.tourReturn = 18;
            go(10);
          })}${button("将来還元率と貢献履歴", () => {
            s.v2Axis = selected;
            s.origin = 15;
            s.tourReturn = 18;
            go(12);
          })}${button("原資負担を比べる", () => {
            s.v2Axis = selected;
            s.origin = 15;
            s.tourReturn = 18;
            go(13);
          })}${button("全事例を見る", () => go(9))}`,
        )}`;
    }
    function content() {
      if (step >= 15) return tour();
      switch (step) {
        case 0:
          return `<div class="intro"><div><p class="eyebrow">${c.name}　／　代表・役員として体験</p><h1>${first}</h1><p class="goal"><b>チームの目標</b>　${m.goal}</p></div><div class="decision"><b>現場の判断から体験する</b>${choices
            .map((v, i) =>
              button(
                `<span>${v}</span><span aria-hidden="true">→</span>`,
                () => {
                  s.choice = i;
                  s.fieldTouched = true;
                  go(1);
                },
                "choose",
              ),
            )
            .join(
              "",
            )}<small>行動の選択から始めます。両方の結果を比較できます。</small>
<section class="v2-entry"><h2>5軸評価から体験する</h2><p>重視する貢献を選ぶと確認根拠を見られます。行動は未選択のまま進みます。</p><div class="v2-entry-axis-list">${c.v2Axes
            .map((axis, index) =>
              button(
                html(axis.name),
                () => {
                  s.choice = null;
                  s.origin = 0;
                  s.v2Axis = index;
                  go(10);
                },
                "v2-entry-axis",
              ),
            )
            .join("")}</div>${primary("5つの基準を見て選ぶ　→", () => {
            s.choice = null;
            s.origin = 0;
            s.v2Axis = null;
            go(10);
          })}</section></div></div>`;
        case 1:
          return `<h1>今の評価に残るのは、どんな仕事ですか？</h1>${grid(...choices.map((v, i) => box(s.choice === i ? "あなたの選択" : "比較する案（仮定）", `<p>${v}</p>${skill ? `<strong>${production(i * 2)} 個</strong><div class="meter"><i style="width:${(production(i * 2) / 80) * 100}%"></i></div>${line("生産", 8 - i * 2 + "時間")}${line("指導", i * 2 + "時間")}` : line("集計の対象", i ? c.report : c.metric)}`)))}${info(skill ? "1日8時間、1時間に10個と仮定。生産数だけを見ると20個の差がつき、教えた2時間は実績に残りません。" : c.metric + "だけでは「" + c.action + "」という仕事は見えません。")}${next(!s.choice ? "もし別案を選んでいたら" : "その後の影響を追う")}`;
        case 2:
          return `<h1>${skill ? "あの2時間のあと、何が起きた？" : "この仕事は誰に届きましたか？"}</h1>${time()}${grid(box("当日の仕事", `<p>${c.action}</p>${detail("記録を開く", line("報告", c.report) + line("関連資料", skill ? "教材" : m.source + "（確認時に参照）") + info(skill ? "日報と教材は2つの資料です。元の指導は1回です。" : "元になる活動は1件です。"))}${localContext[c.id] ? "<small>" + localContext[c.id] + "</small>" : ""}${field()}${atReview ? roles() : ""}`), box(atReview ? obs.source + "　／　" + m.reviewer : "成果はまだ未確認", atReview ? table(obs) + trail() + (skill && day < 1095 ? "<small>上の時間軸で1年後・3年後の波及も追えます。</small>" : !skill ? info(c.ripple) : "") : info("実施したことと、後から分かる成果を分けます。")))}
 ${atReview ? next("報告の数え方を試す") : primary(m.when + "の結果を見る　→", () => (s.day = m.day))}`;
        case 3:
          return `<h1>${c.report}1件を実績1件と数えたら？</h1>${grid(
            box(
              "現場の記録",
              `<p>${c.split}</p><div class="reports">${logs
                .filter((r) => r.kind === "報告")
                .map(
                  (r, i) =>
                    `<div>報告 ${i + 1}　→　${actionName} ${r.action === c.actionId ? 1 : 2}</div>`,
                )
                .join(
                  "",
                )}</div>${button("同じ報告を3件に分ける", () => (s.split = true), !s.split ? "emphasis" : "", s.split)}${
                s.split
                  ? button("報告を元に戻す", () => {
                      s.split = s.group = s.extra = false;
                    })
                  : ""
              }${button("同じ作業をまとめる", () => (s.group = true), s.split && !s.group ? "emphasis" : "", !s.split || s.group)}${s.group ? button("別の" + actionName + "を1件追加", () => (s.extra = true), "", s.extra) : ""}`,
            ),
            box(
              "組織が数えた実績",
              `<strong>報告は${stats.reports}件、実際の${actionName}は${stats.actions}回</strong>${line("従来の集計 ・ 報告数", stats.reports + "件")}${line("見直し案 ・ " + actionName + "数", stats.actions + "件")}${line("確認済みの成果", skill ? "自力 " + obs.values.filter(Boolean).length + " / " + obs.values.length + " 回" : verdict(assess(c.id, obs, "A", obs.known)))}${info(s.extra ? "別の行動を追加したので実績も増えました。" : s.split ? "報告は増えましたが、" + actionName + "は同じ1件です。重複は確認候補で、不正とは限りません。" : "分割した場合の集計を試せます。")}`,
            ),
          )}<small>この画面だけの試算です。次は元の履歴で比べます。</small>${
            s.group
              ? next("同じ記録で基準を比べる")
              : button(
                  "分割の試算を飛ばして基準を比べる",
                  () => {
                    s.split = s.group = s.extra = false;
                    go(4);
                  },
                  "link",
                )
          }`;
        case 4: {
          const existing = s.entries.find(
            (x) => x.period === target.period && x.person === role.person,
          );
          const selectedRule = s.rule === "A" ? c.ruleA : c.ruleB;
          return `<h1>何を達成したら成果と認めますか？</h1>${grid(box(target.period + " ・ " + obs.source, table(target) + `<p>確認者　${m.reviewer}</p>` + (s.more ? button("元の確認表に戻る", () => (s.more = false)) : button(obs.complete ? "次期の達成例を見る" : "追加の確認記録を見る", () => (s.more = true)))), box("同じ根拠で判定", ["A", "B"].map((k) => tab(`<b>${c["goal" + k]}　／　${verdict(assess(c.id, target, k, target.known))}</b><small>${c["rule" + k]}</small>`, s.rule === k, () => (s.rule = k))).join("") + info(met === null ? "確認待ちです。必要な記録は「" + selectedRule + "」です。" : met ? "「" + selectedRule + "」を満たしました。個人の寄与は別に確認します。" : skill ? "2回目には助言が必要でした。3回連続の条件には届きません。" : "対象期間の確認は完了しましたが「" + selectedRule + "」には届きません。")))}
 ${detail(
   "誰が支えたかを確認する",
   roles() +
     tab(
       "別の要因を再確認する",
       s.challenge,
       () => (s.challenge = !s.challenge),
     ) +
     (s.challenge
       ? info(
           "反証の例　別の参加者だけで同じ成果が出たという記録があります。個人への反映は保留し、担当者に再確認します。",
         )
       : "") +
     info("共同成果は1件。ほかの要因も確認します。" + c.other) +
     line("還元の例", c.reward) +
     (existing
       ? line(
           "教材内の確認済み履歴",
           existing.person + " ・ " + existing.reason,
         )
       : met && !s.challenge
         ? `<p>成果確認済み・個人への反映は保留</p>${
             skill && s.role === 0
               ? `<label>現場責任者の確認理由<select data-reason><option value="">選択してください</option><option>練習記録と本人の振り返りが一致</option><option>第三者が実演とフォローを確認</option></select></label>${button(
                   "指導実績を1件認定",
                   () => {
                     s.entries = certify(
                       s.entries,
                       c,
                       role,
                       root.querySelector("[data-reason]").value,
                       target.period,
                     );
                     notice = "教材内で指導実績を1件認定しました";
                   },
                 )}`
               : "候補の確認まで。実際の付与は現場で行います。"
           }`
         : "個人への反映は保留中です。"),
 )}
 ${primary("5軸評価と将来還元を試す　→", () => {
   s.origin = step;
   s.v2Axis = null;
   go(10);
 })}${button("従来の来期仮説を見る", () => go(5), "link")}`;
        }
        case 5: {
          const base = plan("baseline"),
            which = planId(s.plan),
            delta = chosen.met - base.met;
          return `<h1>来期もこの制度なら、何が増えますか？</h1><p>対象10${skill ? "人" : c.id === "care" ? "回" : "件"} ・ ${c.outcome}　／　次期の仮定です。実績や予測精度を示すものではありません。</p>
 ${grid(
   box(
     "制度を選んで比較",
     Object.keys(options)
       .map((k) => {
         const val = plan(planId(k));
         return tab(
           `<b>${options[k]}　${val.met} / 10</b><div class="meter"><i style="width:${val.met * 10}%"></i><i style="width:${val.pending * 10}%"></i></div><small>達成 ${val.met}　未確認 ${val.pending}　未達 ${val.missed}　確認 ${val.hours}時間</small>`,
           s.plan === k,
           () => (s.plan = k),
         );
       })
       .join(""),
   ),
   box(
     "起こりうる行動",
     `<p>${s.plan === "baseline" ? c.baseline : s.plan === "volume" ? "報告を増やす" : "目的の達成まで支援する"}</p>${line("現行比 ・ 達成確認", (delta > 0 ? "＋" : "") + delta + bodyUnit)}${line("現行比 ・ 確認時間", chosen.hours - base.hours + "時間")}${info("懸念　" + risk(s.plan))}${tab(
       "成果の確認が遅れる場合",
       s.delay,
       () => {
         s.delay = !s.delay;
         s.plan = "impact";
       },
     )}${s.delay ? "<p>未確認が増えても、真の成果が減ったとは判断できません。</p>" : ""}`,
   ),
 )}
 ${detail(
   "選んだ案の仮定を編集",
   `<label>達成数（0〜${10 - chosen.pending}）<input type="number" data-met value="${chosen.met}"></label><label>確認時間<input type="number" data-hours value="${chosen.hours}"></label>${button(
     "仮定を反映",
     () => {
       const v = [
         root.querySelector("[data-met]").valueAsNumber,
         chosen.pending,
         root.querySelector("[data-hours]").valueAsNumber,
       ];
       future(v);
       s.edits[which] = v;
     },
   )}${button("初期の仮定に戻す", () => {
     s.edits = {};
     s.delay = false;
   })}`,
 )}
 ${next("見直し案をまとめる")}`;
        }

        case 6: {
          const steps = [
            "異議を受け付ける",
            "根拠を再確認する",
            "訂正理由を記録する",
            "次期の基準に反映する",
          ];
          return `<h1>御社で、評価から漏れている仕事は何ですか？</h1><p>見直し案 ・ 試算中　／　採用には関係者の合意が必要です。</p>${grid(box("何を記録するか", line("目的", m.goal) + line("拾いたい仕事", c.action) + line("根拠", c.report + "・" + obs.source) + line("確認", m.when + " ／ " + m.reviewer) + line("基準", c["rule" + s.rule]) + line("元の記録での判定", verdict(assess(c.id, obs, s.rule, obs.known))) + line("還元候補", c.reward)), box("判断を振り返る", line("最初の選択", picked) + line("来期の案", options[s.plan]) + line("次期の仮定", `達成 ${chosen.met}、未確認 ${chosen.pending}、確認 ${chosen.hours}時間`) + line("懸念", risk(s.plan)) + line("公開範囲", "基準・改定理由。個別の記録は非公開") + `<label>考えが変わった理由（任意）<textarea placeholder="自社なら何を確かめますか？"></textarea></label><small>この画面内のメモです。再読込で消え、保存・公開されません。</small>`))}
 ${detail(
   "異議・訂正の流れを試す",
   [
     "分割された報告の数え方について異議を受付",
     "元の行動は同じ1件と確認",
     "訂正例　元の3件を残し、重複2件を差し引く",
     "次期版の案　同じ行動を1回として集計",
   ]
     .slice(0, s.appeal)
     .map((x, i) => line(i + 1, x))
     .join("") +
     (s.appeal < 4
       ? button(steps[s.appeal], () => s.appeal++)
       : "試算中 ・ 承認前"),
 )}
 ${primary("公開見本を確認する　→", () => {
   s.view = 2;
   go(7);
 })}${linkResearch()}`;
        }
        case 7: {
          const copy = disclosure(c, s.consent),
            view = { ...copy };
          if (s.changed) view.rule = "報告ごとに集計";
          const labels = {
            goal: "目的",
            version: "基準版",
            applies: "適用日",
            rule: "数え方",
            reason: "変更理由",
            approval: "合意手順",
            total: "全体値",
            achievement: "本人が選んだ実績",
          };
          return `<h1>どこまで公開できますか？</h1><p>架空データの表示例です。外部公開・送信やブロックチェーンへの記録は行いません。</p><div class="tabs">${["本人", "組織担当", "一般公開"].map((v, i) => tab(v, s.view === i, () => (s.view = i))).join("")}</div>
 ${
   s.view === 2
     ? grid(
         box(
           "一般公開用の見本",
           `<div data-public>${Object.entries(view)
             .map(([k, v]) => line(labels[k], html(v)))
             .join("")}</div>`,
         ),
         box(
           "検証方法の例",
           line(
             "見本内の照合",
             matchesCopy(copy, view) ? "控えと一致" : "控えと不一致",
           ) +
             button(
               s.changed ? "元の公開文に戻す" : "公開文を変更した例",
               () => (s.changed = !s.changed),
             ) +
             detail(
               "改定と承認の履歴（架空例）",
               line("第1版", disclosure(c, false, 1).rule) +
                 line("第2版", copy.rule) +
                 line("承認例", "担当確認 → 参加者の合意 → 次期適用"),
             ) +
             info(
               "一致しても、元の事実や基準の公平性は別に確かめる必要があります。",
             ),
         ),
       )
     : box(
         s.view === 0 ? m.actor + "の確認画面" : "組織に共有された範囲",
         line("活動", c.action) +
           line("根拠", c.report) +
           line("提出先", m.reviewer) +
           (s.view === 0
             ? (c.id === "care"
                 ? info("本人限定の日記や生活記録は公開できません。")
                 : `<p>公開できる文　${disclosure(c, true).achievement}</p>${button(
                     s.consent ? "公開選択を撤回" : "この実績文を見本に追加",
                     () => {
                       s.consent = !s.consent;
                       s.changed = false;
                     },
                   )}`) +
               line("訂正依頼", s.appeal ? "受付済み" : "なし") +
               button(
                 "訂正依頼の例を送る",
                 () => (s.appeal = 1),
                 "",
                 !!s.appeal,
               )
             : "本人だけの記録は表示しません。"),
       )
 }
 ${detail("将来の公開方法と限界", "<p>権限管理した原本 → 合意したルールの検証情報 → 第三者との照合</p><p>将来は検証情報をブロックチェーンに記録する案があります。公開先、同意の範囲、再識別、訂正・撤回の手順は別途検討が必要です。一度公開された情報を完全に回収できる保証はありません。</p>")}
 ${primary(s.origin === 6 ? "見直し案に戻る" : "体験に戻る", back)}`;
        }
        case 8:
          return `<h1>${c.name}の現場記録</h1>${time()}${grid(box(c.report, line("担当", m.actor) + line("内容", c.action) + detail("当日の資料", skill ? "日報　実演後に練習。教材　佐藤さんが作った手順書。" : c.report)), box(atReview ? obs.source : "確認前", atReview ? table(obs) + roles() + info(c.other) : "後日確認します。"))}${linkResearch()}${primary("体験に戻る", back)}`;
        case 9: {
          const start = (id) => {
            const listY = window.scrollY;
            if (id === s.id) {
              s.listY = listY;
              go(15);
              return;
            }
            if (
              (memo ||
                s.tourAxis !== null ||
                s.choice !== 0 ||
                s.split ||
                s.group ||
                s.fieldTouched ||
                s.entries.length ||
                s.day ||
                Object.keys(s.edits).length ||
                s.v2Axis !== null ||
                s.tourAction) &&
              !confirm("試算とメモを消して切り替えますか？")
            )
              return;

            reset(id);
            s.listY = listY;
          };
          const entries = cases.filter(
            (x) =>
              !s.category ||
              caseGroups
                .find(([name]) => name === s.category)?.[1]
                .includes(x.id),
          );
          return `<h1>事例を選ぶ　<small>全${cases.length}件</small></h1>
          ${
            cases.length > 1
              ? `<div class="finding"><div><b>初めての方へ</b><h2>技能継承</h2><p>${questions.skill}</p>${primary("この事例を見る", () => start("skill"))}</div>
          <div class="hours"><b>青木さんの1日</b><div>いつもの日　生産 8時間</div><div>生産 6時間<span>指導 2時間</span></div></div></div>`
              : ""
          }
          <div class="catalog"><div><h2>分野から探す</h2>${[
            ["", cases.map((x) => x.id)],
            ...caseGroups,
          ]
            .map(([name, ids]) => {
              const count = cases.filter((x) => ids.includes(x.id)).length;
              return count
                ? tab(
                    `${name || "すべて"}<span>${count}件</span>`,
                    (s.category || "") === name,
                    () => {
                      s.category = name;
                    },
                  )
                : "";
            })
            .join(
              "",
            )}</div><div>${entries.map((x) => button(`<b>${html(x.name)}</b><small>${questions[x.id]}</small>`, () => start(x.id), "entry")).join("")}</div></div>`;
        }
        case 10:
          return `<h1>組織として、どんな貢献を重視しますか？</h1><p>行動の選択：${html(picked)}。ここでは行動を選び直さず、同じ活動履歴をどの基準で評価するかを選びます。</p>
<div class="v2-axis-grid">${c.v2Axes
            .map((axis, index) =>
              button(
                `<b>${index + 1}. ${html(axis.name)}</b><span>${html(axis.condition)}</span>`,
                () => {
                  s.v2Axis = index;
                },
                `v2-axis-choice${s.v2Axis === index ? " active" : ""}`,
                false,
                s.v2Axis === index,
              ),
            )
            .join("")}</div>
${v2Selected ? box("選んだ評価基準", `<h2>${html(v2Selected.axis.name)}</h2>${line("確認する根拠", html(v2Selected.axis.evidence))}${line("単位", html(v2Selected.axis.unit))}${line("適用範囲", html(v2Selected.axis.scope))}${line("確認者", html(v2Selected.axis.reviewer))}${line("見落としやすい点", html(v2Selected.axis.risk))}${line("将来の還元候補", html(v2Selected.axis.reward))}`) : info("5つの基準から1つ選ぶと、確認する根拠と適用範囲を表示します。")}
${info("教材の条件：活動履歴と確認済み得点は固定し、選んだ軸だけ重み2、ほかの軸は重み1として比較します。基準だけを選んでも、行動や評価結果は確定しません。")}${primary("この基準で同じ履歴を比べる　→", () => go(11), !v2Selected)}`;
        case 11:
          return `<h1>同じ履歴で配分を比べる</h1><p>行動と記録は固定。選んだ軸だけ重み2、ほかの軸は重み1です。架空教材の原資は12,000ptです。</p>
${v2Axes
  .map(({ axis, result }, index) =>
    box(
      `${index + 1}. ${html(axis.name)}${s.v2Axis === index ? "　／　選択中" : ""}`,
      result.status === "ready"
        ? `<div class="v2-allocation-table"><div class="v2-allocation-head"><span>参加者</span><span>軸得点</span><span>配分</span></div>${result.rows.map((row) => `<div class="v2-allocation-row"><b>${html(row.name)}</b><span>${row.numerator} / 36　(${row.score.toFixed(1)}点)</span><strong>${row.amount.toLocaleString("ja-JP")} pt</strong></div>`).join("")}</div><p>計 ${result.rows.reduce((sum, row) => sum + row.amount, 0).toLocaleString("ja-JP")} pt</p>`
        : `<p><b>確定保留</b>　${html(result.reason)}</p>${line("不足している情報", "この事例の確認済み5軸得点")}`,
    ),
  )
  .join("")}
${info(c.id === "skill" ? "青木さん・Bさん・Cさんの同じ確認済み履歴を使用しています。研究用エンジンの5人・円計算とは別の教材データです。" : "この事例は5軸と確認条件を設定しましたが、比較用の確認済み得点がありません。根拠がそろうまでは対象プール全体を保留し、架空の配分を作りません。")}
${primary("個別の将来還元履歴を見る　→", () => go(12))}`;
        case 12: {
          const modes = [
            ["hold", "未確認で保留"],
            ["approved", "長期効果を承認"],
            ["corrected", "誤帰属を訂正"],
            ["negative", "別の悪影響を審査"],
            ["renewed", "新しい証拠で3期更新"],
          ];
          const modeNames = Object.fromEntries(modes);
          const statusLabel = (event) =>
            event.status === "pending"
              ? "保留"
              : event.delta > 0
                ? "プラス承認"
                : "マイナス評価・独立審査";
          const eventRows = v2Events
            .map((event) =>
              line(
                `${event.id}　${statusLabel(event)}`,
                `${event.delta > 0 ? "+" : ""}${event.delta} / 10,000　${event.correctionReason ? "訂正：" + html(event.correctionReason) : html(event.reason)}`,
              ),
            )
            .join("");
          return `<h1>確認された貢献を将来の還元率へ</h1><p>率の記録は個別の貢献履歴から再計算します。基本給、すべての活動、投票権には適用しません。</p>
<div class="tabs">${modes
            .map(([id, label]) =>
              tab(label, s.v2RateMode === id, () => {
                s.v2RateMode = id;
              }),
            )
            .join("")}</div>
${box("率を構成する個別履歴", eventRows + `<p>対象軸　${html(v2Selected.axis.name)} ／ 対象者　青木さん</p><p>意思決定者　制度の確認者 ／ 実行者　${html(m.actor)} ／ 結果確認者　${html(v2Selected.axis.reviewer)}</p><p>根拠　${html(v2Selected.axis.evidence)} ／ 適用範囲　${html(v2Selected.axis.scope)}</p>`)}
${box(
  "承認後の率と累計差",
  `${line("翌月の還元率", (v2MonthOne / v2Scale.rateBase).toFixed(4))}${line("1か月の基準枠", "100,000 pt")}${line("翌月の差", `${v2History[0].delta >= 0 ? "+" : ""}${v2History[0].delta} pt`)}${line("36か月の累計差", `${v2TotalDelta >= 0 ? "+" : ""}${v2TotalDelta.toLocaleString("ja-JP")} pt`)}<div class="v2-rate-timeline">${v2History
    .filter((row) => [0, 5, 11, 12, 23, 24, 35].includes(row.month - 1))
    .map(
      (row) =>
        `<div><b>${row.month}か月</b><span>${(row.rate / v2Scale.rateBase).toFixed(4)}</span><span>${row.delta >= 0 ? "+" : ""}${row.delta} pt</span></div>`,
    )
    .join("")}</div>`,
)}
${info("貢献履歴は残します。承認した係数は翌月から最大12か月適用し、追加の更新には新しい根拠が必要です。未確認は0点や減率にせず保留。プラス履歴の取消と、別の悪影響のマイナス評価は別イベントです。係数は加算方式で0.9000〜1.1000に制限します。")}
${detail("状態の定義", `<p>現在の比較　${modeNames[s.v2RateMode]}。</p><p>確認、帰属、承認、保留、異議、訂正を別々に記録します。過去に確定した支払は書き換えません。</p>`)}
${detail(
  "研究用の比較：加算方式と複利方式",
  `<p>通常の体験は加算方式を使い、倍率は上下限内に収めます。下の複利値は研究上の比較例で、今回の還元計算には使いません。</p>${[
    [100, 1.1, Math.pow(1.001, 100)],
    [500, 1.1, Math.pow(1.001, 500)],
    [1000, 1.1, Math.pow(1.001, 1000)],
  ]
    .map(([count, additive, compound]) =>
      line(
        `${count}回の+0.001`,
        `加算・上限あり ${additive.toFixed(4)} ／ 複利・上限なし ${compound.toFixed(4)}`,
      ),
    )
    .join("")}`,
)}
${primary("原資の負担と他の参加者への影響を見る　→", () => go(13))}`;
        }
        case 13: {
          const modeButtons = [
            ["additional", "組織が追加原資を負担"],
            ["fixed", "固定原資内で比例配分"],
          ];
          const modeLabel =
            s.v2FundingMode === "additional"
              ? "組織が追加原資を負担"
              : "固定原資内で比例配分";
          const budgetButtons =
            s.v2FundingMode === "additional"
              ? `<div class="tabs">${tab(
                  "追加予算100 pt",
                  s.v2AdditionalBudget === 100,
                  () => {
                    s.v2AdditionalBudget = 100;
                  },
                )}${tab("追加予算50 pt", s.v2AdditionalBudget === 50, () => {
                  s.v2AdditionalBudget = 50;
                })}</div>`
              : "";
          const peopleRows = v2Funding.rows
            .map(
              (person) =>
                `<div class="v2-allocation-row"><b>${html(person.name)}</b><span>${person.baseline.toLocaleString("ja-JP")} → ${person.amount.toLocaleString("ja-JP")} pt</span><strong>${person.delta >= 0 ? "+" : ""}${person.delta.toLocaleString("ja-JP")} pt</strong></div>`,
            )
            .join("");
          return `<h1>将来還元の原資を誰が負担しますか？</h1><p>Aさんのみ対象軸の倍率が変わる例で、月100,000ptずつの3人を比較します。</p><div class="tabs">${modeButtons
            .map(([id, label]) =>
              tab(label, s.v2FundingMode === id, () => {
                s.v2FundingMode = id;
              }),
            )
            .join("")}</div>
${box(modeLabel, `${budgetButtons}<div class="v2-allocation-table">${peopleRows}</div>${line("追加分の状態", v2Funding.status === "pending" ? "予算不足で保留" : "確定可能")}${line("参加者への基準総額", `${v2Funding.baselineTotal.toLocaleString("ja-JP")} pt`)}${line("変更後の総額", `${v2Funding.total.toLocaleString("ja-JP")} pt`)}${line("組織負担の差", `${v2Funding.organizationDelta >= 0 ? "+" : ""}${v2Funding.organizationDelta.toLocaleString("ja-JP")} pt`)}`)}
${info(s.v2FundingMode === "fixed" ? "固定原資では、Aさんの増額分をBさん・Cさんの配分減が負担します。他の貢献を認めにくくなる誘因も検討します。" : v2Funding.status === "pending" ? `必要な追加原資 ${v2Funding.requestedAdditional.toLocaleString("ja-JP")} pt に対し、利用可能額が足りないため追加分を保留します。基準分は維持します。` : "追加原資では、Bさん・Cさんの枠を維持し、増額分を組織負担として表示します。追加分の不足時は、基準分を守り追加分のみを保留します。")}
${box("制度に置き換えるときに決めること", `${line("配分する活動", html(v2Selected.axis.scope))}${line("還元の形", html(v2Selected.axis.reward))}${line("根拠を確認する人", html(v2Selected.axis.reviewer))}`)}
${primary("責任の範囲と訂正を確認する　→", () => go(14))}`;
        }
        case 14: {
          const responsibility =
            s.v2Responsibility === "implementation"
              ? {
                  title: "実行条件が用意されなかった",
                  decision: "役員・議案提案者：期待、負担、見直し条件を記録",
                  implementer: `${m.actor}：実行条件の準備と変更を確認`,
                  action: "実行体制を見直す",
                }
              : {
                  title: "既知の制約が議案から漏れていた",
                  decision:
                    "役員・議案提案者：当時の情報、反対理由、開示経緯を確認",
                  implementer: `${m.actor}：実行時の計画変更を確認`,
                  action: "情報共有と議案審査を見直す",
                };
          const appealText =
            s.v2Appeal === "open"
              ? "異議受付中。追加の不利益反映を保留"
              : s.v2Appeal === "resolved"
                ? "再確認を完了。訂正履歴を追加"
                : "異議は未受付";
          return `<h1>判断した人と、実行した人の責任を分ける</h1><p>賛否や結果だけで、個人の率を自動変更しません。</p>
<div class="tabs">${tab(
            "実行条件が提供されなかった",
            s.v2Responsibility === "implementation",
            () => {
              s.v2Responsibility = "implementation";
            },
          )}${tab(
            "既知の制約が議案から漏れていた",
            s.v2Responsibility === "decision-info",
            () => {
              s.v2Responsibility = "decision-info";
            },
          )}</div>
${box(responsibility.title, `${line("意思決定者", responsibility.decision)}${line("実行担当者", responsibility.implementer)}${line("見直し先", responsibility.action)}${line("対象の記録", "当時の予想・反対意見・判断時点の情報・後日の結果")}`)}
${box(
  "異議・訂正",
  `${line("現在", appealText)}${button(
    "異議を申し立て、確認まで更新を保留",
    () => {
      s.v2Appeal = "open";
      s.v2RateMode = "hold";
    },
    "",
    s.v2Appeal === "open",
  )}${button("誤ったプラス履歴だけを翌月から解除", () => {
    s.v2RateMode = "corrected";
    s.v2Appeal = "resolved";
  })}${button("別の悪影響を独立して審査", () => {
    s.v2RateMode = "negative";
    s.v2Appeal = "resolved";
  })}<p>プラス認定の取消だけでマイナス評価を追加しません。外部要因や実行条件の問題は個人の減率に直結させず、根拠・責任範囲を確認します。</p>`,
)}
${box("御社の制度に置き換える問い", `${line("どの活動の還元率を変えるか", html(v2Selected.axis.scope))}${line("根拠・確定条件", html(v2Selected.axis.condition))}${line("見落としやすいリスク", html(v2Selected.axis.risk))}${line("有効期間", "承認翌月から12か月。12か月ごとに新しい根拠で再審査")}`)}
${info("この画面はローカル教材の試算です。保存台帳・認可・送金・賃金変更・権限変更・外部公開は行いません。")}${primary("従来の来期仮説と見直し案へ　→", () => go(5))}`;
        }
      }
    }
    const home =
      host === "skill"
        ? '<a href="/classic">従来の5人の試算</a><a href="/research/compare">研究モード</a>'
        : `<a href="${fieldURL}">現場のデモへ</a>`;
    root.innerHTML = `<div class="exec ${step >= 15 || step === 9 ? "guided" : ""}" data-step="${step}"><header><b>貢献の見える化</b><small>架空の事例</small><div>${step !== 9 ? button("戻る", step === 0 ? () => go(15) : back) : ""}${s.tourReturn && step < 15 && step !== 9 ? button("説明画面へ戻る", () => go(18)) : ""}${
      step !== 9
        ? button("事例一覧", () => {
            go(9);
          })
        : s.libraryFrom != null
          ? button("元の画面へ戻る", back)
          : ""
    }${undo.length ? button("直前の変更を元に戻す", () => {}, "undo") : ""}${
      (step && step < 9) || (step >= 10 && step < 15)
        ? button("最初から", () => {
            if (confirm("この教材の試算とメモを初期化しますか？")) reset(c.id);
          })
        : ""
    }</div></header>
 <main tabindex="-1">${step >= 15 ? `<div class="stage"><b>${c.name}</b><span>0${step - 14} / 04　${titles[step]}</span><progress value="${step - 14}" max="4"></progress></div>` : step && step !== 9 ? `<div class="progress"><b>${step >= 15 && step <= 18 ? `はじめての方へ　${step - 14} / 4　${titles[step]}` : step >= 10 && step <= 14 ? "5軸評価 " + (step - 9) + " / 5　" : step <= 5 ? "現場の判断 " + step + " / 5　" : titles[step]}</b>　${c.name}　／　${m.goal}</div>` : ""}
 ${step <= 6 ? badge : ""}<div role="alert">${html(error)}</div><div role="status">${html(notice)}</div>${content()}
 <footer>${step === 6 ? field() : ""}${step > 0 && step < 6 ? publicButton() : ""}${step >= 15 || step === 9 ? detail("さらに試す", home) : home}</footer></main></div>`;
    const note = root.querySelector("textarea:not([data-share-text])");
    if (note) note.value = memo;
  }
  function handle(e) {
    const el = e.target.closest("button[data-x]");
    if (!el || !root.contains(el)) return;
    const old = structuredClone(s),
      label = el.textContent,
      open = [...root.querySelectorAll("details[open]")].map(
        (d) => d.querySelector("summary").textContent,
      );
    notice = error = "";
    try {
      if (el.classList.contains("undo")) {
        s = undo.pop();
      } else {
        handlers[el.dataset.x]();
        if (
          s.step !== 9 &&
          s.step < 15 &&
          s.step === old.step &&
          s.id === old.id &&
          s.step !== 0 &&
          JSON.stringify(old) !== JSON.stringify(s)
        ) {
          undo.push(old);
          if (undo.length > 20) undo.shift();
        } else if (old.step !== s.step) undo = [];
      }
      if (old.step !== s.step || old.id !== s.id) history.pushState(mark(), "");
      s.scroll = 0;
      store();
    } catch (err) {
      error = err.message;
      s = old;
    }
    render();
    if (old.step !== s.step || old.id !== s.id) {
      root.querySelector("main").focus({ preventScroll: true });
      window.scrollTo(0, s.step === 9 ? s.listY || 0 : 0);
    } else {
      for (const d of root.querySelectorAll("details"))
        d.open = open.includes(d.querySelector("summary").textContent);
      const match = [...root.querySelectorAll("button")].find(
        (x) => x.textContent === label && !x.disabled,
      );
      (match || root.querySelector(".primary"))?.focus({ preventScroll: true });
      if (!error && old.day !== s.day && s.day > 0)
        root
          .querySelector("main section:last-child")
          ?.scrollIntoView({ block: "nearest" });
      if (error)
        root.querySelector("[role=alert]").scrollIntoView({ block: "center" });
    }
  }
  const input = (e) => {
    if (e.target.matches("textarea")) memo = e.target.value;
  };
  const leave = () => {
    s.scroll = window.scrollY;
    store();
  };
  root.addEventListener("click", handle);
  root.addEventListener("input", input);
  const change = (e) => {
    if (e.target.matches('input[name="tour-axis"]')) {
      s.tourAxis = Number(e.target.value);
      if (s.tourAxis === s.tourCompare) s.tourCompare = null;
      store();
      const y = window.scrollY;
      render();
      window.scrollTo(0, y);
      root
        .querySelector(`input[name="tour-axis"][value="${s.tourAxis}"]`)
        ?.focus({ preventScroll: true });
    }
    if (e.target.matches("[data-tour-compare]")) {
      s.tourCompare = Number(e.target.value);
      store();
      render();
      root.querySelector("[data-tour-compare]")?.focus({ preventScroll: true });
    }
  };
  root.addEventListener("change", change);
  window.addEventListener("pagehide", leave);
  const mark = () => ({ ...history.state, tourPage: s.step, tourCase: s.id });
  history.replaceState(mark(), "");
  function pop(event) {
    const state = event.state;
    if (!state || state.tourPage == null) return;
    s.step = state.tourCase === s.id ? state.tourPage : 9;
    if (s.step > 15 && s.tourAxis === null) s.step = 15;
    store();
    render();
  }
  window.addEventListener("popstate", pop);
  render();
  if (restore) requestAnimationFrame(() => window.scrollTo(0, restore));
  return () => {
    root.removeEventListener("click", handle);
    root.removeEventListener("change", change);
    root.removeEventListener("input", input);
    window.removeEventListener("pagehide", leave);
    window.removeEventListener("popstate", pop);
  };
}
