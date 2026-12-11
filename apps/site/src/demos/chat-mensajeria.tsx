export const meta = { title: "Mensajería · chat", group: "Chat", desc: "Hilo estilo WhatsApp/Slack: agrupa por autor y día, estados de envío con reintento, reacciones, responder, editar/borrar, «mensajes nuevos», historial al subir y botón «ir al final» con contador." };
import { useEffect, useRef, useState } from "react";
import { Chat, ChatComposer, ChatThread, type ChatMessage } from "@facet/react";

const me = { id: "yo", name: "Tú" }, ana = { id: "ana", name: "Ana Ruiz" }, leo = { id: "leo", name: "Leo Vargas" };
const min = 60_000, now = Date.now();
const seed = (): ChatMessage[] => [
  { id: "1", author: ana, time: now - 26 * 60 * 60_000, text: "¿Revisaste el cobro duplicado de ayer?" },
  { id: "2", author: me, time: now - 26 * 60 * 60_000 + 2 * min, text: "Sí, ya está reembolsado.", status: "read" },
  { id: "3", author: ana, time: now - 50 * min, text: "Perfecto. Te paso el resumen de hoy." },
  { id: "4", author: ana, time: now - 49 * min, text: "Son 14 pagos y 2 disputas.", reactions: [{ emoji: "👍", count: 1 }] },
  { id: "5", author: leo, time: now - 30 * min, text: "Yo me encargo de las disputas." },
  { id: "6", author: me, time: now - 29 * min, text: "Gracias, Leo.", status: "read" },
];
const older = (n: number): ChatMessage[] => Array.from({ length: 8 }, (_, i) => ({ id: `o${n}-${i}`, author: i % 3 ? ana : me, time: now - (3 + n) * 24 * 60 * 60_000 + i * min, text: `Mensaje antiguo ${n * 8 + i + 1}` }));

export default function Demo() {
  const [msgs, setMsgs] = useState(seed), [typing, setTyping] = useState<string[]>([]), [reply, setReply] = useState<ChatMessage | null>(null);
  const [page, setPage] = useState(0), [loading, setLoading] = useState(false), [unread, setUnread] = useState<string | undefined>("5"), n = useRef(10);
  const patch = (id: string, p: Partial<ChatMessage>) => setMsgs((m) => m.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const deliver = (id: string, fail: boolean) => setTimeout(() => { patch(id, { status: fail ? "error" : "sent" }); if (!fail) setTimeout(() => patch(id, { status: "read" }), 1500); }, 900);
  const send = ({ text, files }: { text: string; files: File[] }) => {
    const id = String(n.current++), fail = /error/i.test(text);
    setMsgs((m) => [...m, { id, author: me, time: Date.now(), text: text || undefined, status: "sending", replyTo: reply ? { author: reply.author.name, text: String(reply.text) } : undefined, attachments: files.map((f, i) => ({ id: `${id}-${i}`, name: f.name, size: f.size, type: f.type, url: f.type.startsWith("image/") ? URL.createObjectURL(f) : undefined })) }]);
    setReply(null); setUnread(undefined); deliver(id, fail);
    setTimeout(() => setTyping(["Ana Ruiz"]), 1200);
    setTimeout(() => { setTyping([]); setMsgs((m) => [...m, { id: String(n.current++), author: ana, time: Date.now(), text: "Anotado." }]); }, 3200);
  };
  const react = (m: ChatMessage, e: string) => patch(m.id, { reactions: (() => { const r = m.reactions ?? [], x = r.find((y) => y.emoji === e); return x ? (x.mine ? (x.count > 1 ? r.map((y) => (y === x ? { ...y, count: y.count - 1, mine: false } : y)) : r.filter((y) => y !== x)) : r.map((y) => (y === x ? { ...y, count: y.count + 1, mine: true } : y))) : [...r, { emoji: e, count: 1, mine: true }]; })() });
  const incoming = () => setMsgs((m) => [...m, { id: String(n.current++), author: leo, time: Date.now(), text: "Mensaje nuevo mientras lees arriba." }]);
  useEffect(() => { const t = setTimeout(() => setTyping(["Leo Vargas"]), 1500), u = setTimeout(() => setTyping([]), 4000); return () => { clearTimeout(t); clearTimeout(u); }; }, []);
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <p className="fx-muted" style={{ margin: 0 }}>Sube para cargar historial (no salta). Escribe «error» para ver el reintento. Clic derecho o pulsación larga en una burbuja abre el menú.</p>
      <div style={{ height: 520, border: "1px solid var(--fx-line)", borderRadius: "var(--fx-r-card)", overflow: "hidden" }}>
        <Chat>
          <ChatThread messages={msgs} currentUserId="yo" typing={typing} unreadFromId={unread} hasMore={page < 3} loadingMore={loading}
            onLoadMore={() => { setLoading(true); setTimeout(() => { setMsgs((m) => [...older(page), ...m]); setPage((p) => p + 1); setLoading(false); }, 700); }}
            onRetry={(m) => { patch(m.id, { status: "sending" }); deliver(m.id, false); }} onReact={react} onReply={setReply}
            onEdit={(m) => patch(m.id, { text: `${String(m.text)} (editado)`, edited: true })} onDelete={(m) => setMsgs((x) => x.filter((y) => y.id !== m.id))} />
          <ChatComposer onSend={send} attach replyTo={reply && { author: reply.author.name, text: String(reply.text ?? "Adjunto") }} onCancelReply={() => setReply(null)} placeholder="Escribe un mensaje…" />
        </Chat>
      </div>
      <button className="fx-btn fx-btn--outline" style={{ justifySelf: "start" }} onClick={incoming}>Simular mensaje entrante</button>
    </div>
  );
}
