import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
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
  assert.equal(typeof JSON.parse(run(d, "export", "antd", "emerald")).token.colorPrimary, "string");
  assert.throws(() => run(d, "export", "antd", "nope"));
});

test("init --for elige tema según el uso y crea fonts.css y FACET.md", () => {
  const d = mkdtempSync(join(tmpdir(), "facet-"));
  run(d, "init", "--for", "app de lectura de libros", "--no-install");
  assert.equal(JSON.parse(readFileSync(join(d, "facet.json"), "utf8")).theme, "paper");
  assert.ok(readFileSync(join(d, "src/facet/fonts.css"), "utf8").includes("@fontsource-variable/source-serif-4"));
  assert.ok(readFileSync(join(d, "FACET.md"), "utf8").includes("facetui check"));
});

test("suggest propone un tema", () => {
  const d = mkdtempSync(join(tmpdir(), "facet-"));
  assert.match(run(d, "suggest", "sistema de inventario y facturación"), /1\. ledger/);
});

test("check: detecta slop y sale con 1; un proyecto limpio pasa", () => {
  const d = mkdtempSync(join(tmpdir(), "facet-"));
  mkdirSync(join(d, "src"), { recursive: true });
  writeFileSync(join(d, "src/a.css"), "h1{background:linear-gradient(90deg,#a855f7,#3b82f6);-webkit-background-clip:text}\n");
  assert.throws(() => run(d, "check"));
  writeFileSync(join(d, "src/a.css"), "a:focus-visible{outline:2px solid #b4411f}\n::selection{background:#eee}\nh1{font-family:'Newsreader'}\n");
  assert.match(run(d, "check"), /Pasa el chequeo/);
});
