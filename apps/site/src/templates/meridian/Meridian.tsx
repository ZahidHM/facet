import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AreaChart, Avatar, Badge, Button, Field, Input, Modal, Progress, Select, Switch } from "@facet/react";
import { Blocks, Cloud, CornerDownLeft, CreditCard, Database, Download, GitBranch, LayoutDashboard, Mail, MessageSquare, Plug, Rocket, Search, Users, X, type LucideIcon } from "lucide-react";
import { download, toCsv, useToasts } from "../kit";
import "./meridian.css";

type Role = "Propietario" | "Admin" | "Editor" | "Lector";
type Member = { id: string; name: string; email: string; role: Role; pending?: boolean };
type Log = [string, string][];
type Cmd = { g: string; l: string; run: () => void };
const ROLES: Role[] = ["Admin", "Editor", "Lector"];
const TEAM: Member[] = [
  { id: "m1", name: "Zoe Vega", email: "zoe@meridian.dev", role: "Propietario" }, { id: "m2", name: "Mateo Rivas", email: "mateo@meridian.dev", role: "Admin" },
  { id: "m3", name: "Renata Fuentes", email: "renata@meridian.dev", role: "Editor" }, { id: "m4", name: "Diego Salas", email: "diego@meridian.dev", role: "Editor" },
  { id: "m5", name: "Valeria Núñez", email: "valeria@meridian.dev", role: "Lector" }, { id: "m6", name: "Joaquín Peña", email: "joaquin@clientes.mx", role: "Lector", pending: true },
];
type App = { id: string; name: string; desc: string; Icon: LucideIcon; on: boolean; busy?: boolean };
const APPS: App[] = [
  { id: "git", name: "GitHub", desc: "Despliegues por rama y comentarios en PR.", Icon: GitBranch, on: true }, { id: "slack", name: "Slack", desc: "Avisos de despliegue y alertas en canales.", Icon: MessageSquare, on: true },
  { id: "stripe", name: "Stripe", desc: "Facturación por uso y eventos de pago.", Icon: CreditCard, on: false }, { id: "pg", name: "PostgreSQL", desc: "Réplica de lectura y migraciones.", Icon: Database, on: true },
  { id: "s3", name: "Almacén de objetos", desc: "Artefactos de compilación y respaldos.", Icon: Cloud, on: false }, { id: "mail", name: "Correo transaccional", desc: "Plantillas y registros de entrega.", Icon: Mail, on: false },
];
const DEPLOYS = [["main · 9f3a1c2", "Producción"], ["feat/pagos · 41be7d0", "Vista previa"], ["fix/cache · c80d5e1", "Vista previa"]];
const NAV = [["panel", "Panel", LayoutDashboard], ["equipo", "Equipo", Users], ["integraciones", "Integraciones", Blocks]] as const;
const hhmm = () => new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
const wiggle = (v: number, lo: number, hi: number, k: number) => Math.min(hi, Math.max(lo, Math.round(v + (Math.random() - 0.5) * k)));

export function Meridian({ section, onSection }: { section: string; onSection: (s: string) => void }) {
  const { push, view } = useToasts();
  const cur = NAV.find((n) => n[0] === section) ?? NAV[0];
  const [pal, setPal] = useState(false), [invite, setInvite] = useState(false), [live, setLive] = useState(true);
  const [team, setTeam] = useState(TEAM), [apps, setApps] = useState(APPS), [log, setLog] = useState<Log>([["Despliegue de main listo", "08:52"], ["Zoe Vega inició sesión", "08:40"]]);
  const [rps, setRps] = useState(() => Array.from({ length: 24 }, (_, i) => 1200 + Math.round(Math.sin(i / 3) * 220 + i * 8))), [p95, setP95] = useState(184), [errs, setErrs] = useState([2, 3, 2, 4, 3, 2, 2, 3, 5, 3, 2, 3]);
  const [dep, setDep] = useState<Record<string, string>>({});
  const note = (t: string) => setLog((l) => [[t, hhmm()] as [string, string], ...l].slice(0, 6));
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => { setRps((r) => [...r.slice(1), wiggle(r[r.length - 1], 800, 1900, 240)]); setP95((v) => wiggle(v, 120, 290, 30)); setErrs((e) => [...e.slice(1), wiggle(e[e.length - 1], 1, 9, 3)]); }, 1800);
    return () => clearInterval(id);
  }, [live]);
  useEffect(() => {
    const k = (e: globalThis.KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPal(true); } };
    document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k);
  }, []);
  const redeploy = (name: string) => { setDep((d) => ({ ...d, [name]: "Compilando" })); setTimeout(() => { setDep((d) => ({ ...d, [name]: "Listo" })); note(`Despliegue de ${name.split(" · ")[0]} listo`); push("Despliegue listo"); }, 1600); };
  const exportTeam = () => { download("equipo.csv", toCsv([["Nombre", "Correo", "Rol", "Estado"], ...team.map((m) => [m.name, m.email, m.role, m.pending ? "Invitado" : "Activo"])])); push("Descargado equipo.csv"); };
  const cmds: Cmd[] = [
    ...NAV.map((n) => ({ g: "Ir a", l: n[1], run: () => onSection(n[0]) })),
    { g: "Acciones", l: "Invitar miembro", run: () => { onSection("equipo"); setInvite(true); } }, { g: "Acciones", l: live ? "Pausar métricas en vivo" : "Reanudar métricas en vivo", run: () => setLive(!live) },
    { g: "Acciones", l: "Exportar equipo a CSV", run: exportTeam }, { g: "Acciones", l: "Redesplegar producción", run: () => { onSection("panel"); redeploy(DEPLOYS[0][0]); } },
    ...apps.map((a) => ({ g: "Integraciones", l: `${a.on ? "Abrir" : "Conectar"} ${a.name}`, run: () => onSection("integraciones") })),
  ];
  return (
    <div className="mr">
      <nav className="mr-rail" aria-label="Secciones"><div className="mr-rail__in">
        <span className="mr-logo" aria-hidden>M</span>
        {NAV.map(([id, l, Icon]) => <button key={id} type="button" className="mr-nav" aria-current={id === cur[0] ? "page" : undefined} onClick={() => onSection(id)} title={l} aria-label={l}><Icon size={19} aria-hidden /><span>{l}</span></button>)}
        <button type="button" className="mr-nav mr-nav--find" onClick={() => setPal(true)} title="Buscar (Ctrl K)" aria-label="Buscar"><Search size={19} aria-hidden /><span>Buscar</span></button>
      </div></nav>
      <div className="mr-main">
        <header className="mr-top"><h1 className="mr-h1">{cur[1]}</h1><span className="fx-spacer" />
          <button type="button" className="mr-find" onClick={() => setPal(true)} aria-label="Buscar o ir a"><Search size={15} aria-hidden /><span>Buscar o ir a…</span><kbd>Ctrl K</kbd></button>
          <Avatar name="Zoe Vega" online /></header>
        <main className="mr-body">
          {cur[0] === "panel" && <Panel {...{ live, setLive, rps, p95, errs, log, dep, redeploy }} />}
          {cur[0] === "equipo" && <Equipo {...{ team, setTeam, setInvite, exportTeam, push, note }} />}
          {cur[0] === "integraciones" && <Integraciones {...{ apps, setApps, push, note }} />}
        </main>
      </div>
      <Palette open={pal} onClose={() => setPal(false)} cmds={cmds} />
      <Invite open={invite} onClose={() => setInvite(false)} team={team} onAdd={(m) => { setTeam((t) => [...t, m]); note(`Invitación enviada a ${m.email}`); push(`Invitación enviada a ${m.email}`); }} />
      {view}
    </div>
  );
}

function Palette({ open, onClose, cmds }: { open: boolean; onClose: () => void; cmds: Cmd[] }) {
  const [q, setQ] = useState(""), [i, setI] = useState(0);
  useEffect(() => { if (open) { setQ(""); setI(0); } }, [open]);
  const list = cmds.filter((c) => `${c.g} ${c.l}`.toLowerCase().includes(q.trim().toLowerCase()));
  const go = (c?: Cmd) => { if (!c) return; onClose(); c.run(); };
  const key = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setI((v) => (list.length ? (v + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length : 0)); }
    if (e.key === "Enter") go(list[i]);
  };
  return (
    <Modal open={open} onClose={onClose} title="Paleta de comandos">
      <div className="mr-pal" onKeyDown={key}>
        <div className="fx-input-wrap"><Search aria-hidden /><Input value={q} onChange={(e) => { setQ(e.target.value); setI(0); }} placeholder="Escribe un comando o pantalla…" aria-label="Buscar comando" role="combobox" aria-expanded aria-controls="mr-pal-list" /></div>
        <ul id="mr-pal-list" role="listbox" aria-label="Comandos" className="mr-pal__list">
          {list.map((c, n) => <li key={c.g + c.l} role="option" aria-selected={n === i}><button type="button" tabIndex={-1} data-on={n === i} onMouseMove={() => setI(n)} onClick={() => go(c)}><span className="fx-muted">{c.g}</span>{c.l}{n === i && <CornerDownLeft size={14} aria-hidden />}</button></li>)}
          {!list.length && <li className="mr-empty fx-muted">Sin resultados para «{q}».</li>}
        </ul>
      </div>
    </Modal>
  );
}

function Tile({ cls, title, aside, children }: { cls: string; title: string; aside?: ReactNode; children: ReactNode }) {
  return <section className={`mr-tile ${cls}`} aria-label={title}><div className="fx-row"><h2 className="mr-tile__h">{title}</h2><span className="fx-spacer" />{aside}</div>{children}</section>;
}

function Panel({ live, setLive, rps, p95, errs, log, dep, redeploy }: { live: boolean; setLive: (v: boolean) => void; rps: number[]; p95: number; errs: number[]; log: Log; dep: Record<string, string>; redeploy: (n: string) => void }) {
  const last = rps[rps.length - 1], err = errs[errs.length - 1], max = Math.max(...errs);
  return (
    <div className="mr-bento">
      <Tile cls="mr-t-big" title="Solicitudes por segundo" aside={<Switch checked={live} onChange={setLive} label="En vivo" />}>
        <div className="mr-num">{last.toLocaleString("es-MX")}<small>req/s</small></div>
        <AreaChart data={rps} height={170} label={`Solicitudes por segundo, últimas ${rps.length} lecturas`} />
      </Tile>
      <Tile cls="mr-t-lat" title="Latencia p95" aside={<Badge tone={p95 < 250 ? "ok" : "warn"} dot>{p95 < 250 ? "Dentro del SLO" : "Cerca del límite"}</Badge>}>
        <div className="mr-num">{p95}<small>ms</small></div><Progress value={Math.round((p95 / 300) * 100)} label={`Latencia p95 ${p95} de 300 ms`} />
      </Tile>
      <Tile cls="mr-t-err" title="Errores 5xx" aside={<span className="fx-muted">{err} por minuto</span>}>
        <div className="mr-bars" role="img" aria-label={`Errores por minuto, último ${err}`}>{errs.map((e, i) => <i key={i} style={{ height: `${(e / max) * 100}%` }} data-last={i === errs.length - 1} />)}</div>
      </Tile>
      <Tile cls="mr-t-use" title="Uso del plan Equipo este mes">
        <div className="mr-use">{[["Ancho de banda", 640, 1000, "GB"], ["Compilaciones", 1180, 3000, "min"], ["Funciones invocadas", 7.4, 10, "M"]].map(([l, v, m, u]) => <div key={l as string}><span className="fx-row"><span>{l}</span><span className="fx-spacer" /><b>{v} / {m} {u}</b></span><Progress value={Math.round(((v as number) / (m as number)) * 100)} label={`${l}: ${v} de ${m} ${u}`} /></div>)}</div>
      </Tile>
      <Tile cls="mr-t-dep" title="Despliegues">
        <ul className="mr-rows">{DEPLOYS.map(([n, env]) => { const s = dep[n]; return (
          <li key={n}><Rocket size={16} aria-hidden /><span className="mr-rows__t"><b>{n}</b><small className="fx-muted">{env}</small></span>
            {s && <Badge tone={s === "Listo" ? "ok" : "warn"} dot>{s}</Badge>}
            <Button size="sm" variant="outline" loading={s === "Compilando"} onClick={() => redeploy(n)} aria-label={`Redesplegar ${n}`}>Redesplegar</Button></li>); })}</ul>
      </Tile>
      <Tile cls="mr-t-log" title="Actividad reciente">
        <ol className="mr-rows">{log.map(([t, h], i) => <li key={t + h + i}><span className="mr-rows__t">{t}</span><time className="fx-muted">{h}</time></li>)}</ol>
      </Tile>
    </div>
  );
}

function Equipo({ team, setTeam, setInvite, exportTeam, push, note }: { team: Member[]; setTeam: (f: (t: Member[]) => Member[]) => void; setInvite: (v: boolean) => void; exportTeam: () => void; push: (t: string) => void; note: (t: string) => void }) {
  const [q, setQ] = useState(""), [role, setRole] = useState("todos"), [del, setDel] = useState<Member | null>(null);
  const rows = useMemo(() => team.filter((m) => (role === "todos" || m.role === role) && `${m.name} ${m.email}`.toLowerCase().includes(q.trim().toLowerCase())), [team, q, role]);
  return (
    <>
      <div className="mr-bar">
        <div className="fx-input-wrap mr-grow"><Search aria-hidden /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar miembros…" aria-label="Buscar miembros" /></div>
        <Select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Filtrar por rol"><option value="todos">Todos los roles</option>{["Propietario", ...ROLES].map((r) => <option key={r}>{r}</option>)}</Select>
        <Button variant="outline" onClick={exportTeam}><Download size={15} /> CSV</Button><Button onClick={() => setInvite(true)}>Invitar</Button>
      </div>
      <p className="fx-muted mr-count">{rows.length} de {team.length} miembros · {team.filter((m) => m.pending).length} pendientes de aceptar</p>
      <ul className="mr-list">
        {rows.map((m) => (
          <li key={m.id}><Avatar name={m.name} /><span className="mr-rows__t"><b>{m.name}</b><small className="fx-muted">{m.email}</small></span>
            {m.pending && <Badge tone="warn" dot>Pendiente</Badge>}
            {m.role === "Propietario" ? <Badge tone="accent">Propietario</Badge>
              : <Select value={m.role} aria-label={`Rol de ${m.name}`} onChange={(e) => { setTeam((t) => t.map((x) => x.id === m.id ? { ...x, role: e.target.value as Role } : x)); push(`${m.name}: ahora es ${e.target.value}`); }}>{ROLES.map((r) => <option key={r}>{r}</option>)}</Select>}
            {m.role !== "Propietario" && <Button size="icon" variant="ghost" aria-label={`Quitar a ${m.name}`} onClick={() => setDel(m)}><X size={16} /></Button>}</li>))}
        {!rows.length && <li className="mr-empty fx-muted">Nadie coincide con ese filtro. <Button size="sm" variant="soft" onClick={() => { setQ(""); setRole("todos"); }}>Limpiar filtros</Button></li>}
      </ul>
      <Modal open={!!del} onClose={() => setDel(null)} title="Quitar del equipo" footer={<><Button variant="ghost" onClick={() => setDel(null)}>Cancelar</Button><Button variant="danger" onClick={() => { setTeam((t) => t.filter((x) => x.id !== del!.id)); note(`${del!.name} salió del equipo`); push(`${del!.name} fue quitado`); setDel(null); }}>Quitar</Button></>}>
        <p>{del?.name} perderá el acceso a todos los proyectos. Puedes volver a invitarle cuando quieras.</p>
      </Modal>
    </>
  );
}

function Invite({ open, onClose, team, onAdd }: { open: boolean; onClose: () => void; team: Member[]; onAdd: (m: Member) => void }) {
  const [email, setEmail] = useState(""), [role, setRole] = useState<Role>("Editor"), [err, setErr] = useState(""), ref = useRef(0);
  useEffect(() => { if (open) { setEmail(""); setErr(""); setRole("Editor"); } }, [open]);
  const submit = () => {
    const e = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) return setErr("Escribe un correo válido, por ejemplo nombre@empresa.com.");
    if (team.some((m) => m.email === e)) return setErr("Esa persona ya está en el equipo.");
    onAdd({ id: `n${++ref.current}`, name: e.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()), email: e, role, pending: true }); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title="Invitar al equipo" footer={<><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button onClick={submit}>Enviar invitación</Button></>}>
      <form className="fx-stack" noValidate onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <Field label="Correo" error={err}>{(id) => <Input id={id} type="email" value={email} invalid={!!err} onChange={(e) => { setEmail(e.target.value); setErr(""); }} placeholder="nombre@empresa.com" />}</Field>
        <Field label="Rol" hint="Los lectores solo pueden ver proyectos.">{(id) => <Select id={id} value={role} onChange={(e) => setRole(e.target.value as Role)}>{ROLES.map((r) => <option key={r}>{r}</option>)}</Select>}</Field>
      </form>
    </Modal>
  );
}

function Integraciones({ apps, setApps, push, note }: { apps: App[]; setApps: (f: (a: App[]) => App[]) => void; push: (t: string) => void; note: (t: string) => void }) {
  const [f, setF] = useState<"todas" | "on" | "off">("todas"), [q, setQ] = useState(""), [del, setDel] = useState<App | null>(null);
  const set = (id: string, p: Partial<App>) => setApps((a) => a.map((x) => x.id === id ? { ...x, ...p } : x));
  const connect = (a: App) => { set(a.id, { busy: true }); setTimeout(() => { set(a.id, { busy: false, on: true }); note(`${a.name} conectado`); push(`${a.name} conectado`); }, 1100); };
  const rows = apps.filter((a) => (f === "todas" || (f === "on") === a.on) && a.name.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <div className="mr-bar">
        <div className="mr-seg" role="group" aria-label="Estado">{([["todas", "Todas"], ["on", "Conectadas"], ["off", "Disponibles"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={f === k} onClick={() => setF(k)}>{l}</button>)}</div>
        <div className="fx-input-wrap mr-grow"><Search aria-hidden /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar integración…" aria-label="Buscar integración" /></div>
      </div>
      <p className="fx-muted mr-count">{apps.filter((a) => a.on).length} de {apps.length} conectadas</p>
      <ul className="mr-list">
        {rows.map((a) => (
          <li key={a.id}><span className="mr-ico"><a.Icon size={18} aria-hidden /></span><span className="mr-rows__t"><b>{a.name}</b><small className="fx-muted">{a.desc}</small></span>
            <Badge tone={a.on ? "ok" : "neutral"} dot>{a.busy ? "Conectando…" : a.on ? "Conectada" : "Sin conectar"}</Badge>
            {a.on ? <Button size="sm" variant="outline" onClick={() => setDel(a)} aria-label={`Desconectar ${a.name}`}>Desconectar</Button>
              : <Button size="sm" loading={a.busy} onClick={() => connect(a)} aria-label={`Conectar ${a.name}`}><Plug size={14} /> Conectar</Button>}</li>))}
        {!rows.length && <li className="mr-empty fx-muted">No hay integraciones en esta vista.</li>}
      </ul>
      <Modal open={!!del} onClose={() => setDel(null)} title={`Desconectar ${del?.name ?? ""}`} footer={<><Button variant="ghost" onClick={() => setDel(null)}>Cancelar</Button><Button variant="danger" onClick={() => { set(del!.id, { on: false }); note(`${del!.name} desconectado`); push(`${del!.name} desconectado`); setDel(null); }}>Desconectar</Button></>}>
        <p>Se detendrán los avisos y sincronizaciones de {del?.name}. Tus datos se conservan.</p>
      </Modal>
    </>
  );
}
