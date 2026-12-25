/**
 * トップ画面の操作と文字色検査。
 * 実行: SIM_URL=http://127.0.0.1:3000 node tests/timeline-screen-browser.mjs
 */
import { createRequire } from "node:module";
import { inspectPageTextColors } from "./textColorBrowser.mjs";

const require = createRequire(import.meta.url);
const playwright = require("playwright");

const baseUrl = process.env.SIM_URL ?? "http://127.0.0.1:3013";
const widths = [360, 390, 1280];
const DATE_BY_AS_OF = {
  0: "2026/04/01",
  1: "2026/05/01",
  6: "2026/10/01",
  12: "2027/04/01",
  36: "2029/04/01",
};

async function clickAsOf(page, asOf) {
  await page.locator(`button[data-as-of="${asOf}"]`).click();
  await page
    .getByRole("heading", { level: 1, name: DATE_BY_AS_OF[asOf] })
    .waitFor({ timeout: 15000 });
}

async function sectionText(page, heading) {
  const section = page.locator("section", { has: page.getByRole("heading", { name: heading }) });
  return (await section.innerText()).replace(/\s+/g, " ");
}

async function auditColors(page) {
  return page.evaluate(inspectPageTextColors);
}

async function runWidth(width, height) {
  const browser = await playwright.chromium.launch({
    executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
  });
  const page = await browser.newPage({ viewport: { width, height } });
  const failures = [];

  try {
    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.waitForFunction(
      () => getComputedStyle(document.body).color === "rgb(24, 35, 43)",
      { timeout: 15000 },
    );
    await page.waitForSelector("button[data-as-of='6']");
    const phoneExperience = page.getByRole("region", { name: "提案と投票" });
    const managementView = page.getByRole("region", { name: "運営画面" });
    const phoneBox = await phoneExperience.boundingBox();
    const managementBox = await managementView.boundingBox();
    if (phoneBox === null || managementBox === null) failures.push("体験画面または運営画面が見つからない");
    else if (width >= 1024 && (phoneBox.x >= managementBox.x || Math.abs(phoneBox.y - managementBox.y) > 20)) failures.push("PCで体験画面と運営画面が左右に並ばない");
    else if (width < 1024 && phoneBox.y >= managementBox.y) failures.push("スマホ幅で体験画面が先に表示されない");
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) failures.push("横方向にはみ出している");
    const governance = page.getByRole("region", { name: "提案と投票" });

    await governance.scrollIntoViewIfNeeded();
    await governance.getByLabel("提案する理由").fill("初期と後期の割合を比べるため");
    await governance.getByRole("button", { name: "議案を登録して確認する" }).click();
    await governance.getByRole("button", { name: "内容を確認して議決へ進む" }).click();
    for (const [id, vote] of [["A", "yes"], ["B", "yes"], ["C", "yes"], ["D", "no"], ["E", "no"]]) {
      await page.getByLabel("操作する人").selectOption(id);
      await governance.getByLabel("意思").selectOption(vote);
      await governance.getByRole("button", { name: "この内容で投票する" }).click();
    }
    await governance.getByText("可決しました。賛成 3人、反対 2人。").waitFor();
    await clickAsOf(page, 6);
    if (!(await governance.innerText()).includes("550円")) failures.push("可決後、6か月の比較へ制度変更が反映されない");
    await clickAsOf(page, 0);
    const day0 = await sectionText(page, "記録");
    if (!day0.includes("行動")) failures.push("当日に行動が見えない");
    if (day0.includes("確認成果 90")) failures.push("当日に未来の成果点が見える");
    if ((await sectionText(page, "候補")).includes("関係候補")) {
      failures.push("当日に候補が見える");
    }

    await clickAsOf(page, 1);
    const month1 = await sectionText(page, "記録");
    if (!month1.includes("退会")) failures.push("1か月に退会が見えない");
    if ((await sectionText(page, "候補")).includes("関係候補")) {
      failures.push("1か月に候補が見える");
    }
    if (month1.includes("確認成果")) {
      failures.push("1か月に成果が見える");
    }

    await clickAsOf(page, 6);
    const month6 = await sectionText(page, "現行ルールの自動処理");
    if (!month6.includes("観測値ゼロ")) failures.push("6か月にDの観測値ゼロが見えない");
    if (!month6.includes("検証が必要")) failures.push("6か月にDの根拠が見えない");
    if (!(await sectionText(page, "候補")).includes("関係候補")) {
      failures.push("6か月に候補が見えない");
    }
    const weight6 = await sectionText(page, "次の判断の重みの入力");
    if (!weight6.includes("確認成果") && !weight6.includes("観測値ゼロ")) {
      failures.push("6か月に重みの入力が見えない");
    }

    const recordCountAt6 = await page
      .getByRole("region", { name: "記録" })
      .locator("ol > li")
      .count();
    await clickAsOf(page, 12);
    const recordCountAt12 = await page
      .getByRole("region", { name: "記録" })
      .locator("ol > li")
      .count();
    if (recordCountAt12 !== recordCountAt6) {
      failures.push(`1年で記録行が増えた: ${recordCountAt6} -> ${recordCountAt12}`);
    }
    const year1Records = await sectionText(page, "記録");
    if (!year1Records.includes("6か月より後の成果はない")) {
      failures.push("1年に注記が無い");
    }

    await clickAsOf(page, 36);
    const recordCountAt36 = await page
      .getByRole("region", { name: "記録" })
      .locator("ol > li")
      .count();
    if (recordCountAt36 !== recordCountAt6) {
      failures.push(`3年で記録行が増えた: ${recordCountAt6} -> ${recordCountAt36}`);
    }
    if (!(await sectionText(page, "記録")).includes("6か月より後の成果はない")) {
      failures.push("3年に注記が無い");
    }

    await clickAsOf(page, 6);
    const autoRegion = page.getByRole("region", { name: "現行ルールの自動処理" });
    await autoRegion.waitFor();
    await autoRegion.scrollIntoViewIfNeeded();
    const beforeUtility = await autoRegion.innerText();
    const appealRegion = page.getByRole("region", { name: "妥当性への異議" });
    await appealRegion.scrollIntoViewIfNeeded();
    await appealRegion.locator("select").waitFor({ state: "visible" });
    await appealRegion.locator("select").selectOption({ index: 1 });
    await appealRegion.locator("textarea").fill("独立性の前提を確認したい");
    await appealRegion.getByRole("button", { name: "記録する" }).click();
    await appealRegion.getByText("純便益は変わりません").waitFor();
    const afterUtility = await autoRegion.innerText();
    if (beforeUtility !== afterUtility) {
      failures.push("異議後に純便益表示が変わった");
    }
    if (!(await sectionText(page, "妥当性への異議")).includes("独立性の前提")) {
      failures.push("出した異議が一覧に無い");
    }

    await governance.scrollIntoViewIfNeeded();
    await governance.getByRole("button", { name: "内容を確認して議決へ進む" }).click();
    for (const [id, vote] of [["A", "yes"], ["B", "yes"], ["C", "yes"], ["E", "no"]]) {
      await page.getByLabel("操作する人").selectOption(id);
      await governance.getByLabel("意思").selectOption(vote);
      await governance.getByRole("button", { name: "この内容で投票する" }).click();
    }
    await governance.getByText("可決しました。賛成 3人、反対 1人。").waitFor();
    if (beforeUtility !== (await autoRegion.innerText())) failures.push("異議の議決で純便益が変わった");
    for (const asOf of [0, 1, 6, 12, 36]) {
      await clickAsOf(page, asOf);
      const { checked, issues } = await auditColors(page);
      if (issues.length > 0) {
        failures.push(
          `文字色 asOf=${asOf} width=${width}: ${issues.length}件 / checked=${checked}`,
        );
        for (const issue of issues.slice(0, 3)) {
          process.stderr.write(`${JSON.stringify(issue)}\n`);
        }
      }
    }
  } finally {
    await browser.close();
  }

  return failures;
}

const allFailures = [];
for (const width of widths) {
  const height = width === 390 ? 844 : 860;
  const failures = await runWidth(width, height);
  allFailures.push(...failures.map((item) => `[${width}px] ${item}`));
}

if (allFailures.length > 0) {
  for (const failure of allFailures) {
    process.stderr.write(`${failure}\n`);
  }
  process.exit(1);
}

process.stdout.write(`timeline-screen-browser ok (${widths.join(", ")}px)\n`);









