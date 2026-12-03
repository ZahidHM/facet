import { useMemo, useState } from "react";
import { Avatar, Badge, Button, Field, Input, Modal, Textarea } from "@facet/react";
import { Archive, ArrowLeft, Inbox, MailOpen, Pencil, Search, Send, Star } from "lucide-react";
import { useToasts } from "../kit";

type Msg = { id: string; from: string; to?: string; subject: string; body: string[]; time: string; folder: "inbox" | "sent"; star: boolean; unread: boolean };
const SEED: Msg[] = [
  { id: "m1", from: "Ana Ruiz", subject: "Propuesta de plantilla para el panel", time: "10:42", folder: "inbox", star: true, unread: true, body: ["Hola Zoe,", "Te comparto la propuesta de la plantilla del panel de administración con barra lateral y modo móvil. Incluye indicadores, tabla de clientes y ajustes.", "¿Podemos revisarla el jueves?", "Ana"] },
  { id: "m2", from: "Luis Mora", subject: "Factura F-2031 disponible", time: "09:15", folder: "inbox", star: false, unread: true, body: ["Tu factura del mes ya está disponible para descarga en la sección de Facturación.", "Gracias por tu pago puntual."] },
  { id: "m3", from: "Sofía Paz", subject: "Resultados de la auditoría de contraste", time: "Ayer", folder: "inbox", star: true, unread: false, body: ["Terminé la revisión de contraste AA en las nueve plantillas.", "Solo hubo que ajustar el texto atenuado de dos temas. Adjunto el resumen en la próxima actualización."] },
  { id: "m4", from: "Iván Cruz", subject: "Re: Pipeline de publicación", time: "Ayer", folder: "inbox", star: false, unread: false, body: ["Ya está el build automático. Falta la verificación en móvil real.", "Avísame cuando tengas el teléfono a la mano."] },
  { id: "m5", from: "Equipo Facet", subject: "Bienvenida a Facet", time: "12 may", folder: "inbox", star: false, unread: false, body: ["Gracias por probar Facet. Elige una plantilla desde la isla y explora cada pantalla.", "Los datos que ves son de ejemplo."] },
  { id: "m6", from: "Yo", to: "Ana Ruiz", subject: "Re: Propuesta de plantilla", time: "Ayer", folder: "sent", star: false, unread: false, body: ["Ana, me encanta. El jueves a las 11:00 me funciona.", "Zoe"] },
];
const initials = (n: string) => n;

export function Relay({ section, onSection }: { section: string; onSection: (s: string) => void }) {
  const { push, view } = useToasts();
  const [msgs, setMsgs] = useState(SEED), [sel, setSel] = useState<string | null>(null), [q, setQ] = useState(""), [compose, setCompose] = useState(false), [reply, setReply] = useState("");
  const [c, setC] = useState({ to: "", subject: "", body: "" }), [err, setErr] = useState<Record<string, string>>({});
  const folder = section === "enviados" ? "sent" : "inbox";
  const list = useMemo(() => msgs.filter((m) => m.folder === folder && (section !== "destacados" || m.star) && (m.from + m.subject + (m.to ?? "") + m.body.join(" ")).toLowerCase().includes(q.toLowerCase())), [msgs, folder, section, q]);
  const open = msgs.find((m) => m.id === sel && list.some((l) => l.id === m.id)) ?? null;
  const unread = msgs.filter((m) => m.folder === "inbox" && m.unread).length;
  const patch = (id: string, p: Partial<Msg>) => setMsgs(msgs.map((m) => (m.id === id ? { ...m, ...p } : m)));
  const pick = (m: Msg) => { setSel(m.id); if (m.unread) patch(m.id, { unread: false }); };
  const send = (to: string, subject: string, body: string) => { setMsgs([{ id: `m${Date.now()}`, from: "Yo", to, subject, body: body.split("\n"), time: "Ahora", folder: "sent", star: false, unread: false }, ...msgs]); push("Mensaje enviado"); };
  const doCompose = () => {
    const e: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(c.to) && c.to.trim().length < 3) e.to = "Escribe un destinatario.";
    if (c.subject.trim().length < 2) e.subject = "Escribe un asunto.";
    if (c.body.trim().length < 2) e.body = "El mensaje está vacío.";
    setErr(e); if (Object.keys(e).length) return;
    send(c.to, c.subject, c.body); setCompose(false); setC({ to: "", subject: "", body: "" });
  };
  const folders = [["bandeja", "Bandeja", Inbox, unread], ["destacados", "Destacados", Star, msgs.filter((m) => m.star).length], ["enviados", "Enviados", Send, 0]] as const;
  return (
    <div className="rl" data-open={!!open}>
      <aside className="rl-folders" aria-label="Carpetas">
        <Button block onClick={() => setCompose(true)}><Pencil size={15} /> Redactar</Button>
        <nav>{folders.map(([id, l, Icon, n]) => <button key={id} type="button" className="fx-nav" aria-current={id === section || (id === "bandeja" && !["destacados", "enviados"].includes(section)) ? "page" : undefined} onClick={() => { onSection(id); setSel(null); }}><Icon size={16} aria-hidden /> {l}{n > 0 && <Badge tone={id === "bandeja" ? "accent" : "neutral"}>{n}</Badge>}</button>)}</nav>
      </aside>
      <section className="rl-list" aria-label="Conversaciones">
        <div className="rl-list__top"><div className="fx-input-wrap"><Search aria-hidden /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar mensajes" aria-label="Buscar mensajes" /></div>
          <div className="rl-seg fx-show-sm" role="group" aria-label="Carpeta">{folders.map(([id, l]) => <button key={id} type="button" aria-pressed={id === section || (id === "bandeja" && !["destacados", "enviados"].includes(section))} onClick={() => { onSection(id); setSel(null); }}>{l}</button>)}</div></div>
        <ul>
          {list.length === 0 && <li className="rl-empty fx-muted">{q ? `Nada coincide con «${q}».` : "No hay mensajes aquí."}</li>}
          {list.map((m) => (
            <li key={m.id}><div className="rl-item" data-on={open?.id === m.id} data-unread={m.unread}>
              <button type="button" className="rl-item__b" onClick={() => pick(m)}>
                <Avatar name={m.from === "Yo" ? (m.to ?? "Yo") : m.from} size="sm" />
                <span className="rl-item__t"><span className="rl-item__top"><b>{m.folder === "sent" ? `Para: ${m.to}` : m.from}</b><small>{m.time}</small></span><span className="rl-item__s">{m.subject}</span><small className="fx-muted rl-item__p">{m.body[0]}</small></span>
              </button>
              <button type="button" className="rl-star" aria-pressed={m.star} aria-label={m.star ? "Quitar de destacados" : "Destacar"} onClick={() => patch(m.id, { star: !m.star })}><Star size={16} fill={m.star ? "currentColor" : "none"} /></button>
            </div></li>))}
        </ul>
      </section>
      <article className="rl-read" aria-label="Lectura">
        {open ? (
          <>
            <header className="rl-read__h">
              <Button className="rl-back" size="icon" variant="ghost" aria-label="Volver a la lista" onClick={() => setSel(null)}><ArrowLeft size={18} /></Button>
              <h1 className="fx-display rl-subj">{open.subject}</h1>
              <span className="fx-spacer" />
              <Button size="icon" variant="ghost" aria-label={open.star ? "Quitar de destacados" : "Destacar"} onClick={() => patch(open.id, { star: !open.star })}><Star size={17} fill={open.star ? "currentColor" : "none"} /></Button>
              <Button size="icon" variant="ghost" aria-label="Marcar como no leído" onClick={() => { patch(open.id, { unread: true }); setSel(null); }}><MailOpen size={17} /></Button>
              <Button size="icon" variant="ghost" aria-label="Archivar" onClick={() => { setMsgs(msgs.filter((m) => m.id !== open.id)); setSel(null); push("Conversación archivada"); }}><Archive size={17} /></Button>
            </header>
            <div className="fx-row"><Avatar name={open.from === "Yo" ? (open.to ?? "Yo") : open.from} /><div><b>{open.from === "Yo" ? `Para ${open.to}` : open.from}</b><div className="fx-muted">{open.time}</div></div>{open.unread && <Badge tone="accent">Nuevo</Badge>}</div>
            <div className="rl-body">{open.body.map((p, i) => <p key={i}>{p}</p>)}</div>
            {open.folder === "inbox" && (
              <form className="rl-reply" onSubmit={(e) => { e.preventDefault(); if (reply.trim().length < 2) return; send(open.from, `Re: ${open.subject}`, reply); setReply(""); }}>
                <Field label={`Responder a ${open.from}`}>{(id) => <Textarea id={id} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Escribe tu respuesta…" />}</Field>
                <div className="fx-row" style={{ justifyContent: "flex-end" }}><Button type="submit" disabled={reply.trim().length < 2}><Send size={15} /> Enviar</Button></div>
              </form>
            )}
          </>
        ) : <div className="rl-none"><Inbox size={30} aria-hidden /><p className="fx-muted">Elige una conversación para leerla.</p></div>}
      </article>
      <Modal open={compose} onClose={() => { setCompose(false); setErr({}); }} title="Mensaje nuevo" footer={<><Button variant="ghost" onClick={() => { setCompose(false); setErr({}); }}>Descartar</Button><Button onClick={doCompose}><Send size={15} /> Enviar</Button></>}>
        <div className="fx-stack">
          <Field label="Para" error={err.to}>{(id) => <Input id={id} value={c.to} invalid={!!err.to} onChange={(e) => setC({ ...c, to: e.target.value })} placeholder="nombre@empresa.com" />}</Field>
          <Field label="Asunto" error={err.subject}>{(id) => <Input id={id} value={c.subject} invalid={!!err.subject} onChange={(e) => setC({ ...c, subject: e.target.value })} />}</Field>
          <Field label="Mensaje" error={err.body}>{(id) => <Textarea id={id} value={c.body} onChange={(e) => setC({ ...c, body: e.target.value })} />}</Field>
        </div>
      </Modal>
      {view}
    </div>
  );
}
export { initials };
