import { createRequire } from "node:module";
import assert from "node:assert/strict";
import fs from "node:fs";
import { inspectText } from "./executive-colors.mjs";
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || "playwright",
);
const b = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
});
const url = process.env.SIM_URL || "http://localhost:3000",
  dir = "docs/ui-review/";
fs.mkdirSync(dir, { recursive: true });
try {
  const p = await b.newPage();
  const palette = [
      [24, 35, 43],
      [0, 84, 69],
      [134, 40, 32],
      [255, 255, 255],
      [17, 47, 44],
      [48, 76, 71],
      [0, 105, 87],
      [64, 88, 81],
    ],
    report = [];
  async function colors() {
    const { checked, issues } = await p.evaluate(inspectText, palette);
    report.push([await p.locator("h1").first().innerText(), checked, issues]);
    fs.writeFileSync(dir + "colors.json", JSON.stringify(report, null, 2));
  }
  p.on("pageerror", (e) => {
    throw e;
  });
  p.on("dialog", (d) => d.accept());
  const click = (x) => p.locator(x).first().click(),
    next = () => click(".primary"),
    body = () => p.innerText("body");
  fs.writeFileSync(dir + "checks.txt", "");
  await p.addInitScript(() => sessionStorage.clear());
  for (const [width, height] of [
    [1440, 860],
    [390, 844],
    [360, 800],
    [850, 900],
    [1366, 768],
    [1920, 1080],
    [1280, 820],
  ]) {
    await p.setViewportSize({ width, height });
    await p.goto(url);
    await p.waitForSelector(".entry");
    if (width === 1280)
      await p.evaluate(
        () => (document.documentElement.style.fontSize = "125%"),
      );
    const audit = async (id) => {
      if (
        await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        throw Error("overflow " + width + id);
      await colors();
      if ([1440, 390].includes(width) && id)
        await p.screenshot({
          path: dir + width + "-" + id + ".png",
          fullPage: true,
        });
    };
    await audit("list");
    for (let i = 0; i < ([1440, 390].includes(width) ? 11 : 1); i++) {
      const shot = (x) => audit(i === 0 ? x : i === 10 ? "delivery" + x : "");
      await p.locator(".entry").nth(i).click();
      assert(await p.locator(".primary").isDisabled());
      await p
        .locator("[name=tour-axis]")
        .nth(i === 10 ? 2 : 1)
        .check();
      await shot("choice");
      await next();
      await shot("result");
      if (i === 10) assert((await body()).includes("次の班が手順"));
      await next();
      await shot("compare");
      if (!i) assert((await body()).includes("+682"));
      await next();
      await shot("summary");
      await p.getByText("別の事例で試す").click();
    }
    fs.appendFileSync(dir + "checks.txt", width + " OK\n");
  }
  assert.deepEqual(
    report.flatMap((x) => x[2]),
    [],
  );
  await p.close();
  await verifyMore();
  async function verifyMore() {
    const p = await b.newPage();
    const click = (x) => p.locator(x).first().click(),
      next = () => click(".primary"),
      body = () => p.innerText("body");
    p.setDefaultTimeout(15000);
    await p.addInitScript(() =>
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async () => {
            throw Error("denied");
          },
        },
      }),
    );
    await p.goto(url);
    await p.waitForSelector(".entry");
    await next();
    let radios = p.locator("[name=tour-axis]");
    await radios.first().focus();
    await p.keyboard.press("Space");
    for (let i = 0; i < 3; i++) await p.keyboard.press("ArrowDown");
    assert(await radios.nth(3).isChecked());
    await next();
    await p.getByText("3年後", { exact: true }).first().click();
    assert((await body()).includes("別の部署"));
    await next();
    assert((await body()).includes("−682"));
    await p.selectOption("[data-tour-compare]", "2");
    await p.getByText("全員の内訳を見る").click();
    assert((await body()).match(/4,000/g).length >= 3);
    await p.goBack();
    await p.waitForSelector(".finding");
    assert((await body()).includes("別の部署"));
    await next();
    assert.equal(await p.inputValue("[data-tour-compare]"), "2");
    await next();
    await next();
    await p.waitForSelector("[data-share-text]:visible");
    await p.getByText("大きく表示する").click();
    await p.waitForSelector(".large");
    await p.getByText("別の事例で試す").click();
    p.once("dialog", (d) => d.dismiss());
    await p.locator(".entry").last().click();
    await p.getByText("元の画面へ戻る").click();
    await p.waitForSelector(".recap");
    await p.getByText("同じ事例を最初から見る").click();
    assert(await p.locator(".primary").isDisabled());
    console.log("extra OK");
    await p.close();
  }
} finally {
  await b.close();
}
