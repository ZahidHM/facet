import { useMemo, useState } from "react";
import { Badge, Button, Field, Input, Modal, Select, Switch } from "@facet/react";
import { Banknote, CreditCard, Download, Minus, Package, Plus, Receipt, Search, ShoppingCart, Store, Trash2 } from "lucide-react";
import { download, toCsv, useToasts } from "../kit";
import "./kiosko.css";

type Prod = { id: string; name: string; price: number; cat: string; on: boolean };
type Sale = { n: number; time: string; method: "Efectivo" | "Tarjeta"; total: number; tip: number; items: { name: string; q: number; price: number }[] };
const PRODS: Prod[] = [
  ["Espresso", 2.8, "Calientes"], ["Cortado", 3.2, "Calientes"], ["Capuchino", 3.9, "Calientes"], ["Latte de avena", 4.6, "Calientes"], ["Chocolate caliente", 4.2, "Calientes"],
  ["Cold brew", 4.5, "Fríos"], ["Limonada de menta", 3.8, "Fríos"], ["Té helado", 3.4, "Fríos"], ["Frappé de vainilla", 5.2, "Fríos"],
  ["Croissant", 3.1, "Panadería"], ["Pan de chocolate", 3.6, "Panadería"], ["Concha", 2.2, "Panadería"], ["Bagel con queso", 4.8, "Panadería"],
  ["Galleta de avena", 2.4, "Snacks"], ["Barra de granola", 2.9, "Snacks"], ["Bolsa de granos 250 g", 11.5, "Snacks"],
].map(([name, price, cat], i) => ({ id: `k${i}`, name: name as string, price: price as number, cat: cat as string, on: i !== 8 }));
const SEED: Sale[] = [
  { n: 1041, time: "08:12", method: "Tarjeta", total: 8.8, tip: 0.8, items: [{ name: "Capuchino", q: 1, price: 3.9 }, { name: "Croissant", q: 1, price: 3.1 }] },
  { n: 1042, time: "08:31", method: "Efectivo", total: 6.5, tip: 0, items: [{ name: "Latte de avena", q: 1, price: 4.6 }] },
  { n: 1043, time: "09:05", method: "Efectivo", total: 17.6, tip: 1.5, items: [{ name: "Cold brew", q: 2, price: 4.5 }, { name: "Bagel con queso", q: 1, price: 4.8 }] },
  { n: 1044, time: "09:40", method: "Tarjeta", total: 13.9, tip: 1.2, items: [{ name: "Bolsa de granos 250 g", q: 1, price: 11.5 }] },
];
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const TAX = 0.16, FLOAT = 100;
const NAV = [["cobro", "Cobro", ShoppingCart], ["turnos", "Turnos", Receipt], ["catalogo", "Catálogo", Package]] as const;

export function Kiosko({ section, onSection }: { section: string; onSection: (s: string) => void }) {
  const { push, view } = useToasts();
  const [prods, setProds] = useState(PRODS), [sales, setSales] = useState(SEED), [open, setOpen] = useState(true), [cart, setCart] = useState<Record<string, number>>({}), [next, setNext] = useState(1045);
  const cur = NAV.find((n) => n[0] === section)?.[0] ?? "cobro";
  return (
    <div className="kk">
      <nav className="kk-rail" aria-label="Secciones de Kiosko">
        <span className="kk-logo" aria-hidden><Store size={20} /></span>
        {NAV.map(([id, l, Icon]) => <button key={id} type="button" aria-current={id === cur ? "page" : undefined} onClick={() => onSection(id)}><Icon size={22} aria-hidden /><span>{l}</span>{id === "cobro" && Object.keys(cart).length > 0 && <i className="kk-pip" aria-label="Ticket con productos" />}</button>)}
      </nav>
      <main className="kk-main">
        {cur === "cobro" && <Cobro prods={prods} cart={cart} setCart={setCart} open={open} next={next} onSale={(s) => { setSales([...sales, s]); setNext(next + 1); }} goTurnos={() => onSection("turnos")} toast={push} />}
        {cur === "turnos" && <Turnos sales={sales} open={open} setOpen={(o) => { setOpen(o); if (o) setSales([]); }} toast={push} />}
        {cur === "catalogo" && <Catalogo prods={prods} setProds={setProds} toast={push} />}
      </main>
      {view}
    </div>
  );
}

function Cobro({ prods, cart, setCart, open, next, onSale, toast, goTurnos }: { prods: Prod[]; cart: Record<string, number>; setCart: (c: Record<string, number>) => void; open: boolean; next: number; onSale: (s: Sale) => void; toast: (t: string) => void; goTurnos: () => void }) {
  const [cat, setCat] = useState("Todo"), [q, setQ] = useState(""), [disc, setDisc] = useState(0), [tipPct, setTipPct] = useState(0), [sheet, setSheet] = useState(false), [pay, setPay] = useState(false);
  const [method, setMethod] = useState<"Efectivo" | "Tarjeta">("Efectivo"), [cash, setCash] = useState(""), [done, setDone] = useState<Sale | null>(null);
  const cats = ["Todo", ...new Set(prods.map((p) => p.cat))];
  const shown = prods.filter((p) => (cat === "Todo" || p.cat === cat) && p.name.toLowerCase().includes(q.toLowerCase()));
  const lines = prods.filter((p) => cart[p.id]).map((p) => ({ ...p, q: cart[p.id] }));
  const count = lines.reduce((s, l) => s + l.q, 0), sub = lines.reduce((s, l) => s + l.q * l.price, 0);
  const dsc = sub * disc / 100, tax = (sub - dsc) * TAX, tip = (sub - dsc) * tipPct / 100, total = Math.round((sub - dsc + tax + tip) * 100) / 100;
  const set = (id: string, d: number) => { const n = (cart[id] ?? 0) + d, c = { ...cart }; if (n <= 0) delete c[id]; else c[id] = n; setCart(c); };
  const received = Number(cash), cashOk = cash.trim() !== "" && received >= total;
  const charge = () => {
    if (method === "Efectivo" && !cashOk) return;
    const s: Sale = { n: next, time: new Date().toTimeString().slice(0, 5), method, total, tip, items: lines.map((l) => ({ name: l.name, q: l.q, price: l.price })) };
    onSale(s); setDone(s); setPay(false); setCart({}); setDisc(0); setTipPct(0); setCash(""); setSheet(false);
  };
  const ticket = (
    <div className="kk-ticket">
      <div className="kk-t-head"><h2>Ticket</h2><span className="fx-muted">{count} {count === 1 ? "artículo" : "artículos"}</span><span className="fx-spacer" />
        <Button variant="ghost" size="sm" disabled={!count} onClick={() => { setCart({}); toast("Ticket vaciado"); }}><Trash2 size={15} /> Vaciar</Button></div>
      <ul className="kk-lines">
        {lines.length === 0 && <li className="kk-empty fx-muted">Toca un producto para agregarlo.</li>}
        {lines.map((l) => <li key={l.id}><span className="kk-ln">{l.name}<small className="fx-muted">{usd(l.price)}</small></span>
          <span className="kk-qty"><button type="button" aria-label={`Quitar uno de ${l.name}`} onClick={() => set(l.id, -1)}><Minus size={16} /></button><b aria-live="polite">{l.q}</b><button type="button" aria-label={`Agregar uno de ${l.name}`} onClick={() => set(l.id, 1)}><Plus size={16} /></button></span>
          <b className="kk-amt">{usd(l.q * l.price)}</b></li>)}
      </ul>
      <div className="kk-opts">
        <div role="group" aria-label="Descuento"><span className="fx-label">Descuento</span>{[0, 5, 10, 20].map((d) => <button key={d} type="button" aria-pressed={disc === d} onClick={() => setDisc(d)}>{d ? `${d}%` : "Ninguno"}</button>)}</div>
        <div role="group" aria-label="Propina"><span className="fx-label">Propina</span>{[0, 10, 15, 20].map((d) => <button key={d} type="button" aria-pressed={tipPct === d} onClick={() => setTipPct(d)}>{d ? `${d}%` : "Sin"}</button>)}</div>
      </div>
      <dl className="kk-sum"><div><dt>Subtotal</dt><dd>{usd(sub)}</dd></div>{disc > 0 && <div><dt>Descuento {disc}%</dt><dd>-{usd(dsc)}</dd></div>}<div><dt>IVA 16%</dt><dd>{usd(tax)}</dd></div>{tipPct > 0 && <div><dt>Propina</dt><dd>{usd(tip)}</dd></div>}</dl>
      <Button size="lg" block disabled={!count || !open} onClick={() => { setMethod("Efectivo"); setCash(""); setPay(true); }}>Cobrar {usd(total)}</Button>
    </div>
  );
  return (
    <div className="kk-pos">
      <section className="kk-cat" aria-label="Catálogo">
        {!open && <div className="kk-closed" role="status"><b>El turno está cerrado.</b> <button type="button" className="kk-link" onClick={goTurnos}>Abre uno nuevo en Turnos</button> para cobrar.</div>}
        <div className="kk-bar">{count > 0 && <button type="button" className="kk-cartbar" onClick={() => setSheet(true)}><ShoppingCart size={20} aria-hidden /> Ver ticket · {count}<span className="fx-spacer" /><b>{usd(total)}</b></button>}<div className="fx-input-wrap"><Search aria-hidden /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto" aria-label="Buscar producto" /></div>
          <div className="kk-chips" role="group" aria-label="Categoría">{cats.map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}</div></div>
        <ul className="kk-tiles">
          {shown.map((p) => <li key={p.id}><button type="button" className="kk-tile" disabled={!p.on || !open} onClick={() => set(p.id, 1)} aria-label={`${p.name}, ${usd(p.price)}${p.on ? "" : ", agotado"}`}>
            <small>{p.cat}</small><b>{p.name}</b><span>{p.on ? usd(p.price) : "Agotado"}</span>{cart[p.id] > 0 && <em>{cart[p.id]}</em>}</button></li>)}
        </ul>
        {shown.length === 0 && <p className="kk-empty fx-muted">Ningún producto coincide con la búsqueda.</p>}
      </section>
      <aside className="kk-side" aria-label="Ticket actual">{ticket}</aside>
      <Modal open={sheet} onClose={() => setSheet(false)} title="Ticket"><div className="kk-sheet">{ticket}</div></Modal>
      <Modal open={pay} onClose={() => setPay(false)} title={`Cobrar ${usd(total)}`} footer={<><Button variant="ghost" onClick={() => setPay(false)}>Cancelar</Button><Button disabled={method === "Efectivo" && !cashOk} onClick={charge}>{method === "Efectivo" ? "Registrar cobro" : "Cobrar con tarjeta"}</Button></>}>
        <div className="fx-stack">
          <div className="kk-chips" role="group" aria-label="Método de pago">{(["Efectivo", "Tarjeta"] as const).map((m) => <button key={m} type="button" aria-pressed={method === m} onClick={() => setMethod(m)}>{m === "Efectivo" ? <Banknote size={16} aria-hidden /> : <CreditCard size={16} aria-hidden />} {m}</button>)}</div>
          {method === "Efectivo" ? <>
            <Field label="Efectivo recibido" error={cash !== "" && !cashOk ? "Falta dinero para cubrir el total." : undefined}>{(id) => <Input id={id} inputMode="decimal" value={cash} onChange={(e) => setCash(e.target.value)} invalid={cash !== "" && !cashOk} />}</Field>
            <div className="kk-chips" role="group" aria-label="Billetes rápidos">{[total, 20, 50, 100].filter((v, i) => i === 0 || v >= total).map((v, i) => <button key={i} type="button" onClick={() => setCash(String(v))}>{i === 0 ? "Exacto" : usd(v)}</button>)}</div>
            <div className="kk-change" aria-live="polite"><span>Cambio</span><b>{cashOk ? usd(received - total) : "—"}</b></div></>
            : <p className="fx-muted">Acerca o inserta la tarjeta en el lector. Datos de ejemplo: no se procesa ningún pago real.</p>}
        </div>
      </Modal>
      <Modal open={!!done} onClose={() => setDone(null)} title="Cobro registrado" footer={<><Button variant="outline" onClick={() => { download(`recibo-${done!.n}.txt`, `Kiosko · recibo #${done!.n}\n${done!.items.map((i) => `${i.q} x ${i.name}  ${usd(i.q * i.price)}`).join("\n")}\nPropina ${usd(done!.tip)}\nTOTAL ${usd(done!.total)} (${done!.method})`, "text/plain;charset=utf-8"); toast("Recibo descargado"); }}><Download size={15} /> Recibo</Button><Button onClick={() => setDone(null)}>Nueva venta</Button></>}>
        {done && <div className="kk-receipt"><p className="fx-muted">Recibo #{done.n} · {done.time}</p>{done.items.map((i) => <div key={i.name}><span>{i.q} × {i.name}</span><span>{usd(i.q * i.price)}</span></div>)}<div><span>Propina</span><span>{usd(done.tip)}</span></div><div className="kk-grand"><b>Total ({done.method})</b><b>{usd(done.total)}</b></div></div>}
      </Modal>
    </div>
  );
}

function Turnos({ sales, open, setOpen, toast }: { sales: Sale[]; open: boolean; setOpen: (o: boolean) => void; toast: (t: string) => void }) {
  const [confirm, setConfirm] = useState(false), [counted, setCounted] = useState(""), [err, setErr] = useState(""), [closing, setClosing] = useState<{ expected: number; counted: number } | null>(null);
  const by = (m: Sale["method"]) => sales.filter((s) => s.method === m).reduce((a, s) => a + s.total, 0);
  const total = by("Efectivo") + by("Tarjeta"), tips = sales.reduce((a, s) => a + s.tip, 0), expected = FLOAT + by("Efectivo");
  const stats = [["Ventas", usd(total)], ["Tickets", String(sales.length)], ["Efectivo", usd(by("Efectivo"))], ["Tarjeta", usd(by("Tarjeta"))], ["Propinas", usd(tips)]];
  const close = () => { const c = Number(counted); if (counted.trim() === "" || !(c >= 0)) return setErr("Escribe el efectivo contado en caja."); setClosing({ expected, counted: c }); setOpen(false); setConfirm(false); setErr(""); toast("Turno cerrado"); };
  const csv = () => { download("turno.csv", toCsv([["Ticket", "Hora", "Método", "Total", "Propina"], ...sales.map((s) => [s.n, s.time, s.method, s.total.toFixed(2), s.tip.toFixed(2)])])); toast("Turno exportado"); };
  return (
    <div className="kk-page">
      <header className="kk-ph"><div><h1 className="fx-display">Turno de Marta</h1><p className="fx-muted">{open ? "Abierto desde las 07:55 con un fondo de " + usd(FLOAT) : "Turno cerrado"}</p></div><span className="fx-spacer" />
        <Badge tone={open ? "ok" : "neutral"} dot>{open ? "Abierto" : "Cerrado"}</Badge><Button variant="outline" onClick={csv} disabled={!sales.length}><Download size={15} /> CSV</Button>
        {open ? <Button onClick={() => { setCounted(""); setConfirm(true); }}>Cerrar turno</Button> : <Button onClick={() => { setOpen(true); setClosing(null); toast("Turno abierto"); }}>Abrir turno nuevo</Button>}</header>
      {closing && !open && <div className="kk-diff" role="status">Esperado en caja {usd(closing.expected)} · contado {usd(closing.counted)} · <b data-bad={closing.counted !== closing.expected}>{closing.counted === closing.expected ? "cuadra" : `diferencia ${usd(closing.counted - closing.expected)}`}</b></div>}
      <dl className="kk-stats">{stats.map(([l, v]) => <div key={l}><dt className="fx-label">{l}</dt><dd>{v}</dd></div>)}</dl>
      <div className="fx-table-wrap"><table className="fx-table"><thead><tr><th>Ticket</th><th>Hora</th><th>Artículos</th><th>Método</th><th className="kk-r">Total</th></tr></thead>
        <tbody>{[...sales].reverse().map((s) => <tr key={s.n}><td>#{s.n}</td><td>{s.time}</td><td className="kk-items">{s.items.map((i) => `${i.q} ${i.name}`).join(", ")}</td><td><Badge tone={s.method === "Efectivo" ? "ok" : "accent"}>{s.method}</Badge></td><td className="kk-r">{usd(s.total)}</td></tr>)}
          {sales.length === 0 && <tr><td colSpan={5} className="fx-muted kk-empty">Aún no hay ventas en este turno.</td></tr>}</tbody></table></div>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Cerrar turno" footer={<><Button variant="ghost" onClick={() => setConfirm(false)}>Cancelar</Button><Button onClick={close}>Confirmar cierre</Button></>}>
        <div className="fx-stack"><p className="fx-muted">Fondo {usd(FLOAT)} + ventas en efectivo {usd(by("Efectivo"))}. En caja debería haber <b>{usd(expected)}</b>.</p>
          <Field label="Efectivo contado" error={err}>{(id) => <Input id={id} inputMode="decimal" value={counted} invalid={!!err} onChange={(e) => setCounted(e.target.value)} />}</Field></div>
      </Modal>
    </div>
  );
}

function Catalogo({ prods, setProds, toast }: { prods: Prod[]; setProds: (p: Prod[]) => void; toast: (t: string) => void }) {
  const [edit, setEdit] = useState<Prod | null>(null), [d, setD] = useState({ name: "", price: "", cat: "Calientes" }), [err, setErr] = useState(""), [q, setQ] = useState("");
  const cats = useMemo(() => [...new Set(prods.map((p) => p.cat))], [prods]);
  const shown = prods.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
  const start = (p: Prod | null) => { const b = p ?? { id: `k${Date.now()}`, name: "", price: 0, cat: "Calientes", on: true }; setEdit(b); setD({ name: b.name, price: p ? String(b.price) : "", cat: b.cat }); setErr(""); };
  const save = () => {
    const price = Number(d.price); if (!d.name.trim()) return setErr("El producto necesita un nombre."); if (d.price.trim() === "" || !(price > 0)) return setErr("Escribe un precio mayor que cero.");
    const n = { ...edit!, name: d.name.trim(), price, cat: d.cat }; setProds(prods.some((p) => p.id === n.id) ? prods.map((p) => (p.id === n.id ? n : p)) : [...prods, n]); setEdit(null); toast("Producto guardado");
  };
  return (
    <div className="kk-page">
      <header className="kk-ph"><div><h1 className="fx-display">Catálogo</h1><p className="fx-muted">{prods.filter((p) => p.on).length} disponibles de {prods.length}</p></div><span className="fx-spacer" />
        <div className="fx-input-wrap kk-find"><Search aria-hidden /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar" aria-label="Buscar en el catálogo" /></div><Button onClick={() => start(null)}><Plus size={16} /> Nuevo producto</Button></header>
      <ul className="kk-rows">
        {shown.map((p) => <li key={p.id}><button type="button" className="kk-edit" onClick={() => start(p)} aria-label={`Editar ${p.name}`}><b>{p.name}</b><span className="fx-muted">{p.cat}</span><span className="kk-amt">{usd(p.price)}</span></button>
          <Switch checked={p.on} label={`Disponibilidad de ${p.name}`} onChange={(on) => { setProds(prods.map((x) => (x.id === p.id ? { ...x, on } : x))); toast(on ? `${p.name} disponible` : `${p.name} agotado`); }} /></li>)}
        {shown.length === 0 && <li className="kk-empty fx-muted">Ningún producto coincide.</li>}
      </ul>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={prods.some((p) => p.id === edit?.id) ? "Editar producto" : "Nuevo producto"} footer={<><Button variant="ghost" onClick={() => setEdit(null)}>Cancelar</Button><Button onClick={save}>Guardar</Button></>}>
        <div className="fx-stack"><Field label="Nombre">{(id) => <Input id={id} value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} />}</Field>
          <Field label="Precio (USD)">{(id) => <Input id={id} inputMode="decimal" value={d.price} onChange={(e) => setD({ ...d, price: e.target.value })} />}</Field>
          <Field label="Categoría">{(id) => <Select id={id} value={d.cat} onChange={(e) => setD({ ...d, cat: e.target.value })}>{cats.map((c) => <option key={c}>{c}</option>)}</Select>}</Field>
          {err && <p role="alert" className="fx-field__err">{err}</p>}</div>
      </Modal>
    </div>
  );
}
