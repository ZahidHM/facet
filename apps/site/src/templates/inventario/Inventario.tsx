import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Badge, Button, Checkbox, Field, Input, Modal, Select } from "@facet/react";
import { Archive, Boxes, Download, LayoutGrid, List, PackagePlus, Plus, Search, SlidersHorizontal, Store, Truck } from "lucide-react";
import { download, money, toCsv, useToasts } from "../kit";
import "./inventario.css";

type Item = { id: string; sku: string; name: string; cat: string; sup: string; qty: number; min: number; price: number };
type Stock = "agotado" | "bajo" | "normal";
type Line = { sku: string; name: string; ordered: number; got: number };
type Order = { id: string; sup: string; date: string; lines: Line[] };
type Sup = { name: string; contact: string; email: string; phone: string; lead: number };
const ITEMS: Item[] = [
  ["TAL-101", "Taladro percutor 650 W", "Herramientas", "Ferrimex", 14, 6, 89], ["TAL-102", "Juego de brocas 15 pzas", "Herramientas", "Ferrimex", 3, 10, 24], ["MAR-210", "Martillo de uña 16 oz", "Herramientas", "Herramax", 42, 12, 15],
  ["DES-305", "Desarmadores de precisión", "Herramientas", "Herramax", 0, 8, 19], ["LUZ-011", "Lámpara LED de taller", "Iluminación", "Lumina Norte", 27, 10, 36], ["LUZ-014", "Foco LED 9 W (caja de 10)", "Iluminación", "Lumina Norte", 8, 15, 21],
  ["LUZ-020", "Reflector exterior 50 W", "Iluminación", "Lumina Norte", 19, 6, 48], ["FER-402", "Tornillos 1/2\" (500 pzas)", "Ferretería", "Ferrimex", 120, 40, 9], ["FER-405", "Anclas de expansión (100 pzas)", "Ferretería", "Ferrimex", 64, 30, 12],
  ["FER-410", "Cinta métrica 8 m", "Ferretería", "Herramax", 5, 10, 11], ["FER-418", "Candado de acero 50 mm", "Ferretería", "Herramax", 33, 12, 17], ["JAR-502", "Manguera reforzada 20 m", "Jardín", "Verdisur", 11, 8, 42],
  ["JAR-507", "Tijeras de podar", "Jardín", "Verdisur", 0, 6, 27], ["JAR-511", "Pala de punta", "Jardín", "Verdisur", 17, 6, 25], ["JAR-520", "Sustrato universal 40 L", "Jardín", "Verdisur", 52, 20, 8],
  ["JAR-523", "Guantes de jardinería", "Jardín", "Verdisur", 4, 12, 6], ["LUZ-031", "Extensión eléctrica 10 m", "Iluminación", "Ferrimex", 26, 10, 22], ["MAR-222", "Nivel de burbuja 60 cm", "Herramientas", "Herramax", 18, 6, 28],
].map(([sku, name, cat, sup, qty, min, price]) => ({ id: sku as string, sku, name, cat, sup, qty, min, price }) as Item);
const SUPS: Sup[] = [
  { name: "Ferrimex", contact: "Lucía Barrera", email: "pedidos@ferrimex.example", phone: "5512345678", lead: 4 }, { name: "Herramax", contact: "Óscar Dueñas", email: "ventas@herramax.example", phone: "3398765432", lead: 7 },
  { name: "Lumina Norte", contact: "Paula Escobedo", email: "contacto@luminanorte.example", phone: "8187654321", lead: 10 }, { name: "Verdisur", contact: "Tomás Quiroga", email: "tomas@verdisur.example", phone: "9981230045", lead: 5 },
];
const ORDERS: Order[] = [
  { id: "OC-2041", sup: "Ferrimex", date: "28 nov", lines: [{ sku: "TAL-102", name: "Juego de brocas 15 pzas", ordered: 30, got: 0 }, { sku: "FER-402", name: "Tornillos 1/2\" (500 pzas)", ordered: 40, got: 0 }] },
  { id: "OC-2042", sup: "Herramax", date: "30 nov", lines: [{ sku: "DES-305", name: "Desarmadores de precisión", ordered: 24, got: 0 }, { sku: "FER-410", name: "Cinta métrica 8 m", ordered: 20, got: 0 }] },
  { id: "OC-2043", sup: "Verdisur", date: "1 dic", lines: [{ sku: "JAR-507", name: "Tijeras de podar", ordered: 12, got: 0 }, { sku: "JAR-523", name: "Guantes de jardinería", ordered: 36, got: 12 }] },
];
const state = (i: Item): Stock => (i.qty === 0 ? "agotado" : i.qty <= i.min ? "bajo" : "normal");
const LBL: Record<Stock, string> = { agotado: "Agotado", bajo: "Stock bajo", normal: "En stock" }, TONE = { agotado: "bad", bajo: "warn", normal: "ok" } as const;
const NAV = [["existencias", "Existencias", Boxes], ["entradas", "Entradas", Truck], ["proveedores", "Proveedores", Store]] as const;
const pending = (o: Order) => o.lines.reduce((s, l) => s + l.ordered - l.got, 0);

export function Inventario({ section, onSection }: { section: string; onSection: (s: string) => void }) {
  const { push, view } = useToasts();
  const [slot, setSlot] = useState<HTMLElement | null>(null), [items, setItems] = useState(ITEMS), [orders, setOrders] = useState(ORDERS), [sups, setSups] = useState(SUPS);
  const cur = NAV.find((n) => n[0] === section)?.[0] ?? "existencias";
  const open = orders.filter((o) => pending(o) > 0).length;
  return (
    <div className="in">
      <aside className="in-side" aria-label="Navegación">
        <div className="in-brand"><b>Bodega Central</b><span className="fx-muted">{items.length} productos</span></div>
        <nav className="in-nav" aria-label="Secciones de Inventario">{NAV.map(([id, l, Icon]) => <button key={id} type="button" aria-current={id === cur ? "page" : undefined} onClick={() => onSection(id)}><Icon size={18} aria-hidden /><span>{l}</span>{id === "entradas" && open > 0 && <small>{open}</small>}</button>)}</nav>
        <div ref={setSlot} className="in-facets" />
      </aside>
      <main className="in-main">
        {cur === "existencias" && <Existencias slot={slot} items={items} setItems={setItems} toast={push} />}
        {cur === "entradas" && <Entradas orders={orders} setOrders={setOrders} items={items} setItems={setItems} toast={push} />}
        {cur === "proveedores" && <Proveedores sups={sups} setSups={setSups} items={items} toast={push} />}
      </main>
      {view}
    </div>
  );
}

function Existencias({ slot, items, setItems, toast }: { slot: HTMLElement | null; items: Item[]; setItems: (i: Item[]) => void; toast: (t: string) => void }) {
  const [q, setQ] = useState(""), [mode, setMode] = useState<"tabla" | "grid">("tabla"), [sort, setSort] = useState("name"), [sel, setSel] = useState<string[]>([]), [sheet, setSheet] = useState(false), [adj, setAdj] = useState<Item | null>(null);
  const [f, setF] = useState({ cat: [] as string[], sup: [] as string[], st: [] as Stock[], min: "", max: "" });
  const [a, setA] = useState({ kind: "in", qty: "", why: "Conteo físico" }), [err, setErr] = useState("");
  const facet = <K extends "cat" | "sup" | "st">(k: K, v: string) => setF((p) => ({ ...p, [k]: (p[k] as string[]).includes(v) ? (p[k] as string[]).filter((x) => x !== v) : [...p[k], v] }) as typeof p);
  const lo = f.min === "" ? 0 : Number(f.min), hi = f.max === "" ? Infinity : Number(f.max);
  const shown = useMemo(() => items.filter((i) => (!f.cat.length || f.cat.includes(i.cat)) && (!f.sup.length || f.sup.includes(i.sup)) && (!f.st.length || f.st.includes(state(i))) && i.price >= lo && i.price <= hi && (i.name + i.sku).toLowerCase().includes(q.toLowerCase()))
    .sort((x, y) => (sort === "name" ? x.name.localeCompare(y.name) : sort === "qty" ? x.qty - y.qty : y.price - x.price)), [items, f, lo, hi, q, sort]);
  const alerts = items.filter((i) => state(i) !== "normal").length, active = f.cat.length + f.sup.length + f.st.length + (f.min || f.max ? 1 : 0);
  const count = (k: "cat" | "sup", v: string) => items.filter((i) => i[k] === v).length;
  const ids = shown.map((i) => i.id), allOn = ids.length > 0 && ids.every((x) => sel.includes(x)), chosen = items.filter((i) => sel.includes(i.id));
  const toggle = (id: string) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]);
  const group = (title: string, k: "cat" | "sup", vals: string[]) => <fieldset><legend className="fx-label">{title}</legend>{vals.map((v) => <Checkbox key={v} checked={f[k].includes(v)} onChange={() => facet(k, v)} label={<>{v} <small className="fx-muted">{count(k, v)}</small></>} />)}</fieldset>;
  const panel = (
    <div className="in-filters">
      <div className="in-fh"><b>Filtros</b>{active > 0 && <button type="button" className="in-clear" onClick={() => setF({ cat: [], sup: [], st: [], min: "", max: "" })}>Limpiar ({active})</button>}</div>
      {group("Categoría", "cat", [...new Set(ITEMS.map((i) => i.cat))])}{group("Proveedor", "sup", [...new Set(ITEMS.map((i) => i.sup))])}
      <fieldset><legend className="fx-label">Estado de stock</legend>{(["normal", "bajo", "agotado"] as Stock[]).map((s) => <Checkbox key={s} checked={f.st.includes(s)} onChange={() => facet("st", s)} label={<>{LBL[s]} <small className="fx-muted">{items.filter((i) => state(i) === s).length}</small></>} />)}</fieldset>
      <fieldset><legend className="fx-label">Precio (USD)</legend><div className="in-range"><Input inputMode="numeric" placeholder="Mín." aria-label="Precio mínimo" value={f.min} onChange={(e) => setF({ ...f, min: e.target.value })} /><span aria-hidden>a</span><Input inputMode="numeric" placeholder="Máx." aria-label="Precio máximo" value={f.max} onChange={(e) => setF({ ...f, max: e.target.value })} /></div></fieldset>
    </div>
  );
  const openAdj = (i: Item) => { setAdj(i); setA({ kind: "in", qty: "", why: "Conteo físico" }); setErr(""); };
  const applyAdj = () => {
    const n = Number(a.qty); if (a.qty.trim() === "" || !Number.isInteger(n) || n < 0 || (a.kind !== "set" && n === 0)) return setErr("Escribe una cantidad entera válida.");
    if (a.kind === "out" && n > adj!.qty) return setErr(`Solo hay ${adj!.qty} en existencia.`);
    const qty = a.kind === "in" ? adj!.qty + n : a.kind === "out" ? adj!.qty - n : n;
    setItems(items.map((i) => (i.id === adj!.id ? { ...i, qty } : i))); toast(`${adj!.name}: ahora ${qty} (${a.why.toLowerCase()})`); setAdj(null);
  };
  const csv = (list: Item[]) => { download("existencias.csv", toCsv([["SKU", "Producto", "Categoría", "Proveedor", "Stock", "Mínimo", "Precio"], ...list.map((i) => [i.sku, i.name, i.cat, i.sup, i.qty, i.min, i.price])])); toast(`${list.length} productos exportados`); };
  const bar = (i: Item) => <span className="in-bar" aria-hidden><i style={{ transform: `scaleX(${Math.min(1, i.qty / (i.min * 3))})` }} data-s={state(i)} /></span>;
  return (
    <>
      {slot && createPortal(panel, slot)}
      <header className="in-head"><div><h1 className="fx-display">Existencias</h1><p className="fx-muted">{shown.length} de {items.length} productos</p></div><span className="fx-spacer" />
        <Button variant="outline" onClick={() => csv(shown)} disabled={!shown.length}><Download size={15} /> CSV</Button></header>
      {alerts > 0 && <div className="in-alert" role="status"><b>{alerts} productos con stock bajo o agotado.</b><button type="button" className="in-clear" onClick={() => setF({ cat: [], sup: [], st: ["bajo", "agotado"], min: "", max: "" })}>Verlos</button></div>}
      <div className="in-tools"><div className="fx-input-wrap"><Search aria-hidden /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o SKU" aria-label="Buscar productos" /></div>
        <Button variant="outline" className="in-filter-btn" onClick={() => setSheet(true)}><SlidersHorizontal size={16} /> Filtros{active ? ` (${active})` : ""}</Button>
        <Select aria-label="Ordenar por" value={sort} onChange={(e) => setSort(e.target.value)}><option value="name">Nombre</option><option value="qty">Menor stock</option><option value="price">Mayor precio</option></Select>
        <div className="in-seg" role="group" aria-label="Vista">{([["tabla", List, "Tabla"], ["grid", LayoutGrid, "Cuadrícula"]] as const).map(([m, Icon, l]) => <button key={m} type="button" aria-pressed={mode === m} aria-label={l} onClick={() => setMode(m)}><Icon size={17} /></button>)}</div></div>
      {sel.length > 0 && <div className="in-bulk" role="region" aria-label="Acciones en lote"><b>{sel.length} seleccionados</b><span className="fx-spacer" />
        <Button size="sm" variant="outline" onClick={() => { setItems(items.map((i) => (sel.includes(i.id) ? { ...i, qty: Math.max(i.qty, i.min * 2) } : i))); toast("Reposición aplicada: doble del mínimo"); setSel([]); }}><PackagePlus size={15} /> Reponer</Button>
        <Button size="sm" variant="outline" onClick={() => csv(chosen)}><Download size={15} /> CSV</Button>
        <Button size="sm" variant="outline" onClick={() => { setItems(items.filter((i) => !sel.includes(i.id))); toast(`${sel.length} productos archivados`); setSel([]); }}><Archive size={15} /> Archivar</Button>
        <Button size="sm" variant="ghost" onClick={() => setSel([])}>Cancelar</Button></div>}
      {shown.length === 0 ? <p className="in-empty fx-muted">Ningún producto coincide con los filtros.</p> : mode === "tabla" ? (
        <div className="fx-table-wrap"><table className="fx-table in-table"><thead><tr><th className="in-ck"><Checkbox checked={allOn} onChange={() => setSel(allOn ? sel.filter((x) => !ids.includes(x)) : [...new Set([...sel, ...ids])])} label={<span className="fx-sr">Seleccionar todos</span>} /></th><th>Producto</th><th className="in-c3">Proveedor</th><th>Stock</th><th>Estado</th><th className="in-r">Precio</th><th /></tr></thead>
          <tbody>{shown.map((i) => <tr key={i.id} data-on={sel.includes(i.id)}><td className="in-ck"><Checkbox checked={sel.includes(i.id)} onChange={() => toggle(i.id)} label={<span className="fx-sr">Seleccionar {i.name}</span>} /></td>
            <td><b>{i.name}</b><br /><small className="fx-muted fx-mono">{i.sku} · {i.cat}</small></td><td className="in-c3" data-label="Proveedor">{i.sup}</td><td data-label="Stock"><b className="in-qty">{i.qty}</b> {bar(i)}</td><td data-label="Estado"><Badge tone={TONE[state(i)]} dot>{LBL[state(i)]}</Badge></td><td className="in-r" data-label="Precio">{money(i.price)}</td>
            <td data-label=""><Button size="sm" variant="outline" onClick={() => openAdj(i)} aria-label={`Ajustar stock de ${i.name}`}>Ajustar</Button></td></tr>)}</tbody></table></div>
      ) : (
        <ul className="in-grid">{shown.map((i) => <li key={i.id} data-on={sel.includes(i.id)}><Checkbox checked={sel.includes(i.id)} onChange={() => toggle(i.id)} label={<span className="fx-sr">Seleccionar {i.name}</span>} />
          <div className="in-gname"><b>{i.name}</b><small className="fx-muted fx-mono">{i.sku}</small></div><div className="in-big">{i.qty}<small> uds · mín. {i.min}</small></div>{bar(i)}
          <div className="fx-row"><Badge tone={TONE[state(i)]} dot>{LBL[state(i)]}</Badge><span className="fx-spacer" /><b>{money(i.price)}</b></div><Button size="sm" variant="outline" block onClick={() => openAdj(i)} aria-label={`Ajustar stock de ${i.name}`}>Ajustar stock</Button></li>)}</ul>
      )}
      <Modal open={sheet} onClose={() => setSheet(false)} title="Filtros" footer={<Button onClick={() => setSheet(false)}>Ver {shown.length} productos</Button>}><div className="in-sheet">{panel}</div></Modal>
      <Modal open={!!adj} onClose={() => setAdj(null)} title={`Ajustar ${adj?.name ?? ""}`} footer={<><Button variant="ghost" onClick={() => setAdj(null)}>Cancelar</Button><Button onClick={applyAdj}>Aplicar ajuste</Button></>}>
        <div className="fx-stack"><p className="fx-muted">Existencia actual: <b>{adj?.qty}</b> unidades.</p>
          <Field label="Tipo de ajuste">{(id) => <Select id={id} value={a.kind} onChange={(e) => setA({ ...a, kind: e.target.value })}><option value="in">Sumar unidades</option><option value="out">Restar unidades</option><option value="set">Fijar existencia en</option></Select>}</Field>
          <Field label="Cantidad">{(id) => <Input id={id} inputMode="numeric" value={a.qty} invalid={!!err} onChange={(e) => setA({ ...a, qty: e.target.value })} />}</Field>
          <Field label="Motivo">{(id) => <Select id={id} value={a.why} onChange={(e) => setA({ ...a, why: e.target.value })}>{["Conteo físico", "Merma", "Daño en almacén", "Devolución de cliente", "Muestra"].map((m) => <option key={m}>{m}</option>)}</Select>}</Field>
          {err && <p role="alert" className="fx-field__err">{err}</p>}</div>
      </Modal>
    </>
  );
}

function Entradas({ orders, setOrders, items, setItems, toast }: { orders: Order[]; setOrders: (o: Order[]) => void; items: Item[]; setItems: (i: Item[]) => void; toast: (t: string) => void }) {
  const [sel, setSel] = useState(orders[0].id), [qty, setQty] = useState<Record<string, string>>({}), [err, setErr] = useState(""), [log, setLog] = useState<string[]>([]);
  const o = orders.find((x) => x.id === sel)!;
  const receive = () => {
    const got: Record<string, number> = {};
    for (const l of o.lines) { const raw = qty[l.sku] ?? ""; const n = raw.trim() === "" ? 0 : Number(raw);
      if (!Number.isInteger(n) || n < 0) return setErr(`${l.sku}: la cantidad debe ser un entero ≥ 0.`); if (n > l.ordered - l.got) return setErr(`${l.sku}: solo faltan ${l.ordered - l.got} por recibir.`); got[l.sku] = n; }
    const total = Object.values(got).reduce((s, n) => s + n, 0); if (!total) return setErr("Captura al menos una cantidad recibida.");
    setOrders(orders.map((x) => (x.id === o.id ? { ...x, lines: x.lines.map((l) => ({ ...l, got: l.got + got[l.sku] })) } : x)));
    setItems(items.map((i) => (got[i.sku] ? { ...i, qty: i.qty + got[i.sku] } : i)));
    setLog([`${o.id} · ${total} unidades recibidas de ${o.sup}`, ...log]); setQty({}); setErr(""); toast(`Recepción registrada: ${total} unidades`);
  };
  const full = (x: Order) => pending(x) === 0;
  return (
    <>
      <header className="in-head"><div><h1 className="fx-display">Entradas</h1><p className="fx-muted">Recepción de mercancía por orden de compra</p></div></header>
      <div className="in-orders" role="group" aria-label="Órdenes de compra">{orders.map((x) => <button key={x.id} type="button" aria-pressed={x.id === sel} onClick={() => { setSel(x.id); setQty({}); setErr(""); }}><b>{x.id}</b><span>{x.sup} · {x.date}</span><Badge tone={full(x) ? "ok" : x.lines.some((l) => l.got) ? "accent" : "warn"}>{full(x) ? "Completa" : x.lines.some((l) => l.got) ? "Parcial" : "Pendiente"}</Badge></button>)}</div>
      <div className="fx-table-wrap"><table className="fx-table in-ent"><thead><tr><th>Producto</th><th className="in-r">Pedido</th><th className="in-r">Recibido</th><th className="in-r">Recibir ahora</th></tr></thead>
        <tbody>{o.lines.map((l) => <tr key={l.sku}><td><b>{l.name}</b><br /><small className="fx-muted fx-mono">{l.sku}</small></td><td className="in-r" data-label="Pedido">{l.ordered}</td><td className="in-r" data-label="Recibido">{l.got}</td>
          <td className="in-r" data-label="Recibir ahora"><Input className="in-recv" inputMode="numeric" aria-label={`Cantidad recibida de ${l.name}`} disabled={l.got >= l.ordered} placeholder={l.got >= l.ordered ? "—" : "0"} value={qty[l.sku] ?? ""} onChange={(e) => setQty({ ...qty, [l.sku]: e.target.value })} /></td></tr>)}</tbody></table></div>
      {err && <p role="alert" className="fx-field__err">{err}</p>}
      <div className="fx-row" style={{ flexWrap: "wrap" }}><Button disabled={full(o)} onClick={receive}><Truck size={16} /> Registrar recepción</Button>{!full(o) && <Button variant="ghost" onClick={() => setQty(Object.fromEntries(o.lines.map((l) => [l.sku, String(l.ordered - l.got)])))}>Recibir todo lo pendiente</Button>}</div>
      {log.length > 0 && <ul className="in-log" aria-label="Recepciones de esta sesión">{log.map((t, i) => <li key={i}>{t}</li>)}</ul>}
    </>
  );
}

function Proveedores({ sups, setSups, items, toast }: { sups: Sup[]; setSups: (s: Sup[]) => void; items: Item[]; toast: (t: string) => void }) {
  const [q, setQ] = useState(""), [open, setOpen] = useState(false), [d, setD] = useState({ name: "", contact: "", email: "", phone: "", lead: "" }), [errs, setErrs] = useState<Record<string, string>>({});
  const shown = sups.filter((s) => (s.name + s.contact).toLowerCase().includes(q.toLowerCase()));
  const save = () => {
    const e: Record<string, string> = {}, lead = Number(d.lead);
    if (d.name.trim().length < 2) e.name = "Escribe el nombre del proveedor."; else if (sups.some((s) => s.name.toLowerCase() === d.name.trim().toLowerCase())) e.name = "Ya existe un proveedor con ese nombre.";
    if (!d.contact.trim()) e.contact = "Indica una persona de contacto."; if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) e.email = "Escribe un correo válido.";
    if (!/^\d{10}$/.test(d.phone.replace(/[\s-]/g, ""))) e.phone = "El teléfono debe tener 10 dígitos."; if (!Number.isInteger(lead) || lead < 1 || lead > 60) e.lead = "Entre 1 y 60 días.";
    setErrs(e); if (Object.keys(e).length) return;
    setSups([...sups, { name: d.name.trim(), contact: d.contact.trim(), email: d.email, phone: d.phone.replace(/[\s-]/g, ""), lead }]); setOpen(false); toast(`Proveedor «${d.name.trim()}» agregado`);
  };
  const fld = (k: keyof typeof d, label: string, hint?: string) => <Field label={label} hint={hint} error={errs[k]}>{(id) => <Input id={id} value={d[k]} invalid={!!errs[k]} onChange={(e) => setD({ ...d, [k]: e.target.value })} />}</Field>;
  return (
    <>
      <header className="in-head"><div><h1 className="fx-display">Proveedores</h1><p className="fx-muted">{sups.length} en el directorio</p></div><span className="fx-spacer" />
        <div className="fx-input-wrap in-find"><Search aria-hidden /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar proveedor" aria-label="Buscar proveedor" /></div>
        <Button onClick={() => { setD({ name: "", contact: "", email: "", phone: "", lead: "" }); setErrs({}); setOpen(true); }}><Plus size={16} /> Nuevo proveedor</Button></header>
      <div className="fx-table-wrap"><table className="fx-table in-sup"><thead><tr><th>Proveedor</th><th className="in-c3">Contacto</th><th className="in-c3">Teléfono</th><th className="in-r">Entrega</th><th className="in-r">Productos</th></tr></thead>
        <tbody>{shown.map((s) => <tr key={s.name}><td><b>{s.name}</b><br /><a className="in-mail" href={`mailto:${s.email}`}>{s.email}</a></td><td data-label="Contacto" className="in-c3">{s.contact}</td><td data-label="Teléfono" className="in-c3 fx-mono">{s.phone}</td><td data-label="Entrega" className="in-r">{s.lead} días</td><td data-label="Productos" className="in-r">{items.filter((i) => i.sup === s.name).length}</td></tr>)}
          {shown.length === 0 && <tr><td colSpan={5} className="in-empty fx-muted">Ningún proveedor coincide.</td></tr>}</tbody></table></div>
      <Modal open={open} onClose={() => setOpen(false)} title="Nuevo proveedor" footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button><Button onClick={save}>Guardar proveedor</Button></>}>
        <div className="fx-stack">{fld("name", "Nombre")}{fld("contact", "Contacto")}{fld("email", "Correo")}{fld("phone", "Teléfono", "10 dígitos")}{fld("lead", "Días de entrega")}</div>
      </Modal>
    </>
  );
}
