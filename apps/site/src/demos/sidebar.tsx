export const meta = { title: "Sidebar · barra lateral", group: "Navegación", desc: "Barra en flujo (sticky) que colapsa a iconos con Ctrl/⌘ B, recuerda su estado, agrupa con secciones plegables, marca el activo, muestra badges y usuario al pie. En pantallas estrechas se vuelve drawer." };
import { useEffect, useState, type ReactNode } from "react";
import { Badge, Brand, Button, Sidebar, SidebarGroup, SidebarItem, SidebarTrigger, SidebarUser } from "@facet/react";

const I = ({ d }: { d: ReactNode }) => <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;
const icons = {
  home: <I d={<path d="M3 8.5 9 3l6 5.5V15H3z" />} />, users: <I d={<><circle cx="7" cy="6.5" r="2.5" /><path d="M2.5 15c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4M12 4.5a2.3 2.3 0 0 1 0 4.4M14 11.5c1.3.5 2 1.7 2 3.5" /></>} />,
  card: <I d={<><rect x="2" y="4" width="14" height="10" rx="2" /><path d="M2 8h14" /></>} />, chart: <I d={<path d="M3 15V9M8 15V4M13 15v-6" />} />,
  gear: <I d={<><circle cx="9" cy="9" r="2.5" /><path d="M9 2v2M9 14v2M2 9h2M14 9h2M4 4l1.4 1.4M12.6 12.6 14 14M14 4l-1.4 1.4M5.4 12.6 4 14" /></>} />, help: <I d={<><circle cx="9" cy="9" r="6.5" /><path d="M7 7.2a2 2 0 1 1 3 1.7c-.7.4-1 .8-1 1.6M9 13h.01" /></>} />,
};

export default function Demo() {
  const [page, setPage] = useState("resumen"), [open, setOpen] = useState(false), [narrow, setNarrow] = useState(false);
  useEffect(() => { const m = matchMedia("(max-width: 768px)"), f = () => setNarrow(m.matches); f(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  const it = (id: string, label: string, icon: ReactNode, badge?: ReactNode) => <SidebarItem icon={icon} badge={badge} active={page === id} onClick={() => setPage(id)}>{label}</SidebarItem>;
  return (
    <div className="fx-frame" style={{ display: "flex", width: "100%", height: 460, border: "var(--fx-bw) solid var(--fx-line)", borderRadius: "var(--fx-r-card)", overflow: "hidden" }}>
      <Sidebar persistKey="fx-demo-sidebar" mobileOpen={open} onMobileOpenChange={setOpen}
        header={<Brand mark="F">Facet</Brand>}
        user={<SidebarUser name="Zahid Hernandez" detail="zahid@facet.dev" action={<Button variant="ghost" size="sm" aria-label="Opciones de cuenta">···</Button>} />}>
        <SidebarGroup>
          {it("resumen", "Resumen", icons.home)}
          {it("clientes", "Clientes", icons.users, 12)}
          {it("cobros", "Cobros", icons.card, "3")}
        </SidebarGroup>
        <SidebarGroup label="Análisis" collapsible>
          {it("informes", "Informes", icons.chart)}
          {it("exportar", "Exportaciones", icons.chart)}
        </SidebarGroup>
        <SidebarGroup label="Cuenta">
          {it("ajustes", "Ajustes", icons.gear)}
          <SidebarItem icon={icons.help} disabled>Ayuda (próximamente)</SidebarItem>
        </SidebarGroup>
      </Sidebar>
      <main style={{ flex: 1, minWidth: 0, padding: 20, textAlign: "left", display: "grid", alignContent: "start", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {narrow && <SidebarTrigger onClick={() => setOpen(true)} />}
          <h3 style={{ margin: 0, textTransform: "capitalize" }}>{page}</h3> <Badge tone="accent">activo</Badge>
        </div>
        <p className="fx-muted">Pulsa <kbd className="fx-kbd">Ctrl</kbd> <kbd className="fx-kbd">B</kbd> o el icono de panel para colapsar. El estado se guarda; recarga la página y se mantiene. Con menos de 768 px aparece el botón de menú y la barra se abre como drawer.</p>
      </main>
    </div>
  );
}
