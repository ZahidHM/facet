import test from "node:test";
import assert from "node:assert/strict";
import { themes } from "../src/themes.ts";
import { antdTheme, themesCss } from "../src/adapters.ts";

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

for (const t of themes) {
  test(`contraste AA — ${t.id}`, () => {
    const c = t.color;
    const pairs: [string, string, string][] = [
      ["fg/bg", c.fg, c.bg], ["fg/surface", c.fg, c.surface], ["muted/bg", c.muted, c.bg], ["muted/surface", c.muted, c.surface],
      ["accentFg/accent", c.accentFg, c.accent], ["ok/surface", c.ok, c.surface], ["warn/surface", c.warn, c.surface], ["bad/surface", c.bad, c.surface],
    ];
    for (const [name, a, b] of pairs) assert.ok(ratio(a, b) >= 4.5, `${t.id} ${name} = ${ratio(a, b).toFixed(2)} (<4.5)`);
  });
}

for (const t of themes.filter((x) => x.side)) {
  test(`contraste AA de la barra lateral — ${t.id}`, () => {
    const s = t.side!;
    for (const [name, a] of [["fg", s.fg], ["muted", s.muted], ["accent", s.accent ?? t.color.accent]] as const) assert.ok(ratio(a, s.bg) >= 4.5, `${t.id} lateral ${name}/bg = ${ratio(a, s.bg).toFixed(2)} (<4.5)`);
  });
}

test("ids únicos y CSS por tema", () => {
  assert.equal(new Set(themes.map((t) => t.id)).size, themes.length);
  const css = themesCss(themes);
  for (const t of themes) assert.ok(css.includes(`[data-fx-theme="${t.id}"]`));
  assert.ok(css.includes(`[data-fx-theme="ledger"] .fx-side`), "Ledger debe emitir el bloque de su barra lateral");
  for (const gone of ["terminal", "brutal", "swiss"]) assert.ok(!css.includes(`"${gone}"`), `${gone} ya no debe existir`);
});

test("antd: oscuro solo en temas dark", () => {
  for (const t of themes) assert.equal(antdTheme(t).dark, t.scheme === "dark");
});
