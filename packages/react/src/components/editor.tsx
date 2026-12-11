import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { useFloat } from "./float";

/*
 * RichTextEditor — sin dependencias, sobre `contenteditable`. El DOM del editor ES el modelo; todo lo que entra (valor, pegado)
 * y todo lo que sale (onChange, toMarkdown) pasa por `clean()`, un saneador de lista blanca que reescribe el HTML.
 * Límites conocidos (honestos):
 *  - Negrita/cursiva/subrayado/tachado y enlaces sobre selección usan `document.execCommand` (obsoleto pero universal; no hay
 *    alternativa fiable para cruzar bloques). Todo lo demás usa Selection/Range. El HTML que produce el navegador (<b>, <i>, <strike>)
 *    se normaliza a <strong>, <em>, <s> en la salida.
 *  - Cambiar el tipo de lista afecta a la lista entera; la selección parcial de elementos solo se respeta al convertir a bloque.
 *  - El código en línea solo envuelve selecciones dentro de un único bloque.
 *  - Las casillas de tareas se marcan con clic o Ctrl/Cmd+Intro (no son <input> reales dentro del contenteditable).
 *  - Imágenes: por URL o pegado/arrastre (se incrustan como data: URL; sin subida ni redimensionado).
 *  - Los elementos del bloque de cita son inline (sin párrafos internos): cada Intro crea otra cita.
 *  - No hay tablas ni colaboración; la pila de deshacer es de instantáneas (máx. 200), no de operaciones.
 */

/* ───────── saneador (lista blanca) ───────── */

const ZW = String.fromCharCode(8203), ZWRE = new RegExp(ZW, "g");
const WS = new RegExp("[ \t\r\n\f]+", "g");
let D: Document;
const el = (t: string) => D.createElement(t);
const BLK = new Set("p div h1 h2 h3 h4 h5 h6 ul ol li blockquote pre hr table thead tbody tfoot tr td th section article header footer main nav aside figure figcaption form fieldset dl dt dd address details summary caption".split(" "));
const SKIP = new Set("script style iframe object embed head title meta link noscript svg template textarea select button input canvas audio video".split(" "));
const MARK: Record<string, string> = { strong: "strong", b: "strong", em: "em", i: "em", u: "u", ins: "u", s: "s", strike: "s", del: "s", code: "code", kbd: "code" };
const isList = (n: Node | null | undefined): n is HTMLElement => !!n && (n.nodeName === "UL" || n.nodeName === "OL");

/** URL de enlace o imagen que se acepta tal cual (lista blanca de esquemas). */
export function safeUrl(u: string | null | undefined, img?: boolean): string {
  u = (u || "").trim();
  return (img ? /^(https?:\/\/|\/(?!\/)|data:image\/(png|jpe?g|gif|webp|avif);base64,)/i : /^(https?:|mailto:|tel:|\/(?!\/)|#)/i).test(u) ? u : "";
}
/** Lo que escribe una persona → URL válida o "" (añade https:// o mailto: cuando es evidente). */
export function normalizeUrl(s: string, mail = true): string {
  s = s.trim(); if (!s || /\s/.test(s)) return "";
  if (/^[a-z][a-z0-9+.-]*:/i.test(s)) {
    if (!/^https?:\/\//i.test(s) && !(mail && /^(mailto|tel):./i.test(s))) return "";
    try { new URL(s); } catch { return ""; } return s;
  }
  if (mail && /^[^\s@/]+@[^\s@/]+\.[a-z]{2,}$/i.test(s)) return "mailto:" + s;
  return /^(www\.)?([a-z0-9-]+\.)+[a-z]{2,}(:\d+)?([/?#].*)?$/i.test(s) || /^localhost(:\d+)?([/?#].*)?$/i.test(s) ? "https://" + s : "";
}

function marks(e: HTMLElement): string[] {
  const t = e.localName, s = e.style, m: string[] = [], b = MARK[t];
  if (b && !(t === "b" && /^(normal|400)$/.test(s.fontWeight))) m.push(b);
  if (/^(bold|[6-9]00)$/.test(s.fontWeight) && !m.includes("strong")) m.push("strong");
  if (s.fontStyle === "italic" && !m.includes("em")) m.push("em");
  const td = s.textDecorationLine || s.textDecoration || "";
  if (/underline/.test(td) && t !== "a" && !m.includes("u")) m.push("u");
  if (/line-through/.test(td) && !m.includes("s")) m.push("s");
  return m;
}
function inl(n: Node, out: Node): void {
  if (n.nodeType === 3) { const v = n.nodeValue!.replace(ZWRE, "").replace(WS, " "); if (v) out.appendChild(D.createTextNode(v)); return; }
  if (n.nodeType !== 1) return;
  const e = n as HTMLElement, t = e.localName;
  if (SKIP.has(t)) return;
  if (t === "br") { out.appendChild(el("br")); return; }
  if (t === "img") { const src = safeUrl(e.getAttribute("src"), true); if (src) { const i = el("img"); i.setAttribute("src", src); const a = e.getAttribute("alt"); if (a) i.setAttribute("alt", a); out.appendChild(i); } return; }
  if (e.hasAttribute("data-mention")) { const s = el("span"); s.setAttribute("data-mention", e.getAttribute("data-mention")!); s.textContent = e.textContent; out.appendChild(s); return; }
  let dst: Node = out;
  if (t === "a") { const h = safeUrl(e.getAttribute("href")); if (h) { const a = el("a"); a.setAttribute("href", h); out.appendChild(a); dst = a; } }
  for (const m of marks(e)) { const w = el(m); dst.appendChild(w); dst = w; }
  e.childNodes.forEach((c) => inl(c, dst));
}
const align = (e: HTMLElement, to: HTMLElement) => { const a = e.style.textAlign || e.getAttribute("align") || ""; if (/^(center|right|justify)$/.test(a)) to.style.textAlign = a; };
function item(li: HTMLElement, L: HTMLElement, task: boolean) {
  const n = el("li"); align(li, n);
  if (task && (li.getAttribute("data-checked") === "true" || (li.querySelector("input[type=checkbox]") as HTMLInputElement | null)?.hasAttribute("checked"))) n.setAttribute("data-checked", "true");
  li.childNodes.forEach((c) => {
    if (isList(c)) list(c, n);
    else if (c.nodeType === 1 && BLK.has((c as HTMLElement).localName)) { if (n.textContent) n.appendChild(D.createTextNode(" ")); c.childNodes.forEach((x) => isList(x) ? list(x, n) : inl(x, n)); }
    else inl(c, n);
  });
  L.appendChild(n);
}
function list(e: HTMLElement, dst: Node) {
  const L = el(e.localName === "ol" ? "ol" : "ul");
  const task = L.localName === "ul" && (e.hasAttribute("data-task") || /task-list|contains-task/.test(e.className) || !!e.querySelector(":scope > li > input[type=checkbox]"));
  if (task) L.setAttribute("data-task", "");
  e.childNodes.forEach((c) => {
    if (c.nodeType === 1 && (c as HTMLElement).localName === "li") item(c as HTMLElement, L, task);
    else if (isList(c) && L.lastChild) list(c, L.lastChild);
    else if (c.nodeType === 3 && c.nodeValue!.trim()) { const n = el("li"); inl(c, n); L.appendChild(n); }
  });
  if (L.childNodes.length) dst.appendChild(L);
}
function block(e: HTMLElement, dst: Node) {
  const t = e.localName;
  if (SKIP.has(t)) return;
  if (t === "p" || /^h[1-6]$/.test(t)) { const n = el(/^h[1-6]$/.test(t) ? "h" + Math.min(+t[1], 3) : "p"); align(e, n); e.childNodes.forEach((c) => inl(c, n)); dst.appendChild(n); }
  else if (t === "ul" || t === "ol") list(e, dst);
  else if (t === "hr") dst.appendChild(el("hr"));
  else if (t === "pre") { const n = el("pre"); n.textContent = (e.textContent || "").replace(/\r/g, "").replace(/\n+$/, ""); dst.appendChild(n); }
  else if (t === "blockquote") {
    if (Array.from(e.children).some((c) => BLK.has(c.localName))) { const tmp = el("div"); blocks(e, tmp); tmp.childNodes.forEach((c) => { if (/^(P|H[123])$/.test(c.nodeName)) { const q = el("blockquote"); q.append(...Array.from(c.childNodes)); dst.appendChild(q); } else dst.appendChild(c); }); }
    else { const q = el("blockquote"); e.childNodes.forEach((c) => inl(c, q)); dst.appendChild(q); }
  } else if (t === "li") { const L = el("ul"); item(e, L, false); const p = el("p"); L.firstChild!.childNodes.forEach((c) => p.appendChild(c.cloneNode(true))); dst.appendChild(p); }
  else blocks(e, dst);
}
function blocks(src: Node, dst: Node) {
  let run: HTMLElement | null = null;
  src.childNodes.forEach((c) => {
    const isEl = c.nodeType === 1, blk = isEl && BLK.has((c as HTMLElement).localName);
    if (blk) { run = null; block(c as HTMLElement, dst); return; }
    if (isEl && SKIP.has((c as HTMLElement).localName)) return;
    if (c.nodeType === 3 && !c.nodeValue!.trim() && !run) return;
    if (c.nodeType !== 3 && !isEl) return;
    if (!run) { run = el("p"); dst.appendChild(run); }
    inl(c, run);
  });
}
function tidy(c: HTMLElement) {
  c.querySelectorAll("p,h1,h2,h3,li,blockquote").forEach((b) => { const l = b.lastChild; if (l && l.nodeName === "BR") b.removeChild(l); });
  c.querySelectorAll("h1,h2,h3,blockquote").forEach((b) => { if (!b.textContent && !b.querySelector("img")) b.remove(); });
  c.querySelectorAll("strong,em,u,s,code,a").forEach((x) => { if (!x.textContent && !x.querySelector("img")) x.remove(); });
}
function clean(h: string | HTMLElement): HTMLElement {
  if (typeof h === "string") { const src = new DOMParser().parseFromString(h, "text/html"); D = src; const out = el("div"); blocks(src.body, out); tidy(out); return out; }
  D = document; const out = el("div"); blocks(h, out); tidy(out); return out;
}
const html = (c: HTMLElement) => !c.textContent!.trim() && !c.querySelector("img,hr,pre") ? "" : c.innerHTML.replace(/<pre>([\s\S]*?)<\/pre>/g, "<pre><code>$1</code></pre>");

/** HTML cualquiera → HTML del conjunto permitido (el mismo que emite el editor). */
export const sanitizeHtml = (h: string) => html(clean(h));

/** HTML (del editor o cualquiera) → Markdown. */
export function toMarkdown(h: string): string {
  const root = clean(h);
  const inline = (n: Node): string => {
    if (n.nodeType === 3) return n.nodeValue!.replace(/ /g, " ");
    if (n.nodeType !== 1) return "";
    const e = n as HTMLElement, k = Array.from(e.childNodes).filter((c) => !isList(c)).map(inline).join("");
    switch (e.localName) {
      case "strong": return `**${k}**`; case "em": return `*${k}*`; case "s": return `~~${k}~~`; case "u": return `<u>${k}</u>`; case "code": return `\`${k}\``;
      case "a": return `[${k}](${e.getAttribute("href")})`; case "img": return `![${e.getAttribute("alt") || ""}](${e.getAttribute("src")})`; case "br": return "  \n";
      default: return k;
    }
  };
  const lst = (L: HTMLElement, ind: string): string => Array.from(L.children).map((li, i) => {
    const task = L.hasAttribute("data-task"), mk = L.localName === "ol" ? `${i + 1}. ` : task ? (li.getAttribute("data-checked") ? "- [x] " : "- [ ] ") : "- ";
    return `${ind}${mk}${inline(li)}\n` + Array.from(li.children).filter(isList).map((s) => lst(s, ind + " ".repeat(L.localName === "ol" ? 3 : 2))).join("");
  }).join("");
  return Array.from(root.children).map((b) => {
    const t = b.localName;
    if (/^h[1-3]$/.test(t)) return "#".repeat(+t[1]) + " " + inline(b) + "\n";
    if (t === "ul" || t === "ol") return lst(b as HTMLElement, "");
    if (t === "blockquote") return "> " + inline(b).replace(/\n/g, "\n> ") + "\n";
    if (t === "pre") return "```\n" + b.textContent + "\n```\n";
    if (t === "hr") return "---\n";
    return inline(b) + "\n";
  }).join("\n").trim() + "\n";
}

/* ───────── ayudas de DOM (editor vivo) ───────── */

const live = (t: string) => document.createElement(t);
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const selection = () => getSelection()!;
const setSel = (r: Range) => { const s = selection(); s.removeAllRanges(); s.addRange(r); };
const setCaret = (n: Node, o: number) => { const r = document.createRange(); r.setStart(n, o); r.collapse(true); setSel(r); };
const closestIn = (n: Node | null, sel: string, root: HTMLElement): HTMLElement | null => { const e = n && (n.nodeType === 1 ? (n as Element) : n.parentElement); const c = e?.closest(sel) as HTMLElement | null; return c && c !== root && root.contains(c) ? c : null; };
const topOf = (n: Node | null, root: HTMLElement): HTMLElement | null => { while (n && n.parentNode !== root) n = n.parentNode; return n as HTMLElement | null; };
const sameList = (L: HTMLElement) => { const n = live(L.localName); if (L.hasAttribute("data-task")) n.setAttribute("data-task", ""); return n; };
const ownNodes = (b: HTMLElement) => Array.from(b.childNodes).filter((c) => !isList(c) && (c.nodeType !== 3 || c.nodeValue));
const isEmpty = (b: HTMLElement) => !ownNodes(b).some((c) => c.nodeType === 3 || (c as HTMLElement).localName !== "br") && !isList(b);

function fillBr(b: HTMLElement) {
  b.querySelectorAll(":scope > strong,:scope > em,:scope > u,:scope > b,:scope > i,:scope > s,:scope > code,:scope > a").forEach((x) => { if (!x.textContent && !x.querySelector("img,br")) x.remove(); });
  if (!ownNodes(b).length) b.insertBefore(live("br"), b.firstChild);
}
function decorate(root: HTMLElement) {
  if (!root.firstChild) root.appendChild(live("p"));
  root.querySelectorAll<HTMLElement>("p,h1,h2,h3,blockquote,li").forEach(fillBr);
  root.querySelectorAll("[data-mention]").forEach((m) => m.setAttribute("contenteditable", "false"));
}
function caretStart(e: HTMLElement) {
  if (e.localName === "li" || e.localName === "pre") return setCaret(e.localName === "pre" && e.firstChild ? e.firstChild : e, 0);
  const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), t = w.nextNode(); t ? setCaret(t, 0) : setCaret(e, 0);
}
function caretEnd(e: HTMLElement) {
  const l = e.lastChild; if (!l) return setCaret(e, 0);
  if (l.nodeType === 3) return setCaret(l, l.nodeValue!.length);
  setCaret(e, l.nodeName === "BR" ? e.childNodes.length - 1 : e.childNodes.length);
}
function keep(fn: () => void) {
  const s = selection(), r = s.rangeCount ? s.getRangeAt(0) : null;
  if (!r) return fn();
  const [a, ao, b, bo] = [r.startContainer, r.startOffset, r.endContainer, r.endOffset];
  fn();
  if (!a.isConnected || !b.isConnected) return;
  const n = document.createRange(), len = (x: Node, o: number) => Math.min(o, x.nodeType === 3 ? x.nodeValue!.length : x.childNodes.length);
  n.setStart(a, len(a, ao)); n.setEnd(b, len(b, bo)); setSel(n);
}
const rangeTo = (b: HTMLElement, r: Range, end: boolean) => {
  const d = document.createRange();
  if (end) { d.setStart(r.endContainer, r.endOffset); const l = Array.from(b.childNodes).find(isList); l ? d.setEndBefore(l) : d.setEnd(b, b.childNodes.length); }
  else { d.setStart(b, 0); d.setEnd(r.startContainer, r.startOffset); }
  return d;
};
const noContent = (d: Range) => !d.toString().replace(ZWRE, "") && !d.cloneContents().querySelector("img,[data-mention]");
const atStart = (b: HTMLElement, r: Range) => noContent(rangeTo(b, r, false));
const atEnd = (b: HTMLElement, r: Range) => noContent(rangeTo(b, r, true));

function split(b: HTMLElement, r: Range, tag?: string): HTMLElement {
  const tail = document.createRange(); tail.setStart(r.endContainer, r.endOffset); tail.setEnd(b, b.childNodes.length);
  const nb = tag ? live(tag) : (b.cloneNode(false) as HTMLElement);
  nb.removeAttribute("data-checked"); if (tag && b.style.textAlign) nb.style.textAlign = b.style.textAlign;
  nb.appendChild(tail.extractContents()); b.after(nb); fillBr(b); fillBr(nb); return nb;
}
function indent(li: HTMLElement) {
  const p = li.previousElementSibling as HTMLElement | null; if (!p) return false;
  let sub = p.lastElementChild as HTMLElement | null; if (!isList(sub)) { sub = sameList(li.parentElement!); p.appendChild(sub); }
  sub.appendChild(li); return true;
}
function outdent(li: HTMLElement) {
  const L = li.parentElement!, pl = L.parentElement; if (!pl || pl.localName !== "li") return false;
  const rest: Element[] = []; for (let n = li.nextElementSibling; n; n = n.nextElementSibling) rest.push(n);
  if (rest.length) { let sub = li.lastElementChild as HTMLElement | null; if (!isList(sub)) { sub = sameList(L); li.appendChild(sub); } rest.forEach((n) => sub!.appendChild(n)); }
  pl.after(li); if (!L.children.length) L.remove(); return true;
}
function liToBlock(li: HTMLElement, tag: string): HTMLElement {
  while (outdent(li));
  const L = li.parentElement!, b = live(tag), after: Element[] = []; for (let n = li.nextElementSibling; n; n = n.nextElementSibling) after.push(n);
  const nested = Array.from(li.children).filter(isList), own = Array.from(li.childNodes).filter((c) => !isList(c));
  if (li.style.textAlign) b.style.textAlign = li.style.textAlign;
  if (tag === "pre") b.textContent = own.map((c) => c.textContent).join(""); else b.append(...own);
  const tail = sameList(L); nested.forEach((n) => tail.append(...Array.from(n.children))); after.forEach((x) => tail.append(x));
  L.after(b); if (tail.children.length) b.after(tail);
  li.remove(); if (!L.children.length) L.remove(); fillBr(b); return b;
}
function rename(b: HTMLElement, tag: string): HTMLElement {
  if (b.localName === tag) return b;
  const n = live(tag); if (b.style.textAlign) n.style.textAlign = b.style.textAlign;
  if (tag === "pre") n.textContent = b.textContent; else n.append(...Array.from(b.childNodes));
  b.replaceWith(n); fillBr(n); return n;
}
function mergeAdj(L: HTMLElement) {
  const same = (o: Element | null) => o && o.localName === L.localName && o.hasAttribute("data-task") === L.hasAttribute("data-task");
  const p = L.previousElementSibling; if (same(p)) { p!.append(...Array.from(L.children)); L.remove(); L = p as HTMLElement; }
  const n = L.nextElementSibling; if (same(n)) { L.append(...Array.from(n!.children)); n!.remove(); }
}
function mergeInto(target: HTMLElement, b: HTMLElement) {
  if (target.localName === "pre") { target.textContent = (target.textContent || "") + (b.textContent || ""); b.remove(); caretEnd(target); return; }
  const l = target.lastChild; if (l?.nodeName === "BR") l.remove();
  const pos = target.childNodes.length;
  Array.from(b.childNodes).forEach((c) => { if (!(c.nodeName === "BR" && b.childNodes.length === 1)) target.appendChild(c); });
  b.remove(); fillBr(target); setCaret(target, Math.min(pos, target.childNodes.length));
}

/* ───────── tipos ───────── */

type Snap = { h: string; p?: [number[], number, number[], number] };
type Fmt = { b?: boolean; i?: boolean; u?: boolean; s?: boolean; code?: boolean; a?: boolean; block?: string; align?: string };
type MenuS = { kind: "/" | "@"; x: number; y: number; q: string; i: number };
type PopS = { kind: "link" | "img"; x: number; y: number; a?: HTMLAnchorElement; href: string; edit: boolean; text: boolean };
type MenuItem = { id: string; label: string; hint?: string; k: string; run: () => void };

export type RichTextEditorProps = {
  /** HTML (controlado). Se sanea al entrar; `onChange` entrega HTML saneado. */
  value?: string; defaultValue?: string; onChange?: (html: string) => void;
  placeholder?: string; readOnly?: boolean;
  /** Sin barra fija (queda la burbuja al seleccionar y el menú «/»); alto mínimo menor. */
  compact?: boolean;
  /** Habilita @menciones: se insertan como `<span data-mention="id">@Nombre</span>`. */
  mentions?: { id: string; label: string }[];
  minHeight?: number | string; maxHeight?: number | string;
  /** Contador de palabras y caracteres (por defecto sí). */
  counter?: boolean;
  id?: string; className?: string; "aria-label"?: string;
};

const mac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
const Ic = ({ d, children }: { d?: string; children?: ReactNode }) => <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d && <path d={d} />}{children}</svg>;
const T = ({ c, st }: { c: string; st?: CSSProperties }) => <span aria-hidden style={{ font: "700 13px/1 var(--fx-font)", ...st }}>{c}</span>;

/* ───────── popovers (enlace/imagen y menú «/» «@») ───────── */

function UrlPop({ s, onClose, onApply, onRemove }: { s: PopS; onClose: () => void; onApply: (url: string, extra: string) => void; onRemove: () => void }) {
  const [edit, setEdit] = useState(s.edit), [url, setUrl] = useState(s.href), [extra, setExtra] = useState(""), [err, setErr] = useState("");
  const f = useFloat({ open: true, anchor: { x: s.x, y: s.y }, placement: "bottom-start", onClose }), inp = useRef<HTMLInputElement>(null), img = s.kind === "img";
  useEffect(() => { if (edit) inp.current?.focus(); }, [edit]);
  const go = (e: React.FormEvent) => { e.preventDefault(); const u = normalizeUrl(url, !img); if (!u) return setErr(img ? "Escribe la dirección de una imagen (https://…)." : "Escribe una dirección válida: https://…, un correo o un teléfono."); onApply(u, extra); };
  return (
    <div ref={f.ref} popover="manual" className="fx-pop fx-pop--card fx-rte__pop" style={f.style} role="dialog" aria-label={img ? "Insertar imagen" : "Enlace"}>
      {!edit ? <>
        <a className="fx-rte__href" href={s.href} target="_blank" rel="noopener noreferrer" title={s.href}>{s.href}</a>
        <div className="fx-rte__row"><button type="button" className="fx-rte__pb" onClick={() => setEdit(true)}>Editar</button><button type="button" className="fx-rte__pb" data-danger onClick={onRemove}>Quitar enlace</button></div>
      </> : <form onSubmit={go} className="fx-rte__form" noValidate>
        <label className="fx-rte__lbl">{img ? "Dirección de la imagen" : "Dirección del enlace"}<input ref={inp} className="fx-input" value={url} onChange={(e) => { setUrl(e.target.value); setErr(""); }} placeholder="https://…" inputMode="url" aria-invalid={!!err} autoComplete="off" /></label>
        {(img || s.text) && <label className="fx-rte__lbl">{img ? "Descripción (texto alternativo)" : "Texto del enlace"}<input className="fx-input" value={extra} onChange={(e) => setExtra(e.target.value)} autoComplete="off" /></label>}
        <div role="alert" className="fx-rte__err">{err}</div>
        <div className="fx-rte__row"><button type="submit" className="fx-rte__pb" data-primary>{img ? "Insertar" : s.a ? "Guardar" : "Aplicar"}</button>{s.a && <button type="button" className="fx-rte__pb" data-danger onClick={onRemove}>Quitar enlace</button>}</div>
      </form>}
    </div>
  );
}

function MenuPop({ m, items, id, onPick, onClose }: { m: MenuS; items: MenuItem[]; id: string; onPick: (i: MenuItem) => void; onClose: () => void }) {
  const f = useFloat({ open: true, anchor: { x: m.x, y: m.y }, placement: "bottom-start", onClose });
  useLayoutEffect(() => { f.place(); }, [items.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { document.getElementById(`${id}-o${m.i}`)?.scrollIntoView({ block: "nearest" }); }, [m.i, id]);
  return (
    <div ref={f.ref} popover="manual" className="fx-pop fx-rte__menu" style={f.style} role="listbox" id={id} aria-label={m.kind === "/" ? "Bloques" : "Menciones"}>
      {m.kind === "/" && <p className="fx-pop__lbl">Bloques</p>}
      {items.map((it, i) => <div key={it.id} id={`${id}-o${i}`} role="option" aria-selected={i === m.i} data-active={i === m.i || undefined} className="fx-pop__item" onMouseDown={(e) => e.preventDefault()} onClick={() => onPick(it)}><span>{it.label}</span>{it.hint && <span className="fx-rte__hint">{it.hint}</span>}</div>)}
      {!items.length && <p className="fx-pop__lbl">Sin resultados</p>}
    </div>
  );
}

function Bubble({ x, y, tools }: { x: number; y: number; tools: ReactNode }) {
  const f = useFloat({ open: true, anchor: { x, y }, placement: "top", dismiss: false, offset: 10 });
  useLayoutEffect(() => { f.place(); }, [x, y]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={f.ref} popover="manual" className="fx-pop fx-rte__bubble" style={f.style} role="toolbar" aria-label="Formato de la selección" onMouseDown={(e) => e.preventDefault()}>{tools}</div>;
}

/* ───────── componente ───────── */

export function RichTextEditor({ value, defaultValue = "", onChange, placeholder = "Escribe algo, o «/» para elegir un bloque…", readOnly, compact, mentions, minHeight, maxHeight, counter = true, id, className, "aria-label": label = "Editor de texto enriquecido" }: RichTextEditorProps) {
  const uid = useId(), edId = id ?? `${uid}-ed`, ed = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null);
  const saved = useRef<Range | null>(null), last = useRef(""), trig = useRef<{ n: Text; o: number } | null>(null), oc = useRef(onChange); oc.current = onChange;
  const H = useRef({ s: [] as Snap[], i: 0, typing: false, t: 0 }), A = useRef<Record<string, any>>({});
  const [fmt, setFmt] = useState<Fmt>({}), [stat, setStat] = useState({ w: 0, c: 0 }), [bub, setBub] = useState<{ x: number; y: number } | null>(null);
  const [menu, setMenu] = useState<MenuS | null>(null), [pop, setPop] = useState<PopS | null>(null), [tab, setTab] = useState(0), [, force] = useState(0);
  const R = () => ed.current!, inRoot = () => { const s = selection(); if (!s?.rangeCount) return null; const r = s.getRangeAt(0); return R().contains(r.commonAncestorContainer) ? r : null; };
  const closest = (n: Node | null, s: string) => closestIn(n, s, R()), top = (n: Node | null) => topOf(n, R());
  const MOD = mac() ? "⌘" : "Ctrl+";

  /* —— historial y emisión —— */
  const pathOf = (n: Node) => { const p: number[] = []; while (n !== R() && n.parentNode) { p.unshift(Array.prototype.indexOf.call(n.parentNode.childNodes, n)); n = n.parentNode; } return p; };
  const nodeAt = (p: number[]) => p.reduce<Node | null>((n, i) => n?.childNodes[i] ?? null, R());
  const take = (): Snap => { const r = inRoot(); return { h: R().innerHTML, p: r ? [pathOf(r.startContainer), r.startOffset, pathOf(r.endContainer), r.endOffset] : undefined }; };
  const restore = (s: Snap) => {
    R().innerHTML = s.h;
    if (s.p) { const a = nodeAt(s.p[0]), b = nodeAt(s.p[2]); if (a && b) { const r = document.createRange(); try { r.setStart(a, s.p[1]); r.setEnd(b, s.p[3]); setSel(r); } catch { /* instantánea sin selección válida */ } } }
  };
  const rec = (typing: boolean) => {
    const h = H.current, now = Date.now(), snap = take();
    if (typing && h.typing && now - h.t < 800 && h.i > 0) h.s[h.i] = snap;
    else { h.s.length = h.i + 1; h.s.push(snap); h.i++; if (h.s.length > 200) { h.s.shift(); h.i--; } }
    h.typing = typing; h.t = now;
  };
  const stats = () => {
    const r = R(), t = r.innerText.replace(/\n+$/, ""), w = (t.match(/\S+/g) || []).length;
    setStat((o) => (o.w === w && o.c === t.length ? o : { w, c: t.length }));
    r.toggleAttribute("data-empty", r.children.length === 1 && r.firstElementChild!.localName === "p" && !r.textContent && !r.querySelector("img"));
  };
  const emit = () => { const h = html(clean(R())); stats(); if (h !== last.current) { last.current = h; oc.current?.(h); } };
  const commit = (typing = false) => { rec(typing); emit(); readFmt(); };
  const undo = () => { const h = H.current; if (h.i > 0) { restore(h.s[--h.i]); h.typing = false; emit(); readFmt(); } };
  const redo = () => { const h = H.current; if (h.i < h.s.length - 1) { restore(h.s[++h.i]); h.typing = false; emit(); readFmt(); } };
  const load = (v: string) => { const c = clean(v); R().replaceChildren(...Array.from(c.childNodes)); decorate(R()); };

  useLayoutEffect(() => { load(value ?? defaultValue); last.current = html(clean(R())); H.current = { s: [{ h: R().innerHTML }], i: 0, typing: false, t: 0 }; stats(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (value !== undefined && value !== last.current) { load(value); last.current = html(clean(R())); H.current = { s: [{ h: R().innerHTML }], i: 0, typing: false, t: 0 }; stats(); } }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  /* —— estado de formato —— */
  function readFmt() {
    const r = inRoot(); if (!r) return;
    const n = r.startContainer, e = (n.nodeType === 1 ? n : n.parentElement) as Element, b = top(n), li = closest(n, "li"), L = li?.parentElement;
    const f: Fmt = { b: !!e.closest("b,strong"), i: !!e.closest("i,em"), u: !!e.closest("u"), s: !!e.closest("s,strike,del"), code: !!closest(n, "code"), a: !!closest(n, "a"),
      block: li ? (L!.hasAttribute("data-task") ? "task" : L!.localName) : b?.localName ?? "p", align: (li ?? b)?.style.textAlign || "left" };
    setFmt((o) => (JSON.stringify(o) === JSON.stringify(f) ? o : f));
  }

  /* —— operaciones —— */
  const focusEd = () => { const r = R(), was = document.activeElement === r; r.focus({ preventScroll: true }); if ((!was || !inRoot()) && saved.current) setSel(saved.current); };
  const act = (fn: () => void) => { if (readOnly) return; focusEd(); fn(); if (!inRoot()) { const b = R().lastElementChild as HTMLElement; if (b) caretEnd(b); } commit(); };
  const units = (r: Range): HTMLElement[] => {
    const a = top(r.startContainer); let z = top(r.endContainer); const out: HTMLElement[] = [];
    if (!a || !z) return out;
    if (!r.collapsed && r.endOffset === 0 && z !== a && z.previousElementSibling) z = z.previousElementSibling as HTMLElement;
    for (let b: Element | null = a; b; b = b.nextElementSibling) {
      if (isList(b)) { const cl = closest(r.startContainer, "li"); b.querySelectorAll<HTMLElement>("li").forEach((li) => { if (r.collapsed ? li === cl : ownNodes(li).some((c) => r.intersectsNode(c))) out.push(li); }); }
      else out.push(b as HTMLElement);
      if (b === z) break;
    }
    return out;
  };
  const mark = (c: string) => act(() => { if (closest(inRoot()?.startContainer ?? null, "pre")) return; document.execCommand("styleWithCSS", false, "false"); document.execCommand(c); });
  const toggleCode = () => act(() => {
    const r = inRoot()!, c = closest(r.startContainer, "code");
    if (closest(r.startContainer, "pre")) return;
    if (c) { const [a, ao, b, bo] = [r.startContainer, r.startOffset, r.endContainer, r.endOffset]; c.replaceWith(...Array.from(c.childNodes)); if (a.isConnected && b.isConnected) { const n = document.createRange(); n.setStart(a, ao); n.setEnd(b, bo); setSel(n); } return; }
    if (r.collapsed || top(r.startContainer) !== top(r.endContainer)) return;
    const code = live("code"); code.appendChild(r.extractContents()); code.querySelectorAll("code").forEach((x) => x.replaceWith(...Array.from(x.childNodes))); r.insertNode(code); const n = document.createRange(); n.selectNodeContents(code); setSel(n);
  });
  const setBlock = (tag: string) => act(() => {
    const r = inRoot()!, us = units(r).filter((u) => u.localName !== "hr"); if (!us.length) return;
    const to = us.every((u) => u.localName === tag) ? "p" : tag; let lastB: HTMLElement | null = null;
    keep(() => us.forEach((u) => { lastB = u.localName === "li" ? liToBlock(u, to) : rename(u, to); }));
    if (!inRoot() && lastB) caretEnd(lastB);
  });
  const newList = (kind: string) => { const L = live(kind === "ol" ? "ol" : "ul"); if (kind === "task") L.setAttribute("data-task", ""); return L; };
  const toggleList = (kind: "ul" | "ol" | "task", checked?: boolean) => act(() => {
    const r = inRoot()!, us = units(r).filter((u) => u.localName !== "hr" && u.localName !== "pre"); if (!us.length) return;
    const isKind = (L: HTMLElement) => (kind === "ol" ? L.localName === "ol" : L.localName === "ul" && L.hasAttribute("data-task") === (kind === "task"));
    let lastB: HTMLElement | null = null;
    keep(() => {
      if (us.every((u) => u.localName === "li" && isKind(u.parentElement!))) { us.forEach((li) => { lastB = liToBlock(li, "p"); }); return; }
      const touched = new Set<HTMLElement>(); let cur: HTMLElement | null = null;
      for (const u of us) {
        if (u.localName === "li") { let L = u.parentElement!; if (!isKind(L)) { const n = newList(kind); n.append(...Array.from(L.children)); L.replaceWith(n); L = n; if (kind !== "task") L.querySelectorAll("li").forEach((x) => x.removeAttribute("data-checked")); } touched.add(L); cur = null; }
        else { if (!cur) { cur = newList(kind); u.before(cur); touched.add(cur); } const li = live("li"); if (u.style.textAlign) li.style.textAlign = u.style.textAlign; li.append(...Array.from(u.childNodes)); u.remove(); cur.appendChild(li); fillBr(li); lastB = li; if (checked) li.setAttribute("data-checked", "true"); }
      }
      touched.forEach((L) => { if (L.isConnected) mergeAdj(L); });
    });
    if (!inRoot() && lastB) caretEnd(lastB);
  });
  const setAlign = (v: string) => act(() => { units(inRoot()!).forEach((u) => { if (u.localName === "hr") return; if (v === "left") u.style.removeProperty("text-align"); else u.style.textAlign = v; if (!u.getAttribute("style")) u.removeAttribute("style"); }); });
  const insertHr = () => act(() => {
    const b = top(inRoot()!.startContainer); if (!b) return;
    const hr = live("hr"); if (b.localName === "p" && isEmpty(b)) (b as HTMLElement).replaceWith(hr); else b.after(hr);
    let nx = hr.nextElementSibling as HTMLElement | null; if (!nx || nx.localName === "hr") { nx = live("p"); fillBr(nx); hr.after(nx); }
    caretStart(nx);
  });
  const insertImg = (src: string, alt = "") => {
    const u = safeUrl(src, true); if (!u) return; focusEd();
    const img = live("img"); img.setAttribute("src", u); if (alt) img.setAttribute("alt", alt);
    let r = inRoot() ?? (() => { const n = document.createRange(); n.selectNodeContents(R()); n.collapse(false); return n; })();
    const b = top(r.startContainer);
    if (b && (b.localName === "pre" || b.localName === "hr")) { const p = live("p"); b.after(p); r = document.createRange(); r.setStart(p, 0); }
    r.deleteContents(); r.insertNode(img); const n = document.createRange(); n.setStartAfter(img); n.collapse(true); setSel(n);
    const bb = top(img); if (bb) bb.querySelectorAll(":scope > br").forEach((x) => { if (bb.childNodes.length > 1 && x === bb.lastChild) x.remove(); });
    commit();
  };
  const addFile = (f: File) => { const fr = new FileReader(); fr.onload = () => insertImg(String(fr.result), f.name.replace(/\.[^.]+$/, "")); fr.readAsDataURL(f); };
  const openPop = (kind: "link" | "img", a?: HTMLAnchorElement) => {
    if (readOnly) return; const r = inRoot() ?? saved.current; if (!r) return; saved.current = r.cloneRange();
    const anc = a ?? (kind === "link" ? (closest(r.startContainer, "a") as HTMLAnchorElement | null) : null) ?? undefined;
    let b = (anc ? anc.getBoundingClientRect() : r.getBoundingClientRect()); if (!b.width && !b.height) { const t = top(r.startContainer); if (t) b = t.getBoundingClientRect(); }
    setBub(null); setMenu(null); setPop({ kind, x: b.left, y: b.bottom, a: anc, href: anc?.getAttribute("href") ?? "", edit: kind === "img" || !anc, text: kind === "link" && r.collapsed && !anc });
  };
  const closePop = () => { setPop(null); requestAnimationFrame(() => focusEd()); };
  const applyPop = (u: string, extra: string) => {
    const s = pop!; setPop(null); focusEd();
    if (s.kind === "img") return insertImg(u, extra);
    if (s.a) s.a.setAttribute("href", u);
    else { const r = inRoot(); if (r && r.collapsed) { const a = live("a"); a.setAttribute("href", u); a.textContent = extra.trim() || u; r.insertNode(a); const n = document.createRange(); n.setStartAfter(a); n.collapse(true); setSel(n); } else document.execCommand("createLink", false, u); }
    commit();
  };
  const removeLink = () => { const s = pop!; setPop(null); focusEd(); if (s.a) { const a = s.a, [f, l] = [a.firstChild, a.lastChild]; a.replaceWith(...Array.from(a.childNodes)); if (f && l) { const n = document.createRange(); n.setStartBefore(f); n.setEndAfter(l); setSel(n); } } else document.execCommand("unlink"); commit(); };

  /* —— menú «/» y «@» —— */
  const blockItems = (): MenuItem[] => [
    { id: "p", label: "Párrafo", hint: "Texto normal", k: "parrafo texto", run: () => setBlock("p") },
    { id: "h1", label: "Título 1", hint: "#", k: "titulo encabezado h1", run: () => setBlock("h1") },
    { id: "h2", label: "Título 2", hint: "##", k: "titulo encabezado h2", run: () => setBlock("h2") },
    { id: "h3", label: "Título 3", hint: "###", k: "titulo encabezado h3", run: () => setBlock("h3") },
    { id: "ul", label: "Lista con viñetas", hint: "-", k: "lista vinetas", run: () => toggleList("ul") },
    { id: "ol", label: "Lista numerada", hint: "1.", k: "lista numerada", run: () => toggleList("ol") },
    { id: "task", label: "Lista de tareas", hint: "[]", k: "tareas pendientes checklist", run: () => toggleList("task") },
    { id: "q", label: "Cita", hint: ">", k: "cita quote", run: () => setBlock("blockquote") },
    { id: "pre", label: "Bloque de código", hint: "```", k: "codigo code", run: () => setBlock("pre") },
    { id: "hr", label: "Divisor", hint: "---", k: "divisor regla linea", run: insertHr },
    { id: "img", label: "Imagen", k: "imagen foto", run: () => openPop("img") },
  ];
  const menuItems = (): MenuItem[] => {
    if (!menu) return []; const q = norm(menu.q);
    if (menu.kind === "@") return (mentions || []).filter((m) => norm(m.label).includes(q)).map((m) => ({ id: m.id, label: m.label, k: m.label, run: () => insertMention(m) }));
    return blockItems().filter((i) => !q || norm(i.label).includes(q) || i.k.includes(q));
  };
  const insertMention = (m: { id: string; label: string }) => {
    const r = inRoot(); if (!r) return; const s = live("span"); s.setAttribute("data-mention", m.id); s.setAttribute("contenteditable", "false"); s.textContent = "@" + m.label;
    const sp = document.createTextNode(" "); r.insertNode(sp); r.insertNode(s); setCaret(sp, 1);
  };
  const pick = (it: MenuItem) => {
    const t = trig.current, r = inRoot(); if (!t || !r) return setMenu(null);
    const d = document.createRange(); d.setStart(t.n, t.o); d.setEnd(t.n, Math.max(t.o, r.startOffset)); d.deleteContents(); setCaret(t.n, t.o);
    const b = top(t.n); if (b && b.localName !== "hr") fillBr(b);
    setMenu(null); trig.current = null; focusEd();
    if (menu!.kind === "@") { it.run(); commit(); } else it.run();
  };
  const checkMenu = (): string | null => {
    const t = trig.current, r = inRoot(); if (!t || !r || !r.collapsed || r.startContainer !== t.n || r.startOffset <= t.o || !t.n.isConnected) return null;
    const q = t.n.data.slice(t.o + 1, r.startOffset); return /\s/.test(t.n.data.slice(t.o, r.startOffset)) || t.n.data[t.o] !== (menu?.kind ?? t.n.data[t.o]) ? null : q;
  };
  const tryOpen = (ch: string) => {
    const r = inRoot(); if (!r || !r.collapsed || r.startContainer.nodeType !== 3) return;
    const n = r.startContainer as Text, o = r.startOffset; if (n.data[o - 1] !== ch) return; const prev = n.data[o - 2]; if (prev && !/[\s ]/.test(prev)) return;
    if (closest(n, "pre") || (ch === "@" && !mentions?.length)) return;
    const d = document.createRange(); d.setStart(n, o - 1); d.setEnd(n, o); let b = d.getBoundingClientRect(); if (!b.width && !b.height) b = top(n)!.getBoundingClientRect();
    trig.current = { n, o: o - 1 }; setBub(null); setMenu({ kind: ch as "/" | "@", x: b.left, y: b.bottom, q: "", i: 0 });
  };

  /* —— Markdown al escribir —— */
  const INL: [RegExp, string][] = [[/\*\*([^*\s](?:[^*]*[^*\s])?)\*\*$/, "strong"], [/~~([^~\s](?:[^~]*[^~\s])?)~~$/, "s"], [/`([^`\s](?:[^`]*[^`\s])?)`$/, "code"], [/(?<![*\w])\*([^*\s](?:[^*]*[^*\s])?)\*$/, "em"], [/(?<![_\w])_([^_\s](?:[^_]*[^_\s])?)_$/, "em"]];
  const inlineMd = () => {
    const r = inRoot(); if (!r || !r.collapsed || r.startContainer.nodeType !== 3 || closest(r.startContainer, "pre,code")) return false;
    const n = r.startContainer as Text, o = r.startOffset, before = n.data.slice(0, o);
    for (const [re, tag] of INL) {
      const m = re.exec(before); if (!m) continue;
      const d = document.createRange(); d.setStart(n, m.index); d.setEnd(n, o); d.deleteContents();
      const e = live(tag); e.textContent = m[1]; d.insertNode(e);
      const after = document.createTextNode("​"); e.after(after); setCaret(after, 1); return true;
    }
    return false;
  };
  const mdSpace = (): boolean => {
    const r = inRoot(); if (!r || !r.collapsed) return false; const b = top(r.startContainer); if (!b || b.localName !== "p") return false;
    const m = /^(#{1,3}|[-*+]|\d{1,3}\.|>|\[\s?\]|\[[xX]\])$/.exec(rangeTo(b, r, false).toString()); if (!m) return false;
    const d = rangeTo(b, r, false); d.deleteContents(); fillBr(b); const t = m[1];
    if (t[0] === "#") setBlock("h" + t.length); else if (t === ">") setBlock("blockquote"); else if (t[0] === "[") toggleList("task", /x/i.test(t)); else toggleList(/\d/.test(t) ? "ol" : "ul");
    return true;
  };

  /* —— Intro, Retroceso, normalización —— */
  const enter = (): boolean => {
    const r = inRoot(); if (!r) return false; if (!r.collapsed) r.deleteContents();
    const b = top(r.startContainer); if (!b) return false; const li = closest(r.startContainer, "li");
    if (b.localName === "pre") {
      b.normalize(); const after = document.createRange(); after.setStart(r.startContainer, r.startOffset); after.setEnd(b, b.childNodes.length);
      const ae = after.toString(), be = rangeTo(b, r, false).toString(), end = /^\n?$/.test(ae);
      if (end && (be === "" || be.endsWith("\n"))) { b.textContent = (b.textContent || "").replace(/\n+$/, ""); const p = live("p"); fillBr(p); if (b.textContent) b.after(p); else b.replaceWith(p); caretStart(p); return true; }
      const n = document.createTextNode("\n"); r.insertNode(n); if (ae === "") b.appendChild(document.createTextNode("\n")); const c = document.createRange(); c.setStartAfter(n); c.collapse(true); setSel(c); return true;
    }
    if (b.localName === "p" && !li) {
      const t = b.textContent || "";
      if (/^```\w*$/.test(t)) { const pre = live("pre"); pre.textContent = "\n"; b.replaceWith(pre); setCaret(pre.firstChild!, 0); return true; }
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(t)) { b.textContent = ""; fillBr(b); insertHrAt(b); return true; }
    }
    const target = li ?? b;
    if (isEmpty(target) && (li || b.localName !== "p")) { if (li) { if (!outdent(li)) { const p = liToBlock(li, "p"); caretStart(p); } } else caretStart(rename(b, "p")); return true; }
    const nb = split(target, r, !li && /^h[1-3]$/.test(b.localName) && atEnd(b, r) ? "p" : undefined); caretStart(nb); return true;
  };
  const insertHrAt = (b: HTMLElement) => { const hr = live("hr"); b.replaceWith(hr); let nx = hr.nextElementSibling as HTMLElement | null; if (!nx || nx.localName === "hr") { nx = live("p"); fillBr(nx); hr.after(nx); } caretStart(nx); };
  const backspace = (): boolean => {
    const r = inRoot(); if (!r || !r.collapsed) return false; const b = top(r.startContainer); if (!b) return false; const li = closest(r.startContainer, "li");
    if (!(li ?? b).isConnected || !atStart(li ?? b, r)) return false;
    if (li) { if (!outdent(li)) { const p = liToBlock(li, "p"); caretStart(p); } return true; }
    if (b.localName !== "p") { const p = rename(b, "p"); caretStart(p); return true; }
    const prev = b.previousElementSibling as HTMLElement | null; if (!prev) return false;
    if (prev.localName === "hr") { prev.remove(); return true; }
    let t: HTMLElement | null = prev; if (isList(prev)) { t = prev.lastElementChild as HTMLElement; while (t && isList(t.lastElementChild)) t = t.lastElementChild!.lastElementChild as HTMLElement; }
    if (!t) return false; mergeInto(t, b); return true;
  };
  const del = (): boolean => {
    const r = inRoot(); if (!r || !r.collapsed) return false; const b = top(r.startContainer); if (!b || !/^(p|h[1-3]|blockquote)$/.test(b.localName) || !atEnd(b, r)) return false;
    const nx = b.nextElementSibling as HTMLElement | null; if (!nx) return false;
    if (nx.localName === "hr") { nx.remove(); return true; }
    if (/^(p|h[1-3]|blockquote)$/.test(nx.localName)) { mergeInto(b, nx); return true; }
    return false;
  };
  /** Selección que abarca todo el contenido (Ctrl+A, Supr): se vacía a un párrafo, no a una lista/título vacío. */
  const everything = () => {
    const r = inRoot(); if (!r || r.collapsed) return false;
    const a = document.createRange(), z = document.createRange(); a.setStart(R(), 0); a.setEnd(r.startContainer, r.startOffset); z.setStart(r.endContainer, r.endOffset); z.setEnd(R(), R().childNodes.length);
    return noContent(a) && noContent(z);
  };
  const fix = () => {
    const root = R(); if (!root.firstChild) { const p = live("p"); fillBr(p); root.appendChild(p); return setCaret(p, 0); }
    /* listas rotas por «seleccionar todo + borrar» o pegar: sin <li> se retiran; texto suelto se envuelve en <li> */
    keep(() => root.querySelectorAll<HTMLElement>("ul,ol").forEach((L) => {
      if (!L.isConnected) return;
      Array.from(L.childNodes).forEach((c) => { if (c.nodeName !== "LI" && !isList(c) && (c.nodeType !== 3 || c.nodeValue)) { const li = live("li"); c.replaceWith(li); li.appendChild(c); } });
      if (!L.querySelector(":scope > li")) L.remove();
    }));
    if (!root.firstChild) { const p = live("p"); fillBr(p); root.appendChild(p); return setCaret(p, 0); }
    keep(() => { for (const c of Array.from(root.childNodes)) {
      if (c.nodeType === 1 && /^(P|H1|H2|H3|UL|OL|BLOCKQUOTE|PRE|HR)$/.test(c.nodeName)) continue;
      const p = live("p");
      if (c.nodeName === "DIV") { p.append(...Array.from(c.childNodes)); c.replaceWith(p); fillBr(p); if (!inRoot()) setCaret(p, 0); } else { c.replaceWith(p); p.append(c); }
    } });
  };

  /* —— pegar —— */
  const insertNodes = (nodes: Node[]) => {
    const r = inRoot(); if (!r || !nodes.length) return; if (!r.collapsed) r.deleteContents();
    const b = top(r.startContainer); if (!b) return; const li = closest(r.startContainer, "li");
    const textual = (n: Node) => /^(P|H[1-3]|BLOCKQUOTE)$/.test(n.nodeName);
    if (li || b.localName !== "p" && b.localName !== "hr" || (nodes.length === 1 && textual(nodes[0]))) {
      const f = document.createDocumentFragment();
      nodes.forEach((n, i) => { if (i && f.lastChild) f.appendChild(document.createTextNode(" ")); const src: Node[] = isList(n) ? Array.from(n.querySelectorAll("li")).map((x) => x) : textual(n) ? [n] : [n]; src.forEach((s) => { if (s.nodeType === 3 || !(textual(s) || s.nodeName === "LI")) f.appendChild(s); else ownNodes(s as HTMLElement).forEach((c) => f.appendChild(c.cloneNode(true))); }); });
      const lastN = f.lastChild; r.insertNode(f); if (lastN) { const n = document.createRange(); n.setStartAfter(lastN); n.collapse(true); setSel(n); } return;
    }
    let lastB: HTMLElement;
    if (isEmpty(b)) { const f = document.createDocumentFragment(); nodes.forEach((n) => f.appendChild(n)); lastB = f.lastChild as HTMLElement; (b as HTMLElement).replaceWith(f); }
    else if (atStart(b, r)) { nodes.forEach((n) => b.before(n)); lastB = nodes[nodes.length - 1] as HTMLElement; }
    else {
      if (!atEnd(b, r)) split(b, r);
      lastB = nodes[nodes.length - 1] as HTMLElement;
      if (nodes[0].nodeName === "P" && b.localName === "p") { /* el primer párrafo pegado continúa la línea actual */
        const first = nodes.shift()!; b.querySelectorAll(":scope > br").forEach((x) => x.remove()); b.append(...Array.from(first.childNodes)); if (!nodes.length) lastB = b;
      }
      nodes.slice().reverse().forEach((n) => b.after(n));
    }
    decorate(R()); if (lastB.nodeType === 1) caretEnd(isList(lastB) ? (lastB.querySelector("li:last-child") as HTMLElement) ?? lastB : lastB);
  };
  const onPaste = (e: React.ClipboardEvent) => {
    e.preventDefault(); if (readOnly) return;
    const cd = e.clipboardData, files = Array.from(cd.files).filter((f) => f.type.startsWith("image/")), h = cd.getData("text/html"), t = cd.getData("text/plain"), r = inRoot();
    if (files.length && !t.trim()) { files.forEach(addFile); return; }
    if (!r) return;
    if (closest(r.startContainer, "pre")) { r.deleteContents(); const n = document.createTextNode(t.replace(/\r/g, "")); r.insertNode(n); const c = document.createRange(); c.setStartAfter(n); c.collapse(true); setSel(c); commit(); return; }
    if (!r.collapsed && /^https?:\/\/\S+$/i.test(t.trim())) { const u = normalizeUrl(t.trim(), false); if (u) { document.execCommand("createLink", false, u); commit(); return; } }
    if (h) insertNodes(Array.from(clean(h).childNodes));
    else { const ps = t.replace(/\r/g, "").split("\n").map((l) => { const p = live("p"); p.textContent = l; return p; }); if (ps.length === 1) { r.deleteContents(); const n = document.createTextNode(ps[0].textContent!); r.insertNode(n); const c = document.createRange(); c.setStartAfter(n); c.collapse(true); setSel(c); } else insertNodes(ps); }
    commit();
  };
  const onDrop = (e: React.DragEvent) => { const fs = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/")); if (!fs.length || readOnly) return; e.preventDefault(); const p = (document as any).caretPositionFromPoint?.(e.clientX, e.clientY), rr = p ? (() => { const n = document.createRange(); n.setStart(p.offsetNode, p.offset); n.collapse(true); return n; })() : (document as any).caretRangeFromPoint?.(e.clientX, e.clientY); if (rr && R().contains(rr.startContainer)) setSel(rr); fs.forEach(addFile); };

  /* —— eventos —— */
  A.current.before = (e: InputEvent) => {
    if (readOnly) return;
    const t = e.inputType;
    if (t === "historyUndo") { e.preventDefault(); undo(); }
    else if (t === "historyRedo") { e.preventDefault(); redo(); }
    else if (t === "insertParagraph") { if (menu) return e.preventDefault(); e.preventDefault(); if (enter()) commit(); }
    else if (t === "insertLineBreak") { const r = inRoot(); if (r && closest(r.startContainer, "pre")) { e.preventDefault(); if (enter()) commit(); } }
    else if (/^delete(Content|ByCut)/.test(t) && everything()) { e.preventDefault(); const p = live("p"); fillBr(p); R().replaceChildren(p); setCaret(p, 0); commit(); }
    else if (t === "deleteContentBackward") { if (backspace()) { e.preventDefault(); commit(); } }
    else if (t === "deleteContentForward") { if (del()) { e.preventDefault(); commit(); } }
    else if (t === "insertText" && e.data === " ") { if (mdSpace()) { e.preventDefault(); commit(); } }
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (readOnly) return;
    const k = e.key, mod = e.ctrlKey || e.metaKey;
    if (menu) {
      const its = menuItems();
      if (k === "ArrowDown" || k === "ArrowUp") { e.preventDefault(); if (its.length) setMenu({ ...menu, i: (menu.i + (k === "ArrowDown" ? 1 : -1) + its.length) % its.length }); return; }
      if (k === "Enter" || k === "Tab") { e.preventDefault(); if (its[menu.i]) pick(its[menu.i]); else setMenu(null); return; }
      if (k === "Escape") { e.preventDefault(); e.stopPropagation(); setMenu(null); return; }
    }
    if (mod && !e.altKey) {
      const l = k.toLowerCase();
      if (l === "b") mark("bold"); else if (l === "i") mark("italic"); else if (l === "u") mark("underline"); else if (l === "k") { e.stopPropagation(); openPop("link"); }
      else if (l === "z") (e.shiftKey ? redo : undo)(); else if (l === "y") redo();
      else if (l === "x" && e.shiftKey) mark("strikeThrough");
      else if (k === "Enter") { const r = inRoot(), li = r && closest(r.startContainer, "li"); if (li && li.parentElement!.hasAttribute("data-task")) { li.toggleAttribute("data-checked"); if (li.getAttribute("data-checked") === "") li.setAttribute("data-checked", "true"); commit(); } else return; }
      else return;
      e.preventDefault(); return;
    }
    if (k === "Tab" && !e.altKey) {
      const r = inRoot(); if (!r) return;
      if (closest(r.startContainer, "pre") && !e.shiftKey) { e.preventDefault(); r.deleteContents(); const n = document.createTextNode("  "); r.insertNode(n); const c = document.createRange(); c.setStartAfter(n); c.collapse(true); setSel(c); commit(); return; }
      const lis = units(r).filter((u) => u.localName === "li"); if (!lis.length) return;
      if (e.shiftKey && !lis.some((l) => l.parentElement!.parentElement?.localName === "li")) return;
      e.preventDefault(); keep(() => { if (e.shiftKey) lis.slice().reverse().forEach(outdent); else lis.forEach(indent); }); commit();
    }
  };
  const onInput = (e: React.FormEvent) => {
    const ne = e.nativeEvent as InputEvent; fix();
    if (ne.inputType === "insertText" && ne.data && /^[*_`~]$/.test(ne.data)) inlineMd();
    if (ne.inputType === "insertText" && (ne.data === "/" || ne.data === "@") && !menu) tryOpen(ne.data);
    else if (menu) { const q = checkMenu(); if (q === null) setMenu(null); else { const n = norm(q); const none = menu.kind === "@" ? !(mentions || []).some((m) => norm(m.label).includes(n)) : !blockItems().some((i) => norm(i.label).includes(n) || i.k.includes(n)); if (none && q.length > 1) setMenu(null); else setMenu({ ...menu, q, i: 0 }); } }
    commit(/^(insertText|deleteContent|insertCompositionText)/.test(ne.inputType));
  };
  const onClick = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement, a = t.closest("a");
    if (readOnly) { if (a) { e.preventDefault(); window.open(a.href, "_blank", "noopener,noreferrer"); } return; }
    if (t.localName === "li" && t.parentElement?.hasAttribute("data-task") && e.clientX - t.getBoundingClientRect().left < 28 && e.clientX >= t.getBoundingClientRect().left) { t.toggleAttribute("data-checked"); if (t.getAttribute("data-checked") === "") t.setAttribute("data-checked", "true"); commit(); return; }
    if (a && R().contains(a) && inRoot()?.collapsed) openPop("link", a as HTMLAnchorElement);
  };
  const onMouseDown = (e: React.MouseEvent) => { const t = e.target as HTMLElement; if (!readOnly && t.localName === "li" && t.parentElement?.hasAttribute("data-task") && e.clientX - t.getBoundingClientRect().left < 28) e.preventDefault(); };

  useEffect(() => { const r = R(), f = (e: Event) => A.current.before(e); r.addEventListener("beforeinput", f); return () => r.removeEventListener("beforeinput", f); }, []);
  useEffect(() => {
    let tm = 0;
    const on = () => {
      const r = inRoot(); if (r) saved.current = r.cloneRange();
      readFmt(); if (A.current.menu && checkMenu() === null) setMenu(null);
      clearTimeout(tm);
      tm = window.setTimeout(() => { const q = inRoot(); if (q && !q.collapsed && !readOnly && !closest(q.startContainer, "pre") && document.activeElement === R()) { const b = q.getBoundingClientRect(); setBub(b.width || b.height ? { x: b.left + b.width / 2, y: b.top } : null); } else setBub(null); }, r && !r.collapsed ? 160 : 0);
    };
    document.addEventListener("selectionchange", on); return () => { document.removeEventListener("selectionchange", on); clearTimeout(tm); };
  }, [readOnly]); // eslint-disable-line react-hooks/exhaustive-deps
  A.current.menu = menu;

  /* —— barra —— */
  type Tool = { id: string; label: string; icon: ReactNode; on?: boolean; run: () => void; kbd?: string } | "|";
  const B = fmt.block, bold: Tool = { id: "b", label: "Negrita", kbd: MOD + "B", icon: <T c="B" />, on: fmt.b, run: () => mark("bold") };
  const inlineTools: Tool[] = [bold,
    { id: "i", label: "Cursiva", kbd: MOD + "I", icon: <T c="I" st={{ fontStyle: "italic", fontWeight: 600 }} />, on: fmt.i, run: () => mark("italic") },
    { id: "u", label: "Subrayado", kbd: MOD + "U", icon: <T c="U" st={{ textDecoration: "underline" }} />, on: fmt.u, run: () => mark("underline") },
    { id: "s", label: "Tachado", kbd: MOD + "⇧X", icon: <T c="S" st={{ textDecoration: "line-through" }} />, on: fmt.s, run: () => mark("strikeThrough") },
    { id: "code", label: "Código en línea", icon: <Ic d="m5.5 4-4 4 4 4M10.5 4l4 4-4 4" />, on: fmt.code, run: toggleCode },
    { id: "a", label: "Enlace", kbd: MOD + "K", icon: <Ic d="M6.7 9.3a2.5 2.5 0 0 0 3.5 0l2.3-2.3a2.5 2.5 0 0 0-3.5-3.5l-.6.6M9.3 6.7a2.5 2.5 0 0 0-3.5 0L3.5 9a2.5 2.5 0 0 0 3.5 3.5l.6-.6" />, on: fmt.a, run: () => openPop("link") }];
  const tools: Tool[] = [
    { id: "undo", label: "Deshacer", kbd: MOD + "Z", icon: <Ic d="M4 6.5h5.5a3 3 0 0 1 0 6H6M4 6.5 6.5 4M4 6.5 6.5 9" />, run: () => act(undo) },
    { id: "redo", label: "Rehacer", kbd: MOD + "⇧Z", icon: <Ic d="M12 6.5H6.5a3 3 0 0 0 0 6H10M12 6.5 9.5 4M12 6.5 9.5 9" />, run: () => act(redo) }, "|",
    { id: "h1", label: "Título 1", icon: <T c="H1" />, on: B === "h1", run: () => setBlock("h1") },
    { id: "h2", label: "Título 2", icon: <T c="H2" />, on: B === "h2", run: () => setBlock("h2") },
    { id: "h3", label: "Título 3", icon: <T c="H3" />, on: B === "h3", run: () => setBlock("h3") }, "|", ...inlineTools, "|",
    { id: "ul", label: "Lista con viñetas", icon: <Ic d="M2.5 4h.01M2.5 8h.01M2.5 12h.01M6 4h8M6 8h8M6 12h8" />, on: B === "ul", run: () => toggleList("ul") },
    { id: "ol", label: "Lista numerada", icon: <T c="1." />, on: B === "ol", run: () => toggleList("ol") },
    { id: "task", label: "Lista de tareas", icon: <Ic d="M2.5 2.5h11v11h-11zM5.5 8.2 7.3 10l3.2-4" />, on: B === "task", run: () => toggleList("task") }, "|",
    { id: "q", label: "Cita", icon: <Ic d="M3 3v10M7 5h6M7 8h5M7 11h6" />, on: B === "blockquote", run: () => setBlock("blockquote") },
    { id: "pre", label: "Bloque de código", icon: <T c="{ }" st={{ fontFamily: "var(--fx-font-mono, monospace)", fontSize: 12 }} />, on: B === "pre", run: () => setBlock("pre") },
    { id: "hr", label: "Divisor", icon: <Ic d="M2 8h12" />, run: insertHr },
    { id: "img", label: "Imagen", icon: <Ic d="M2.5 3h11v10h-11zM2.5 11l3.5-3.5 3 3 2-2 2.5 2.5" />, run: () => openPop("img") }, "|",
    { id: "al", label: "Alinear a la izquierda", icon: <Ic d="M2 4h12M2 8h8M2 12h10" />, on: fmt.align === "left", run: () => setAlign("left") },
    { id: "ac", label: "Centrar", icon: <Ic d="M2 4h12M4 8h8M3 12h10" />, on: fmt.align === "center", run: () => setAlign("center") },
    { id: "ar", label: "Alinear a la derecha", icon: <Ic d="M2 4h12M6 8h8M4 12h10" />, on: fmt.align === "right", run: () => setAlign("right") },
  ];
  const btn = (t: Exclude<Tool, "|">, i: number, rove: boolean) => (
    <button key={t.id} type="button" className="fx-rte__btn" aria-label={t.label} title={t.kbd ? `${t.label} (${t.kbd})` : t.label} aria-pressed={t.on === undefined ? undefined : !!t.on} data-i={i}
      tabIndex={rove ? (i === tab ? 0 : -1) : undefined} onMouseDown={(e) => e.preventDefault()} onClick={t.run} onFocus={rove ? () => setTab(i) : undefined}>{t.icon}</button>
  );
  const onBarKey = (e: React.KeyboardEvent) => {
    const bs = Array.from(bar.current!.querySelectorAll<HTMLButtonElement>("button")), i = bs.indexOf(document.activeElement as HTMLButtonElement); if (i < 0) return;
    const n = e.key === "ArrowRight" ? (i + 1) % bs.length : e.key === "ArrowLeft" ? (i - 1 + bs.length) % bs.length : e.key === "Home" ? 0 : e.key === "End" ? bs.length - 1 : -1;
    if (n >= 0) { e.preventDefault(); bs[n].focus(); }
  };
  let bi = -1;
  const groups: Exclude<Tool, "|">[][] = [[]]; tools.forEach((t) => (t === "|" ? groups.push([]) : groups[groups.length - 1].push(t)));
  const its = menu ? menuItems() : [];
  const sty = { ...(minHeight !== undefined ? { minHeight } : {}), ...(maxHeight !== undefined ? { maxHeight } : {}), "--_ph": JSON.stringify(placeholder) } as CSSProperties;
  void force;

  return (
    <div className={cx("fx-rte", compact && "fx-rte--compact", readOnly && "fx-rte--ro", className)}>
      {!readOnly && !compact && (
        <div ref={bar} className="fx-rte__bar" role="toolbar" aria-label="Formato" aria-controls={edId} onKeyDown={onBarKey}>
          {[groups.slice(0, Math.ceil(groups.length / 2)), groups.slice(Math.ceil(groups.length / 2))].map((r, ri) => (
            <div key={ri} className="fx-rte__row">{r.map((g, gi) => <div key={gi} className="fx-rte__grp">{g.map((t) => btn(t, ++bi, true))}</div>)}</div>
          ))}
        </div>
      )}
      <div ref={ed} id={edId} className="fx-rte__ed" style={sty} contentEditable={!readOnly} suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={label} aria-readonly={readOnly || undefined}
        aria-controls={menu ? `${uid}-menu` : undefined} aria-activedescendant={menu && its.length ? `${uid}-menu-o${menu.i}` : undefined} spellCheck
        onInput={onInput} onKeyDown={onKeyDown} onPaste={onPaste} onDrop={onDrop} onClick={onClick} onMouseDown={onMouseDown} onBlur={() => { H.current.typing = false; }} />
      {counter && <div className="fx-rte__foot">{stat.w} {stat.w === 1 ? "palabra" : "palabras"} · {stat.c} {stat.c === 1 ? "carácter" : "caracteres"}</div>}
      {bub && !pop && !menu && !readOnly && <Bubble x={bub.x} y={bub.y} tools={inlineTools.map((t) => btn(t as Exclude<Tool, "|">, 0, false))} />}
      {menu && <MenuPop m={menu} items={its} id={`${uid}-menu`} onPick={pick} onClose={() => setMenu(null)} />}
      {pop && <UrlPop s={pop} onClose={closePop} onApply={applyPop} onRemove={removeLink} />}
    </div>
  );
}
