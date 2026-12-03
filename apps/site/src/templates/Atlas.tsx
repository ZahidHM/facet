import { useState } from "react";
import { AppShell, Avatar, Badge, Brand, Button, Input, Modal, NavItem, TabBarItem } from "@facet/react";
import { Bell, BarChart3, Blocks, CheckCheck, CreditCard, LayoutDashboard, LogOut, MoreHorizontal, Search, Settings as Cog, User, Users, Zap } from "lucide-react";
import { Acceso } from "./pages/Acceso";
import { Ajustes } from "./pages/Ajustes";
import { Analitica } from "./pages/Analitica";
import { Clientes } from "./pages/Clientes";
import { Facturacion } from "./pages/Facturacion";
import { Kit } from "./pages/Kit";
import { Resumen } from "./pages/Resumen";
import { Popover, useToasts, type Ctx } from "./kit";

const SECTIONS = [
  { id: "resumen", label: "Resumen", Icon: LayoutDashboard, View: Resumen },
  { id: "analitica", label: "Analítica", Icon: BarChart3, View: Analitica },
  { id: "clientes", label: "Clientes", Icon: Users, View: Clientes },
  { id: "facturacion", label: "Facturación", Icon: CreditCard, View: Facturacion },
  { id: "componentes", label: "Componentes", Icon: Blocks, View: Kit },
  { id: "ajustes", label: "Ajustes", Icon: Cog, View: Ajustes },
] as const;
const PRIMARY = SECTIONS.slice(0, 4), MORE = SECTIONS.slice(4);
const NOTES = [["Pago recibido", "Ana Ruiz pagó $480 · Plan Equipo"], ["Cliente nuevo", "Hugo Vera creó su cuenta"], ["Factura vencida", "A-1039 de Iván Cruz sigue sin pago"]];

/** Atlas: panel de administración. Escritorio: barra lateral · móvil: barra de pestañas + hoja «Más». `acceso` es la pantalla sin sesión. */
export function Atlas({ section, onSection }: { section: string; onSection: (s: string) => void }) {
  const [q, setQ] = useState(""), [more, setMore] = useState(false), [unread, setUnread] = useState(NOTES.length);
  const { push, view } = useToasts();
  if (section === "acceso") return <><Acceso onEnter={() => onSection("resumen")} />{view}</>;
  const cur = SECTIONS.find((s) => s.id === section) ?? SECTIONS[0], View = cur.View;
  const ctx: Ctx = { go: onSection, q, setQ, toast: push };
  const inMore = MORE.some((s) => s.id === cur.id);
  return (
    <>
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
          <div className="fx-input-wrap fx-hide-sm" style={{ width: 260 }}><Search aria-hidden /><Input value={q} onChange={(e) => { setQ(e.target.value); if (cur.id !== "clientes") onSection("clientes"); }} placeholder="Buscar clientes…" aria-label="Buscar clientes" /></div>
          <Popover label="Notificaciones" trigger={({ toggle }) => (
            <Button size="icon" variant="ghost" aria-label={`Notificaciones${unread ? `, ${unread} sin leer` : ""}`} onClick={toggle}><Bell size={18} />{unread > 0 && <span className="t-dot" aria-hidden />}</Button>
          )}>{(close) => (
            <div className="t-menu"><b className="t-menu__h">Notificaciones</b>
              {NOTES.map(([t, d], i) => <div key={t} className="t-menu__row" data-unread={i < unread}><b>{t}</b><span className="fx-muted">{d}</span></div>)}
              <Button size="sm" variant="soft" block disabled={!unread} onClick={() => { setUnread(0); push("Todo leído"); close(); }}><CheckCheck size={15} /> Marcar todas como leídas</Button>
            </div>)}</Popover>
          <Popover label="Cuenta" trigger={({ toggle }) => <button type="button" className="t-avatar-btn" onClick={toggle} aria-label="Menú de cuenta"><Avatar name="Zoe Vega" online /></button>}>{(close) => (
            <div className="t-menu"><div className="t-menu__who"><b>Zoe Vega</b><span className="fx-muted">zoe@empresa.com</span></div>
              <button type="button" className="t-menu__item" onClick={() => { close(); onSection("ajustes"); }}><User size={15} /> Perfil y ajustes</button>
              <button type="button" className="t-menu__item" onClick={() => { close(); onSection("facturacion"); }}><CreditCard size={15} /> Facturación <Badge tone="accent">Pro</Badge></button>
              <button type="button" className="t-menu__item" onClick={() => { close(); onSection("acceso"); }}><LogOut size={15} /> Cerrar sesión</button>
            </div>)}</Popover>
        </>}
        bottom={<>
          {PRIMARY.map(({ id, label, Icon }) => <TabBarItem key={id} icon={<Icon />} active={id === cur.id} onClick={() => onSection(id)}>{label}</TabBarItem>)}
          <TabBarItem icon={<MoreHorizontal />} active={inMore} onClick={() => setMore(true)}>Más</TabBarItem>
        </>}>
        <View {...ctx} />
      </AppShell>
      <Modal open={more} onClose={() => setMore(false)} title="Más secciones">
        <div className="fx-stack">
          {MORE.map(({ id, label, Icon }) => <Button key={id} variant={id === cur.id ? "soft" : "outline"} block onClick={() => { setMore(false); onSection(id); }}><Icon size={16} /> {label}</Button>)}
          <Button variant="ghost" block onClick={() => { setMore(false); onSection("acceso"); }}><LogOut size={16} /> Cerrar sesión</Button>
        </div>
      </Modal>
      {view}
    </>
  );
}
