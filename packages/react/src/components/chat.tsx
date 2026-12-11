import { Fragment, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { Avatar } from "./avatar";
import { useFloat } from "./float";
import { ContextMenu, DropdownMenu, type MenuEntry } from "./menus";
import { CopyButton } from "./inputs";
import { CodeBlock } from "./landing-ui";

/* ───────── tipos ───────── */
export type ChatAuthor = { id: string; name: string; avatar?: string };
export type ChatReaction = { emoji: string; count: number; mine?: boolean };
export type ChatAttachment = { id: string; name: string; url?: string; type?: string; size?: number };
export type ChatMessage = {
  id: string; author: ChatAuthor; time: Date | number | string; text?: ReactNode;
  /** enviando / enviado / leído / error (con «Reintentar»). Solo se muestra en mensajes propios. */
  status?: "sending" | "sent" | "read" | "error";
  reactions?: ChatReaction[]; replyTo?: { author: string; text: string }; attachments?: ChatAttachment[]; edited?: boolean;
};

const EMOJIS = ["👍", "❤️", "😂", "🎉", "😮", "🙏"];
const ic = (d: ReactNode, s = 16) => <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d}</svg>;
const I = {
  smile: ic(<><circle cx="8" cy="8" r="6" /><path d="M5.7 9.6a2.8 2.8 0 0 0 4.6 0M6 6.4h.01M10 6.4h.01" /></>),
  reply: ic(<path d="M6.5 3 2.5 7l4 4M2.5 7H10a3.5 3.5 0 0 1 3.5 3.5V12" />),
  more: ic(<path d="M3.5 8h.01M8 8h.01M12.5 8h.01" strokeWidth="2.4" />),
  edit: ic(<path d="M2.5 13.5h3L13 6a2.1 2.1 0 0 0-3-3L2.5 10.5zM9 4l3 3" />),
  trash: ic(<path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8h5.8l.6-8" />),
  copy: ic(<><rect x="5.5" y="5.5" width="8" height="8" rx="1.8" /><path d="M10.5 5.5v-1A1.8 1.8 0 0 0 8.7 2.7H4.5a1.8 1.8 0 0 0-1.8 1.8v4.2a1.8 1.8 0 0 0 1.8 1.8h1" /></>),
  down: ic(<path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" />, 18),
  clip: ic(<path d="m13 7.5-5 5a3 3 0 0 1-4.2-4.2l5.3-5.3a2 2 0 0 1 2.8 2.8L6.7 11A1 1 0 0 1 5.3 9.6L10 5" />, 18),
  send: ic(<path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />, 18),
  stop: <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><rect x="2" y="2" width="10" height="10" rx="2" fill="currentColor" /></svg>,
  x: ic(<path d="m4 4 8 8M12 4l-8 8" />, 14),
  chev: ic(<path d="m6 4 4 4-4 4" />, 14),
  check: ic(<path d="m3 8.5 3.2 3.2L13 4.5" />, 14),
  file: ic(<path d="M4 2.5h5l3 3v8H4zM9 2.5v3h3" />, 18),
  globe: ic(<><circle cx="8" cy="8" r="6" /><path d="M2 8h12M8 2c2 2 2 10 0 12M8 2c-2 2-2 10 0 12" /></>, 14),
  up: ic(<path d="M5.5 7.5 8 2.5l.8 1.8c.3.7.1 1.2-.2 2h3.4a1.2 1.2 0 0 1 1.2 1.5l-1 4.2a1.6 1.6 0 0 1-1.6 1.2H5.5zM5.5 7.5H3v6h2.5" />),
  dn: ic(<path d="M10.5 8.5 8 13.5l-.8-1.8c-.3-.7-.1-1.2.2-2H4a1.2 1.2 0 0 1-1.2-1.5l1-4.2A1.6 1.6 0 0 1 5.4 2.8h5.1zM10.5 8.5H13v-6h-2.5" />),
  redo: ic(<path d="M13 3v3.5H9.5M12.6 6.5A5 5 0 1 0 13 9" />),
};

const toDate = (t: ChatMessage["time"]) => (t instanceof Date ? t : new Date(t));
const hm = (d: Date) => new Intl.DateTimeFormat("es", { hour: "2-digit", minute: "2-digit" }).format(d);
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
function dayLabel(d: Date) {
  const now = new Date(), diff = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) / 864e5);
  if (diff === 0) return "Hoy"; if (diff === 1) return "Ayer";
  return new Intl.DateTimeFormat("es", { weekday: "long", day: "numeric", month: "long", ...(d.getFullYear() !== now.getFullYear() ? { year: "numeric" } : {}) }).format(d);
}
const plain = (n: ReactNode) => (typeof n === "string" || typeof n === "number" ? String(n) : "");
const fmtSize = (b?: number) => (b == null ? "" : b < 1024 ? `${b} B` : b < 1048576 ? `${Math.round(b / 1024)} KB` : `${(b / 1048576).toFixed(1)} MB`);

/* ───────── Chat: contenedor columna (hilo + composer) ───────── */
/** Marco vertical: el hilo ocupa el alto y el composer queda pegado abajo (en móvil respeta el área segura). Dale una altura al padre. */
export function Chat({ className, children, ...p }: React.ComponentProps<"div">) {
  return <div className={cx("fx-chat", className)} {...p}>{children}</div>;
}

/* ───────── TypingIndicator ───────── */
/** «Ana está escribiendo…» con tres puntos. `names` vacío no renderiza nada. */
export function TypingIndicator({ names = [], className }: { names?: string[]; className?: string }) {
  const t = names.length === 0 ? "" : names.length === 1 ? `${names[0]} está escribiendo` : names.length === 2 ? `${names[0]} y ${names[1]} están escribiendo` : `${names[0]} y ${names.length - 1} más están escribiendo`;
  return (
    <div className={cx("fx-typing", className)} role="status" aria-live="polite">
      {t && <><span className="fx-typing__dots" aria-hidden><i /><i /><i /></span><span>{t}…</span></>}
    </div>
  );
}

/* ───────── ReactionBar ───────── */
/** Chips de reacciones; pulsar uno alterna la tuya. */
export function ReactionBar({ reactions, onToggle, className }: { reactions: ChatReaction[]; onToggle?: (emoji: string) => void; className?: string }) {
  if (!reactions.length) return null;
  return (
    <div className={cx("fx-react", className)} role="group" aria-label="Reacciones">
      {reactions.map((r) => (
        <button key={r.emoji} type="button" className="fx-react__c" aria-pressed={!!r.mine} aria-label={`${r.emoji} ${r.count}${r.mine ? ", tu reacción" : ""}`} onClick={() => onToggle?.(r.emoji)}>
          <span aria-hidden>{r.emoji}</span><span className="fx-react__n">{r.count}</span>
        </button>
      ))}
    </div>
  );
}

/* ───────── MessageActions ───────── */
export type MessageActionHandlers = {
  onReact?: (emoji: string) => void; onReply?: () => void; onCopy?: () => void; onEdit?: () => void; onDelete?: () => void; emojis?: string[];
};
/** Entradas del menú (también las usa el menú contextual / pulsación larga en táctil). */
export function messageMenu({ onReact, onReply, onCopy, onEdit, onDelete, emojis = EMOJIS }: MessageActionHandlers): MenuEntry[] {
  const e: MenuEntry[] = [];
  if (onReact) e.push({ type: "sub", label: "Reaccionar", icon: I.smile, items: emojis.map((m) => ({ label: m, onSelect: () => onReact(m) })) });
  if (onReply) e.push({ label: "Responder", icon: I.reply, onSelect: onReply });
  if (onCopy) e.push({ label: "Copiar", icon: I.copy, onSelect: onCopy });
  if ((onEdit || onDelete) && e.length) e.push("sep");
  if (onEdit) e.push({ label: "Editar", icon: I.edit, onSelect: onEdit });
  if (onDelete) e.push({ label: "Borrar", icon: I.trash, danger: true, onSelect: onDelete });
  return e;
}
/** Barra de acciones de un mensaje: reaccionar (emoji), responder, copiar y «más» (editar / borrar). Solo muestra las que tienen manejador. */
export function MessageActions(p: MessageActionHandlers & { className?: string }) {
  const { onReact, onReply, onCopy, onEdit, onDelete, emojis = EMOJIS, className } = p;
  const more = messageMenu({ onEdit, onDelete });
  return (
    <div className={cx("fx-macts", className)} role="toolbar" aria-label="Acciones del mensaje">
      {onReact && (
        <DropdownMenu label="Reaccionar" placement="top-start" trigger={<button type="button" className="fx-macts__b" aria-label="Reaccionar">{I.smile}</button>}
          items={emojis.map((m) => ({ label: m, onSelect: () => onReact(m) }))} />
      )}
      {onReply && <button type="button" className="fx-macts__b" aria-label="Responder" onClick={onReply}>{I.reply}</button>}
      {onCopy && <button type="button" className="fx-macts__b" aria-label="Copiar" onClick={onCopy}>{I.copy}</button>}
      {more.length > 0 && <DropdownMenu label="Más acciones" placement="bottom-end" trigger={<button type="button" className="fx-macts__b" aria-label="Más acciones">{I.more}</button>} items={more} />}
    </div>
  );
}

/* ───────── ChatThread ───────── */
export type ChatThreadProps = {
  messages: ChatMessage[]; /** id del usuario actual: sus mensajes van a la derecha. */ currentUserId: string;
  /** «Mensajes nuevos»: el separador se pone antes de este mensaje. */ unreadFromId?: string;
  onLoadMore?: () => void; hasMore?: boolean; loadingMore?: boolean;
  onRetry?: (m: ChatMessage) => void; onReact?: (m: ChatMessage, emoji: string) => void; onReply?: (m: ChatMessage) => void;
  onEdit?: (m: ChatMessage) => void; onDelete?: (m: ChatMessage) => void; onCopy?: (m: ChatMessage) => void;
  /** Quién escribe (se pinta al final). */ typing?: string[];
  /** `chat` = mensajería (avatares, nombres); `assistant` = los ajenos ocupan el ancho, sin avatar (usa `renderMessage`). */
  variant?: "chat" | "assistant";
  /** Sustituye el cuerpo de un mensaje (devuelve `undefined` para el predeterminado). */
  renderMessage?: (m: ChatMessage) => ReactNode | undefined;
  /** Texto cuando no hay mensajes. */ empty?: ReactNode; className?: string; label?: string;
};

const NEAR = 72, GROUP_MS = 5 * 60 * 1000;

/**
 * Hilo de mensajes. Agrupa por autor (≤ 5 min) y día, separadores de día y «Mensajes nuevos», estados de envío con «Reintentar»,
 * scroll anclado al final que NO salta si lees historial (aparece «Ir al final» con contador) y carga de historial al llegar arriba
 * conservando la posición. Menú contextual / pulsación larga en cada burbuja; barra de acciones al pasar el puntero o con foco.
 */
export function ChatThread({ messages, currentUserId, unreadFromId, onLoadMore, hasMore, loadingMore, onRetry, onReact, onReply, onEdit, onDelete, onCopy, typing, variant = "chat", renderMessage, empty, className, label = "Conversación" }: ChatThreadProps) {
  const sc = useRef<HTMLDivElement>(null), stick = useRef(true), prev = useRef({ first: "", last: "", len: 0, h: 0 }), loading = useRef(false);
  const [away, setAway] = useState(false), [unread, setUnread] = useState(0);
  const toEnd = (smooth = false) => { const el = sc.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" }); };

  useLayoutEffect(() => {
    const el = sc.current, p = prev.current; if (!el) return;
    const first = messages[0]?.id ?? "", last = messages.at(-1)?.id ?? "";
    if (!p.len) { toEnd(); }
    else if (first !== p.first && last === p.last) { el.scrollTop += el.scrollHeight - p.h; loading.current = false; } // historial antepuesto: mantén la posición
    else if (last !== p.last) {
      const added = messages.length - 1 - messages.findIndex((m) => m.id === p.last), mine = messages.at(-1)?.author.id === currentUserId;
      if (stick.current || mine) { toEnd(!mine); setUnread(0); } else setUnread((n) => n + Math.max(1, added));
    } else if (stick.current) toEnd(); // cambia el contenido (estado, reacción, streaming) y seguimos pegados
    prev.current = { first, last, len: messages.length, h: el.scrollHeight };
  }, [messages, typing?.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const onScroll = () => {
    const el = sc.current!, near = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR;
    stick.current = near; setAway(!near); if (near) setUnread(0);
    prev.current.h = el.scrollHeight;
    if (el.scrollTop < 48 && hasMore && !loadingMore && !loading.current && onLoadMore) { loading.current = true; onLoadMore(); }
  };
  useEffect(() => { if (!loadingMore) loading.current = false; }, [loadingMore]);

  const rows = useMemo(() => messages.map((m, i) => {
    const d = toDate(m.time), pv = messages[i - 1], nx = messages[i + 1];
    const same = (a?: ChatMessage, b?: ChatMessage) => !!a && !!b && a.author.id === b.author.id && dayKey(toDate(a.time)) === dayKey(toDate(b.time)) && Math.abs(toDate(b.time).getTime() - toDate(a.time).getTime()) < GROUP_MS && unreadFromId !== b.id;
    return { m, d, day: !pv || dayKey(toDate(pv.time)) !== dayKey(d), first: !same(pv, m), last: !same(m, nx) };
  }), [messages, unreadFromId]);

  return (
    <div className={cx("fx-thread", className)} data-variant={variant}>
      <div ref={sc} className="fx-thread__sc" tabIndex={0} role="log" aria-label={label} aria-live="polite" aria-relevant="additions" onScroll={onScroll}>
        <div className="fx-thread__in">
          {loadingMore && <div className="fx-thread__sep" role="status"><span>Cargando mensajes anteriores…</span></div>}
          {!loadingMore && hasMore && <div className="fx-thread__sep"><button type="button" className="fx-thread__more" onClick={onLoadMore}>Cargar mensajes anteriores</button></div>}
          {!messages.length && <div className="fx-thread__empty">{empty ?? "Aún no hay mensajes."}</div>}
          {rows.map(({ m, d, day, first, last }) => {
            const own = m.author.id === currentUserId, text = plain(m.text);
            const act: MessageActionHandlers = { onReact: onReact && ((e) => onReact(m, e)), onReply: onReply && (() => onReply(m)), onCopy: text ? () => { navigator.clipboard?.writeText(text); onCopy?.(m); } : undefined, onEdit: own && onEdit ? () => onEdit(m) : undefined, onDelete: own && onDelete ? () => onDelete(m) : undefined };
            const custom = renderMessage?.(m), menu = messageMenu(act), assistant = variant === "assistant" && !own;
            const body = (
              <div className="fx-msg__col">
                {first && !own && !assistant && <span className="fx-msg__who">{m.author.name}</span>}
                {custom ?? (
                  <div className="fx-msg__bw">
                    <ContextMenu items={menu} disabled={!menu.length} className="fx-msg__ctx">
                      <div className="fx-bub" data-own={own || undefined} data-err={m.status === "error" || undefined} data-sending={m.status === "sending" || undefined}>
                        {m.replyTo && <div className="fx-bub__q"><b>{m.replyTo.author}</b><span>{m.replyTo.text}</span></div>}
                        {m.attachments?.length ? <div className="fx-bub__att">{m.attachments.map((a) => a.url && (a.type ?? "image").startsWith("image") ? <img key={a.id} src={a.url} alt={a.name} loading="lazy" /> : <span key={a.id} className="fx-bub__file">{I.file}<span><b>{a.name}</b>{a.size != null && <small>{fmtSize(a.size)}</small>}</span></span>)}</div> : null}
                        {m.text != null && <div className="fx-bub__t">{m.text}</div>}
                      </div>
                    </ContextMenu>
                    {menu.length > 0 && <MessageActions {...act} />}
                  </div>
                )}
                {m.reactions?.length ? <ReactionBar reactions={m.reactions} onToggle={onReact && ((e) => onReact(m, e))} /> : null}
                {last && !assistant && (
                  <div className="fx-msg__meta">
                    <time dateTime={d.toISOString()}>{hm(d)}</time>{m.edited && <span>· editado</span>}
                    {own && m.status && m.status !== "error" && <span className="fx-msg__st" data-st={m.status}>{m.status === "sending" ? "Enviando…" : <>{I.check}{m.status === "read" && I.check}<span className="fx-sr">{m.status === "read" ? "Leído" : "Enviado"}</span></>}</span>}
                    {own && m.status === "error" && <span className="fx-msg__err" role="alert">No se envió{onRetry && <> · <button type="button" onClick={() => onRetry(m)}>Reintentar</button></>}</span>}
                  </div>
                )}
              </div>
            );
            return (
              <Fragment key={m.id}>
                {day && <div className="fx-thread__sep" role="separator"><span>{dayLabel(d)}</span></div>}
                {unreadFromId === m.id && <div className="fx-thread__new" role="separator"><span>Mensajes nuevos</span></div>}
                <div className="fx-msg" data-own={own || undefined} data-first={first || undefined} data-last={last || undefined} data-assistant={assistant || undefined}>
                  {variant === "chat" && !own && <span className="fx-msg__av">{last && <Avatar name={m.author.name} src={m.author.avatar} size="sm" />}</span>}
                  {body}
                </div>
              </Fragment>
            );
          })}
          <TypingIndicator names={typing} />
        </div>
      </div>
      {away && (
        <button type="button" className="fx-thread__end" onClick={() => toEnd(true)} aria-label={unread ? `Ir al final, ${unread} ${unread === 1 ? "mensaje nuevo" : "mensajes nuevos"}` : "Ir al final"}>
          {I.down}{unread > 0 && <span className="fx-thread__cnt">{unread > 99 ? "99+" : unread}</span>}
        </button>
      )}
    </div>
  );
}

/* ───────── ChatComposer ───────── */
export type ChatMention = { id: string; name: string; hint?: string };
export type ChatCommand = { id: string; hint?: string };
export type ChatComposerProps = {
  value?: string; defaultValue?: string; onChange?: (v: string) => void;
  /** Enter envía; Shift+Enter salta de línea. */ onSend: (p: { text: string; files: File[] }) => void;
  /** Mientras `streaming`, el botón pasa a «Detener» y Enter no envía. */ streaming?: boolean; onStop?: () => void;
  placeholder?: string; disabled?: boolean; mentions?: ChatMention[]; commands?: ChatCommand[];
  /** Permite adjuntar (botón, pegar imagen, arrastrar). */ attach?: boolean | string; maxFiles?: number;
  replyTo?: { author: string; text: string } | null; onCancelReply?: () => void; maxRows?: number; className?: string; label?: string;
};
type Sug = { kind: "mention" | "command"; start: number; items: { id: string; label: string; hint?: string }[] };
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function Suggest({ anchor, sug, idx, setIdx, pick, onClose, id }: { anchor: React.RefObject<HTMLElement | null>; sug: Sug; idx: number; setIdx: (i: number) => void; pick: (i: number) => void; onClose: () => void; id: string }) {
  const f = useFloat({ open: true, anchor, placement: "top-start", matchWidth: true, onClose });
  useEffect(() => { document.getElementById(`${id}-${idx}`)?.scrollIntoView({ block: "nearest" }); }, [idx, id]);
  return (
    <div ref={f.ref} popover="manual" id={id} role="listbox" aria-label={sug.kind === "mention" ? "Menciones" : "Comandos"} className="fx-pop fx-sug" style={f.style} onPointerDown={(e) => e.preventDefault()}>
      {sug.items.map((it, i) => (
        <div key={it.id} id={`${id}-${i}`} role="option" aria-selected={i === idx} className="fx-pop__item fx-sug__i" onPointerMove={() => idx !== i && setIdx(i)} onClick={() => pick(i)}>
          {sug.kind === "mention" && <Avatar name={it.label} size="sm" />}
          <span className="fx-sug__t">{sug.kind === "mention" ? it.label : `/${it.label}`}</span>{it.hint && <span className="fx-sug__h">{it.hint}</span>}
        </div>
      ))}
    </div>
  );
}

/**
 * Composer: textarea autoexpandible (hasta `maxRows`), Enter envía / Shift+Enter salta, adjuntos con chips y miniaturas (botón, pegar, arrastrar),
 * menciones con `@`, comandos con `/` (al inicio), respuesta citada y botón Detener durante el streaming. Controlado o no.
 */
export function ChatComposer({ value, defaultValue = "", onChange, onSend, streaming, onStop, placeholder = "Escribe un mensaje…", disabled, mentions, commands, attach, maxFiles = 8, replyTo, onCancelReply, maxRows = 8, className, label = "Mensaje" }: ChatComposerProps) {
  const [inner, setInner] = useState(defaultValue), v = value ?? inner, [files, setFiles] = useState<{ f: File; url?: string; k: string }[]>([]);
  const [caret, setCaret] = useState(0), [idx, setIdx] = useState(0), [dismissed, setDismissed] = useState(false), [drag, setDrag] = useState(false);
  const ta = useRef<HTMLTextAreaElement>(null), wrap = useRef<HTMLDivElement>(null), file = useRef<HTMLInputElement>(null), uid = useId();
  const set = (s: string) => { if (value === undefined) setInner(s); onChange?.(s); setDismissed(false); setIdx(0); };

  useLayoutEffect(() => { const t = ta.current; if (!t) return; t.style.height = "auto"; t.style.height = `${t.scrollHeight}px`; }, [v, maxRows]);
  useEffect(() => () => files.forEach((x) => x.url && URL.revokeObjectURL(x.url)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const sug = useMemo<Sug | null>(() => {
    const before = v.slice(0, caret);
    const m = mentions && /(?:^|\s)@([^\s@]*)$/.exec(before);
    if (m) { const q = norm(m[1]), items = mentions.filter((x) => norm(x.name).includes(q)).slice(0, 6).map((x) => ({ id: x.id, label: x.name, hint: x.hint })); return items.length ? { kind: "mention", start: before.length - m[1].length - 1, items } : null; }
    const c = commands && /^\/([^\s]*)$/.exec(before);
    if (c) { const q = norm(c[1]), items = commands.filter((x) => norm(x.id).startsWith(q)).slice(0, 6).map((x) => ({ id: x.id, label: x.id, hint: x.hint })); return items.length ? { kind: "command", start: 0, items } : null; }
    return null;
  }, [v, caret, mentions, commands]);
  const showSug = !!sug && !dismissed && !disabled;

  const pick = (i: number) => {
    if (!sug) return; const it = sug.items[i], ins = sug.kind === "mention" ? `@${it.label} ` : `/${it.label} `, next = v.slice(0, sug.start) + ins + v.slice(caret), pos = sug.start + ins.length;
    set(next); requestAnimationFrame(() => { ta.current?.focus(); ta.current?.setSelectionRange(pos, pos); setCaret(pos); });
  };
  const add = (list: File[]) => {
    if (!attach || !list.length) return;
    setFiles((cur) => [...cur, ...list.slice(0, Math.max(0, maxFiles - cur.length)).map((f) => ({ f, k: `${f.name}-${f.size}-${Math.random()}`, url: f.type.startsWith("image/") ? URL.createObjectURL(f) : undefined }))]);
  };
  const drop = (k: string) => setFiles((c) => { const x = c.find((y) => y.k === k); if (x?.url) URL.revokeObjectURL(x.url); return c.filter((y) => y.k !== k); });
  const canSend = !disabled && (v.trim().length > 0 || files.length > 0);
  const send = () => {
    if (!canSend || streaming) return;
    onSend({ text: v.trim(), files: files.map((x) => x.f) }); files.forEach((x) => x.url && URL.revokeObjectURL(x.url)); setFiles([]); set("");
  };
  const key = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (showSug) {
      const n = sug!.items.length;
      if (e.key === "ArrowDown") { e.preventDefault(); return setIdx((idx + 1) % n); }
      if (e.key === "ArrowUp") { e.preventDefault(); return setIdx((idx - 1 + n) % n); }
      if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); return pick(idx); }
    }
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
  };
  const paste = (e: ClipboardEvent) => { const im = [...e.clipboardData.files].filter((f) => f.type.startsWith("image/")); if (attach && im.length) { e.preventDefault(); add(im); } };

  return (
    <form className={cx("fx-composer", className)} data-drag={drag || undefined} onSubmit={(e) => { e.preventDefault(); send(); }}
      onDragOver={(e) => { if (attach && e.dataTransfer.types.includes("Files")) { e.preventDefault(); setDrag(true); } }} onDragLeave={() => setDrag(false)}
      onDrop={(e) => { if (!attach) return; e.preventDefault(); setDrag(false); add([...e.dataTransfer.files]); }}>
      <div ref={wrap} className="fx-composer__box" data-disabled={disabled || undefined}>
        {replyTo && (
          <div className="fx-composer__reply"><span><b>Respondiendo a {replyTo.author}</b><span>{replyTo.text}</span></span>
            <button type="button" className="fx-composer__ib" aria-label="Cancelar respuesta" onClick={onCancelReply}>{I.x}</button></div>
        )}
        {files.length > 0 && (
          <ul className="fx-composer__files" aria-label="Adjuntos">
            {files.map((x) => (
              <li key={x.k} className="fx-composer__chip">
                {x.url ? <img src={x.url} alt="" /> : I.file}<span><b>{x.f.name}</b><small>{fmtSize(x.f.size)}</small></span>
                <button type="button" aria-label={`Quitar ${x.f.name}`} onClick={() => drop(x.k)}>{I.x}</button>
              </li>
            ))}
          </ul>
        )}
        <div className="fx-composer__row">
          {attach && <>
            <button type="button" className="fx-composer__ib" aria-label="Adjuntar archivo" disabled={disabled || files.length >= maxFiles} onClick={() => file.current?.click()}>{I.clip}</button>
            <input ref={file} type="file" multiple hidden accept={typeof attach === "string" ? attach : undefined} onChange={(e) => { add([...(e.target.files ?? [])]); e.target.value = ""; }} />
          </>}
          <textarea ref={ta} rows={1} className="fx-composer__ta" style={{ maxHeight: `calc(${maxRows} * 1.5em + 2px)` }} value={v} placeholder={placeholder} disabled={disabled} aria-label={label}
            role={sug ? "combobox" : undefined} aria-expanded={sug ? showSug : undefined} aria-controls={showSug ? uid : undefined} aria-activedescendant={showSug ? `${uid}-${idx}` : undefined} aria-autocomplete={sug ? "list" : undefined}
            onChange={(e) => { set(e.target.value); setCaret(e.target.selectionStart); }} onSelect={(e) => setCaret(e.currentTarget.selectionStart)} onKeyDown={key} onPaste={paste} enterKeyHint="send" />
          {streaming
            ? <button key="stop" type="button" className="fx-composer__send" data-stop onClick={onStop} aria-label="Detener respuesta">{I.stop}</button>
            : <button key="send" type="submit" className="fx-composer__send" disabled={!canSend} aria-label="Enviar">{I.send}</button>}
        </div>
      </div>
      <p className="fx-composer__hint" aria-hidden>Enter envía · Mayús+Enter salta de línea{mentions ? " · @ menciona" : ""}{commands ? " · / comandos" : ""}</p>
      {showSug && <Suggest anchor={wrap} sug={sug!} idx={idx} setIdx={setIdx} pick={pick} id={uid} onClose={() => setDismissed(true)} />}
    </form>
  );
}

/* ───────── AssistantMessage ───────── */
export type AssistantStep = { id: string; title: string; detail?: ReactNode; status?: "running" | "done" | "error" };
export type AssistantSource = { id?: string | number; title: string; url?: string };

type Block = { t: "p" | "ul" | "code"; text: string; lang?: string };
function blocks(src: string): Block[] {
  const out: Block[] = [], re = /```([\w-]*)\n?([\s\S]*?)(```|$)/g; let i = 0, m: RegExpExecArray | null;
  const prose = (s: string) => s.split(/\n{2,}/).map((x) => x.trim()).filter(Boolean).forEach((x) => out.push(/^([-*] .*(\n|$))+$/.test(x) ? { t: "ul", text: x } : { t: "p", text: x }));
  while ((m = re.exec(src)) && m[0]) { prose(src.slice(i, m.index)); out.push({ t: "code", text: m[2].replace(/\n$/, ""), lang: m[1] }); i = m.index + m[0].length; }
  prose(src.slice(i)); return out;
}
function inline(s: string): ReactNode[] {
  return s.split(/(`[^`]+`|`[^`]*$|\*\*[^*]+\*\*)/).map((x, i) => x.startsWith("`") && x.length > 1 ? <code key={i} className="fx-asst__ic">{x.slice(1, x.endsWith("`") ? -1 : undefined)}</code> : x.startsWith("**") && x.length > 3 ? <strong key={i}>{x.slice(2, -2)}</strong> : x);
}

/**
 * Respuesta de asistente de IA: texto con markdown mínimo (párrafos, listas, `código`, **negrita**, bloques ```), cursor sutil mientras
 * `streaming` (sin animación con reduced-motion), pasos/herramientas colapsables («Pensando…», «Buscó en…»), fuentes en chips y acciones
 * (copiar, regenerar, útil / no útil). Pasa el texto acumulado en `content`: re-renderizar en cada token es barato.
 */
export function AssistantMessage({ content, streaming, steps, sources, name, avatar, onRegenerate, onFeedback, className }: {
  content: string; streaming?: boolean; steps?: AssistantStep[]; sources?: AssistantSource[]; name?: string; avatar?: string;
  onRegenerate?: () => void; onFeedback?: (v: "up" | "down") => void; className?: string;
}) {
  const bl = useMemo(() => blocks(content), [content]), [fb, setFb] = useState<"up" | "down" | null>(null);
  const thinking = steps?.some((s) => s.status === "running"), cur = streaming ? <span className="fx-asst__cur" aria-hidden /> : null;
  return (
    <article className={cx("fx-asst", className)} aria-busy={streaming || undefined} aria-label={name ? `Respuesta de ${name}` : "Respuesta del asistente"}>
      {name && <header className="fx-asst__h"><Avatar name={name} src={avatar} size="sm" /><b>{name}</b></header>}
      {steps && steps.length > 0 && (
        <div className="fx-asst__steps">
          {steps.map((s) => (
            <details key={s.id} className="fx-asst__step" data-st={s.status ?? "done"}>
              <summary><span className="fx-asst__chev" aria-hidden>{I.chev}</span>
                <span className="fx-asst__sti" aria-hidden>{s.status === "running" ? <i className="fx-asst__spin" /> : s.status === "error" ? I.x : I.check}</span>
                <span className="fx-asst__stt">{s.title}</span></summary>
              {s.detail && <div className="fx-asst__det">{s.detail}</div>}
            </details>
          ))}
        </div>
      )}
      <div className="fx-asst__body">
        {bl.map((b, i) => {
          const last = i === bl.length - 1;
          if (b.t === "code") return <div key={i} className="fx-asst__code"><CodeBlock code={b.text} lang={b.lang || "código"} />{last && cur}</div>;
          if (b.t === "ul") return <ul key={i}>{b.text.split("\n").map((l, j, a) => <li key={j}>{inline(l.slice(2))}{last && j === a.length - 1 && cur}</li>)}</ul>;
          return <p key={i}>{inline(b.text)}{last && cur}</p>;
        })}
        {!bl.length && streaming && !thinking && <p className="fx-asst__wait">Pensando<span className="fx-asst__cur" aria-hidden /></p>}
      </div>
      {sources && sources.length > 0 && !streaming && (
        <ul className="fx-asst__src" aria-label="Fuentes">
          {sources.map((s, i) => {
            const inner = <>{<span className="fx-asst__n">{s.id ?? i + 1}</span>}<span>{s.title}</span></>;
            return <li key={i}>{s.url ? <a href={s.url} target="_blank" rel="noreferrer noopener" className="fx-asst__chip">{inner}</a> : <span className="fx-asst__chip">{inner}</span>}</li>;
          })}
        </ul>
      )}
      {!streaming && content && (
        <div className="fx-asst__acts" role="toolbar" aria-label="Acciones de la respuesta">
          <CopyButton value={content} variant="ghost" size="sm">{null}</CopyButton>
          {onRegenerate && <button type="button" className="fx-macts__b" aria-label="Regenerar" onClick={onRegenerate}>{I.redo}</button>}
          {onFeedback && <>
            <button type="button" className="fx-macts__b" aria-label="Útil" aria-pressed={fb === "up"} onClick={() => { setFb("up"); onFeedback("up"); }}>{I.up}</button>
            <button type="button" className="fx-macts__b" aria-label="No útil" aria-pressed={fb === "down"} onClick={() => { setFb("down"); onFeedback("down"); }}>{I.dn}</button>
          </>}
        </div>
      )}
    </article>
  );
}
