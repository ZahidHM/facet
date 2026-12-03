import { useEffect, useMemo, useState } from "react";
import { Avatar, AreaChart, BarChart, Badge, Button, Donut, Input, Progress, Select, Stat, Tabs, Textarea, type Tone } from "@facet/react";
import { ArrowLeft, BarChart3, BookOpen, Check, LifeBuoy, Search, Send, UserRound, X } from "lucide-react";
import { useToasts } from "../kit";
import "./soporte.css";

type Pri = "urgente" | "alta" | "normal" | "baja";
type St = "abierto" | "pendiente" | "resuelto";
type Note = { k: "c" | "a" | "n"; who: string; text: string; time: string };
type Ticket = { id: string; subj: string; cust: string; pri: Pri; st: St; agent: string | null; due: number; ago: number; chan: string; msgs: Note[] };
const ME = "Zoe Vega", AGENTS = [ME, "Diego Salas", "Carla Núñez"], T0 = Date.now(), min = (n: number) => T0 + n * 60000;
const PRI: Record<Pri, [number, Tone]> = { urgente: [0, "bad"], alta: [1, "warn"], normal: [2, "accent"], baja: [3, "neutral"] };
const CUST: Record<string, { name: string; mail: string; org: string; plan: string; since: string; csat: string; tags: string[] }> = {
  c1: { name: "Marta Olvera", mail: "marta@tallerolvera.mx", org: "Taller Olvera", plan: "Pro", since: "mar 2022", csat: "4,6", tags: ["Facturación", "Cliente antiguo"] },
  c2: { name: "Héctor Baeza", mail: "hector@baeza.dev", org: "Baeza Labs", plan: "Equipo", since: "ene 2024", csat: "3,8", tags: ["API"] },
  c3: { name: "Lucía Ferrer", mail: "lucia@ferrer.es", org: "Ferrer Estudio", plan: "Gratis", since: "oct 2025", csat: "5,0", tags: ["Nuevo"] },
  c4: { name: "Tomás Quiroga", mail: "tomas@quiroga.co", org: "Quiroga & Co.", plan: "Pro", since: "jun 2023", csat: "4,1", tags: ["Facturación"] },
};
const n = (k: Note["k"], who: string, time: string, text: string): Note => ({ k, who, time, text });
const SEED: Ticket[] = [
  { id: "T-2041", subj: "Cobro duplicado en la factura de noviembre", cust: "c1", pri: "urgente", st: "abierto", agent: null, due: min(-25), ago: 190, chan: "Correo", msgs: [n("c", "Marta Olvera", "08:12", "Me cobraron dos veces el plan Pro este mes. Adjunto el extracto del banco. Necesito el reembolso cuanto antes, tengo el cierre contable esta semana.")] },
  { id: "T-2040", subj: "La API devuelve 429 con pocas peticiones", cust: "c2", pri: "alta", st: "abierto", agent: "Diego Salas", due: min(42), ago: 95, chan: "Chat", msgs: [n("c", "Héctor Baeza", "09:30", "Recibo 429 con apenas 20 peticiones por minuto. Mi plan debería permitir 120."), n("a", "Diego Salas", "09:41", "Hola Héctor, estoy revisando los límites de tu clave. ¿Me pasas el identificador de la petición fallida?"), n("n", "Diego Salas", "09:44", "La clave tiene el límite del plan anterior. Falta propagar el cambio.")] },
  { id: "T-2039", subj: "¿Cómo cambio el idioma de las notificaciones?", cust: "c3", pri: "baja", st: "abierto", agent: null, due: min(380), ago: 40, chan: "Formulario", msgs: [n("c", "Lucía Ferrer", "10:05", "Hola, me gustaría recibir los avisos en español pero me llegan en inglés.")] },
  { id: "T-2038", subj: "Factura sin los datos fiscales correctos", cust: "c4", pri: "normal", st: "pendiente", agent: ME, due: min(130), ago: 300, chan: "Correo", msgs: [n("c", "Tomás Quiroga", "ayer", "La factura F-2031 salió con la razón social anterior."), n("a", ME, "ayer", "Hola Tomás, ¿me confirmas la razón social y el RFC correctos para reemitirla?")] },
  { id: "T-2037", subj: "No puedo invitar a más personas a mi equipo", cust: "c2", pri: "alta", st: "abierto", agent: "Carla Núñez", due: min(-8), ago: 220, chan: "Chat", msgs: [n("c", "Héctor Baeza", "07:50", "El botón de invitar está desactivado desde ayer.")] },
  { id: "T-2036", subj: "Solicitud de exportación de datos", cust: "c1", pri: "normal", st: "resuelto", agent: ME, due: min(-600), ago: 1500, chan: "Correo", msgs: [n("c", "Marta Olvera", "ayer", "¿Pueden enviarme una exportación completa de mis proyectos?"), n("a", ME, "ayer", "Listo, te envié el archivo comprimido por correo seguro.")] },
];
const QUICK = [["Saludo", "Hola {n}, gracias por escribirnos. Ya estoy revisando tu caso."], ["Pedir datos", "¿Podrías compartirnos una captura o el identificador del error para avanzar?"], ["Reembolso", "Procesamos el reembolso hoy; verás el abono en 3 a 5 días hábiles."], ["Cierre", "Damos el caso por resuelto. Si algo sigue fallando, responde a este mensaje y lo reabrimos."]];
const ART = [
  { id: "a1", cat: "Primeros pasos", t: "Crear tu primer proyecto en cinco minutos", v: 1840, body: ["Desde el panel, elige Nuevo proyecto y selecciona una plantilla. Puedes cambiarla después sin perder contenido.", "Invita a tu equipo desde Ajustes, Miembros. Cada invitado recibe un correo con un enlace válido por 7 días."] },
  { id: "a2", cat: "Facturación", t: "Entender cómo se calcula tu factura mensual", v: 1320, body: ["Se cobra por asiento activo al inicio de cada ciclo. Los cambios de plan se prorratean por día.", "Si ves un cargo repetido, espera 48 horas: los bancos muestran a veces una retención temporal que se libera sola."] },
  { id: "a3", cat: "Facturación", t: "Actualizar la razón social y los datos fiscales", v: 760, body: ["Entra en Facturación, Datos fiscales y edita los campos. Las facturas ya emitidas no cambian: pide una reemisión a soporte.", "La reemisión tarda hasta un día hábil."] },
  { id: "a4", cat: "Cuenta", t: "Cambiar el idioma y las notificaciones", v: 910, body: ["En Preferencias, Idioma, elige el idioma de la interfaz y de los correos.", "Los avisos por correo se activan o desactivan por tipo en Preferencias, Notificaciones."] },
  { id: "a5", cat: "Integraciones", t: "Límites de la API y cómo evitar el error 429", v: 1105, body: ["El plan Equipo permite 120 peticiones por minuto por clave. Cuando se supera, la API responde 429 con la cabecera Retry-After.", "Reintenta con espera exponencial y agrupa las peticiones cuando sea posible."] },
  { id: "a6", cat: "Cuenta", t: "Exportar todos tus datos", v: 540, body: ["En Ajustes, Datos, pulsa Exportar. Recibirás un enlace seguro por correo en pocos minutos.", "El enlace caduca a las 24 horas."] },
];
const CATS = ["Todos", ...new Set(ART.map((a) => a.cat))];
const MET = { "7": { fr: [24, 21, 19, 22, 17, 16, 18], res: [31, 28, 35, 30, 26, 24, 29], kpi: ["18 min", "4 h 10 min", "4,5", 92] }, "30": { fr: [26, 24, 25, 22, 23, 21, 20, 19, 22, 21, 18, 18], res: [120, 118, 131, 122, 110, 104, 126, 119, 108, 112, 101, 99], kpi: ["22 min", "4 h 40 min", "4,3", 88] } } as const;
const fmt = (m: number) => { const a = Math.abs(Math.round(m)); return a >= 60 ? `${Math.floor(a / 60)} h ${a % 60} min` : `${a} min`; };
const sla = (t: Ticket, now: number): [string, Tone] => { if (t.st === "resuelto") return ["Resuelto", "ok"]; const m = (t.due - now) / 60000; return m < 0 ? [`Vencido hace ${fmt(m)}`, "bad"] : [`Vence en ${fmt(m)}`, m < 45 ? "warn" : "neutral"]; };

function Customer({ id, tickets, onOpen }: { id: string; tickets: Ticket[]; onOpen: (t: string) => void }) {
  const c = CUST[id], prev = tickets.filter((t) => t.cust === id);
  return (
    <div className="so-cust">
      <div className="so-cust__who"><Avatar name={c.name} size="lg" /><div><h3 className="fx-display">{c.name}</h3><span className="fx-muted">{c.org}</span></div></div>
      <dl><div><dt>Correo</dt><dd>{c.mail}</dd></div><div><dt>Plan</dt><dd>{c.plan}</dd></div><div><dt>Cliente desde</dt><dd>{c.since}</dd></div><div><dt>Satisfacción media</dt><dd>{c.csat} de 5</dd></div></dl>
      <div className="so-tags">{c.tags.map((t) => <Badge key={t}>{t}</Badge>)}</div>
      <h4 className="fx-label">Tickets de este cliente</h4>
      <ul>{prev.map((t) => <li key={t.id}><button type="button" onClick={() => onOpen(t.id)}><span>{t.subj}</span><small className="fx-muted">{t.id} · {t.st}</small></button></li>)}</ul>
    </div>
  );
}

function Queue({ tickets, setTickets, now, push }: { tickets: Ticket[]; setTickets: (f: (l: Ticket[]) => Ticket[]) => void; now: number; push: (s: string) => void }) {
  const [f, setF] = useState("abiertos"), [q, setQ] = useState(""), [sort, setSort] = useState("sla"), [sel, setSel] = useState<string | null>(null), [open, setOpen] = useState(false), [sheet, setSheet] = useState(false);
  const [mode, setMode] = useState<"a" | "n">("a"), [txt, setTxt] = useState(""), [err, setErr] = useState("");
  const late = (t: Ticket) => t.st !== "resuelto" && t.due < now;
  const FIL: [string, string, (t: Ticket) => boolean][] = [["abiertos", "Abiertos", (t) => t.st !== "resuelto"], ["mios", "Míos", (t) => t.agent === ME && t.st !== "resuelto"], ["libres", "Sin asignar", (t) => !t.agent && t.st !== "resuelto"], ["vencidos", "Vencidos", late], ["resueltos", "Resueltos", (t) => t.st === "resuelto"]];
  const list = useMemo(() => tickets.filter(FIL.find((x) => x[0] === f)![2]).filter((t) => (t.subj + t.id + CUST[t.cust].name).toLowerCase().includes(q.toLowerCase())).sort((a, b) => (sort === "sla" ? a.due - b.due : sort === "pri" ? PRI[a.pri][0] - PRI[b.pri][0] : a.ago - b.ago)), [tickets, f, q, sort, now]); // eslint-disable-line react-hooks/exhaustive-deps
  const t = tickets.find((x) => x.id === sel);
  const patch = (id: string, p: Partial<Ticket>, msg?: string) => { setTickets((l) => l.map((x) => (x.id === id ? { ...x, ...p } : x))); if (msg) push(msg); };
  const pick = (id: string) => { setSel(id); setOpen(true); setSheet(false); setErr(""); setTxt(""); };
  const send = () => {
    if (!t) return; if (txt.trim().length < 2) return setErr("Escribe un mensaje antes de enviar.");
    const note = n(mode, ME, "Ahora", txt.trim());
    setTickets((l) => l.map((x) => (x.id === t.id ? { ...x, msgs: [...x.msgs, note], st: mode === "a" ? "pendiente" : x.st, agent: x.agent ?? ME } : x)));
    push(mode === "a" ? `Respuesta enviada a ${CUST[t.cust].name}` : "Nota interna guardada"); setTxt(""); setErr("");
  };
  return (
    <div className="so-cola" data-open={open}>
      <section className="so-list" aria-label="Cola de tickets">
        <div className="so-list__top">
          <div className="fx-input-wrap"><Search aria-hidden /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por asunto, cliente o número" aria-label="Buscar tickets" /></div>
          <div className="so-chips" role="group" aria-label="Filtrar tickets">{FIL.map(([id, l, fn]) => <button key={id} type="button" aria-pressed={f === id} onClick={() => setF(id)}>{l} <small>{tickets.filter(fn).length}</small></button>)}</div>
          <label className="so-sort"><span className="fx-muted">Ordenar por</span><Select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar tickets"><option value="sla">Vencimiento del SLA</option><option value="pri">Prioridad</option><option value="rec">Más recientes</option></Select></label>
        </div>
        <ul>
          {list.length === 0 && <li className="so-none fx-muted">{q ? `Nada coincide con «${q}».` : "No hay tickets en esta vista."}</li>}
          {list.map((x) => { const [s, tone] = sla(x, now); return (
            <li key={x.id}><button type="button" className="so-row" data-on={sel === x.id} onClick={() => pick(x.id)}>
              <span className="so-row__top"><Badge tone={PRI[x.pri][1]} dot>{x.pri}</Badge><small className="fx-muted">{x.id} · {x.chan}</small></span>
              <b>{x.subj}</b>
              <span className="so-row__bot"><span className="fx-muted">{CUST[x.cust].name} · {x.agent ?? "Sin asignar"}</span><Badge tone={tone}>{s}</Badge></span>
            </button></li>); })}
        </ul>
      </section>
      <section className="so-ticket" aria-label="Ticket">
        {t ? (
          <>
            <header className="so-ticket__h">
              <Button className="so-back" variant="ghost" size="icon" aria-label="Volver a la cola" onClick={() => setOpen(false)}><ArrowLeft size={18} /></Button>
              <div className="so-ticket__t"><small className="fx-muted">{t.id} · {t.chan}</small><h2 className="fx-display">{t.subj}</h2></div>
              <Button className="so-sheetbtn" variant="outline" size="sm" onClick={() => setSheet(true)}><UserRound size={15} /> Cliente</Button>
            </header>
            <div className="so-actions">
              <label><span className="fx-muted">Estado</span><Select value={t.st} aria-label="Estado" onChange={(e) => patch(t.id, { st: e.target.value as St }, `Estado: ${e.target.value}`)}><option value="abierto">Abierto</option><option value="pendiente">Pendiente</option><option value="resuelto">Resuelto</option></Select></label>
              <label><span className="fx-muted">Asignado a</span><Select value={t.agent ?? ""} aria-label="Asignado a" onChange={(e) => patch(t.id, { agent: e.target.value || null }, e.target.value ? `Asignado a ${e.target.value}` : "Ticket sin asignar")}><option value="">Sin asignar</option>{AGENTS.map((a) => <option key={a}>{a}</option>)}</Select></label>
              <Badge tone={sla(t, now)[1]}>{sla(t, now)[0]}</Badge><span className="fx-spacer" />
              {t.agent !== ME && <Button variant="outline" size="sm" onClick={() => patch(t.id, { agent: ME }, "Ticket asignado a ti")}>Asignarme</Button>}
              {t.st !== "resuelto" ? <Button size="sm" onClick={() => patch(t.id, { st: "resuelto" }, `${t.id} resuelto`)}><Check size={15} /> Resolver</Button> : <Button size="sm" variant="outline" onClick={() => patch(t.id, { st: "abierto" }, `${t.id} reabierto`)}>Reabrir</Button>}
            </div>
            <ul className="so-thread" aria-label="Conversación">{t.msgs.map((m, i) => <li key={i} data-k={m.k}><Avatar name={m.who} size="sm" /><div><div className="so-msg__h"><b>{m.who}</b>{m.k === "n" && <Badge tone="warn">Nota interna</Badge>}<small className="fx-muted">{m.time}</small></div><p>{m.text}</p></div></li>)}</ul>
            <form className="so-reply" onSubmit={(e) => { e.preventDefault(); send(); }}>
              <div className="so-chips" role="group" aria-label="Tipo de mensaje"><button type="button" aria-pressed={mode === "a"} onClick={() => setMode("a")}>Responder al cliente</button><button type="button" aria-pressed={mode === "n"} onClick={() => setMode("n")}>Nota interna</button></div>
              <div className="so-quick" role="group" aria-label="Respuestas rápidas">{QUICK.map(([l, x]) => <button key={l} type="button" onClick={() => setTxt(x.replace("{n}", CUST[t.cust].name.split(" ")[0]))}>{l}</button>)}</div>
              <Textarea value={txt} aria-label={mode === "a" ? "Respuesta al cliente" : "Nota interna"} aria-invalid={!!err} placeholder={mode === "a" ? `Responder a ${CUST[t.cust].name}` : "Visible solo para el equipo"} onChange={(e) => { setTxt(e.target.value); setErr(""); }} />
              <div className="fx-row">{err && <small className="so-err" role="alert">{err}</small>}<span className="fx-spacer" /><Button type="submit"><Send size={15} /> {mode === "a" ? "Enviar respuesta" : "Guardar nota"}</Button></div>
            </form>
          </>
        ) : <div className="so-none fx-muted"><LifeBuoy size={28} aria-hidden /><p>Elige un ticket de la cola para atenderlo.</p></div>}
      </section>
      {t && <aside className="so-side" data-sheet={sheet} aria-label="Ficha del cliente">
        <div className="so-side__h"><b>Ficha del cliente</b><Button variant="ghost" size="icon" aria-label="Cerrar ficha" onClick={() => setSheet(false)}><X size={18} /></Button></div>
        <Customer id={t.cust} tickets={tickets} onOpen={pick} />
      </aside>}
      {sheet && <button type="button" className="so-scrim" aria-label="Cerrar ficha" onClick={() => setSheet(false)} />}
    </div>
  );
}

function Metrics({ tickets, now }: { tickets: Ticket[]; now: number }) {
  const [p, setP] = useState<"7" | "30">("7"), d = MET[p];
  const act = tickets.filter((t) => t.st !== "resuelto");
  return (
    <div className="so-page">
      <div className="so-page__h"><div><h1 className="fx-display">Métricas</h1><span className="fx-muted">Datos de ejemplo del equipo de soporte</span></div><Tabs variant="segmented" defaultId="7" onChange={(id) => setP(id as "7" | "30")} items={[{ id: "7", label: "7 días" }, { id: "30", label: "30 días" }]} /></div>
      <div className="so-kpis"><Stat label="Primera respuesta (mediana)" value={d.kpi[0]} delta={-8} /><Stat label="Tiempo de resolución" value={d.kpi[1]} delta={-3} /><Stat label="Satisfacción (CSAT)" value={`${d.kpi[2]} de 5`} delta={2} /><Stat label="Dentro del SLA" value={`${d.kpi[3]} %`} delta={1} /></div>
      <div className="so-charts">
        <div className="so-col">
          <section className="so-panel"><h2 className="fx-label">Primera respuesta, minutos por día</h2><AreaChart data={[...d.fr]} height={170} label="Minutos hasta la primera respuesta" /></section>
          <section className="so-panel"><h2 className="fx-label">Carga actual por agente</h2>
            {AGENTS.map((a) => { const m = act.filter((t) => t.agent === a); const v = m.filter((t) => t.due < now).length; return <div key={a} className="so-load"><span>{a}</span><small className="fx-muted">{m.length} activos · {v} vencidos</small><Progress value={Math.min(100, m.length * 25)} label={`Carga de ${a}`} /></div>; })}
            <div className="so-load"><span>Sin asignar</span><small className="fx-muted">{act.filter((t) => !t.agent).length} tickets</small></div></section>
        </div>
        <div className="so-col">
          <section className="so-panel"><h2 className="fx-label">Tickets resueltos por día</h2><BarChart data={d.res.slice(-7).map((v, i) => ({ label: ["L", "M", "X", "J", "V", "S", "D"][i], value: v }))} label="Tickets resueltos por día de la semana" /></section>
          <section className="so-panel"><h2 className="fx-label">Satisfacción</h2><div className="so-donut"><Donut value={Number(d.kpi[3]) - 4} label="Valoraciones positivas" size={110} /><p className="fx-muted">Valoraciones positivas de los tickets cerrados en el periodo.</p></div></section>
        </div>
      </div>
    </div>
  );
}

function Base({ push }: { push: (s: string) => void }) {
  const [q, setQ] = useState(""), [cat, setCat] = useState("Todos"), [sel, setSel] = useState<string | null>(null), [vote, setVote] = useState<Record<string, boolean>>({});
  const list = ART.filter((a) => (cat === "Todos" || a.cat === cat) && (a.t + a.body.join(" ")).toLowerCase().includes(q.toLowerCase()));
  const a = ART.find((x) => x.id === sel), rel = a ? ART.filter((x) => x.cat === a.cat && x.id !== a.id) : [];
  return (
    <div className="so-page so-kb">
      {a ? (
        <article>
          <nav aria-label="Ruta"><button type="button" className="so-link" onClick={() => setSel(null)}><ArrowLeft size={15} /> Base de conocimiento</button> <span className="fx-muted">/ {a.cat}</span></nav>
          <h1 className="fx-display">{a.t}</h1>
          {a.body.map((p, i) => <p key={i}>{p}</p>)}
          <div className="so-vote" role="group" aria-label="¿Te resultó útil?"><span>¿Te resultó útil?</span>{[true, false].map((v) => <Button key={String(v)} size="sm" variant={vote[a.id] === v ? "soft" : "outline"} aria-pressed={vote[a.id] === v} onClick={() => { setVote({ ...vote, [a.id]: v }); push(v ? "Gracias por tu valoración" : "Gracias, lo revisaremos"); }}>{v ? "Sí" : "No"}</Button>)}</div>
          <h2 className="fx-label">Artículos relacionados</h2>
          <ul className="so-arts">{rel.map((x) => <li key={x.id}><button type="button" onClick={() => setSel(x.id)}><b>{x.t}</b></button></li>)}{!rel.length && <li className="fx-muted">No hay más artículos en esta categoría.</li>}</ul>
        </article>
      ) : (
        <>
          <div className="so-page__h"><div><h1 className="fx-display">Base de conocimiento</h1><span className="fx-muted">{ART.length} artículos para el equipo y los clientes</span></div></div>
          <div className="fx-input-wrap"><Search aria-hidden /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar artículos" aria-label="Buscar artículos" /></div>
          <div className="so-chips" role="group" aria-label="Categorías">{CATS.map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}</div>
          <ul className="so-arts">{list.length === 0 && <li className="so-none fx-muted">Nada coincide con «{q}».</li>}{list.map((x) => <li key={x.id}><button type="button" onClick={() => setSel(x.id)}><b>{x.t}</b><span className="fx-muted">{x.body[0]}</span><small className="fx-muted">{x.cat} · {x.v.toLocaleString("es")} lecturas</small></button></li>)}</ul>
        </>
      )}
    </div>
  );
}

export function Soporte({ section, onSection }: { section: string; onSection: (s: string) => void }) {
  const { push, view } = useToasts();
  const [tickets, setTickets] = useState(SEED), [now, setNow] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(i); }, []);
  const sec = ["cola", "metricas", "base"].includes(section) ? section : "cola";
  const nav = [["cola", "Cola", LifeBuoy], ["metricas", "Métricas", BarChart3], ["base", "Base de conocimiento", BookOpen]] as const;
  const late = tickets.filter((t) => t.st !== "resuelto" && t.due < now).length;
  return (
    <div className="so" data-sec={sec}>
      <header className="so-top"><span className="so-brand">Mesa de ayuda</span>
        <nav aria-label="Secciones">{nav.map(([id, l]) => <button key={id} type="button" aria-current={sec === id ? "page" : undefined} onClick={() => onSection(id)}>{l}{id === "cola" && late > 0 && <Badge tone="bad">{late}</Badge>}</button>)}</nav>
        <span className="fx-spacer" /><Avatar name={ME} size="sm" online /></header>
      <main className="so-body">{sec === "cola" ? <Queue tickets={tickets} setTickets={setTickets} now={now} push={push} /> : sec === "metricas" ? <Metrics tickets={tickets} now={now} /> : <Base push={push} />}</main>
      <nav className="so-bar" aria-label="Secciones">{nav.map(([id, l, I]) => <button key={id} type="button" aria-current={sec === id ? "page" : undefined} onClick={() => onSection(id)}><I size={22} aria-hidden /><span>{id === "base" ? "Base" : l}</span>{id === "cola" && late > 0 && <i>{late}</i>}</button>)}</nav>
      {view}
    </div>
  );
}
