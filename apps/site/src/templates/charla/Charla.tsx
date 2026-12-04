import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar, Badge, Button, Field, Input, Modal } from "@facet/react";
import { ArrowLeft, AtSign, FileText, Hash, MessagesSquare, Paperclip, Plus, Search, Send, SmilePlus, X } from "lucide-react";
import { useToasts } from "../kit";
import "./charla.css";

type Msg = { id: string; c: string; who: string; text: string; day: "Ayer" | "Hoy"; time: string; re: Record<string, string[]>; file?: string; parent?: string };
const ME = "Zoe Vega";
const PEOPLE: Record<string, string> = { "Ana Ruiz": "En línea", "Luis Mora": "Ausente", "Sofía Paz": "En línea", "Iván Cruz": "Desconectado" };
const EMOJI = ["👍", "🎉", "👀", "✅", "❤️"], FILES = ["informe-q3.pdf", "captura-login.png", "tokens.json"];
const m = (id: string, c: string, who: string, day: Msg["day"], time: string, text: string, re: Msg["re"] = {}, extra: Partial<Msg> = {}): Msg => ({ id, c, who, day, time, text, re, ...extra });
const SEED: Msg[] = [
  m("1", "#general", "Ana Ruiz", "Ayer", "16:02", "Buenas tardes. Recordatorio: el viernes cerramos la revisión de plantillas.", { "👍": ["Luis Mora", "Sofía Paz"] }),
  m("2", "#general", "Luis Mora", "Ayer", "16:10", "Anotado. Subo las cifras de uso esta noche."),
  m("3", "#general", "Luis Mora", "Ayer", "16:11", "@Zoe, ¿puedes confirmar el hito de la beta?"),
  m("4", "#general", ME, "Hoy", "09:20", "Confirmado: la beta sale el 14. Gracias a todos por el empuje.", { "🎉": ["Ana Ruiz", "Iván Cruz", "Luis Mora"] }),
  m("5", "#diseno", "Sofía Paz", "Ayer", "11:40", "El contraste del texto atenuado en Nord no llega a AA. Propongo subir un 8 % la luminosidad.", { "👀": ["Ana Ruiz"] }),
  m("6", "#diseno", "Ana Ruiz", "Ayer", "11:52", "De acuerdo, pero solo en el tema claro. En oscuro ya pasa."),
  m("7", "#diseno", "Sofía Paz", "Hoy", "08:45", "Dejé la captura del antes y el después.", {}, { file: "captura-login.png" }),
  m("8", "#diseno", "Iván Cruz", "Hoy", "09:05", "Lo apruebo. @Zoe, ¿lo fusionamos hoy?"),
  m("9", "#diseno", "Sofía Paz", "Hoy", "09:07", "Sí, adelante.", {}, { parent: "8" }),
  m("10", "#diseno", ME, "Hoy", "09:12", "Fusionado y publicado en el canal de pruebas.", { "✅": ["Sofía Paz"] }, { parent: "8" }),
  m("11", "#ingenieria", "Iván Cruz", "Ayer", "17:30", "El build automático tarda 4 min. Meta: bajar de 3.", { "👍": [ME] }),
  m("12", "#ingenieria", "Luis Mora", "Hoy", "09:30", "Probé con caché de dependencias: 2 min 40 s.", {}, { parent: "11" }),
  m("13", "#lanzamiento", "Ana Ruiz", "Hoy", "10:00", "Lista de pendientes para el día 14: notas de versión, enlaces del sitio y comunicado."),
  m("14", "#lanzamiento", "Ana Ruiz", "Hoy", "10:01", "Yo me encargo del comunicado."),
  m("15", "#lanzamiento", "Luis Mora", "Hoy", "10:08", "Notas de versión en borrador, las reviso con @Sofía.", { "👍": ["Ana Ruiz"] }, { parent: "13" }),
  m("16", "@Ana Ruiz", "Ana Ruiz", "Hoy", "09:50", "Zoe, ¿tienes cinco minutos para ver la presentación?"),
  m("17", "@Luis Mora", "Luis Mora", "Hoy", "08:10", "Te dejé el informe de uso en la carpeta compartida.", {}, { file: "informe-q3.pdf" }),
  m("18", "@Sofía Paz", ME, "Ayer", "18:00", "Gracias por la auditoría, quedó muy clara."),
];
const label = (c: string) => (c.startsWith("#") ? `# ${c.slice(1)}` : c.slice(1));
const Rich = ({ t }: { t: string }) => <>{t.split(/(@[\wáéíóúñ]+)/gi).map((p, i) => (p[0] === "@" && p.length > 1 ? <mark key={i} className="ch-men" data-me={p === "@Zoe"}>{p}</mark> : p))}</>;

function Composer({ onSend, name }: { onSend: (t: string, f?: string) => void; name: string }) {
  const [t, setT] = useState(""), [f, setF] = useState<string>(), [menu, setMenu] = useState(false);
  const mq = /@([\wáéíóúñ]*)$/i.exec(t), sug = mq ? ["Ana", "Luis", "Sofía", "Iván"].filter((n) => n.toLowerCase().startsWith(mq[1].toLowerCase())) : [];
  const ok = t.trim().length > 0 || !!f;
  const send = () => { if (!ok) return; onSend(t.trim(), f); setT(""); setF(undefined); };
  return (
    <form className="ch-comp" onSubmit={(e) => { e.preventDefault(); send(); }}>
      {sug.length > 0 && <ul className="ch-sug" aria-label="Menciones">{sug.map((n) => <li key={n}><button type="button" onClick={() => setT(t.replace(/@[\wáéíóúñ]*$/i, `@${n} `))}><Avatar name={n} size="sm" /> {n}</button></li>)}</ul>}
      {f && <span className="ch-file"><FileText size={15} aria-hidden /> {f} <small>adjunto de ejemplo, no se sube</small><button type="button" aria-label="Quitar adjunto" onClick={() => setF(undefined)}><X size={14} /></button></span>}
      <textarea className="fx-textarea" rows={1} value={t} aria-label={`Mensaje para ${name}`} placeholder={`Mensaje para ${name}. Usa @ para mencionar`} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
      <div className="ch-comp__bar">
        <div className="t-pop"><Button type="button" variant="ghost" size="icon" aria-label="Adjuntar archivo (simulado)" aria-expanded={menu} onClick={() => setMenu(!menu)}><Paperclip size={17} /></Button>
          {menu && <div className="ch-attach" role="menu" aria-label="Adjuntos de ejemplo"><small className="fx-muted">Adjuntos de ejemplo (simulados)</small>{FILES.map((n) => <button key={n} type="button" role="menuitem" onClick={() => { setF(n); setMenu(false); }}><FileText size={15} aria-hidden /> {n}</button>)}</div>}</div>
        <small className="fx-muted ch-hint">Intro envía, Mayús+Intro salta de línea</small><span className="fx-spacer" />
        <Button type="submit" disabled={!ok} aria-label="Enviar mensaje"><Send size={15} /> Enviar</Button>
      </div>
    </form>
  );
}

function Post({ x, head, n, onReact, onThread }: { x: Msg; head: boolean; n?: number; onReact: (id: string, e: string) => void; onThread?: (id: string) => void }) {
  const [pick, setPick] = useState(false);
  return (
    <li className="ch-msg" data-head={head}>
      {head ? <Avatar name={x.who} size="sm" /> : <time className="ch-msg__t">{x.time}</time>}
      <div className="ch-msg__b">
        {head && <div className="ch-msg__h"><b>{x.who}</b><time className="fx-muted">{x.time}</time></div>}
        <p><Rich t={x.text} /></p>
        {x.file && <span className="ch-file"><FileText size={15} aria-hidden /> {x.file} <small>adjunto de ejemplo</small></span>}
        <div className="ch-re">
          {Object.entries(x.re).map(([e, who]) => <button key={e} type="button" aria-pressed={who.includes(ME)} aria-label={`${e} ${who.length}: ${who.includes(ME) ? "quitar" : "añadir"} reacción`} onClick={() => onReact(x.id, e)}>{e} {who.length}</button>)}
          <button type="button" aria-label="Añadir reacción" aria-expanded={pick} onClick={() => setPick(!pick)}><SmilePlus size={15} /></button>
          {pick && EMOJI.map((e) => <button key={e} type="button" aria-label={`Reaccionar con ${e}`} onClick={() => { onReact(x.id, e); setPick(false); }}>{e}</button>)}
          {onThread && <button type="button" className="ch-re__thread" onClick={() => onThread(x.id)}><MessagesSquare size={14} aria-hidden /> {n ? `${n} ${n === 1 ? "respuesta" : "respuestas"}` : "Responder"}</button>}
        </div>
      </div>
    </li>
  );
}

export function Charla({ section, onSection }: { section: string; onSection: (s: string) => void }) {
  const { push, view } = useToasts();
  const sec = ["canales", "directos", "hilos"].includes(section) ? section : "canales";
  const [msgs, setMsgs] = useState(SEED), [chans, setChans] = useState(["#general", "#diseno", "#ingenieria", "#lanzamiento"]);
  const [unread, setUnread] = useState<Record<string, number>>({ "#diseno": 2, "#lanzamiento": 3, "@Luis Mora": 1 });
  const [cur, setCur] = useState<Record<string, string>>({ canales: "#general", directos: "@Ana Ruiz" });
  const [thread, setThread] = useState<string | null>(null), [inChat, setInChat] = useState(false), [q, setQ] = useState("");
  const [nc, setNc] = useState<string | null>(null), [err, setErr] = useState("");
  const end = useRef<HTMLLIElement>(null);
  const conv = cur[sec] ?? "#general", dms = Object.keys(PEOPLE).map((n) => `@${n}`);
  const roots = msgs.filter((x) => x.c === conv && !x.parent), replies = (id: string) => msgs.filter((x) => x.parent === id);
  const root = msgs.find((x) => x.id === thread);
  const threads = useMemo(() => msgs.filter((x) => !x.parent && msgs.some((r) => r.parent === x.id) && (x.text + x.c).toLowerCase().includes(q.toLowerCase())), [msgs, q]);
  const go = (s: string) => { onSection(s); setThread(null); setInChat(false); setQ(""); };
  const open = (c: string) => { setCur({ ...cur, [sec]: c }); setUnread({ ...unread, [c]: 0 }); setThread(null); setInChat(true); };
  const post = (c: string, text: string, file?: string, parent?: string) => setMsgs((l) => [...l, m(`n${Date.now()}`, c, ME, "Hoy", "Ahora", text, {}, { file, parent })]);
  const react = (id: string, e: string) => setMsgs((l) => l.map((x) => { if (x.id !== id) return x; const w = x.re[e] ?? [], nx = w.includes(ME) ? w.filter((n) => n !== ME) : [...w, ME], re = { ...x.re, [e]: nx }; if (!nx.length) delete re[e]; return { ...x, re }; }));
  useEffect(() => { // baja SOLO la lista de mensajes (scrollIntoView movería también la página que contiene la plantilla)
    for (let a = end.current?.parentElement; a; a = a.parentElement) { const o = getComputedStyle(a).overflowY; if (o === "auto" || o === "scroll") { a.scrollTop = a.scrollHeight; break; } } }, [roots.length, conv, inChat]);
  const addChan = () => { const n = (nc ?? "").trim().toLowerCase().replace(/\s+/g, "-"); if (n.length < 3) return setErr("Usa al menos 3 letras."); if (chans.includes(`#${n}`)) return setErr("Ya existe un canal con ese nombre."); setChans([...chans, `#${n}`]); setNc(null); setErr(""); open(`#${n}`); push(`Canal #${n} creado`); };
  const list = (sec === "canales" ? chans : dms).filter((c) => label(c).toLowerCase().includes(q.toLowerCase()));
  const tabs = [["canales", "Canales", Hash], ["directos", "Directos", AtSign], ["hilos", "Hilos", MessagesSquare]] as const;
  const badge = (s: string) => (s === "hilos" ? 0 : (s === "canales" ? chans : dms).reduce((a, c) => a + (unread[c] ?? 0), 0));
  const panel = root && (
    <>
      <header className="ch-head"><Button className={sec === "hilos" ? "ch-back" : undefined} variant="ghost" size="icon" aria-label={sec === "hilos" ? "Volver a la lista" : "Cerrar hilo"} onClick={() => { setThread(null); if (sec === "hilos") setInChat(false); }}>{sec === "hilos" ? <ArrowLeft size={18} /> : <X size={18} />}</Button><div><h2 className="fx-display">Hilo</h2><small className="fx-muted">{label(root.c)}</small></div></header>
      <ul className="ch-flow" aria-label="Mensajes del hilo"><Post x={root} head onReact={react} />{replies(root.id).map((r) => <Post key={r.id} x={r} head onReact={react} />)}</ul>
      <Composer name="este hilo" onSend={(t, f) => post(root.c, t, f, root.id)} />
    </>
  );
  const close = () => { setNc(null); setErr(""); };
  return (
    <div className="ch" data-chat={inChat} data-thread={!!root && sec !== "hilos"} data-sec={sec}>
      <nav className="ch-rail" aria-label="Secciones">{tabs.map(([id, l, I]) => <button key={id} type="button" aria-current={sec === id ? "page" : undefined} onClick={() => go(id)}><I size={20} aria-hidden /><span>{l}</span>{badge(id) > 0 && <i aria-label={`${badge(id)} sin leer`}>{badge(id)}</i>}</button>)}</nav>
      <aside className="ch-side" aria-label={sec === "hilos" ? "Hilos" : sec === "canales" ? "Canales" : "Mensajes directos"}>
        <div className="ch-side__top"><h1 className="fx-display">Equipo Facet</h1>{sec === "canales" && <Button variant="ghost" size="icon" aria-label="Crear canal" onClick={() => setNc("")}><Plus size={17} /></Button>}</div>
        <div className="fx-input-wrap"><Search aria-hidden /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={sec === "hilos" ? "Buscar hilos" : "Buscar"} aria-label="Buscar en la lista" /></div>
        <ul className="ch-list">
          {sec === "hilos" ? (threads.length ? threads.map((x) => <li key={x.id}><button type="button" data-on={thread === x.id} onClick={() => { setThread(x.id); setInChat(true); }}><span className="ch-list__n"><b>{label(x.c)}</b><small>{replies(x.id).length} resp.</small></span><span className="ch-list__p">{x.who}: {x.text}</span></button></li>) : <li className="ch-none fx-muted">{q ? `Nada coincide con «${q}».` : "Aún no hay hilos."}</li>)
            : list.length ? list.map((c) => <li key={c}><button type="button" data-on={conv === c} data-unread={!!unread[c]} onClick={() => open(c)}>{c[0] === "#" ? <Hash size={16} aria-hidden /> : <Avatar name={c.slice(1)} size="sm" online={PEOPLE[c.slice(1)] === "En línea"} />}<span className="ch-list__l">{c[0] === "#" ? label(c).slice(2) : label(c)}</span>{!!unread[c] && <Badge tone="accent" aria-label={`${unread[c]} sin leer`}>{unread[c]}</Badge>}</button></li>) : <li className="ch-none fx-muted">Nada coincide con «{q}».</li>}
        </ul>
      </aside>
      <main className="ch-main">
        {sec === "hilos" ? (root ? panel : <div className="ch-none fx-muted"><MessagesSquare size={28} aria-hidden /><p>Elige un hilo para leer sus respuestas.</p></div>) : (
          <>
            <header className="ch-head"><Button className="ch-back" variant="ghost" size="icon" aria-label="Volver a la lista" onClick={() => setInChat(false)}><ArrowLeft size={18} /></Button>
              {sec === "directos" && <Avatar name={conv.slice(1)} size="sm" online={PEOPLE[conv.slice(1)] === "En línea"} />}
              <div><h2 className="fx-display">{label(conv)}</h2><small className="fx-muted">{sec === "canales" ? `${new Set(msgs.filter((x) => x.c === conv).map((x) => x.who)).size} participantes` : PEOPLE[conv.slice(1)]}</small></div></header>
            <ul className="ch-flow" aria-label={`Mensajes de ${label(conv)}`}>
              {roots.length === 0 && <li className="ch-none fx-muted">Todavía no hay mensajes. Escribe el primero.</li>}
              {roots.map((x, i) => { const day = i === 0 || roots[i - 1].day !== x.day; return <li key={x.id} className="ch-wrap">{day && <div className="ch-day" role="separator"><span>{x.day}</span></div>}<ul><Post x={x} head={day || roots[i - 1].who !== x.who} n={replies(x.id).length} onReact={react} onThread={setThread} /></ul></li>; })}
              <li ref={end} aria-hidden />
            </ul>
            <Composer name={label(conv)} onSend={(t, f) => post(conv, t, f)} />
          </>
        )}
      </main>
      {sec !== "hilos" && root && <aside className="ch-thread" aria-label="Hilo">{panel}</aside>}
      <nav className="ch-bar" aria-label="Secciones">{tabs.map(([id, l, I]) => <button key={id} type="button" aria-current={sec === id ? "page" : undefined} onClick={() => go(id)}><I size={22} aria-hidden /><span>{l}</span>{badge(id) > 0 && <i>{badge(id)}</i>}</button>)}</nav>
      <Modal open={nc !== null} onClose={close} title="Crear canal" footer={<><Button variant="ghost" onClick={close}>Cancelar</Button><Button onClick={addChan}>Crear canal</Button></>}>
        <Field label="Nombre del canal" error={err}>{(id) => <Input id={id} value={nc ?? ""} invalid={!!err} onChange={(e) => setNc(e.target.value)} placeholder="p. ej. soporte" />}</Field>
      </Modal>
      {view}
    </div>
  );
}
