import assert from "node:assert/strict";
import { createRequire } from "node:module";
import fs from "node:fs";
import { cases } from "../src/executive/cases.mjs";
import { inspectText } from "./executive-colors.mjs";

const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || "playwright",
);
const base = process.env.SIM_URL || "http://127.0.0.1:3201";
const allowed = [[24, 35, 43], [0, 84, 69], [134, 40, 32], [255, 255, 255]];
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
});
const output = "docs/DAO_Executive_Demo_Kit/検証記録";
fs.mkdirSync(output, { recursive: true });

try {
  for (const width of [1366, 390, 360]) {
    const height = width === 1366 ? 768 : width === 390 ? 844 : 800;
    const page = await browser.newPage({ viewport: { width, height } });
    page.setDefaultTimeout(15_000);
    page.on("pageerror", (error) => { throw error; });
    await page.addInitScript(() => sessionStorage.clear());
    const click = (label) => page.getByText(label, { exact: true }).first().click();
    const main = () => page.locator(".exec .primary").click();
    const body = () => page.locator("body").innerText();
    const audit = async (label) => {
      const colors = await page.evaluate(inspectText, allowed);
      assert.deepEqual(colors.issues, [], `${width}px ${label}: ${JSON.stringify(colors.issues.slice(0, 2))}`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.equal(overflow, 0, `${width}px ${label}: horizontal overflow ${overflow}px`);
    };

    await page.goto(base, { waitUntil: "networkidle" });
    for (const [caseIndex, scenario] of cases.entries()) {
      if (caseIndex > 0) {
        await click("別の事例で試す");
        await page.locator(".library button").filter({ hasText: scenario.name }).click();
      }
      assert.ok((await body()).includes(scenario.name));
      const actionChoice = page.locator(".exec .choose");
      await actionChoice.nth(1).click();
      await main();
      await main();
      await main();
      await click("分割の試算を飛ばして基準を比べる");
      await page.getByRole("button", { name: /5軸評価と将来還元を試す/ }).click();
      await audit(`${scenario.id} criteria`);
      assert.equal(await page.locator(".v2-axis-choice").count(), 5);
      const chosenAction = scenario.id === "skill" ? "2時間を指導に使う" : scenario.action;
      assert.ok((await body()).includes(`最初の行動選択：${chosenAction}`));
      await page.locator(".v2-axis-choice").nth(1).click();
      assert.equal(await page.locator(".v2-axis-choice").nth(1).getAttribute("aria-pressed"), "true");
      if (scenario.id === "skill")
        await page.screenshot({ path: `${output}/v2-${width}-skill-criteria.png`, fullPage: true });
      await main();
      await audit(`${scenario.id} allocations`);
      if (scenario.id === "skill") {
        assert.ok((await body()).includes("3,818 pt"));
        assert.ok((await body()).includes("4,091 pt"));
      } else {
        assert.ok((await body()).includes("確定保留"));
      }
      if (scenario.id === "skill")
        await page.screenshot({ path: `${output}/v2-${width}-skill-allocation.png`, fullPage: true });
      await main();
      assert.ok((await body()).includes("未確認で保留"));
      assert.ok((await body()).includes("1.0000"));
      await click("長期効果を承認");
      assert.ok((await body()).includes("1.0010"));
      assert.ok((await body()).includes("+1,200 pt"));
      await click("誤帰属を訂正");
      assert.ok((await body()).includes("+600 pt"));
      await click("別の悪影響を審査");
      assert.ok((await body()).includes("0.9990"));
      assert.ok((await body()).includes("-1,200 pt"));
      await click("新しい証拠で3期更新");
      assert.ok((await body()).includes("+3,600 pt"));
      await click("長期効果を承認");
      await audit(`${scenario.id} future rate`);
      if (scenario.id === "skill")
        await page.screenshot({ path: `${output}/v2-${width}-skill-rate.png`, fullPage: true });
      await main();
      await click("追加予算50 pt");
      assert.ok((await body()).includes("予算不足で保留"));
      assert.ok((await body()).includes("必要な追加原資 100 pt"));
      await click("追加予算100 pt");
      await click("固定原資内で比例配分");
      assert.ok((await body()).includes("-33 pt"));
      assert.ok((await body()).includes("0 pt"));
      await audit(`${scenario.id} fixed funding`);
      await main();
      await click("既知の制約が議案から漏れていた");
      assert.ok((await body()).includes("当時の情報、反対理由、開示経緯を確認"));
      await click("異議を申し立て、確認まで更新を保留");
      assert.ok((await body()).includes("異議受付中"));
      await click("誤ったプラス履歴だけを翌月から解除");
      assert.ok((await body()).includes("再確認を完了"));
      await audit(`${scenario.id} appeal`);
      await main();
    }
    console.log(width, "px: 11事例の評価・還元・原資・責任・訂正を確認");
    await page.close();
  }
} finally {
  await browser.close();
}
