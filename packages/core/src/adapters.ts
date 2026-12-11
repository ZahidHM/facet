import type { Theme } from "./themes.ts";

const px = (v: string) => parseInt(v, 10);

/** Variables CSS `--fx-*` de un tema (la API que consumen todos los componentes). */
export function vars(t: Theme): Record<string, string> {
  const c = t.color, s = t.shape, f = t.font, d = t.density, x = t.fx, m = t.motion;
  return {
    "--fx-bg": c.bg, "--fx-surface": c.surface, "--fx-elevated": c.elevated, "--fx-card": c.card, "--fx-field": c.field,
    "--fx-fg": c.fg, "--fx-muted": c.muted, "--fx-line": c.line, "--fx-line-strong": c.lineStrong,
    "--fx-accent": c.accent, "--fx-accent-fg": c.accentFg, "--fx-accent-2": c.accent2,
    "--fx-ok": c.ok, "--fx-warn": c.warn, "--fx-bad": c.bad,
    "--fx-r-card": s.rCard, "--fx-r-ctl": s.rCtl, "--fx-r-pill": s.rPill, "--fx-bw": s.bw,
    "--fx-font": f.sans, "--fx-font-display": f.display, "--fx-font-mono": f.mono, "--fx-display-weight": f.displayWeight,
    "--fx-tracking": f.tracking, "--fx-label-case": f.labelCase, "--fx-btn-tracking": f.btnTracking,
    "--fx-ctl-h": d.ctlH, "--fx-pad": d.pad, "--fx-fs": d.fs,
    "--fx-blur": x.blur, "--fx-sheen": x.sheen, "--fx-edge": x.edge, "--fx-shadow": x.shadow, "--fx-shadow-sm": x.shadowSm,
    "--fx-btn-shadow": x.btnShadow, "--fx-hover": x.hover, "--fx-lift": x.lift, "--fx-press": x.press,
    "--fx-bg-image": x.bgImage, "--fx-primary-bg": x.primaryBg, "--fx-primary-bd": x.primaryBd, "--fx-island-bg": x.islandBg,
    "--fx-dark": t.scheme === "dark" ? "1" : "0", "--fx-ease": m.ease, "--fx-dur": m.dur,
    "--fx-sw-w": s.sw?.w ?? "44px", "--fx-sw-h": s.sw?.h ?? "26px", "--fx-sw-off": s.sw?.off ?? "1",
  };
}

const block = (sel: string, o: Record<string, string>) => `${sel} {\n${Object.entries(o).map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}`;

/** CSS de todos los temas; cada uno se activa con `data-fx-theme="id"` (sirve a nivel página o de un solo contenedor). */
/** Barra lateral con colores propios: reasigna los tokens dentro de .fx-side, así todo lo que contiene (nav, marca, insignias) se adapta solo. */
const sideCss = (t: Theme) => t.side
  ? "\n" + block(`[data-fx-theme="${t.id}"] .fx-side`, { background: t.side.bg, color: t.side.fg, "backdrop-filter": "none", "--fx-fg": t.side.fg, "--fx-muted": t.side.muted, "--fx-line": t.side.line, ...(t.side.accent ? { "--fx-accent": t.side.accent } : {}) })
  : "";

export const themesCss = (themes: Theme[]) =>
  themes.map((t) => block(`[data-fx-theme="${t.id}"]`, { "color-scheme": t.scheme, ...vars(t) }) + sideCss(t)).join("\n\n") + "\n";

/** Ant Design v5: pasar a <ConfigProvider theme={{ token, algorithm }}>. `dark` => theme.darkAlgorithm. */
export function antdTheme(t: Theme) {
  const c = t.color;
  return {
    dark: t.scheme === "dark",
    token: {
      colorPrimary: c.accent, colorBgBase: c.bg, colorBgContainer: c.surface, colorBgElevated: c.surface, colorBgLayout: c.bg,
      colorTextBase: c.fg, colorTextSecondary: c.muted, colorBorder: c.lineStrong, colorBorderSecondary: c.line,
      colorSuccess: c.ok, colorWarning: c.warn, colorError: c.bad, colorInfo: c.accent2,
      borderRadius: px(t.shape.rCtl), borderRadiusLG: px(t.shape.rCard), fontFamily: t.font.sans, controlHeight: px(t.density.ctlH), fontSize: px(t.density.fs),
      colorTextLightSolid: c.accentFg,
    },
  };
}

/** shadcn/ui: variables con los nombres que esperan sus componentes. `selector` limita el alcance (por defecto `:root`). */
export function shadcnCss(t: Theme, selector = ":root"): string {
  const c = t.color;
  return block(selector, {
    "--background": c.bg, "--foreground": c.fg, "--card": c.surface, "--card-foreground": c.fg, "--popover": c.surface, "--popover-foreground": c.fg,
    "--primary": c.accent, "--primary-foreground": c.accentFg, "--secondary": c.elevated, "--secondary-foreground": c.fg,
    "--muted": c.elevated, "--muted-foreground": c.muted, "--accent": c.elevated, "--accent-foreground": c.fg,
    "--destructive": c.bad, "--border": c.line, "--input": c.lineStrong, "--ring": c.accent, "--radius": t.shape.rCtl,
  }) + "\n";
}

/** Tailwind v4: `@import "tailwindcss"; @import "./tailwind.css";` → bg-fx-bg, text-fx-accent, rounded-fx-card … */
export const tailwindCss = () => `@theme inline {
  --color-fx-bg: var(--fx-bg);
  --color-fx-surface: var(--fx-surface);
  --color-fx-card: var(--fx-card);
  --color-fx-field: var(--fx-field);
  --color-fx-line-strong: var(--fx-line-strong);
  --color-fx-elevated: var(--fx-elevated);
  --color-fx-fg: var(--fx-fg);
  --color-fx-muted: var(--fx-muted);
  --color-fx-line: var(--fx-line);
  --color-fx-accent: var(--fx-accent);
  --color-fx-accent-fg: var(--fx-accent-fg);
  --color-fx-accent-2: var(--fx-accent-2);
  --color-fx-ok: var(--fx-ok);
  --color-fx-warn: var(--fx-warn);
  --color-fx-bad: var(--fx-bad);
  --radius-fx-card: var(--fx-r-card);
  --radius-fx-ctl: var(--fx-r-ctl);
  --font-fx: var(--fx-font);
  --font-fx-display: var(--fx-font-display);
  --font-fx-mono: var(--fx-font-mono);
}
`;
