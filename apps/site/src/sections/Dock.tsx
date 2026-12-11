import { useCallback, useEffect, useRef, useState, type KeyboardEvent as RKeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import { themes, themeById } from "@facet/core";
import { Island } from "@facet/react";
import { ArrowLeft, Monitor, Palette, Smartphone, X, Zap, ZapOff, ChevronDown, Check } from "lucide-react";
import { navigate, useNarrow, useRoute, useSite } from "../lib/site";
import { demoHref, templateById, templates } from "../templates";

let shown = false; // el aviso sale una vez por carga, no en cada cambio de página
const KEY = "facet-dock", FROM = "facet-from", M = 10, TAP = 6;
/** Última página del sitio antes de entrar a una demo: a ahí vuelve «Atrás», sin importar cuántas pantallas o variantes se hayan visto. */
const origin = () => { try { return sessionStorage.getItem(FROM) || "/plantillas"; } catch { return "/plantillas"; } };
type Pos = { fx: number; fy: number } | null;
const read = (): Pos => { try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); return v && typeof v.fx === "number" && typeof v.fy === "number" ? v : null; } catch { return null; } };
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), Math.max(a, b));

/**
 * Isla dinámica: control central de la demo (variante, versión y tema).
 * - Se puede arrastrar y lanzar a cualquier parte; al abrirse se reubica para caber siempre en pantalla. Recuerda dónde la dejaste.
 * - En la demo, la pastilla cerrada cambia Web ⇄ Móvil con un toque, sin abrirla.
 */
export function Dock() {
  const { theme, setTheme, reduced, setReduced } = useSite();
  const { page, parts } = useRoute();
  const narrow = useNarrow();
  const inDemo = page === "demo";
  const tpl = templateById(parts[1]).id, device = parts[3] === "movil" ? "movil" : "web";
  const screen = templateById(tpl).screens.some((s) => s.id === parts[2]) ? parts[2] : templateById(tpl).screens[0].id;
  const cur = themeById(theme), fam = templates.filter((t) => t.family === templateById(tpl).family);
  const coarse = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;

  const [open, setOpen] = useState(false), [vopen, setVopen] = useState(false);
  // aviso de bienvenida: en cada carga del sitio la isla brilla y dice para qué sirve; se apaga al tocarla o a los 10 s
  const [intro, setIntro] = useState(false);
  const endIntro = useCallback(() => setIntro(false), []);
  useEffect(() => {
    if (shown) return;
    const a = setTimeout(() => { shown = true; setIntro(true); }, 900), b = setTimeout(endIntro, 10900);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [endIntro]);
  useEffect(() => { if (open) endIntro(); }, [open, endIntro]);
  useEffect(() => { if (!inDemo) try { sessionStorage.setItem(FROM, location.pathname + location.search); } catch { /* sin almacenamiento */ } }, [inDemo, page, parts]);
  const [pos, setPos] = useState<Pos>(read);
  const [live, setLive] = useState<{ cx: number; cy: number } | null>(null);
  const [vp, setVp] = useState({ w: innerWidth, h: innerHeight });
  const [eh, setEh] = useState(240);
  const drag = useRef<{ sx: number; sy: number; c0: { cx: number; cy: number }; moved: boolean; s: { t: number; x: number; y: number }[] } | null>(null);
  const blockClick = useRef(false), raf = useRef(0);

  useEffect(() => setOpen(false), [page]);
  useEffect(() => { if (!open) setVopen(false); }, [open]);
  useEffect(() => { const h = () => setVp({ w: innerWidth, h: innerHeight }); addEventListener("resize", h); return () => removeEventListener("resize", h); }, []);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // geometría: la isla se coloca por su CENTRO; cerrada o abierta se recorta para no salirse de la pantalla
  const cw = inDemo ? 196 : 150, ch = coarse ? 44 : 40, ew = Math.min(420, vp.w - 24), eH = Math.min(eh, vp.h - 2 * M);
  const w = open ? ew : cw, h = open ? eH : ch;
  const base = inDemo && !narrow ? { cx: vp.w / 2, cy: M + 4 + ch / 2 } : { cx: vp.w / 2, cy: vp.h - (inDemo ? 72 : 16) - ch / 2 };
  const c = live ?? (pos ? { cx: pos.fx * vp.w, cy: pos.fy * vp.h } : base);
  const left = clamp(c.cx - w / 2, M, vp.w - w - M), top = clamp(c.cy - h / 2, M, vp.h - h - M);

  const save = useCallback((cx: number, cy: number) => {
    const p = { fx: cx / vp.w, fy: cy / vp.h }; setPos(p);
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* sin almacenamiento */ }
  }, [vp.w, vp.h]);
  const reset = () => { setPos(null); try { localStorage.removeItem(KEY); } catch { /* sin almacenamiento */ } };
  // imanes: abajo-centro siempre; arriba-centro solo en móvil. Atraen al lanzar o soltar cerca y la isla se asienta en ellos
  const magnets = () => { const b = { cx: vp.w / 2, cy: vp.h - (inDemo && narrow ? 72 : 16) - ch / 2 }; return narrow ? [b, { cx: vp.w / 2, cy: 16 + ch / 2 }] : [b]; };
  const bounds = (cx: number, cy: number) => ({ cx: clamp(cx, M + w / 2, vp.w - M - w / 2), cy: clamp(cy, M + h / 2, vp.h - M - h / 2) });

  const onDown = (e: RPointerEvent) => {
    if (e.button !== 0 || !(e.target as HTMLElement).closest(".fx-island__main, [data-drag]")) return;
    cancelAnimationFrame(raf.current);
    drag.current = { sx: e.clientX, sy: e.clientY, c0: { cx: left + w / 2, cy: top + h / 2 }, moved: false, s: [{ t: e.timeStamp, x: e.clientX, y: e.clientY }] };
    const move = (ev: PointerEvent) => {
      const d = drag.current; if (!d) return;
      if (!d.moved && Math.hypot(ev.clientX - d.sx, ev.clientY - d.sy) < TAP) return;
      d.moved = true; d.s.push({ t: ev.timeStamp, x: ev.clientX, y: ev.clientY }); if (d.s.length > 6) d.s.shift();
      setLive(bounds(d.c0.cx + ev.clientX - d.sx, d.c0.cy + ev.clientY - d.sy));
    };
    const up = (ue?: Event) => {
      removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      const d = drag.current; drag.current = null; if (!d || !d.moved) return;
      blockClick.current = true; setTimeout(() => { blockClick.current = false; }, 60);
      // lanzamiento: velocidad de los últimos muestreos y fricción exponencial; rebota suave en los bordes
      const a = d.s[0], b = d.s[d.s.length - 1], dt = Math.max(b.t - a.t, 1);
      const still = ue && ue.timeStamp - b.t > 90; // si se queda quieto antes de soltar, no hay lanzamiento
      let vx = still ? 0 : (b.x - a.x) / dt, vy = still ? 0 : (b.y - a.y) / dt;
      const mags = magnets(), R = 150; let p = { cx: d.c0.cx + b.x - d.sx, cy: d.c0.cy + b.y - d.sy }; let last = performance.now();
      const step = (now: number) => {
        const f = Math.min(now - last, 32); last = now;
        let pull = 0, tgt: { cx: number; cy: number } | null = null, dist = 1e9;
        for (const m of mags) { const dx = m.cx - p.cx, dy = m.cy - p.cy, dd = Math.hypot(dx, dy); if (dd < R && dd > 0.5) { const q = 1 - dd / R; vx += (dx / dd) * q * 0.0014 * f; vy += (dy / dd) * q * 0.0014 * f; if (q > pull) { pull = q; tgt = m; dist = dd; } } else if (dd <= 0.5) { tgt = m; dist = dd; pull = 1; } }
        const k = Math.exp(-f / (260 / (1 + 3 * pull))); vx *= k; vy *= k;
        if (tgt && dist < 44) { p = { cx: p.cx + (tgt.cx - p.cx) * Math.min(1, f / 80), cy: p.cy + (tgt.cy - p.cy) * Math.min(1, f / 80) }; }
        let nx = p.cx + vx * f, ny = p.cy + vy * f;
        const bb = bounds(nx, ny); if (bb.cx !== nx) vx = -vx * 0.55; if (bb.cy !== ny) vy = -vy * 0.55;
        p = bb; setLive(p);
        if (Math.hypot(vx, vy) > 0.03 || (tgt && dist > 0.5)) raf.current = requestAnimationFrame(step); else { if (tgt) { p = { cx: tgt.cx, cy: tgt.cy }; try { navigator.vibrate?.(8); } catch { /* sin vibración */ } } save(p.cx, p.cy); setLive(null); }
      };
      if (Math.hypot(vx, vy) > 0.25 || mags.some((m) => Math.hypot(m.cx - p.cx, m.cy - p.cy) < R)) { raf.current = requestAnimationFrame(step); } else { save(p.cx, p.cy); setLive(null); }
    };
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
  // accesibilidad: Mayús + flechas mueve la isla sin ratón
  const onKey = (e: RKeyboardEvent) => {
    const d = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
    if (!d || !e.shiftKey) return; e.preventDefault();
    const n = bounds(c.cx + d[0], c.cy + d[1]); save(n.cx, n.cy);
  };

  const Dev = device === "movil" ? Smartphone : Monitor;
  const toggle = () => { navigate(demoHref(screen, device === "movil" ? "web" : "movil", tpl)); };
  return (<>
    <div className="s-dock" data-moving={live !== null} data-intro={intro && !open || undefined} onPointerDown={(e) => { endIntro(); onDown(e); }} onKeyDown={onKey} onClickCapture={(e) => { if (blockClick.current) { e.preventDefault(); e.stopPropagation(); } }}
      style={{ transform: `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)` }}>
      {inDemo && !open && <a className="s-back" href={origin()} aria-label="Volver a donde estabas" title="Volver a donde estabas"><ArrowLeft size={18} aria-hidden /></a>}
      {intro && !open && <p className={"s-dock__tip" + (top > vp.h / 2 ? " s-dock__tip--up" : "")} role="status">{inDemo ? "Tu isla: cambia web/móvil, tema y plantilla. También se arrastra." : "Tu isla: cambia el tema de todo el sitio. Se puede arrastrar."}</p>}
      <Island open={open} onOpenChange={setOpen} width={420} height="auto" compactWidth={cw} onMeasure={setEh} label="Cambiar tema"
        compact={<><Palette size={15} aria-hidden /><b className="s-dock__name">{cur.name}</b></>}
        compactAction={inDemo ? (
          <button type="button" className="s-dock__dev" onClick={toggle} aria-label={device === "movil" ? "Versión móvil activa. Cambiar a web" : "Versión web activa. Cambiar a móvil"} title={device === "movil" ? "Móvil · cambiar a web" : "Web · cambiar a móvil"}><Dev size={16} aria-hidden /></button>
        ) : undefined}
        expanded={
          <div className="s-dock__e" style={{ position: "relative" }}>
            <div className="s-dock__head" data-drag title="Arrastra para mover · doble clic para restablecer la posición" onDoubleClick={reset}>
              {inDemo ? <a className="s-dock__exit" href={origin()} aria-label="Salir de la demo" title="Salir de la demo y volver a las plantillas"><ArrowLeft size={15} aria-hidden /> Salir</a> : <span />}
              <span className="s-dock__title">{inDemo ? (
                <span className="s-dock__pick">
                  <button type="button" className="s-dock__sel" aria-haspopup="listbox" aria-expanded={vopen} aria-label={`Plantilla ${templateById(tpl).name}. Cambiar variante`} title="Cambiar de variante de plantilla" onClick={() => setVopen(!vopen)}><b>{templateById(tpl).name}</b><ChevronDown size={14} aria-hidden /></button>
                  {vopen && (
                    <ul className="s-dock__list" role="listbox" aria-label="Variante de la plantilla" onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); setVopen(false); } }}>
                      {fam.map((t) => (
                        <li key={t.id}><button type="button" role="option" aria-selected={t.id === tpl} autoFocus={t.id === tpl} onClick={() => { setVopen(false); navigate(demoHref(t.screens.some((x) => x.id === screen) ? screen : t.screens[0].id, device, t.id)); }}>
                          <b>{t.name}</b>{t.id === tpl && <Check size={14} aria-hidden />}
                        </button></li>
                      ))}
                    </ul>
                  )}
                </span>
              ) : <><Palette size={14} aria-hidden /> Tema <b>{cur.name}</b></>}</span>
              <span className="s-dock__r">
                <button type="button" className="s-dock__close" aria-pressed={reduced} onClick={() => setReduced(!reduced)} aria-label="Reducir movimiento" title={reduced ? "Movimiento reducido: toca para activar las animaciones" : "Reducir movimiento: apaga las animaciones"}>{reduced ? <ZapOff size={16} /> : <Zap size={16} />}</button>
                <button type="button" className="s-dock__close" onClick={() => setOpen(false)} aria-label="Cerrar" title="Cerrar"><X size={16} /></button>
              </span>
            </div>
            {inDemo && (<>
              <p className="s-dock__lbl">Versión</p>
              <div className="s-dock__seg" role="group" aria-label="Versión">
                <button type="button" title="Ver la versión web" aria-pressed={device === "web"} onClick={() => { navigate(demoHref(screen, "web", tpl)); }}><Monitor size={15} aria-hidden /> Web</button>
                <button type="button" title="Ver la versión móvil" aria-pressed={device === "movil"} onClick={() => { navigate(demoHref(screen, "movil", tpl)); }}><Smartphone size={15} aria-hidden /> Móvil</button>
              </div>
            </>)}
            <p className="s-dock__lbl">Tema</p>
            <div className="s-dock__grid" role="group" aria-label="Temas">
              {themes.map((t) => (
                <button key={t.id} type="button" title={`Tema ${t.name}`} aria-pressed={t.id === theme} onClick={() => setTheme(t.id)}
                  style={{ background: t.color.bg, color: t.color.fg, borderColor: t.color.lineStrong, "--dot": t.color.accent, "--dot2": t.color.accent2 } as React.CSSProperties}>
                  <i aria-hidden="true" /><span>{t.name}</span>
                </button>
              ))}
            </div>
          </div>
        } />
    </div>
  </>);
}
