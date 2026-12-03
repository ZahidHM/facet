import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AreaChart, Avatar, Badge, BarChart, Button, Field, Input, Modal, Select, Tabs, type Tone } from "@facet/react";
import { ArrowDownUp, Banknote, ChevronLeft, ChevronRight, CreditCard, Download, Search, TrendingUp, Users, X } from "lucide-react";
import { download, toCsv, useToasts } from "../kit";
import "./cobalt.css";

type St = "cobrado" | "pendiente" | "reembolsado" | "fallido";
type Pay = { id: string; who: string; amount: number; refunded: number; base: St; method: string; date: string };
type Client = { name: string; email: string; plan: string; st: "Activo" | "Moroso" | "Inactivo" };
const CLIENTS: Client[] = [
  { name: "Ana Ruiz", email: "ana@ruizstudio.mx", plan: "Pro", st: "Activo" }, { name: "Luis Mora", email: "luis@moralabs.com", plan: "Equipo", st: "Activo" }, { name: "Sofía Paz", email: "sofia@pazyasociados.mx", plan: "Pro", st: "Activo" },
  { name: "Iván Cruz", email: "ivan@cruzlogistica.mx", plan: "Básico", st: "Moroso" }, { name: "Camila Ortega", email: "camila@ortega.design", plan: "Equipo", st: "Activo" }, { name: "Hugo Vera", email: "hugo@veraeditorial.com", plan: "Básico", st: "Inactivo" },
  { name: "Elena Ríos", email: "elena@riosbio.mx", plan: "Pro", st: "Moroso" }, { name: "Pablo Núñez", email: "pablo@nunezcafe.mx", plan: "Básico", st: "Activo" },
];
const PRICE: Record<string, number> = { Básico: 39, Pro: 129, Equipo: 480 };
const PAYS: Pay[] = Array.from({ length: 36 }, (_, i) => {
  const c = CLIENTS[(i * 5 + (i >> 2)) % CLIENTS.length], d = new Date(2026, 11, 2 - Math.floor(i * 0.83)), k = i % 9;
  const base: St = k === 4 ? "pendiente" : k === 7 ? "fallido" : k === 2 && i > 8 ? "reembolsado" : "cobrado", amount = PRICE[c.plan] + (i % 6 === 3 ? 18.5 : 0);
  return { id: `pay_${9040 - i}`, who: c.name, amount, refunded: base === "reembolsado" ? amount : 0, base, method: ["Visa 4242", "Mastercard 5512", "Amex 0005"][i % 3], date: d.toISOString().slice(0, 10) };
});
const LBL: Record<St, string> = { cobrado: "Cobrado", pendiente: "Pendiente", reembolsado: "Reembolsado", fallido: "Fallido" };
const TONE: Record<St, Tone> = { cobrado: "ok", pendiente: "warn", reembolsado: "neutral", fallido: "bad" };
const SUBS: Record<string, [string, string][]> = {
  pagos: [["todos", "Todos los pagos"], ["cobrado", "Cobrados"], ["pendiente", "Pendientes"], ["reembolsado", "Reembolsados"], ["fallido", "Fallidos"]],
  clientes: [["todos", "Todos"], ["Activo", "Activos"], ["Moroso", "Morosos"], ["Inactivo", "Inactivos"]],
  balance: [["resumen", "Resumen"], ["liquidaciones", "Liquidaciones"], ["retiros", "Retiros"]],
};
const NAV = [["pagos", "Pagos", CreditCard], ["clientes", "Clientes", Users], ["balance", "Balance", TrendingUp]] as const;
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const fd = (iso: string) => new Date(`${iso}T12:00`).toLocaleDateString("es-MX", { day: "2-digit", month: "short" });
const status = (p: Pay): St => (p.refunded >= p.amount ? "reembolsado" : p.base);
const PAYOUTS = [["po_3381", "2026-12-01", 4120.4, "En tránsito"], ["po_3340", "2026-11-24", 5388, "Pagada"], ["po_3302", "2026-11-17", 3976.5, "Pagada"], ["po_3259", "2026-11-10", 4710, "Pagada"]] as const;

function useWide(ref: React.RefObject<HTMLElement | null>) {
  const [w, setW] = useState(true);
  useEffect(() => { const el = ref.current; if (!el) return; const ro = new ResizeObserver(([e]) => setW(e.contentRect.width > 900)); ro.observe(el); return () => ro.disconnect(); }, [ref]);
  return w;
}

export function Cobalt({ section, onSection }: { section: string; onSection: (s: string) => void }) {
  const { push, view } = useToasts(), root = useRef<HTMLDivElement>(null), wide = useWide(root);
  const cur = NAV.find((n) => n[0] === section) ?? NAV[0], id = cur[0];
  const [subs, setSubs] = useState({ pagos: "todos", clientes: "todos", balance: "resumen" }), [pays, setPays] = useState(PAYS);
  const [outs, setOuts] = useState<[string, string, number, string][]>([["wd_118", "2026-11-28", 1500, "Completado"], ["wd_104", "2026-11-12", 800, "Completado"]]);
  const counts = (s: string) => id === "pagos" ? (s === "todos" ? pays.length : pays.filter((p) => status(p) === s).length) : id === "clientes" ? (s === "todos" ? CLIENTS.length : CLIENTS.filter((c) => c.st === s).length) : undefined;
  const sub = subs[id], setSub = (v: string) => setSubs({ ...subs, [id]: v });
  const available = 12480.5 - outs.slice(0, outs.length - 2).reduce((s, o) => s + o[2], 0);
  const props = { pays, setPays, sub, push, wide, available, outs, setOuts };
  return (
    <div className="cb" ref={root}>
      <aside className="cb-side" aria-label="Navegación"><div className="cb-side__in">
        <div className="cb-brand"><span aria-hidden>C</span>Cobalt</div>
        <nav className="cb-l1" aria-label="Secciones">{NAV.map(([k, l, Icon]) => <button key={k} type="button" aria-current={k === id ? "page" : undefined} onClick={() => onSection(k)}><Icon size={17} aria-hidden />{l}</button>)}</nav>
        <nav className="cb-l2" aria-label={`Submenú de ${cur[1]}`}><h2 className="fx-label">{cur[1]}</h2>
          {SUBS[id].map(([k, l]) => <button key={k} type="button" aria-current={k === sub ? "true" : undefined} onClick={() => setSub(k)}>{l}{counts(k) !== undefined && <small>{counts(k)}</small>}</button>)}</nav>
      </div></aside>
      <div className="cb-main">
        <header className="cb-top"><span className="cb-brand cb-brand--sm" aria-hidden>C</span><h1 className="cb-h1">{cur[1]}</h1><span className="fx-spacer" /><Badge tone="ok" dot>Modo producción</Badge><Avatar name="Zoe Vega" online /></header>
        <nav className="cb-chips" aria-label={`Submenú de ${cur[1]}`}>{SUBS[id].map(([k, l]) => <button key={k} type="button" aria-pressed={k === sub} onClick={() => setSub(k)}>{l}</button>)}</nav>
        {id === "pagos" && <Pagos key={sub} {...props} />}
        {id === "clientes" && <Clientes key={sub} {...props} />}
        {id === "balance" && <Balance key={sub} {...props} />}
      </div>
      <nav className="cb-tabbar" aria-label="Secciones">{NAV.map(([k, l, Icon]) => <button key={k} type="button" aria-current={k === id ? "page" : undefined} onClick={() => onSection(k)}><Icon size={21} aria-hidden />{l}</button>)}</nav>
      {view}
    </div>
  );
}
type P = { pays: Pay[]; setPays: (f: (p: Pay[]) => Pay[]) => void; sub: string; push: (t: string) => void; wide: boolean; available: number; outs: [string, string, number, string][]; setOuts: (f: (o: [string, string, number, string][]) => [string, string, number, string][]) => void };

function Sheet({ wide, open, onClose, title, children }: { wide: boolean; open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (wide) return open ? <aside className="cb-sheet" aria-label={title}><div className="fx-row"><h2 className="cb-h2">{title}</h2><span className="fx-spacer" /><Button size="icon" variant="ghost" aria-label="Cerrar detalle" onClick={onClose}><X size={16} /></Button></div>{children}</aside> : null;
  return <Modal open={open} onClose={onClose} title={title}>{children}</Modal>;
}

function Pagos({ pays, setPays, sub, push, wide }: P) {
  const [q, setQ] = useState(""), [sort, setSort] = useState<[string, 1 | -1]>(["date", -1]), [page, setPage] = useState(0), [sel, setSel] = useState<string | null>(null), [ref, setRef] = useState(false), [amt, setAmt] = useState(""), [err, setErr] = useState(""), [metric, setMetric] = useState("vol");
  const rows = useMemo(() => {
    const f = pays.filter((p) => (sub === "todos" || status(p) === sub) && `${p.who} ${p.id}`.toLowerCase().includes(q.trim().toLowerCase()));
    const v = (p: Pay) => (sort[0] === "amount" ? p.amount : sort[0] === "who" ? p.who : p.date + p.id);
    return f.sort((a, b) => (v(a) > v(b) ? 1 : -1) * sort[1]);
  }, [pays, sub, q, sort]);
  const pages = Math.max(1, Math.ceil(rows.length / 10)), pg = Math.min(page, pages - 1), p = pays.find((x) => x.id === sel);
  const days = Array.from({ length: 30 }, (_, i) => new Date(2026, 11, 2 - 29 + i).toISOString().slice(0, 10));
  const series = days.map((d) => rows.filter((r) => r.date === d && status(r) !== "fallido").reduce((s, r) => s + (metric === "vol" ? r.amount : 1), 0));
  const gross = rows.filter((r) => status(r) === "cobrado").reduce((s, r) => s + r.amount, 0), back = rows.reduce((s, r) => s + r.refunded, 0);
  const th = (k: string, l: string, cls = "") => <th className={cls} aria-sort={sort[0] === k ? (sort[1] === 1 ? "ascending" : "descending") : "none"}><button type="button" onClick={() => setSort([k, sort[0] === k ? (-sort[1] as 1 | -1) : k === "who" ? 1 : -1])}>{l}<ArrowDownUp size={12} aria-hidden /></button></th>;
  const exp = () => { download("pagos.csv", toCsv([["ID", "Cliente", "Importe", "Reembolsado", "Estado", "Método", "Fecha"], ...rows.map((r) => [r.id, r.who, r.amount, r.refunded, LBL[status(r)], r.method, r.date])])); push(`Descargado pagos.csv (${rows.length} filas)`); };
  const doRefund = () => {
    const n = Number(amt.replace(",", ".")), left = p!.amount - p!.refunded;
    if (!Number.isFinite(n) || n <= 0) return setErr("Escribe un importe mayor que cero.");
    if (n > left + 1e-9) return setErr(`El máximo reembolsable es ${usd(left)}.`);
    setPays((a) => a.map((x) => (x.id === p!.id ? { ...x, refunded: x.refunded + n } : x))); setRef(false); push(`Reembolso de ${usd(n)} a ${p!.who}`);
  };
  return (
    <div className={`cb-body${sel ? " cb-body--open" : ""}`}>
      <div className="cb-work">
        <dl className="cb-kpis"><div><dt>Volumen bruto</dt><dd>{usd(gross)}</dd></div><div><dt>Pagos</dt><dd>{rows.length}</dd></div><div><dt>Reembolsado</dt><dd>{usd(back)}</dd></div></dl>
        <Tabs variant="line" onChange={setMetric} items={[{ id: "vol", label: "Volumen diario" }, { id: "n", label: "Número de cobros" }]} />
        <AreaChart data={series} height={130} label={metric === "vol" ? "Volumen diario de los últimos 30 días" : "Cobros diarios de los últimos 30 días"} />
        <div className="cb-bar"><div className="fx-input-wrap"><Search aria-hidden /><Input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Buscar cliente o ID…" aria-label="Buscar pagos" /></div><Button variant="outline" onClick={exp}><Download size={15} /> Exportar CSV</Button></div>
        <div className="fx-table-wrap"><table className="cb-t"><thead><tr>{th("who", "Cliente")}{th("amount", "Importe", "fx-num")}<th>Estado</th><th className="cb-hide">Método</th>{th("date", "Fecha", "cb-hide")}</tr></thead>
          <tbody>{rows.slice(pg * 10, pg * 10 + 10).map((r) => (
            <tr key={r.id} data-on={r.id === sel}><td><button type="button" className="cb-link" onClick={() => { setSel(r.id); }} aria-label={`Ver pago ${r.id} de ${r.who}`}><b>{r.who}</b><small className="fx-muted">{r.id}</small></button></td>
              <td className="fx-num">{usd(r.amount)}</td><td><Badge tone={TONE[status(r)]} dot>{r.refunded > 0 && r.refunded < r.amount ? "Reembolso parcial" : LBL[status(r)]}</Badge></td><td className="cb-hide">{r.method}</td><td className="cb-hide">{fd(r.date)}</td></tr>))}
            {!rows.length && <tr><td colSpan={5} className="cb-empty fx-muted">Ningún pago coincide. <Button size="sm" variant="soft" onClick={() => setQ("")}>Limpiar búsqueda</Button></td></tr>}</tbody></table></div>
        <div className="cb-pager"><span className="fx-muted">{rows.length ? `${pg * 10 + 1}–${Math.min(rows.length, pg * 10 + 10)} de ${rows.length}` : "0 resultados"}</span><span className="fx-spacer" />
          <Button size="icon" variant="outline" aria-label="Página anterior" disabled={pg === 0} onClick={() => setPage(pg - 1)}><ChevronLeft size={16} /></Button><Button size="icon" variant="outline" aria-label="Página siguiente" disabled={pg >= pages - 1} onClick={() => setPage(pg + 1)}><ChevronRight size={16} /></Button></div>
      </div>
      <Sheet wide={wide} open={!!p} onClose={() => setSel(null)} title={p ? `Pago ${p.id}` : ""}>{p && (
        <div className="cb-detail"><div className="cb-big">{usd(p.amount)} <Badge tone={TONE[status(p)]} dot>{LBL[status(p)]}</Badge></div>
          <dl className="cb-dl"><dt>Cliente</dt><dd>{p.who}</dd><dt>Método</dt><dd>{p.method}</dd><dt>Fecha</dt><dd>{fd(p.date)} 2026</dd><dt>Reembolsado</dt><dd>{usd(p.refunded)}</dd></dl>
          <ol className="cb-time"><li>Pago creado</li><li>{p.base === "fallido" ? "Rechazado por el banco" : p.base === "pendiente" ? "Esperando confirmación" : "Cobro confirmado"}</li>{p.refunded > 0 && <li>Reembolsado {usd(p.refunded)}</li>}</ol>
          <Button disabled={p.base !== "cobrado" || p.refunded >= p.amount} onClick={() => { setAmt(String(p.amount - p.refunded)); setErr(""); setRef(true); }}>Reembolsar</Button>
          <Button variant="outline" onClick={() => { download(`${p.id}.csv`, toCsv([["ID", "Cliente", "Importe", "Fecha"], [p.id, p.who, p.amount, p.date]])); push(`Recibo ${p.id} descargado`); }}>Descargar recibo</Button></div>)}</Sheet>
      <Modal open={ref} onClose={() => setRef(false)} title="Confirmar reembolso" footer={<><Button variant="ghost" onClick={() => setRef(false)}>Cancelar</Button><Button variant="danger" onClick={doRefund}>Reembolsar</Button></>}>
        <form noValidate onSubmit={(e) => { e.preventDefault(); doRefund(); }}><Field label={`Importe a devolver a ${p?.who ?? ""}`} hint="Puedes devolver el total o una parte." error={err}>{(id) => <Input id={id} inputMode="decimal" value={amt} invalid={!!err} onChange={(e) => { setAmt(e.target.value); setErr(""); }} />}</Field></form>
      </Modal>
    </div>
  );
}

function Clientes({ pays, sub, wide }: P) {
  const [q, setQ] = useState(""), [by, setBy] = useState("spend"), [sel, setSel] = useState<string | null>(null), [view, setView] = useState("dir");
  const spend = (n: string) => pays.filter((p) => p.who === n && status(p) !== "fallido" && status(p) !== "pendiente").reduce((s, p) => s + p.amount - p.refunded, 0);
  const rows = CLIENTS.filter((c) => (sub === "todos" || c.st === sub) && `${c.name} ${c.email}`.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => (by === "spend" ? spend(b.name) - spend(a.name) : a.name.localeCompare(b.name, "es")));
  const c = CLIENTS.find((x) => x.name === sel), plans = Object.keys(PRICE).map((l) => ({ label: l, value: CLIENTS.filter((x) => x.plan === l).reduce((s, x) => s + spend(x.name), 0) }));
  return (
    <div className={`cb-body${sel ? " cb-body--open" : ""}`}>
      <div className="cb-work">
        <Tabs variant="line" onChange={setView} items={[{ id: "dir", label: "Directorio" }, { id: "plan", label: "Gasto por plan" }]} />
        {view === "plan" ? <BarChart data={plans} height={150} label="Gasto acumulado por plan" /> : <>
          <div className="cb-bar"><div className="fx-input-wrap"><Search aria-hidden /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar nombre o correo…" aria-label="Buscar clientes" /></div><Select value={by} onChange={(e) => setBy(e.target.value)} aria-label="Ordenar clientes"><option value="spend">Mayor gasto</option><option value="name">Nombre A-Z</option></Select></div>
          <div className="fx-table-wrap"><table className="cb-t"><thead><tr><th>Cliente</th><th>Plan</th><th>Estado</th><th className="fx-num">Gasto neto</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.name} data-on={r.name === sel}><td><button type="button" className="cb-link" onClick={() => setSel(r.name)} aria-label={`Ver cliente ${r.name}`}><b>{r.name}</b><small className="fx-muted">{r.email}</small></button></td><td>{r.plan}</td><td><Badge tone={r.st === "Activo" ? "ok" : r.st === "Moroso" ? "bad" : "neutral"} dot>{r.st}</Badge></td><td className="fx-num">{usd(spend(r.name))}</td></tr>)}
              {!rows.length && <tr><td colSpan={4} className="cb-empty fx-muted">No hay clientes con ese filtro.</td></tr>}</tbody></table></div></>}
      </div>
      <Sheet wide={wide} open={!!c} onClose={() => setSel(null)} title={c?.name ?? ""}>{c && (
        <div className="cb-detail"><dl className="cb-dl"><dt>Correo</dt><dd>{c.email}</dd><dt>Plan</dt><dd>{c.plan} · {usd(PRICE[c.plan])}/mes</dd><dt>Gasto neto</dt><dd>{usd(spend(c.name))}</dd></dl>
          <h3 className="fx-label">Últimos pagos</h3><ul className="cb-mini">{pays.filter((p) => p.who === c.name).slice(0, 4).map((p) => <li key={p.id}><span>{fd(p.date)}</span><span className="fx-spacer" /><Badge tone={TONE[status(p)]}>{LBL[status(p)]}</Badge><b>{usd(p.amount)}</b></li>)}</ul></div>)}</Sheet>
    </div>
  );
}

function Balance({ pays, sub, push, available, outs, setOuts }: P) {
  const [open, setOpen] = useState(false), [amt, setAmt] = useState(""), [acc, setAcc] = useState("BBVA •••• 0192"), [err, setErr] = useState("");
  const pending = pays.filter((p) => status(p) === "pendiente").reduce((s, p) => s + p.amount, 0);
  let run = 0; const curve = Array.from({ length: 30 }, (_, i) => { const d = new Date(2026, 11, 2 - 29 + i).toISOString().slice(0, 10); run += pays.filter((p) => p.date === d && status(p) === "cobrado").reduce((s, p) => s + p.amount, 0); return run; });
  const submit = () => {
    const n = Number(amt.replace(",", "."));
    if (!Number.isFinite(n) || n < 10) return setErr("El retiro mínimo es de $10.00.");
    if (n > available) return setErr(`Solo tienes ${usd(available)} disponibles.`);
    setOuts((o) => [[`wd_${119 + o.length}`, "2026-12-02", n, "En proceso"], ...o]); setOpen(false); setAmt(""); push(`Retiro de ${usd(n)} solicitado a ${acc}`);
  };
  const tbl = (head: string[], body: (string | number)[][]) => <div className="fx-table-wrap"><table className="cb-t"><thead><tr>{head.map((h, i) => <th key={h} className={i === head.length - 2 ? "fx-num" : ""}>{h}</th>)}</tr></thead><tbody>{body.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} className={i === r.length - 2 ? "fx-num" : ""}>{typeof c === "number" ? usd(c) : i === 1 ? fd(String(c)) : c}</td>)}</tr>)}</tbody></table></div>;
  return (
    <div className="cb-body"><div className="cb-work">
      <div className="cb-balance"><dl className="cb-kpis"><div><dt>Disponible</dt><dd className="cb-xl">{usd(available)}</dd></div><div><dt>Pendiente</dt><dd>{usd(pending)}</dd></div><div><dt>Próxima liquidación</dt><dd>8 dic</dd></div></dl><Button onClick={() => { setErr(""); setOpen(true); }}><Banknote size={16} /> Retirar fondos</Button></div>
      {sub === "resumen" && <><h2 className="cb-h2">Cobros acumulados, últimos 30 días</h2><AreaChart data={curve} height={160} label="Cobros acumulados en 30 días" /></>}
      {sub === "liquidaciones" && tbl(["ID", "Fecha", "Importe", "Estado"], PAYOUTS.map((r) => [...r]))}
      {sub === "retiros" && (outs.length ? tbl(["ID", "Fecha", "Importe", "Estado"], outs) : <p className="cb-empty fx-muted">Aún no hay retiros.</p>)}
      <Modal open={open} onClose={() => setOpen(false)} title="Retirar fondos" footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button><Button onClick={submit}>Solicitar retiro</Button></>}>
        <form className="fx-stack" noValidate onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <Field label="Importe (USD)" hint={`Disponible: ${usd(available)}`} error={err}>{(id) => <Input id={id} inputMode="decimal" value={amt} invalid={!!err} onChange={(e) => { setAmt(e.target.value); setErr(""); }} placeholder="0.00" />}</Field>
          <Field label="Cuenta de destino">{(id) => <Select id={id} value={acc} onChange={(e) => setAcc(e.target.value)}><option>BBVA •••• 0192</option><option>Santander •••• 7741</option></Select>}</Field>
        </form>
      </Modal>
    </div></div>
  );
}
