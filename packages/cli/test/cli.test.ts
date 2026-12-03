import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const bin = new URL("../bin/facet.mjs", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const run = (cwd: string, ...a: string[]) => execFileSync(process.execPath, [bin, ...a], { cwd, encoding: "utf8" });

test("init + add copia CSS, cx y dependencias (stat → card)", () => {
  const d = mkdtempSync(join(tmpdir(), "facet-"));
  run(d, "init", "--theme", "paper");
  assert.equal(JSON.parse(readFileSync(join(d, "facet.json"), "utf8")).theme, "paper");
  assert.ok(readFileSync(join(d, "src/facet/facet.css"), "utf8").includes('[data-fx-theme="obsidian"]'));
  run(d, "add", "stat");
  assert.ok(existsSync(join(d, "src/facet/components/stat.tsx")) && existsSync(join(d, "src/facet/components/card.tsx")));
});

test("export antd devuelve JSON válido; tema desconocido falla", () => {
  const d = mkdtempSync(join(tmpdir(), "facet-"));
  assert.equal(typeof JSON.parse(run(d, "export", "antd", "terminal")).token.colorPrimary, "string");
  assert.throws(() => run(d, "export", "antd", "nope"));
});
