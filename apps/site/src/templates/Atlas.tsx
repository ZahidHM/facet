import { AppShell, Avatar, Brand, Button, Input, NavItem, TabBarItem } from "@facet/react";
import { Bell, Blocks, LayoutDashboard, LogOut, Search, Settings as Cog, Users, Zap } from "lucide-react";
import { Acceso } from "./pages/Acceso";
import { Ajustes } from "./pages/Ajustes";
import { Clientes } from "./pages/Clientes";
import { Kit } from "./pages/Kit";
import { Resumen } from "./pages/Resumen";

export const SECTIONS = [
  { id: "resumen", label: "Resumen", Icon: LayoutDashboard, View: Resumen },
  { id: "clientes", label: "Clientes", Icon: Users, View: Clientes },
  { id: "componentes", label: "Componentes", Icon: Blocks, View: Kit },
  { id: "ajustes", label: "Ajustes", Icon: Cog, View: Ajustes },
] as const;

/** Atlas: aplicación demo completa (escritorio: barra lateral · móvil: barra de pestañas). `acceso` es la pantalla sin sesión. */
export function Atlas({ section, onSection }: { section: string; onSection: (s: string) => void }) {
  if (section === "acceso") return <Acceso onEnter={() => onSection("resumen")} />;
  const cur = SECTIONS.find((s) => s.id === section) ?? SECTIONS[0];
  const View = cur.View;
  return (
    <AppShell
      side={<>
        <Brand mark={<Zap size={15} />}>Atlas</Brand>
        {SECTIONS.map(({ id, label, Icon }) => <NavItem key={id} icon={<Icon />} active={id === cur.id} onClick={() => onSection(id)}>{label}</NavItem>)}
        <span className="fx-spacer" />
        <NavItem icon={<LogOut />} onClick={() => onSection("acceso")}>Salir</NavItem>
      </>}
      top={<>
        <h1>{cur.label}</h1>
        <span className="fx-spacer" />
        <div className="fx-input-wrap fx-hide-sm" style={{ width: 260 }}><Search aria-hidden /><Input placeholder="Buscar…" aria-label="Buscar" /></div>
        <Button size="icon" variant="ghost" aria-label="Notificaciones"><Bell size={18} /></Button>
        <Avatar name="Zoe Vega" online />
      </>}
      bottom={SECTIONS.map(({ id, label, Icon }) => <TabBarItem key={id} icon={<Icon />} active={id === cur.id} onClick={() => onSection(id)}>{label}</TabBarItem>)}>
      <View />
    </AppShell>
  );
}
