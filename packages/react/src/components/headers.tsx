import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "../lib/cx";

/** Barra fina de progreso de lectura de la página (o de un contenedor con id). */
export function ScrollProgress({ className }: { className?: string }) {
  const [p, setP] = useState(0);
  useEffect(() => {
    const f = () => { const d = document.documentElement; setP(d.scrollHeight > innerHeight ? d.scrollTop / (d.scrollHeight - innerHeight) : 0); };
    f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f);
  }, []);
  return <div role="progressbar" aria-label="Progreso de lectura" aria-valuenow={Math.round(p * 100)} className={cx("fx-sprog", className)} style={{ "--p": p } as CSSProperties} />;
}

/** Cabecera fija que se esconde al bajar, vuelve al subir y se compacta (isla) tras el primer scroll. */
export function ScrollHeader({ children, className, island }: { children: ReactNode; className?: string; island?: boolean }) {
  const [st, setSt] = useState({ hide: false, top: true });
  useEffect(() => {
    let y = scrollY;
    const f = () => { const n = scrollY; setSt({ top: n < 24, hide: n > y && n > 160 }); y = n; };
    addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f);
  }, []);
  return <header className={cx("fx-shead", island && "fx-shead--island", className)} data-top={st.top || undefined} data-hide={st.hide || undefined}>{children}</header>;
}

export type CardNavGroup = { title: string; tone?: "accent" | "plain"; links: { label: string; href: string }[] };
/** Barra con logo y botón que despliega un panel de tarjetas (una por grupo de enlaces). */
export function CardNav({ logo, groups, cta, className }: { logo: ReactNode; groups: CardNavGroup[]; cta?: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  return (
    <div className={cx("fx-cnav", className)} data-open={open || undefined}>
      <div className="fx-cnav__bar">
        <button type="button" className="fx-cnav__burger" aria-expanded={open} aria-controls="fx-cnav-p" aria-label={open ? "Cerrar menú" : "Abrir menú"} onClick={() => setOpen(!open)}><i /><i /></button>
        <div className="fx-cnav__logo">{logo}</div>
        <div className="fx-cnav__cta">{cta}</div>
      </div>
      <div id="fx-cnav-p" className="fx-cnav__panel" inert={!open || undefined}>
        {groups.map((g) => (
          <div key={g.title} className="fx-cnav__card" data-tone={g.tone}>
            <strong>{g.title}</strong>
            {g.links.map((l) => <a key={l.href + l.label} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>)}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Raíl lateral fijo con un punto por sección (ids): marca la sección visible y salta a ella. Se oculta en pantallas estrechas. */
export function SectionRail({ sections, className }: { sections: { id: string; label: string }[]; className?: string }) {
  const [on, setOn] = useState(sections[0]?.id);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [sections]);
  return (
    <nav aria-label="Secciones" className={cx("fx-rail", className)}>
      {sections.map((s) => <a key={s.id} href={`#${s.id}`} aria-current={on === s.id ? "true" : undefined}><span>{s.label}</span><i aria-hidden="true" /></a>)}
    </nav>
  );
}
