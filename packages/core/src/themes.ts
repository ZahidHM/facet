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
  shape: { rCard: string; rCtl: string; rPill: string; bw: string };
  font: { sans: string; display: string; mono: string; displayWeight: string; tracking: string; labelCase: string; btnTracking: string };
  density: { ctlH: string; pad: string; fs: string };
  fx: {
    blur: string; sheen: string; edge: string; shadow: string; shadowSm: string; btnShadow: string;
    hover: string; lift: string; press: string; bgImage: string; primaryBg: string; primaryBd: string; islandBg: string;
  };
  motion: { ease: string; dur: string };
};

const INTER = '"Inter Variable", Inter, system-ui, sans-serif';
const MONO = '"JetBrains Mono Variable", ui-monospace, "Cascadia Code", monospace';
const SPACE = '"Space Grotesk Variable", "Space Grotesk", system-ui, sans-serif';
const FRAUNCES = '"Fraunces Variable", Fraunces, Georgia, serif';
const SPRING = "cubic-bezier(0.22, 1, 0.36, 1)";
const none = "none";

export const themes: Theme[] = [
  {
    id: "aurora", name: "Aurora", tagline: "Glass violeta con glow. La identidad de VORTEX.", scheme: "dark",
    color: { bg: "#090b14", surface: "#111525", elevated: "#191f35", card: "rgba(25,31,53,0.62)", field: "rgba(255,255,255,0.05)", fg: "#f4f5fc", muted: "#9aa2bd", line: "rgba(255,255,255,0.09)", lineStrong: "rgba(255,255,255,0.18)", accent: "#7a55f0", accentFg: "#ffffff", accent2: "#4f8cff", ok: "#35c98a", warn: "#f3b75e", bad: "#f06c83" },
    shape: { rCard: "22px", rCtl: "14px", rPill: "999px", bw: "1px" },
    font: { sans: INTER, display: INTER, mono: MONO, displayWeight: "650", tracking: "-0.025em", labelCase: none, btnTracking: "0" },
    density: { ctlH: "40px", pad: "16px", fs: "14px" },
    fx: { blur: "18px", sheen: "linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0) 42%)", edge: "inset 0 1px 0 rgba(255,255,255,0.08)", shadow: "0 1px 2px rgba(0,0,0,.3), 0 18px 40px -16px rgba(0,0,0,.6)", shadowSm: "0 1px 2px rgba(0,0,0,.3), 0 6px 14px -6px rgba(0,0,0,.45)", btnShadow: "0 8px 20px -8px rgba(139,92,246,.55)", hover: "brightness(1.12)", lift: "translateY(-1px)", press: "scale(.97)", bgImage: "radial-gradient(60% 50% at 12% 0%, rgba(139,92,246,.24), transparent 70%), radial-gradient(50% 45% at 92% 8%, rgba(79,140,255,.18), transparent 70%)", primaryBg: "linear-gradient(135deg,#7a55f0,#5b5ee8)", primaryBd: "rgba(255,255,255,.18)", islandBg: "#000" },
    motion: { ease: SPRING, dur: "220ms" },
  },
  {
    id: "obsidian", name: "Obsidian", tagline: "Negro OLED, un solo acento ámbar, bordes finos.", scheme: "dark",
    color: { bg: "#000000", surface: "#0a0a0a", elevated: "#151515", card: "#0a0a0a", field: "#0f0f0f", fg: "#ededed", muted: "#9a9a9a", line: "#242424", lineStrong: "#3a3a3a", accent: "#f5a524", accentFg: "#0a0a0a", accent2: "#ffd479", ok: "#3ecf8e", warn: "#f5a524", bad: "#ff6369" },
    shape: { rCard: "12px", rCtl: "8px", rPill: "999px", bw: "1px" },
    font: { sans: INTER, display: INTER, mono: MONO, displayWeight: "600", tracking: "-0.03em", labelCase: none, btnTracking: "0" },
    density: { ctlH: "36px", pad: "14px", fs: "13.5px" },
    fx: { blur: "0px", sheen: none, edge: none, shadow: none, shadowSm: none, btnShadow: none, hover: "brightness(1.15)", lift: "none", press: "scale(.985)", bgImage: none, primaryBg: "#f5a524", primaryBd: "transparent", islandBg: "#151515" },
    motion: { ease: "cubic-bezier(0.2, 0, 0, 1)", dur: "140ms" },
  },
  {
    id: "paper", name: "Paper", tagline: "Editorial cálido: serif, crema y tinta.", scheme: "light",
    color: { bg: "#f6f1e7", surface: "#fffdf8", elevated: "#efe8d8", card: "#fffdf8", field: "#fffdf8", fg: "#1d1a14", muted: "#6b6354", line: "rgba(29,26,20,0.14)", lineStrong: "rgba(29,26,20,0.38)", accent: "#b4411f", accentFg: "#fffdf8", accent2: "#2f5d50", ok: "#276b43", warn: "#8a5a00", bad: "#b3261e" },
    shape: { rCard: "6px", rCtl: "4px", rPill: "999px", bw: "1px" },
    font: { sans: INTER, display: FRAUNCES, mono: MONO, displayWeight: "500", tracking: "-0.02em", labelCase: none, btnTracking: "0" },
    density: { ctlH: "40px", pad: "18px", fs: "15px" },
    fx: { blur: "0px", sheen: none, edge: none, shadow: "0 1px 0 rgba(29,26,20,.06), 0 10px 24px -18px rgba(29,26,20,.35)", shadowSm: "0 1px 0 rgba(29,26,20,.06)", btnShadow: none, hover: "brightness(.94)", lift: none, press: "translateY(1px)", bgImage: none, primaryBg: "#b4411f", primaryBd: "transparent", islandBg: "#1d1a14" },
    motion: { ease: "ease-out", dur: "160ms" },
  },
  {
    id: "terminal", name: "Terminal", tagline: "Fósforo verde, mono, radio 0, alta densidad.", scheme: "dark",
    color: { bg: "#050805", surface: "#0a100a", elevated: "#101a10", card: "#0a100a", field: "#070c07", fg: "#b6f5b6", muted: "#77b877", line: "#1c3a1c", lineStrong: "#2f6a2f", accent: "#39ff14", accentFg: "#021002", accent2: "#7dffb0", ok: "#4ade80", warn: "#fbbf24", bad: "#ff6b60" },
    shape: { rCard: "0px", rCtl: "0px", rPill: "0px", bw: "1px" },
    font: { sans: MONO, display: MONO, mono: MONO, displayWeight: "700", tracking: "0", labelCase: "uppercase", btnTracking: "0.06em" },
    density: { ctlH: "32px", pad: "12px", fs: "13px" },
    fx: { blur: "0px", sheen: none, edge: none, shadow: none, shadowSm: none, btnShadow: "0 0 14px -2px rgba(57,255,20,.45)", hover: "brightness(1.2)", lift: "none", press: "translateY(1px)", bgImage: "repeating-linear-gradient(0deg, rgba(57,255,20,.035) 0 1px, transparent 1px 3px)", primaryBg: "#39ff14", primaryBd: "transparent", islandBg: "#0a100a" },
    motion: { ease: "steps(4, end)", dur: "120ms" },
  },
  {
    id: "brutal", name: "Brutal", tagline: "Neo-brutalista: bordes negros, sombras duras, color plano.", scheme: "light",
    color: { bg: "#fff6cf", surface: "#ffffff", elevated: "#ffe66d", card: "#ffffff", field: "#ffffff", fg: "#0a0a0a", muted: "#4a4a4a", line: "#0a0a0a", lineStrong: "#0a0a0a", accent: "#ff4d8d", accentFg: "#0a0a0a", accent2: "#3b82f6", ok: "#0a7a3f", warn: "#8a4b00", bad: "#c40000" },
    shape: { rCard: "0px", rCtl: "0px", rPill: "0px", bw: "2px" },
    font: { sans: SPACE, display: SPACE, mono: MONO, displayWeight: "700", tracking: "-0.03em", labelCase: none, btnTracking: "0" },
    density: { ctlH: "42px", pad: "16px", fs: "14.5px" },
    fx: { blur: "0px", sheen: none, edge: none, shadow: "6px 6px 0 #0a0a0a", shadowSm: "3px 3px 0 #0a0a0a", btnShadow: "4px 4px 0 #0a0a0a", hover: "none", lift: "translate(-2px,-2px)", press: "translate(3px,3px)", bgImage: "radial-gradient(#0a0a0a22 1.2px, transparent 1.2px)", primaryBg: "#ff4d8d", primaryBd: "#0a0a0a", islandBg: "#0a0a0a" },
    motion: { ease: "cubic-bezier(0.3, 1.6, 0.5, 1)", dur: "120ms" },
  },
  {
    id: "liquid", name: "Liquid Glass", tagline: "Vidrio refractivo estilo iOS: blur profundo y saturación.", scheme: "dark",
    color: { bg: "#0a0f1f", surface: "#121a33", elevated: "#1a2548", card: "rgba(255,255,255,0.08)", field: "rgba(255,255,255,0.08)", fg: "#f5f7ff", muted: "#a9b4d6", line: "rgba(255,255,255,0.16)", lineStrong: "rgba(255,255,255,0.3)", accent: "#0a64d6", accentFg: "#ffffff", accent2: "#5ac8fa", ok: "#44d98a", warn: "#ffc857", bad: "#ff7a8a" },
    shape: { rCard: "30px", rCtl: "20px", rPill: "999px", bw: "1px" },
    font: { sans: INTER, display: INTER, mono: MONO, displayWeight: "700", tracking: "-0.035em", labelCase: none, btnTracking: "0" },
    density: { ctlH: "44px", pad: "18px", fs: "14.5px" },
    fx: { blur: "40px saturate(180%)", sheen: "linear-gradient(135deg, rgba(255,255,255,0.22), rgba(255,255,255,0) 38%)", edge: "inset 0 1px 0 rgba(255,255,255,.4), inset 0 -1px 0 rgba(255,255,255,.08)", shadow: "0 24px 60px -20px rgba(0,0,0,.6)", shadowSm: "0 10px 24px -10px rgba(0,0,0,.5)", btnShadow: "0 10px 24px -8px rgba(10,100,214,.7), inset 0 1px 0 rgba(255,255,255,.35)", hover: "brightness(1.12)", lift: "translateY(-1px) scale(1.01)", press: "scale(.96)", bgImage: "radial-gradient(45% 40% at 15% 10%, rgba(10,132,255,.55), transparent 70%), radial-gradient(40% 40% at 85% 20%, rgba(191,90,242,.45), transparent 70%), radial-gradient(50% 45% at 50% 100%, rgba(52,199,189,.4), transparent 70%)", primaryBg: "linear-gradient(180deg,#2f86f0,#0a64d6)", primaryBd: "rgba(255,255,255,.3)", islandBg: "#000" },
    motion: { ease: "cubic-bezier(0.34, 1.4, 0.64, 1)", dur: "320ms" },
  },
  {
    id: "mesh", name: "Mesh", tagline: "Luminoso y optimista: malla de degradado y acento índigo.", scheme: "light",
    color: { bg: "#f6f7ff", surface: "#ffffff", elevated: "#eef0ff", card: "rgba(255,255,255,0.86)", field: "#ffffff", fg: "#0a2540", muted: "#51627d", line: "rgba(10,37,64,0.1)", lineStrong: "rgba(10,37,64,0.25)", accent: "#635bff", accentFg: "#ffffff", accent2: "#00b5d8", ok: "#0a7d4f", warn: "#92580a", bad: "#c4284b" },
    shape: { rCard: "18px", rCtl: "12px", rPill: "999px", bw: "1px" },
    font: { sans: INTER, display: SPACE, mono: MONO, displayWeight: "700", tracking: "-0.035em", labelCase: none, btnTracking: "0" },
    density: { ctlH: "40px", pad: "16px", fs: "14px" },
    fx: { blur: "10px", sheen: none, edge: "inset 0 1px 0 rgba(255,255,255,.9)", shadow: "0 2px 4px rgba(10,37,64,.04), 0 24px 48px -24px rgba(50,50,93,.3)", shadowSm: "0 1px 3px rgba(10,37,64,.08), 0 6px 14px -6px rgba(50,50,93,.2)", btnShadow: "0 6px 16px -6px rgba(99,91,255,.6)", hover: "brightness(1.08)", lift: "translateY(-1px)", press: "scale(.97)", bgImage: "radial-gradient(50% 45% at 8% 0%, rgba(99,91,255,.22), transparent 70%), radial-gradient(45% 40% at 95% 5%, rgba(0,213,255,.2), transparent 70%), radial-gradient(40% 40% at 70% 100%, rgba(255,128,177,.18), transparent 70%)", primaryBg: "linear-gradient(135deg,#635bff,#8a5bff)", primaryBd: "transparent", islandBg: "#0a2540" },
    motion: { ease: SPRING, dur: "200ms" },
  },
  {
    id: "swiss", name: "Swiss", tagline: "Rejilla rígida, una sola tinta roja, mucho aire.", scheme: "light",
    color: { bg: "#f4f4f2", surface: "#ffffff", elevated: "#ebebe8", card: "#ffffff", field: "#ffffff", fg: "#111111", muted: "#5f5f5f", line: "rgba(17,17,17,0.14)", lineStrong: "#111111", accent: "#d80412", accentFg: "#ffffff", accent2: "#111111", ok: "#0b6b3f", warn: "#8a5200", bad: "#d80412" },
    shape: { rCard: "2px", rCtl: "2px", rPill: "2px", bw: "1px" },
    font: { sans: INTER, display: INTER, mono: MONO, displayWeight: "800", tracking: "-0.045em", labelCase: "uppercase", btnTracking: "0.05em" },
    density: { ctlH: "40px", pad: "20px", fs: "14px" },
    fx: { blur: "0px", sheen: none, edge: none, shadow: none, shadowSm: none, btnShadow: none, hover: "brightness(.92)", lift: "none", press: "scale(.99)", bgImage: none, primaryBg: "#d80412", primaryBd: "transparent", islandBg: "#111111" },
    motion: { ease: "cubic-bezier(0.4, 0, 0.2, 1)", dur: "150ms" },
  },
  {
    id: "nord", name: "Nord Soft", tagline: "Pasteles fríos, radios amplios y sombras suaves.", scheme: "light",
    color: { bg: "#eef2f7", surface: "#ffffff", elevated: "#e5eaf2", card: "#ffffff", field: "#ffffff", fg: "#2e3440", muted: "#566176", line: "rgba(46,52,64,0.1)", lineStrong: "rgba(46,52,64,0.28)", accent: "#4a6a94", accentFg: "#ffffff", accent2: "#81a1c1", ok: "#2f7a4b", warn: "#8c5a0c", bad: "#b3414f" },
    shape: { rCard: "20px", rCtl: "12px", rPill: "999px", bw: "1px" },
    font: { sans: INTER, display: INTER, mono: MONO, displayWeight: "600", tracking: "-0.02em", labelCase: none, btnTracking: "0" },
    density: { ctlH: "40px", pad: "18px", fs: "14px" },
    fx: { blur: "0px", sheen: none, edge: none, shadow: "0 1px 2px rgba(46,52,64,.05), 0 14px 32px -16px rgba(46,52,64,.18)", shadowSm: "0 1px 2px rgba(46,52,64,.06), 0 4px 10px -4px rgba(46,52,64,.14)", btnShadow: "0 4px 10px -4px rgba(74,106,148,.5)", hover: "brightness(1.07)", lift: "translateY(-1px)", press: "scale(.98)", bgImage: none, primaryBg: "#4a6a94", primaryBd: "transparent", islandBg: "#2e3440" },
    motion: { ease: SPRING, dur: "220ms" },
  },
];

export const themeById = (id: string): Theme => themes.find((t) => t.id === id) ?? themes[0];
