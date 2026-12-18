import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const allowed = new Set([
  "src/executive/demo.mjs",
  "src/executive/cases.mjs",
  "src/executive/model.mjs",
  "src/executive/model-v2.mjs",
  "src/executive/v2-axes.mjs",
  "src/executive/first-tour.mjs",
  "src/executive/executive.css",
]);
const port = Number(process.env.PORT || 3210);
const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>貢献の見える化 | ローカル確認</title><link rel="stylesheet" href="/src/executive/executive.css"></head><body><div id="app"><p>体験を準備しています。</p></div><script type="module">import { mount } from "/src/executive/demo.mjs"; mount(document.querySelector("#app"));</script></body></html>`;
http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://127.0.0.1:${port}`);
  if (url.pathname === "/favicon.ico") { response.writeHead(204).end(); return; }
  if (url.pathname === "/" || url.pathname === "/preview") {
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end(html);
    return;
  }
  const relative = decodeURIComponent(url.pathname.slice(1));
  if (!allowed.has(relative)) {
    response.writeHead(404).end("Not found");
    return;
  }
  try {
    const content = await fs.readFile(path.join(root, relative));
    response.writeHead(200, { "content-type": relative.endsWith(".css") ? "text/css; charset=utf-8" : "text/javascript; charset=utf-8" });
    response.end(content);
  } catch {
    response.writeHead(404).end("Not found");
  }
}).listen(port, "127.0.0.1", () => process.stdout.write(`Local tour preview: http://127.0.0.1:${port}\n`));
