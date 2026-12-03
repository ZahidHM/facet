import type { Theme } from "@facet/core";

/**
 * Marca de Facet: una «F» tallada en tres facetas con corte diagonal (una arista de cada plano apunta al mismo lado, como una gema).
 * Los colores salen del tema activo: la marca cambia de plantilla igual que todo lo demás.
 */
export function Mark({ size = 26 }: { size?: number }) {
  return (
    <svg className="s-mark" width={size} height={size} viewBox="0 0 24 24" aria-hidden focusable="false">
      <path className="f-stem" d="M4 3h5.2v13.6L4 21.4z" />
      <path className="f-top" d="M10.6 3H20l-3.1 5.2h-6.3z" />
      <path className="f-mid" d="M10.6 10.2h6l-2.5 4.2h-3.5z" />
    </svg>
  );
}

/** Vista previa miniatura de una plantilla: su fondo, su barra lateral (o acento), un título y un botón, con la forma de sus controles. */
export function Preview({ t }: { t: Theme }) {
  const r = `min(${t.shape.rCtl}, 8px)`;
  return (
    <span className="s-pv" aria-hidden style={{ background: t.color.bg, borderColor: t.color.lineStrong, borderRadius: r }}>
      <i style={{ background: t.side?.bg ?? t.color.accent, borderRadius: `calc(${r} - 2px)` }} />
      <b style={{ background: t.color.fg }} />
      <u style={{ background: t.color.accent, borderRadius: `min(${t.shape.rCtl}, 3px)` }} />
    </span>
  );
}
