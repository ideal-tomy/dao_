import { createRequire } from "node:module";
import assert from "node:assert/strict";
import fs from "node:fs";
import { inspectText } from "./executive-colors.mjs";
import { cases } from "../src/executive/cases.mjs";
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || "playwright",
);
const entries = {
  skill: process.env.SIM_URL || "http://127.0.0.1:3201/",
  medical: process.env.MED_URL || "http://127.0.0.1:4186/",
  care: process.env.CARE_URL || "http://127.0.0.1:4275/",
};
const standaloneIds = ["learn", "fan", "farm", "shops", "grants"];
if (process.argv.includes("standalone")) {
  const { pathToFileURL } = await import("node:url");
  const { resolve } = await import("node:path");
  for (const [i, prefix] of ["03_", "04_", "05_", "08_", "09_"].entries()) {
    const folder = resolve(
      "../..",
      fs.readdirSync("../..").find((n) => n.startsWith(prefix)),
    );
    entries[standaloneIds[i]] = pathToFileURL(
      resolve(
        folder,
        fs.readdirSync(folder).find((n) => n.endsWith("_画面見本.html")),
      ),
    ).href;
  }
  process.argv.splice(process.argv.indexOf("standalone"), 1, ...standaloneIds);
}
const dir = "docs/DAO_Executive_Demo_Kit/検証記録";
const allowed = [
  [24, 35, 43],
  [0, 84, 69],
  [134, 40, 32],
  [255, 255, 255],
];
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
});
let samples = 0,
  checked = 0;
const failures = [];
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(15000);
  p.on("pageerror", (e) => failures.push(e.message));
  await p.setContent(
    '<p style="color:#777">gray</p><div style="opacity:.4"><p style="color:#18232b">faded</p></div><div style="color:#18232b">good</div>',
  );
  assert.deepEqual(
    (await p.evaluate(inspectText, allowed)).issues.map((i) => i.text),
    ["gray", "faded"],
  );
  const body = () => p.locator("body").innerText();
  const click = async (text) =>
    p.getByText(text, { exact: true }).first().click();
  const main = async () => p.locator(".exec .primary").click();
  const has = async (text) =>
    assert.ok(
      (await body()).includes(text),
      text + " " + (await body()).slice(-330),
    );
  for (const host of process.argv.length > 2
    ? process.argv.slice(2)
    : Object.keys(entries)) {
    for (const width of [1366, 390, 360]) {
      const height = width === 1366 ? 768 : width === 390 ? 844 : 800;
      await p.setViewportSize({ width, height });
      await p.goto(entries[host], { timeout: 45000 });
      await p.evaluate(() => {
        window.addEventListener("pagehide", () => sessionStorage.clear(), {
          once: true,
        });
      });
      await p.reload();
      const save = async (label, image = true) => {
        const palette =
          host === "care" && label === "field"
            ? [...allowed, [24, 59, 60], [69, 96, 94]]
            : allowed;
        const audit = await p.evaluate(inspectText, palette);
        const excess = await p.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        samples++;
        checked += audit.checked;
        if (excess > 0 || audit.issues.length)
          failures.push({
            host,
            width,
            label,
            excess,
            issues: audit.issues.slice(0, 3),
          });
        if (image)
          await p.screenshot({
            path: dir + "/" + host + "-" + width + "-" + label + ".png",
            fullPage: true,
          });
      };
      if (host !== "skill") await click("代表・役員として体験");
      await p.waitForSelector(".exec .choose");
      if (host === "skill" && !(await body()).includes("技能継承")) {
        await click("別の事例で試す");
        await p.locator(".library button").first().click();
      }
      const all = host === "skill" ? cases : cases.filter((c) => c.id === host);
      for (const c of all) {
        const snap = async (label) =>
          save(
            c.id + "-" + label,
            c.id === host || (width !== 360 && ["01", "04"].includes(label)),
          );
        if (c.id !== host) {
          await click("別の事例で試す");
          await p
            .locator(".library button")
            .filter({ hasText: c.name })
            .click();
        }
        await has(c.name);
        await snap("01");
        const start = p.locator(".choose");
        const pos = await start.last().boundingBox();
        assert.ok(
          pos.y + pos.height <= height,
          host + c.id + JSON.stringify(pos),
        );
        await start.nth(width === 390 ? 0 : 1).click();
        await main();
        await main();
        await snap("02");
        if (c.id === host) {
          if (host === "skill") {
            await click("3年後");
            await has("別部署が手順書を利用した");
            await click("当日");
            assert.ok(!(await body()).includes("別部署が手順書を利用した"));
            await main();
          }
          const data = await p.evaluate(() => JSON.stringify(localStorage));
          await p.getByText("現場で確かめる").first().click();
          if (host === "skill") {
            await has("青木さん");
            await main();
          } else {
            await p.waitForSelector("text=役員体験に戻る");
            if (!standaloneIds.includes(host)) {
              await has(host === "care" ? "千代さん" : "佐藤");
              assert.match(
                await p
                  .locator(
                    host === "care"
                      ? "#phone textarea"
                      : "#phone-screen textarea",
                  )
                  .first()
                  .inputValue(),
                host === "care" ? /公園/ : /夜勤帯/,
              );
            } else {
              await p.waitForSelector("#identity");
              console.log(host, (await body()).slice(0, 96));
            }
            await save("field");
            if (!standaloneIds.includes(host))
              assert.equal(
                await p.evaluate(() => JSON.stringify(localStorage)),
                data,
              );
            await click("役員体験に戻る");
          }
          await p.waitForSelector(".exec .primary");
          await has("影響を追う");
        }
        await main();
        await click("同じ報告を3件に分ける");
        await has("3件");
        await click("同じ作業をまとめる");
        await snap("03");
        await p.locator("button").filter({ hasText: "を1件追加" }).click();
        await has("別の行動を追加");
        await click("取り消す");
        await main();
        await p
          .locator(".split section")
          .last()
          .locator("button")
          .last()
          .click();
        await snap("04");
        await p
          .locator(".split section")
          .first()
          .locator("button")
          .first()
          .click();
        await has(c.ruleB);
        await click("元の確認表に戻る");
        if (c.id === "skill") {
          await p
            .locator(".split section")
            .last()
            .locator("button")
            .first()
            .click();
          await click("誰が支えたかを確認する");
          await click("指導実績を1件認定");
          await has("理由を選んでください");
          await save("reason-error", false);
          await p.locator("[data-reason]").selectOption({ index: 1 });
          await click("指導実績を1件認定");
          await has("認定しました");
        }
        await click("従来の来期仮説を見る");
        await click("成果の確認が遅れる場合");
        await has("未確認 5");
        await snap("05");
        await click("選んだ案の仮定を編集");
        await p.locator("[data-met]").fill("9");
        await click("仮定を反映");
        await has("整数で入力");
        await p.locator("[data-met]").fill("4");
        await click("仮定を反映");
        await has("達成 4　未確認 5");
        await click("初期の仮定に戻す");
        await p.reload();
        await p.waitForSelector(".exec .primary");
        await has("達成 7");
        await main();
        await snap("06");
        await p.locator("textarea").fill("SECRET");
        await main();
        await snap("07");
        await click("公開文を変更した例");
        await has("控えと不一致");
        await click("元の公開文に戻す");
        await click("本人");
        if (c.id !== "care") {
          await click("この実績文を見本に追加");
          await click("一般公開");
          await has("本人が選んだ実績");
          await click("本人");
          await click("公開選択を撤回");
        }
        await click("組織担当");
        await click("一般公開");
        assert.doesNotMatch(await body(), /SECRET|本人が選んだ実績|公園の写真/);
        assert.ok(
          !(await p.evaluate(() => JSON.stringify(sessionStorage))).includes(
            "SECRET",
          ),
        );
        await main();
        p.once("dialog", (d) => d.accept());
        await click("最初から");
        await p.waitForSelector(".choose");
        console.log(host, width, c.id, "完走");
      }
    }
  }
  console.log({ samples, checked, failures: failures.length });
  fs.mkdirSync(dir, { recursive: true });
  if (failures.length) console.error(JSON.stringify(failures.slice(0, 3)));
  assert.equal(failures.length, 0);
} finally {
  await browser.close();
}
