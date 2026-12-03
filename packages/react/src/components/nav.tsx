import type { ReactNode } from "react";

export const Accordion = ({ items }: { items: { title: string; content: ReactNode }[] }) => (
  <div className="fx-acc">{items.map((it, i) => <details key={it.title} name="fx-acc" open={i === 0}><summary>{it.title}</summary><div>{it.content}</div></details>)}</div>
);
export const Breadcrumb = ({ items }: { items: { label: string; href?: string }[] }) => (
  <nav aria-label="Ruta"><ol className="fx-crumbs">{items.map((it, i) => <li key={it.label} aria-current={i === items.length - 1 ? "page" : undefined}>{it.href && i < items.length - 1 ? <a href={it.href}>{it.label}</a> : it.label}</li>)}</ol></nav>
);
export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  const nums = Array.from({ length: pages }, (_, i) => i + 1);
  return (
    <nav className="fx-pager" aria-label="Paginación">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Anterior">‹</button>
      {nums.map((n) => <button key={n} aria-current={n === page ? "page" : undefined} onClick={() => onChange(n)}>{n}</button>)}
      <button disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Siguiente">›</button>
    </nav>
  );
}
/** Panel admin: barra lateral en ancho, barra de pestañas inferior en estrecho (container query, no viewport). */
export const AppShell = ({ side, top, bottom, children }: { side: ReactNode; top?: ReactNode; bottom?: ReactNode; children: ReactNode }) => (
  <div className="fx-app">
    <aside className="fx-side">{side}</aside>
    <div className="fx-main">
      {top && <header className="fx-top">{top}</header>}
      <main className="fx-content">{children}</main>
      {bottom && <nav className="fx-tabbar" aria-label="Secciones">{bottom}</nav>}
    </div>
  </div>
);
export const TabBarItem = ({ icon, active, children, onClick }: { icon: ReactNode; active?: boolean; children: ReactNode; onClick?: () => void }) => (
  <button type="button" className="fx-tab-i" aria-current={active ? "page" : undefined} onClick={onClick}>{icon}{children}</button>
);
export const NavItem = ({ icon, active, badge, children, onClick }: { icon?: ReactNode; active?: boolean; badge?: ReactNode; children: ReactNode; onClick?: () => void }) => (
  <button type="button" className="fx-nav" aria-current={active ? "page" : undefined} onClick={onClick}>{icon}{children}{badge}</button>
);
export const Brand = ({ mark, children }: { mark: ReactNode; children: ReactNode }) => <div className="fx-brand"><span className="fx-brand__mark">{mark}</span>{children}</div>;
