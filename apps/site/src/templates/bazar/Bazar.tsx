import { useMemo, useRef, useState } from "react";
import { AreaChart, Avatar, Badge, BarChart, Button, Card, Field, Input, Modal, Progress, Select, Stat, Switch } from "@facet/react";
import { Box, Download, Package, Plus, Receipt, Search, ShoppingBag, TrendingUp, Truck } from "lucide-react";
import { download, money, toCsv, useToasts } from "../kit";

type Status = "pending" | "shipped" | "delivered";
type Order = { id: string; who: string; city: string; status: Status; date: string; items: { n: string; q: number; p: number }[] };
const ORDERS: Order[] = [
  { id: "#4821", who: "Camila Ortega", city: "Guadalajara", status: "pending", date: "Hoy, 10:42", items: [{ n: "Lámpara de mesa Nube", q: 1, p: 89 }, { n: "Foco cálido 9 W", q: 2, p: 6 }] },
  { id: "#4820", who: "Diego Salas", city: "Monterrey", status: "pending", date: "Hoy, 09:15", items: [{ n: "Silla Alba", q: 2, p: 140 }] },
  { id: "#4819", who: "Valeria Núñez", city: "CDMX", status: "shipped", date: "Ayer, 18:03", items: [{ n: "Mesa Roble 120", q: 1, p: 320 }, { n: "Fieltro protector", q: 4, p: 5 }] },
  { id: "#4818", who: "Joaquín Peña", city: "Puebla", status: "shipped", date: "Ayer, 12:30", items: [{ n: "Estante Brisa", q: 1, p: 175 }] },
  { id: "#4817", who: "Renata Fuentes", city: "Querétaro", status: "delivered", date: "12 may", items: [{ n: "Alfombra Dune", q: 1, p: 210 }] },
  { id: "#4816", who: "Mateo Rivas", city: "Mérida", status: "delivered", date: "11 may", items: [{ n: "Lámpara de mesa Nube", q: 2, p: 89 }] },
  { id: "#4815", who: "Ximena Cruz", city: "Tijuana", status: "delivered", date: "10 may", items: [{ n: "Silla Alba", q: 1, p: 140 }, { n: "Cojín lino", q: 2, p: 24 }] },
];
const LBL: Record<Status, string> = { pending: "Pendiente", shipped: "Enviado", delivered: "Entregado" };
const TONE: Record<Status, "warn" | "accent" | "ok"> = { pending: "warn", shipped: "accent", delivered: "ok" };
const total = (o: Order) => o.items.reduce((s, i) => s + i.q * i.p, 0);

type Product = { id: string; name: string; price: number; stock: number; max: number; cat: string; on: boolean };
const PRODUCTS: Product[] = [
  { id: "p1", name: "Lámpara de mesa Nube", price: 89, stock: 34, max: 60, cat: "Iluminación", on: true }, { id: "p2", name: "Silla Alba", price: 140, stock: 8, max: 50, cat: "Muebles", on: true },
  { id: "p3", name: "Mesa Roble 120", price: 320, stock: 5, max: 20, cat: "Muebles", on: true }, { id: "p4", name: "Estante Brisa", price: 175, stock: 21, max: 40, cat: "Muebles", on: false },
  { id: "p5", name: "Alfombra Dune", price: 210, stock: 12, max: 25, cat: "Textiles", on: true }, { id: "p6", name: "Cojín lino", price: 24, stock: 96, max: 120, cat: "Textiles", on: true },
  { id: "p7", name: "Foco cálido 9 W", price: 6, stock: 240, max: 300, cat: "Iluminación", on: true }, { id: "p8", name: "Fieltro protector", price: 5, stock: 3, max: 200, cat: "Accesorios", on: true },
];

export function Bazar({ section, onSection }: { section: string; onSection: (s: string) => void }) {
  const { push, view } = useToasts();
  const nav = [["pedidos", "Pedidos", Receipt], ["productos", "Productos", Package], ["ventas", "Ventas", TrendingUp]] as const;
  const cur = nav.find((n) => n[0] === section) ?? nav[0];
  return (
    <div className="bz">
      <header className="bz-top">
        <span className="bz-brand"><ShoppingBag size={18} aria-hidden /> Bazar</span>
        <nav className="bz-nav" aria-label="Secciones de Bazar">{nav.map(([id, l, Icon]) => <button key={id} type="button" aria-current={id === cur[0] ? "page" : undefined} onClick={() => onSection(id)}><Icon size={15} aria-hidden /> {l}</button>)}</nav>
        <span className="fx-spacer" /><Badge tone="ok" dot>Tienda abierta</Badge><Avatar name="Zoe Vega" online />
      </header>
      <main className="bz-main">
        {cur[0] === "pedidos" && <Pedidos toast={push} />}
        {cur[0] === "productos" && <Productos toast={push} />}
        {cur[0] === "ventas" && <Ventas />}
      </main>
      <nav className="bz-tabbar" aria-label="Secciones">{nav.map(([id, l, Icon]) => <button key={id} type="button" aria-current={id === cur[0] ? "page" : undefined} onClick={() => onSection(id)}><Icon size={22} aria-hidden />{l}</button>)}</nav>
      {view}
    </div>
  );
}

function Pedidos({ toast }: { toast: (t: string) => void }) {
  const aside = useRef<HTMLElement>(null);
  const [orders, setOrders] = useState(ORDERS), [tab, setTab] = useState<"all" | Status>("all"), [q, setQ] = useState(""), [sel, setSel] = useState<string | null>("#4821"), [modal, setModal] = useState(false);
  const shown = useMemo(() => orders.filter((o) => (tab === "all" || o.status === tab) && (o.who + o.id).toLowerCase().includes(q.toLowerCase())), [orders, tab, q]);
  const o = orders.find((x) => x.id === sel) ?? null;
  const count = (s: "all" | Status) => (s === "all" ? orders.length : orders.filter((x) => x.status === s).length);
  const advance = (x: Order) => { const next: Status = x.status === "pending" ? "shipped" : "delivered"; setOrders(orders.map((y) => (y.id === x.id ? { ...y, status: next } : y))); toast(`${x.id} marcado como ${LBL[next].toLowerCase()}`); };
  const detail = o && (
    <div className="bz-detail">
      <div className="fx-row"><h2 className="fx-card__title">Pedido {o.id}</h2><span className="fx-spacer" /><Badge tone={TONE[o.status]} dot>{LBL[o.status]}</Badge></div>
      <div className="fx-row"><Avatar name={o.who} /><div><b>{o.who}</b><div className="fx-muted">{o.city} · {o.date}</div></div></div>
      <ul className="bz-items">{o.items.map((i) => <li key={i.n}><span className="bz-thumb" aria-hidden><Box size={16} /></span><span>{i.n}<br /><span className="fx-muted">{i.q} × {money(i.p)}</span></span><b>{money(i.q * i.p)}</b></li>)}</ul>
      <div className="fx-row"><b>Total</b><span className="fx-spacer" /><b className="fx-stat__value" style={{ margin: 0, fontSize: "1.4rem" }}>{money(total(o))}</b></div>
      <ol className="bz-steps" aria-label="Estado del envío">{(["pending", "shipped", "delivered"] as Status[]).map((s, i) => <li key={s} data-done={i <= (["pending", "shipped", "delivered"] as Status[]).indexOf(o.status)}>{LBL[s]}</li>)}</ol>
      <div className="fx-row">
        {o.status !== "delivered" ? <Button onClick={() => advance(o)}><Truck size={16} /> {o.status === "pending" ? "Marcar como enviado" : "Marcar como entregado"}</Button> : <Badge tone="ok">Completado</Badge>}
        <Button variant="outline" onClick={() => { download(`etiqueta-${o.id.slice(1)}.txt`, `Pedido ${o.id}\n${o.who}\n${o.city}\n${o.items.map((i) => `${i.q}x ${i.n}`).join("\n")}`, "text/plain;charset=utf-8"); toast("Etiqueta descargada"); }}><Download size={15} /> Etiqueta</Button>
      </div>
    </div>
  );
  return (
    <>
      <div className="bz-head"><div><h1 className="fx-display bz-h1">Pedidos</h1><p className="fx-muted">Datos de ejemplo · {orders.filter((x) => x.status === "pending").length} por atender</p></div>
        <div className="fx-input-wrap bz-search"><Search aria-hidden /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar pedido o cliente" aria-label="Buscar pedidos" /></div></div>
      <div className="bz-tabs" role="tablist" aria-label="Estado">{([["all", "Todos"], ["pending", "Pendientes"], ["shipped", "Enviados"], ["delivered", "Entregados"]] as const).map(([id, l]) => <button key={id} role="tab" aria-selected={tab === id} type="button" onClick={() => setTab(id)}>{l}<span>{count(id)}</span></button>)}</div>
      <div className="bz-split">
        <ul className="bz-list">
          {shown.length === 0 && <li className="fx-muted bz-empty">Ningún pedido coincide.</li>}
          {shown.map((x) => <li key={x.id}><button type="button" className="bz-row" data-on={sel === x.id} onClick={() => { setSel(x.id); if (aside.current && aside.current.offsetParent === null) setModal(true); }}>
            <b>{x.id}</b><span className="bz-who">{x.who}<small className="fx-muted">{x.date}</small></span><Badge tone={TONE[x.status]}>{LBL[x.status]}</Badge><b className="bz-tot">{money(total(x))}</b></button></li>)}
        </ul>
        <aside ref={aside} className="bz-aside" aria-label="Detalle del pedido"><Card>{detail ?? <p className="fx-muted">Elige un pedido.</p>}</Card></aside>
      </div>
      <Modal open={modal && !!o} onClose={() => setModal(false)} title={`Pedido ${o?.id ?? ""}`}><div className="fx-show-sm">{detail}</div></Modal>
    </>
  );
}

function Productos({ toast }: { toast: (t: string) => void }) {
  const [list, setList] = useState(PRODUCTS), [cat, setCat] = useState("all"), [q, setQ] = useState(""), [edit, setEdit] = useState<Product | null>(null), [draft, setDraft] = useState({ name: "", price: "", stock: "" }), [err, setErr] = useState("");
  const shown = list.filter((p) => (cat === "all" || p.cat === cat) && p.name.toLowerCase().includes(q.toLowerCase()));
  const save = () => {
    if (!edit) return; const price = Number(draft.price), stock = Number(draft.stock);
    if (!draft.name.trim()) return setErr("El producto necesita un nombre."); if (!(price >= 0) || draft.price === "") return setErr("Escribe un precio válido."); if (!Number.isInteger(stock) || stock < 0) return setErr("El stock debe ser un entero ≥ 0.");
    const next = { ...edit, name: draft.name.trim(), price, stock, max: Math.max(edit.max, stock) };
    setList(list.some((p) => p.id === next.id) ? list.map((p) => (p.id === next.id ? next : p)) : [next, ...list]); setEdit(null); setErr(""); toast("Producto guardado");
  };
  const open = (p: Product | null) => { const base = p ?? { id: `p${Date.now()}`, name: "", price: 0, stock: 0, max: 20, cat: "Accesorios", on: false }; setEdit(base); setDraft({ name: base.name, price: p ? String(base.price) : "", stock: p ? String(base.stock) : "" }); setErr(""); };
  return (
    <>
      <div className="bz-head"><div><h1 className="fx-display bz-h1">Productos</h1><p className="fx-muted">{list.filter((p) => p.on).length} publicados de {list.length}</p></div>
        <Button onClick={() => open(null)}><Plus size={16} /> Nuevo producto</Button></div>
      <div className="fx-row" style={{ flexWrap: "wrap" }}>
        <div className="fx-input-wrap" style={{ flex: "1 1 200px" }}><Search aria-hidden /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto" aria-label="Buscar productos" /></div>
        <Select aria-label="Categoría" value={cat} onChange={(e) => setCat(e.target.value)} style={{ width: 170 }}><option value="all">Todas las categorías</option>{[...new Set(list.map((p) => p.cat))].map((c) => <option key={c}>{c}</option>)}</Select>
      </div>
      <ul className="bz-grid">
        {shown.map((p) => { const low = p.stock <= 10; return (
          <li key={p.id}><Card>
            <div className="bz-img" aria-hidden><Package size={30} /></div>
            <div className="fx-row"><b className="bz-pname">{p.name}</b><span className="fx-spacer" /><b>{money(p.price)}</b></div>
            <div className="fx-row"><span className="fx-muted">{p.cat}</span><span className="fx-spacer" />{low && <Badge tone="warn" dot>Stock bajo</Badge>}</div>
            <div><div className="fx-row" style={{ marginBottom: 6 }}><span className="fx-muted">Inventario</span><span className="fx-spacer" /><b>{p.stock}</b></div><Progress value={Math.round((p.stock / p.max) * 100)} label={`Inventario de ${p.name}`} /></div>
            <div className="fx-row"><span className="fx-muted">{p.on ? "Publicado" : "Borrador"}</span><span className="fx-spacer" /><Switch checked={p.on} onChange={(on) => { setList(list.map((x) => (x.id === p.id ? { ...x, on } : x))); toast(on ? "Producto publicado" : "Producto en borrador"); }} label={`Publicar ${p.name}`} /><Button size="sm" variant="outline" onClick={() => open(p)}>Editar</Button></div>
          </Card></li>); })}
      </ul>
      {shown.length === 0 && <p className="fx-muted">Ningún producto coincide.</p>}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={list.some((p) => p.id === edit?.id) ? "Editar producto" : "Nuevo producto"} footer={<><Button variant="ghost" onClick={() => setEdit(null)}>Cancelar</Button><Button onClick={save}>Guardar</Button></>}>
        <div className="fx-stack">
          <Field label="Nombre">{(id) => <Input id={id} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />}</Field>
          <div className="fx-row"><Field label="Precio (USD)">{(id) => <Input id={id} inputMode="decimal" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} />}</Field><Field label="Stock">{(id) => <Input id={id} inputMode="numeric" value={draft.stock} onChange={(e) => setDraft({ ...draft, stock: e.target.value })} />}</Field></div>
          {err && <p role="alert" className="fx-field__err">{err}</p>}
        </div>
      </Modal>
    </>
  );
}

function Ventas() {
  const [rng, setRng] = useState("7");
  const d = rng === "7" ? [12, 14, 11, 18, 22, 25, 21] : [8, 12, 10, 14, 16, 13, 19, 22, 18, 24, 27, 25, 31, 34];
  return (
    <>
      <div className="bz-head"><div><h1 className="fx-display bz-h1">Ventas</h1><p className="fx-muted">Datos de ejemplo</p></div>
        <Select aria-label="Periodo" value={rng} onChange={(e) => setRng(e.target.value)} style={{ width: 160 }}><option value="7">Últimos 7 días</option><option value="14">Últimos 14 días</option></Select></div>
      <div className="fx-grid-4"><Stat label="Ingresos" value={money(rng === "7" ? 12480 : 24910)} delta={9.2} /><Stat label="Pedidos" value={rng === "7" ? "142" : "281"} delta={4.5} /><Stat label="Ticket medio" value={money(88)} delta={-1.8} /><Stat label="Devoluciones" value="2.1%" delta={-0.4} /></div>
      <div className="fx-grid-2">
        <Card title="Ingresos diarios"><AreaChart label="Ingresos diarios" height={180} data={d} /></Card>
        <Card title="Por categoría"><BarChart label="Ventas por categoría" height={150} data={[{ label: "Muebles", value: 52 }, { label: "Ilum.", value: 31 }, { label: "Textil", value: 24 }, { label: "Acces.", value: 9 }]} /></Card>
      </div>
      <Card title="Más vendidos"><ul className="bz-top-list">{[["Silla Alba", 62], ["Lámpara de mesa Nube", 48], ["Alfombra Dune", 33], ["Mesa Roble 120", 21]].map(([n, v]) => <li key={n as string}><span>{n}</span><div style={{ minWidth: 120 }}><Progress value={v as number} label={`Ventas de ${n}`} /></div><b>{v}</b></li>)}</ul></Card>
    </>
  );
}
