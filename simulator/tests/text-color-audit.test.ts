import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import {
  auditTextColorSource,
  TEXT_COLOR_FIXTURES,
} from "../src/testSupport/textColorAudit.ts";

const ROOT = join(import.meta.dirname, "..", "src");
const PREVIEW_CSS = join(import.meta.dirname, "..", "public", "skill-preview", "ui.css");

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) {
      walk(path, out);
    } else if (/\.(tsx?|css)$/.test(name)) {
      out.push(path);
    }
  }
  return out;
}

test("fixtures: forbidden light gray and opacity patterns fail", () => {
  assert.ok(auditTextColorSource(TEXT_COLOR_FIXTURES.badLightGray).length > 0);
  assert.ok(auditTextColorSource(TEXT_COLOR_FIXTURES.badParentOpacity).length > 0);
  assert.ok(auditTextColorSource(TEXT_COLOR_FIXTURES.badTextOpacity).length > 0);
});

test("fixtures: token-based text colors pass static audit", () => {
  for (const key of [
    "goodTextToken",
    "goodPlaceholder",
    "goodDisabled",
    "goodDanger",
    "goodLink",
  ] as const) {
    assert.equal(
      auditTextColorSource(TEXT_COLOR_FIXTURES[key]).length,
      0,
      key,
    );
  }
});

test("simulator src passes text color static audit", () => {
  const files = walk(ROOT);
  const hits: string[] = [];
  for (const file of files) {
    if (file.includes("testSupport")) {
      continue;
    }
    const content = readFileSync(file, "utf8");
    const violations = auditTextColorSource(content);
    for (const v of violations) {
      hits.push(`${file}: ${v}`);
    }
  }
  assert.equal(hits.length, 0, hits.join("\n"));
});

test("skill preview css passes text color static audit", () => {
  const violations = auditTextColorSource(readFileSync(PREVIEW_CSS, "utf8"));
  assert.equal(violations.length, 0, violations.join("\n"));
});