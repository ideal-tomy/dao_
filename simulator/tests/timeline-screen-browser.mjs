/**
 * 操作画面の体験と文字色検査。
 * 実行: SIM_URL=http://127.0.0.1:3013 node tests/timeline-screen-browser.mjs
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
  await page.locator(`[data-current-date="${DATE_BY_AS_OF[asOf]}"]`).waitFor({
    timeout: 15000,
  });
}

async function sectionText(page, heading) {
  const section = page.locator("section", {
    has: page.getByRole("heading", { name: heading }),
  });
  return (await section.innerText()).replace(/\s+/g, " ");
}

async function ensureAdminOpen(page, width) {
  if (width >= 1024) {
    return;
  }
  await page.evaluate(() => {
    for (const el of document.querySelectorAll("details")) {
      const summary = el.querySelector("summary");
      if (summary?.textContent?.includes("管理画面を見る")) {
        el.open = true;
      }
    }
  });
}

async function auditColors(page) {
  return page.evaluate(inspectPageTextColors);
}

async function proposeAndConfirm(phone) {
  const proposeEntry = phone.getByRole("button", { name: "提案する" });
  if (await proposeEntry.count()) {
    await proposeEntry.click();
  } else {
    await phone.getByRole("button", { name: "提案" }).click();
  }
  await phone.getByLabel("提案する理由").fill("初期と後期の割合を比べるため");
  await phone.getByRole("button", { name: "議案を登録して確認する" }).click();
  await phone.getByRole("button", { name: "内容を確認して議決へ進む" }).click();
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
    const phoneExperience = page.getByRole("region", { name: "体験画面" });
    const managementView = page.getByRole("region", { name: "運営画面" });
    if (width >= 1024) {
      const phoneBox = await phoneExperience.boundingBox();
      const managementBox = await managementView.boundingBox();
      if (phoneBox === null || managementBox === null) {
        failures.push("体験画面または運営画面が見つからない");
      } else if (
        phoneBox.x >= managementBox.x ||
        Math.abs(phoneBox.y - managementBox.y) > 40
      ) {
        failures.push("PCで体験画面と運営画面が左右に並ばない");
      }
    } else {
      const phoneBox = await phoneExperience.boundingBox();
      const manageDetails = page.getByText("管理画面を見る");
      const detailsBox = await manageDetails.boundingBox();
      if (phoneBox === null || detailsBox === null) {
        failures.push("スマホ幅で体験画面または管理の入口が見つからない");
      } else if (phoneBox.y >= detailsBox.y) {
        failures.push("スマホ幅で体験画面が先に表示されない");
      }
    }
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) {
      failures.push("横方向にはみ出している");
    }
    const phoneText = (await phoneExperience.innerText()).replace(/\s+/g, " ");
    if (phoneText.includes("現時点の比較") || phoneText.includes("BとAの純便益差")) {
      failures.push("左のスマホに測定の比較値が出ている");
    }

    await phoneExperience.scrollIntoViewIfNeeded();
    await proposeAndConfirm(phoneExperience);
    const feedback = page.getByTestId("action-feedback");
    if (!(await feedback.innerText()).includes("いま押したこと")) {
      failures.push("提案後に3行の結果が出ない");
    }
    for (const [id, vote] of [
      ["A", "yes"],
      ["B", "yes"],
      ["C", "yes"],
      ["D", "no"],
      ["E", "no"],
    ]) {
      await page.getByLabel("操作する人").selectOption(id);
      await phoneExperience.getByLabel("意思").selectOption(vote);
      await phoneExperience.getByRole("button", { name: "この内容で投票する" }).click();
    }
    const passText = await feedback.innerText();
    if (!passText.includes("可決") || !passText.includes("次の時点から適用")) {
      failures.push("可決後に3行の結果で適用タイミングが出ない");
    }
    await ensureAdminOpen(page, width);
    const management = page.getByRole("region", { name: "運営画面" });
    await clickAsOf(page, 6);
    if (!(await management.innerText()).includes("550円")) {
      failures.push("可決後、6か月の比較へ制度変更が反映されない");
    }
    const autoAfterVote = await sectionText(page, "貢献の自動加算");
    if (!autoAfterVote.includes("確定分の純便益 300円")) {
      failures.push("可決後、6か月の自動加算が初期100%の測定になっていない");
    }
    if (autoAfterVote.includes("確定分の純便益 580円")) {
      failures.push("可決後も、自動加算が初期30%の測定のまま");
    }
    await ensureAdminOpen(page, width);
    await clickAsOf(page, 0);
    const day0 = await sectionText(page, "活動ログ");
    if (!day0.includes("行動")) failures.push("当日に行動が見えない");
    if (day0.includes("確認成果 90")) failures.push("当日に未来の成果点が見える");
    if (day0.includes("関係候補")) failures.push("当日に候補が見える");
    const rate0 = await sectionText(page, "将来係数");
    if (!rate0.includes("未確認で保留")) failures.push("当日の将来係数が未確認で保留になっていない");
    if (rate0.includes("1.001")) failures.push("当日に将来係数が更新されている");

    await clickAsOf(page, 1);
    const month1 = await sectionText(page, "活動ログ");
    if (!month1.includes("退会")) failures.push("1か月に退会が見えない");
    if (month1.includes("関係候補")) failures.push("1か月に候補が見える");
    if (month1.includes("確認成果")) failures.push("1か月に成果が見える");

    await clickAsOf(page, 6);
    const month6 = await sectionText(page, "貢献の自動加算");
    if (!month6.includes("検証が必要")) failures.push("6か月にDの根拠が見えない");
    if (!month6.includes("確定分の純便益 300円")) {
      failures.push("可決後の6か月で、自動加算が初期100%の測定になっていない");
    }
    const log6 = await sectionText(page, "活動ログ");
    if (!log6.includes("観測値ゼロ")) failures.push("6か月にDの観測値ゼロが見えない");
    if (!log6.includes("関係候補")) failures.push("6か月に候補が見えない");
    const rate6 = await sectionText(page, "将来係数");
    if (!rate6.includes("1.001")) failures.push("6か月に将来係数の更新が見えない");
    if (!rate6.includes("観測値ゼロのため保留")) {
      failures.push("6か月にDの係数保留が見えない");
    }
    const weight6 = await sectionText(page, "次の判断の重みの入力");
    if (!weight6.includes("確認成果") && !weight6.includes("観測値ゼロ")) {
      failures.push("6か月に重みの入力が見えない");
    }

    const recordCountAt6 = await page
      .getByRole("region", { name: "活動ログ" })
      .locator("ol")
      .first()
      .locator("> li")
      .count();
    await clickAsOf(page, 12);
    const recordCountAt12 = await page
      .getByRole("region", { name: "活動ログ" })
      .locator("ol")
      .first()
      .locator("> li")
      .count();
    if (recordCountAt12 !== recordCountAt6) {
      failures.push(`1年で記録行が増えた: ${recordCountAt6} -> ${recordCountAt12}`);
    }
    const year1Records = await sectionText(page, "活動ログ");
    if (!year1Records.includes("6か月より後の成果はない")) {
      failures.push("1年に注記が無い");
    }
    const rate12 = await sectionText(page, "将来係数");
    if (!rate12.includes("1.001")) failures.push("1年に6か月の将来係数が残っていない");

    await clickAsOf(page, 36);
    const recordCountAt36 = await page
      .getByRole("region", { name: "活動ログ" })
      .locator("ol")
      .first()
      .locator("> li")
      .count();
    if (recordCountAt36 !== recordCountAt6) {
      failures.push(`3年で記録行が増えた: ${recordCountAt6} -> ${recordCountAt36}`);
    }
    if (!(await sectionText(page, "活動ログ")).includes("6か月より後の成果はない")) {
      failures.push("3年に注記が無い");
    }

    await clickAsOf(page, 6);
    const autoRegion = page.getByRole("region", { name: "貢献の自動加算" });
    await autoRegion.waitFor();
    await autoRegion.scrollIntoViewIfNeeded();
    const beforeUtility = await autoRegion.innerText();
    const beforeRate = await sectionText(page, "将来係数");
    await phoneExperience.getByRole("button", { name: "異議" }).click();
    await phoneExperience.locator("select").first().selectOption({ index: 1 });
    await phoneExperience.locator("textarea").fill("独立性の前提を確認したい");
    await phoneExperience.getByRole("button", { name: "記録する" }).click();
    await phoneExperience.getByText("純便益は変わりません").waitFor();
    await phoneExperience.getByRole("button", { name: "ホーム" }).click();
    await phoneExperience.getByRole("button", { name: "提案" }).click();
    const afterUtility = await autoRegion.innerText();
    if (beforeUtility !== afterUtility) {
      failures.push("異議後に純便益表示が変わった");
    }
    if (beforeRate !== (await sectionText(page, "将来係数"))) {
      failures.push("異議後に将来係数が変わった");
    }
    if (!(await sectionText(page, "妥当性への異議")).includes("独立性の前提")) {
      failures.push("出した異議が一覧に無い");
    }

    await phoneExperience.getByRole("button", { name: "内容を確認して議決へ進む" }).click();
    for (const [id, vote] of [
      ["A", "yes"],
      ["B", "yes"],
      ["C", "yes"],
      ["E", "no"],
    ]) {
      await page.getByLabel("操作する人").selectOption(id);
      await phoneExperience.getByLabel("意思").selectOption(vote);
      await phoneExperience.getByRole("button", { name: "この内容で投票する" }).click();
    }
    const appealPass = await feedback.innerText();
    if (!appealPass.includes("可決")) failures.push("異議の議決後に可決が分からない");
    if (beforeUtility !== (await autoRegion.innerText())) {
      failures.push("異議の議決で純便益が変わった");
    }
    for (const asOf of [0, 1, 6, 12, 36]) {
      await clickAsOf(page, asOf);
      await ensureAdminOpen(page, width);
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
