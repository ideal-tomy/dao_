// 単一HTMLで動作する見本向け。指定した分野だけを文書内に収録する。
import { readFileSync } from "node:fs";
import { cases } from "./cases.mjs";
const read = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
export function standalone(id, filename) {
  const c = cases.find((v) => v.id === id);
  if (!c || !filename.endsWith("_画面見本.html"))
    throw Error("教材と接続先の組合せを確認してください");
  const source = ["first-tour.mjs", "model.mjs", "model-v2.mjs", "demo.mjs"]
    .map((name) =>
      read(name)
        .replace(/^import[\s\S]*?from\s+['"][^'"]+['"];?/gm, "")
        .replace(/^export /gm, ""),
    )
    .join("\n");
  return `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${c.name}｜経営者の体験</title><style>body{margin:0}${read("executive.css")}</style></head>
<body><div id="exec-root"></div><script type="module">
const cases=${JSON.stringify([c])};
${source}
mount(document.getElementById('exec-root'),${JSON.stringify(id)},${JSON.stringify(filename)})
</script></body></html>`;
}
