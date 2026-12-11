// Fuente única de verdad: cada plantilla es SOLO datos. De aquí salen el CSS, Ant Design, shadcn y Tailwind.
export type Theme = {
  id: string;
  name: string;
  tagline: string;
  scheme: "light" | "dark";
  color: {
    bg: string; surface: string; elevated: string; card: string; field: string;
    fg: string; muted: string; line: string; lineStrong: string;
    accent: string; accentFg: string; accent2: string; ok: string; warn: string; bad: string;
  };
  shape: { rCard: string; rCtl: string; rPill: string; bw: string; /** switch: ancho, alto y escala del tirador apagado (por defecto 44×26, 1) */ sw?: { w: string; h: string; off?: string } };
  font: { sans: string; display: string; mono: string; displayWeight: string; tracking: string; labelCase: string; btnTracking: string };
  density: { ctlH: string; pad: string; fs: string };
  fx: {
    blur: string; sheen: string; edge: string; shadow: string; shadowSm: string; btnShadow: string;
    hover: string; lift: string; press: string; bgImage: string; primaryBg: string; primaryBd: string; islandBg: string;
  };
  /** Barra lateral con colores propios (p. ej. lateral oscuro sobre contenido claro). Opcional. */
  side?: { bg: string; fg: string; muted: string; line: string; accent?: string };
  motion: { ease: string; dur: string };
};

const ROBOTO = '"Roboto Flex Variable", Roboto, system-ui, sans-serif';
const SOURCE = '"Source Sans 3 Variable", "Source Sans 3", system-ui, sans-serif';
const BRICOLAGE = '"Bricolage Grotesque Variable", "Bricolage Grotesque", system-ui, sans-serif';
const NEWSREADER = '"Newsreader Variable", Newsreader, Georgia, serif';
const ARCHIVO = '"Archivo Variable", Archivo, system-ui, sans-serif';
const GEIST = '"Geist Variable", Geist, system-ui, sans-serif';
const HANKEN = '"Hanken Grotesk Variable", "Hanken Grotesk", system-ui, sans-serif';
const INSTRUMENT = '"Instrument Sans Variable", "Instrument Sans", system-ui, sans-serif';
const SCHIBSTED = '"Schibsted Grotesk Variable", "Schibsted Grotesk", system-ui, sans-serif';
const LITERATA = '"Literata Variable", Literata, Georgia, serif';
const MARTIAN = '"Martian Mono Variable", "Martian Mono", ui-monospace, "Cascadia Code", monospace';
const REDHATMONO = '"Red Hat Mono Variable", "Red Hat Mono", ui-monospace, monospace';
const SPRING = "cubic-bezier(0.22, 1, 0.36, 1)";
const none = "none";

/** Mancha de color circular con caída suave (varias paradas): sin borde visible ni óvalos aunque el contenedor sea alto o ancho. */
const blob = (rgb: string, a: number, r: number, at: string) =>
  `radial-gradient(circle ${r}px at ${at}, ${[[0, 1], [28, 0.62], [52, 0.34], [72, 0.14], [88, 0.04], [100, 0]].map(([p, k]) => `rgba(${rgb},${+(a * k).toFixed(3)}) ${p}%`).join(", ")})`;

export const themes: Theme[] = [
  {
    id: "aurora", name: "Aurora", tagline: "Glass violeta con glow.", scheme: "dark",
    color: { bg: "#090b14", surface: "#111525", elevated: "#191f35", card: "rgba(25,31,53,0.62)", field: "rgba(255,255,255,0.05)", fg: "#f4f5fc", muted: "#9aa2bd", line: "rgba(255,255,255,0.09)", lineStrong: "rgba(255,255,255,0.18)", accent: "#7a55f0", accentFg: "#ffffff", accent2: "#4f8cff", ok: "#35c98a", warn: "#f3b75e", bad: "#f06c83" },
    shape: { rCard: "22px", rCtl: "14px", rPill: "999px", bw: "1px", sw: { w: "44px", h: "26px" } },
    font: { sans: HANKEN, display: BRICOLAGE, mono: MARTIAN, displayWeight: "700", tracking: "-0.025em", labelCase: none, btnTracking: "0" },
    density: { ctlH: "40px", pad: "16px", fs: "14px" },
    fx: { blur: "18px", sheen: "linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0) 42%)", edge: "inset 0 1px 0 rgba(255,255,255,0.08)", shadow: "0 1px 2px rgba(0,0,0,.3), 0 18px 40px -16px rgba(0,0,0,.6)", shadowSm: "0 1px 2px rgba(0,0,0,.3), 0 6px 14px -6px rgba(0,0,0,.45)", btnShadow: "0 8px 20px -8px rgba(139,92,246,.55)", hover: "brightness(1.12)", lift: "translateY(-1px)", press: "scale(.97)", bgImage: [blob("139,92,246", .24, 620, "12% 0%"), blob("79,140,255", .18, 520, "92% 8%")].join(", "), primaryBg: "linear-gradient(135deg,#7a55f0,#5b5ee8)", primaryBd: "rgba(255,255,255,.18)", islandBg: "#000" },
    motion: { ease: SPRING, dur: "220ms" },
  },
  {
    id: "obsidian", name: "Obsidian", tagline: "Negro OLED, un solo acento ámbar, bordes finos.", scheme: "dark",
    color: { bg: "#000000", surface: "#0a0a0a", elevated: "#151515", card: "#0a0a0a", field: "#0f0f0f", fg: "#ededed", muted: "#9a9a9a", line: "#242424", lineStrong: "#3a3a3a", accent: "#f5a524", accentFg: "#0a0a0a", accent2: "#ffd479", ok: "#3ecf8e", warn: "#f5a524", bad: "#ff6369" },
    shape: { rCard: "12px", rCtl: "8px", rPill: "999px", bw: "1px", sw: { w: "38px", h: "22px" } },
    font: { sans: HANKEN, display: ARCHIVO, mono: MARTIAN, displayWeight: "800", tracking: "-0.035em", labelCase: none, btnTracking: "0" },
    density: { ctlH: "36px", pad: "14px", fs: "13.5px" },
    fx: { blur: "0px", sheen: none, edge: none, shadow: none, shadowSm: none, btnShadow: none, hover: "brightness(1.15)", lift: "none", press: "scale(.985)", bgImage: none, primaryBg: "#f5a524", primaryBd: "transparent", islandBg: "#151515" },
    motion: { ease: "cubic-bezier(0.2, 0, 0, 1)", dur: "140ms" },
  },
  {
    id: "paper", name: "Paper", tagline: "Editorial cálido: serif de lectura, crema y tinta azul de bolígrafo.", scheme: "light",
    color: { bg: "#f6f1e7", surface: "#fffdf8", elevated: "#efe8d8", card: "#fffdf8", field: "#fffdf8", fg: "#1d1a14", muted: "#6b6354", line: "rgba(29,26,20,0.14)", lineStrong: "rgba(29,26,20,0.38)", accent: "#27408b", accentFg: "#fffdf8", accent2: "#2f5d50", ok: "#276b43", warn: "#8a5a00", bad: "#b3261e" },
    shape: { rCard: "9px", rCtl: "6px", rPill: "999px", bw: "1px", sw: { w: "40px", h: "22px" } },
    font: { sans: HANKEN, display: LITERATA, mono: MARTIAN, displayWeight: "600", tracking: "-0.015em", labelCase: none, btnTracking: "0" },
    density: { ctlH: "40px", pad: "18px", fs: "15px" },
    fx: { blur: "0px", sheen: none, edge: none, shadow: "0 1px 0 rgba(29,26,20,.06), 0 10px 24px -18px rgba(29,26,20,.35)", shadowSm: "0 1px 0 rgba(29,26,20,.06)", btnShadow: none, hover: "brightness(.94)", lift: none, press: "translateY(1px)", bgImage: none, primaryBg: "#27408b", primaryBd: "transparent", islandBg: "#1d1a14" },
    motion: { ease: "ease-out", dur: "160ms" },
  },
  {
    id: "tonal", name: "Tonal", tagline: "Material 3 Expressive: jerarquía por color, sin sombras, formas amplias.", scheme: "light",
    color: { bg: "#fff8f9", surface: "#f7e7ed", elevated: "#efdce4", card: "#f7e7ed", field: "#fffafb", fg: "#201a1c", muted: "#52434a", line: "rgba(139,62,115,0.12)", lineStrong: "#85737b", accent: "#8b3e73", accentFg: "#ffffff", accent2: "#b5648f", ok: "#2d6a3f", warn: "#8a5100", bad: "#ba1a1a" },
    shape: { rCard: "28px", rCtl: "20px", rPill: "999px", bw: "1px", sw: { w: "52px", h: "32px", off: ".62" } },
    font: { sans: ROBOTO, display: ROBOTO, mono: MARTIAN, displayWeight: "500", tracking: "-0.01em", labelCase: none, btnTracking: "0.01em" },
    density: { ctlH: "40px", pad: "16px", fs: "14px" },
    fx: { blur: "0px", sheen: none, edge: none, shadow: none, shadowSm: none, btnShadow: none, hover: "brightness(0.93)", lift: "none", press: "scale(.97)", bgImage: none, primaryBg: "#8b3e73", primaryBd: "transparent", islandBg: "#201a1c" },
    motion: { ease: "cubic-bezier(0.2, 0, 0, 1)", dur: "250ms" },
  },
  {
    id: "liquid", name: "Liquid Glass", tagline: "Vidrio refractivo estilo iOS: blur profundo y saturación.", scheme: "dark",
    color: { bg: "#0a0f1f", surface: "#121a33", elevated: "#1a2548", card: "rgba(255,255,255,0.08)", field: "rgba(255,255,255,0.08)", fg: "#f5f7ff", muted: "#a9b4d6", line: "rgba(255,255,255,0.16)", lineStrong: "rgba(255,255,255,0.3)", accent: "#0a64d6", accentFg: "#ffffff", accent2: "#5ac8fa", ok: "#44d98a", warn: "#ffc857", bad: "#ff7a8a" },
    shape: { rCard: "30px", rCtl: "20px", rPill: "999px", bw: "1px", sw: { w: "51px", h: "31px" } },
    font: { sans: HANKEN, display: HANKEN, mono: MARTIAN, displayWeight: "700", tracking: "-0.035em", labelCase: none, btnTracking: "0" },
    density: { ctlH: "44px", pad: "18px", fs: "14.5px" },
    fx: { blur: "40px saturate(180%)", sheen: "linear-gradient(135deg, rgba(255,255,255,0.22), rgba(255,255,255,0) 38%)", edge: "inset 0 1px 0 rgba(255,255,255,.4), inset 0 -1px 0 rgba(255,255,255,.08)", shadow: "0 24px 60px -20px rgba(0,0,0,.6)", shadowSm: "0 10px 24px -10px rgba(0,0,0,.5)", btnShadow: "0 10px 24px -8px rgba(10,100,214,.7), inset 0 1px 0 rgba(255,255,255,.35)", hover: "brightness(1.12)", lift: "translateY(-1px) scale(1.01)", press: "scale(.96)", bgImage: [blob("10,132,255", .55, 560, "15% 10%"), blob("191,90,242", .45, 480, "85% 20%"), blob("52,199,189", .4, 600, "50% 100%")].join(", "), primaryBg: "linear-gradient(180deg,#2f86f0,#0a64d6)", primaryBd: "rgba(255,255,255,.3)", islandBg: "#000" },
    motion: { ease: "cubic-bezier(0.34, 1.4, 0.64, 1)", dur: "320ms" },
  },
  {
    id: "mesh", name: "Mesh", tagline: "Luminoso y optimista: malla de degradado y acento índigo.", scheme: "light",
    color: { bg: "#f6f7ff", surface: "#ffffff", elevated: "#eef0ff", card: "rgba(255,255,255,0.86)", field: "#ffffff", fg: "#0a2540", muted: "#51627d", line: "rgba(10,37,64,0.1)", lineStrong: "rgba(10,37,64,0.25)", accent: "#635bff", accentFg: "#ffffff", accent2: "#00b5d8", ok: "#0a7d4f", warn: "#92580a", bad: "#c4284b" },
    shape: { rCard: "18px", rCtl: "12px", rPill: "999px", bw: "1px", sw: { w: "44px", h: "26px" } },
    font: { sans: HANKEN, display: SCHIBSTED, mono: MARTIAN, displayWeight: "700", tracking: "-0.035em", labelCase: none, btnTracking: "0" },
    density: { ctlH: "40px", pad: "16px", fs: "14px" },
    fx: { blur: "10px", sheen: none, edge: "inset 0 1px 0 rgba(255,255,255,.9)", shadow: "0 2px 4px rgba(10,37,64,.04), 0 24px 48px -24px rgba(50,50,93,.3)", shadowSm: "0 1px 3px rgba(10,37,64,.08), 0 6px 14px -6px rgba(50,50,93,.2)", btnShadow: "0 6px 16px -6px rgba(99,91,255,.6)", hover: "brightness(1.08)", lift: "translateY(-1px)", press: "scale(.97)", bgImage: [blob("99,91,255", .22, 560, "8% 0%"), blob("0,213,255", .2, 480, "95% 5%"), blob("255,128,177", .18, 460, "70% 100%")].join(", "), primaryBg: "linear-gradient(135deg,#635bff,#8a5bff)", primaryBd: "transparent", islandBg: "#0a2540" },
    motion: { ease: SPRING, dur: "200ms" },
  },
  {
    id: "ledger", name: "Ledger", tagline: "Panel empresarial clásico: barra lateral oscura, contenido claro, denso.", scheme: "light",
    color: { bg: "#f4f6fa", surface: "#ffffff", elevated: "#edf0f6", card: "#ffffff", field: "#ffffff", fg: "#1d273b", muted: "#556178", line: "#e0e5ec", lineStrong: "#aab4c5", accent: "#206bc4", accentFg: "#ffffff", accent2: "#4299e1", ok: "#237a3b", warn: "#9a5b00", bad: "#c62828" },
    shape: { rCard: "6px", rCtl: "4px", rPill: "999px", bw: "1px", sw: { w: "40px", h: "22px" } },
    font: { sans: INSTRUMENT, display: INSTRUMENT, mono: REDHATMONO, displayWeight: "600", tracking: "-0.01em", labelCase: none, btnTracking: "0.01em" },
    density: { ctlH: "36px", pad: "14px", fs: "14.5px" },
    fx: { blur: "0px", sheen: none, edge: none, shadow: "0 1px 2px rgba(29,39,59,.06), 0 1px 0 rgba(29,39,59,.04)", shadowSm: "0 1px 2px rgba(29,39,59,.08)", btnShadow: none, hover: "brightness(1.08)", lift: "none", press: "scale(.98)", bgImage: none, primaryBg: "#206bc4", primaryBd: "transparent", islandBg: "#182136" },
    side: { bg: "#182136", fg: "#e9eef8", muted: "#a3b1c9", line: "rgba(255,255,255,0.10)", accent: "#7fb4f3" },
    motion: { ease: "ease-out", dur: "140ms" },
  },
  {
    id: "emerald", name: "Emerald", tagline: "Verde-negro entintado, líneas verdes finas y un solo color vivo.", scheme: "dark",
    color: { bg: "#0a110f", surface: "#0f1815", elevated: "#15221e", card: "#0f1815", field: "#0c1411", fg: "#e5f1eb", muted: "#8ea99d", line: "rgba(62,207,142,0.14)", lineStrong: "rgba(62,207,142,0.34)", accent: "#3ecf8e", accentFg: "#04130c", accent2: "#7dd3c0", ok: "#3ecf8e", warn: "#e6b85c", bad: "#f27070" },
    shape: { rCard: "8px", rCtl: "6px", rPill: "999px", bw: "1px", sw: { w: "36px", h: "20px" } },
    font: { sans: GEIST, display: GEIST, mono: MARTIAN, displayWeight: "600", tracking: "-0.025em", labelCase: none, btnTracking: "0" },
    density: { ctlH: "36px", pad: "14px", fs: "13.5px" },
    fx: { blur: "0px", sheen: none, edge: none, shadow: none, shadowSm: none, btnShadow: none, hover: "brightness(1.12)", lift: "none", press: "scale(.98)", bgImage: none, primaryBg: "#3ecf8e", primaryBd: "transparent", islandBg: "#0f1815" },
    side: { bg: "#070c0a", fg: "#e5f1eb", muted: "#8ea99d", line: "rgba(62,207,142,0.12)" },
    motion: { ease: "cubic-bezier(0.2, 0, 0, 1)", dur: "140ms" },
  },
  {
    id: "nord", name: "Nord Soft", tagline: "Pasteles fríos, radios amplios y sombras suaves.", scheme: "light",
    color: { bg: "#eef2f7", surface: "#ffffff", elevated: "#e5eaf2", card: "#ffffff", field: "#ffffff", fg: "#2e3440", muted: "#566176", line: "rgba(46,52,64,0.1)", lineStrong: "rgba(46,52,64,0.28)", accent: "#4a6a94", accentFg: "#ffffff", accent2: "#81a1c1", ok: "#2f7a4b", warn: "#8c5a0c", bad: "#b3414f" },
    shape: { rCard: "20px", rCtl: "12px", rPill: "999px", bw: "1px", sw: { w: "44px", h: "26px" } },
    font: { sans: HANKEN, display: NEWSREADER, mono: MARTIAN, displayWeight: "500", tracking: "-0.02em", labelCase: none, btnTracking: "0" },
    density: { ctlH: "40px", pad: "18px", fs: "14px" },
    fx: { blur: "0px", sheen: none, edge: none, shadow: "0 1px 2px rgba(46,52,64,.05), 0 14px 32px -16px rgba(46,52,64,.18)", shadowSm: "0 1px 2px rgba(46,52,64,.06), 0 4px 10px -4px rgba(46,52,64,.14)", btnShadow: "0 4px 10px -4px rgba(74,106,148,.5)", hover: "brightness(1.07)", lift: "translateY(-1px)", press: "scale(.98)", bgImage: none, primaryBg: "#4a6a94", primaryBd: "transparent", islandBg: "#2e3440" },
    motion: { ease: SPRING, dur: "220ms" },
  },
];

/** Tema por defecto: sobrio y con voz propia (no el glass violeta). */
export const defaultTheme = "obsidian";
export const themeById = (id: string): Theme => themes.find((t) => t.id === id) ?? themes.find((t) => t.id === defaultTheme)!;
