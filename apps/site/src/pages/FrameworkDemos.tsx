import { Button as AButton, Card as ACard, ConfigProvider, Input as AInput, Table as ATable, Tag, theme as antTheme } from "antd";
import { antdTheme, shadcnCss, type Theme } from "@facet/core";

const rows = [
  { n: "Ana Ruiz", p: "Equipo", s: "Activo", m: 480 },
  { n: "Luis Mora", p: "Pro", s: "Pendiente", m: 129 },
  { n: "Sofía Paz", p: "Pro", s: "Activo", m: 129 },
];

/** Clases con las que cada librería pinta la MISMA pantalla. La estructura (Shell) es única: solo cambia el estilo. */
type K = Record<"card" | "body" | "row" | "primary" | "soft" | "outline" | "danger" | "input" | "title" | "sub" | "val" | "wrap" | "table" | "th" | "td" | "tr" | "num" | "badge" | "on" | "off", string>;

function Shell({ k, label }: { k: K; label: string }) {
  return (
    <section className={k.card} aria-label={label}>
      <div className={k.body}>
        <div className={k.row}>
          <button className={k.primary}>Primario</button><button className={k.soft}>Secundario</button>
          <button className={k.outline}>Outline</button><button className={k.danger}>Peligro</button>
        </div>
        <input className={k.input} placeholder="Buscar…" aria-label="Buscar" />
        <div><h3 className={k.title}>Ingresos del mes</h3><p className={k.sub}>Suscripciones activas</p><p className={k.val}>$738</p></div>
        <div className={k.wrap}><table className={k.table}>
          <thead><tr><th className={k.th}>Cliente</th><th className={k.th}>Plan</th><th className={k.th}>Estado</th><th className={`${k.th} ${k.num}`}>MRR</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.n} className={k.tr}><td className={k.td}>{r.n}</td><td className={k.td}>{r.p}</td><td className={k.td}><span className={`${k.badge} ${r.s === "Activo" ? k.on : k.off}`}>{r.s}</span></td><td className={`${k.td} ${k.num}`}>${r.m}</td></tr>)}</tbody>
        </table></div>
      </div>
    </section>
  );
}

/* CSS puro: las clases fx-* (la referencia; las demás se miden contra esta). */
const css: K = {
  card: "fx-card", body: "fx-card__body s-fwgrid", row: "s-fwrow",
  primary: "fx-btn fx-btn--primary", soft: "fx-btn fx-btn--soft", outline: "fx-btn fx-btn--outline", danger: "fx-btn fx-btn--danger",
  input: "fx-input", title: "fx-card__title", sub: "s-fwsub", val: "fx-stat__value",
  wrap: "fx-table-wrap", table: "fx-table", th: "", td: "", tr: "", num: "fx-num", badge: "fx-badge", on: "fx-badge--accent", off: "",
};
export const CssDemo = () => <Shell k={css} label="Demostración de CSS puro" />;

/* Tailwind v4: utilidades del bloque @theme de Facet (h-(--fx-ctl-h), px-(--fx-pad), bg-fx-*, rounded-fx-*); lo que Tailwind no modela (sombras, degradados) va con var(--fx-*). */
const btn = "inline-flex h-(--fx-ctl-h) items-center justify-center gap-[.5em] rounded-fx-ctl border-[length:var(--fx-bw)] px-[calc(var(--fx-pad)*1.1)] text-[1em] leading-none font-semibold whitespace-nowrap cursor-pointer [letter-spacing:var(--fx-btn-tracking)] [text-transform:var(--fx-label-case)] [transition:transform_var(--fx-dur)_var(--fx-ease),filter_var(--fx-dur)] hover:[filter:var(--fx-hover)] hover:[transform:var(--fx-lift)] active:[transform:var(--fx-press)]";
const badge = "inline-flex h-[22px] items-center gap-1.5 rounded-[min(var(--fx-r-ctl),11px)] border-[length:var(--fx-bw)] px-[9px] text-[.78em] font-semibold";
const tw: K = {
  card: "relative rounded-fx-card border-[length:var(--fx-bw)] border-fx-line bg-fx-card [box-shadow:var(--fx-edge),var(--fx-shadow)] [backdrop-filter:blur(var(--fx-blur))] before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:[background:var(--fx-sheen)] before:content-['']",
  body: "relative grid gap-4 p-[calc(var(--fx-pad)*1.4)]", row: "flex flex-wrap gap-2",
  primary: `${btn} border-[color:var(--fx-primary-bd)] text-fx-accent-fg [background:var(--fx-primary-bg)] [box-shadow:var(--fx-btn-shadow)]`,
  soft: `${btn} border-transparent bg-fx-accent/16 text-fx-accent`,
  outline: `${btn} border-fx-line-strong bg-transparent text-fx-fg`,
  danger: `${btn} border-transparent bg-fx-bad text-fx-bg [box-shadow:var(--fx-btn-shadow)]`,
  input: "h-(--fx-ctl-h) w-full rounded-fx-ctl border-[length:var(--fx-bw)] border-fx-line-strong bg-fx-field px-(--fx-pad) text-fx-fg outline-none placeholder:text-fx-muted/80 focus:border-fx-accent focus:[box-shadow:0_0_0_3px_color-mix(in_oklab,var(--fx-accent)_28%,transparent)]",
  title: "[font:var(--fx-display-weight)_1.02em_var(--fx-font-display)] [letter-spacing:var(--fx-tracking)]", sub: "opacity-70",
  val: "mt-1.5 tabular-nums [font:var(--fx-display-weight)_2rem/1.1_var(--fx-font-display)] [letter-spacing:var(--fx-tracking)]",
  wrap: "overflow-x-auto rounded-fx-card border-[length:var(--fx-bw)] border-fx-line bg-fx-card", table: "w-full border-collapse text-[.95em]",
  th: "whitespace-nowrap border-b-[length:var(--fx-bw)] border-fx-line px-(--fx-pad) py-3 text-left text-[.74em] font-semibold tracking-[.07em] text-fx-muted uppercase",
  td: "border-b-[length:var(--fx-bw)] border-fx-line px-(--fx-pad) py-3", tr: "[&:last-child>td]:border-b-0", num: "text-right tabular-nums",
  badge, on: "border-fx-accent/28 bg-fx-accent/14 text-fx-accent", off: "border-fx-muted/28 bg-fx-muted/14 text-fx-muted",
};
export const TailwindDemo = () => <Shell k={tw} label="Demostración de Tailwind v4" />;

/* shadcn/ui: colores y radio vienen de sus variables (bg-primary, border-input, rounded-lg = --radius); shadcn no tiene altura, relleno ni sombras, así que esas salen de --fx-*. */
const sbtn = "inline-flex h-[var(--fx-ctl-h)] items-center justify-center gap-[.5em] rounded-lg border-[length:var(--fx-bw)] px-[calc(var(--fx-pad)*1.1)] text-[1em] leading-none font-semibold whitespace-nowrap cursor-pointer [letter-spacing:var(--fx-btn-tracking)] [text-transform:var(--fx-label-case)] [transition:transform_var(--fx-dur)_var(--fx-ease),filter_var(--fx-dur)] hover:[filter:var(--fx-hover)] hover:[transform:var(--fx-lift)] active:[transform:var(--fx-press)]";
const sh: K = {
  card: "relative rounded-[var(--fx-r-card)] border-[length:var(--fx-bw)] border-border bg-card text-card-foreground [box-shadow:var(--fx-edge),var(--fx-shadow)]",
  body: "relative grid gap-4 p-[calc(var(--fx-pad)*1.4)]", row: tw.row,
  primary: `${sbtn} border-transparent bg-primary text-primary-foreground [box-shadow:var(--fx-btn-shadow)]`,
  soft: `${sbtn} border-transparent bg-primary/16 text-primary`,
  outline: `${sbtn} border-input bg-transparent text-foreground`,
  danger: `${sbtn} border-transparent bg-destructive text-background [box-shadow:var(--fx-btn-shadow)]`,
  input: "h-[var(--fx-ctl-h)] w-full rounded-lg border-[length:var(--fx-bw)] border-input bg-transparent px-[var(--fx-pad)] text-foreground outline-none placeholder:text-muted-foreground/80 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/28",
  title: tw.title, sub: tw.sub, val: tw.val,
  wrap: "overflow-x-auto rounded-[var(--fx-r-card)] border-[length:var(--fx-bw)] border-border bg-card", table: tw.table,
  th: "whitespace-nowrap border-b-[length:var(--fx-bw)] border-border px-[var(--fx-pad)] py-3 text-left text-[.74em] font-semibold tracking-[.07em] text-muted-foreground uppercase",
  td: "border-b-[length:var(--fx-bw)] border-border px-[var(--fx-pad)] py-3", tr: tw.tr, num: tw.num,
  badge: `${badge} rounded-[min(var(--radius),11px)]`, on: "border-primary/28 bg-primary/14 text-primary", off: "border-muted-foreground/28 bg-muted-foreground/14 text-muted-foreground",
};
export const ShadcnDemo = ({ t }: { t: Theme }) => (
  <div className="fw-shadcn"><style>{shadcnCss(t, ".fw-shadcn")}</style><Shell k={sh} label="Demostración de shadcn/ui" /></div>
);

/* Ant Design: componentes reales; los tokens por componente acercan altura, peso, sombra y tabla a los de Facet. */
export function AntdDemo({ t }: { t: Theme }) {
  const a = antdTheme(t), c = t.color, pad = parseInt(t.density.pad, 10);
  const cols = [
    { title: "CLIENTE", dataIndex: "n" }, { title: "PLAN", dataIndex: "p" },
    { title: "ESTADO", dataIndex: "s", render: (s: string) => <Tag bordered color={s === "Activo" ? "processing" : "default"} style={{ marginInlineEnd: 0, height: 22, lineHeight: "20px", fontWeight: 600 }}>{s}</Tag> },
    { title: "MRR", dataIndex: "m", align: "right" as const, render: (v: number) => `$${v}` },
  ];
  return (
    <ConfigProvider theme={{
      token: a.token, algorithm: a.dark ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
      components: {
        Button: { fontWeight: 600, primaryShadow: t.fx.btnShadow === "none" ? "none" : t.fx.btnShadow, defaultShadow: "none", paddingInline: pad * 1.1 },
        Input: { paddingInline: pad, colorBgContainer: c.field, activeShadow: `0 0 0 3px color-mix(in oklab, ${c.accent} 28%, transparent)` },
        Card: { bodyPadding: pad * 1.4, colorBgContainer: c.card },
        Table: { headerBg: "transparent", headerColor: c.muted, headerSplitColor: "transparent", cellPaddingBlock: 12, cellPaddingInline: pad, colorBgContainer: "transparent", fontSize: parseInt(t.density.fs, 10) * 0.95 },
      },
    }}>
      <ACard aria-label="Demostración de Ant Design" styles={{ body: { display: "grid", gap: 16 } }}>
        <div className="s-fwrow">
          <AButton type="primary" size="middle">Primario</AButton><AButton color="primary" variant="filled">Secundario</AButton>
          <AButton variant="outlined" color="default">Outline</AButton><AButton type="primary" danger>Peligro</AButton>
        </div>
        <AInput placeholder="Buscar…" aria-label="Buscar" />
        <div><h3 className="fx-card__title">Ingresos del mes</h3><p className="s-fwsub">Suscripciones activas</p><p className="fx-stat__value">$738</p></div>
        <div className="fx-table-wrap"><ATable size="middle" pagination={false} rowKey="n" dataSource={rows} columns={cols} /></div>
      </ACard>
    </ConfigProvider>
  );
}
