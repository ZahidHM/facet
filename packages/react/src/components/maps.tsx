import { Children, createContext, isValidElement, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactElement, type ReactNode, type RefObject } from "react";
import { cx } from "../lib/cx";

/* Mapas sin dependencias: proyección Web Mercator, teselas raster, SVG y DOM. */
export type LatLng = [lat: number, lng: number];
export type LatLngBounds = [LatLng, LatLng];
export type MapView = { center: LatLng; zoom: number };
export type MapApi = {
  flyTo: (lat: number, lng: number, zoom?: number) => void;
  fitBounds: (b: LatLngBounds, o?: { padding?: number; maxZoom?: number }) => void;
  zoomIn: () => void; zoomOut: () => void; getView: () => MapView;
};

const TILE = 256, MAXLAT = 85.05112878;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const wrapLng = (l: number) => ((((l + 180) % 360) + 360) % 360) - 180;
const stop = (e: { stopPropagation(): void }) => e.stopPropagation();
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches && !document.documentElement.hasAttribute("data-fx-motion");
const css = (o: Record<string, string | number | undefined>) => o as CSSProperties;

export function project(lat: number, lng: number, z: number) {
  const s = TILE * 2 ** z, sin = Math.sin(clamp(lat, -MAXLAT, MAXLAT) * Math.PI / 180);
  return { x: (lng + 180) / 360 * s, y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * s };
}
export function unproject(x: number, y: number, z: number): LatLng {
  const s = TILE * 2 ** z, n = Math.PI - 2 * Math.PI * y / s;
  return [180 / Math.PI * Math.atan(Math.sinh(n)), wrapLng(x / s * 360 - 180)];
}
/** Vista (centro + zoom fraccionario) que encuadra `b` en un lienzo de w×h. */
export function fitView(b: LatLngBounds, w: number, h: number, padding = 48, maxZoom = 17, minZoom = 0): MapView {
  const a = project(b[0][0], b[0][1], 0), c = project(b[1][0], b[1][1], 0);
  const dx = Math.abs(a.x - c.x), dy = Math.abs(a.y - c.y);
  const z = clamp(Math.min(dx ? Math.log2(Math.max(40, w - 2 * padding) / dx) : 99, dy ? Math.log2(Math.max(40, h - 2 * padding) / dy) : 99), minZoom, maxZoom);
  return { center: unproject((a.x + c.x) / 2, (a.y + c.y) / 2, 0), zoom: z };
}
const boundsOf = (pts: LatLng[]): LatLngBounds => [[Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1]))], [Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))]];

type Ctx = { size: { w: number; h: number }; view: MapView; pt: (lat: number, lng: number) => { x: number; y: number }; ll: (x: number, y: number) => LatLng; goTo: (v: MapView, ms?: number) => void; fit: (b: LatLngBounds, o?: { padding?: number; maxZoom?: number }) => void };
const MapCtx = createContext<Ctx | null>(null);
export function useMap() { const c = useContext(MapCtx); if (!c) throw new Error("useMap debe usarse dentro de <Map>"); return c; }

const OSM = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

/** Detecta si el tema es oscuro leyendo el fondo real (resuelve cualquier espacio de color vía canvas). */
function useDark(ref: RefObject<HTMLElement | null>) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const read = () => {
      const cx2 = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); if (!cx2) return;
      cx2.fillStyle = getComputedStyle(el).backgroundColor; cx2.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = cx2.getImageData(0, 0, 1, 1).data;
      setDark(a > 0 && (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.5);
    };
    let t = 0; const later = () => { read(); clearTimeout(t); t = window.setTimeout(read, 600); };
    later();
    const mo = new MutationObserver(later); mo.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ["data-fx-theme", "class"] });
    return () => { mo.disconnect(); clearTimeout(t); };
  }, [ref]);
  return dark;
}

export type MapProps = {
  /** Plantilla de teselas con {z}/{x}/{y} (y {s}). Por defecto OpenStreetMap. `null` = sin teselas. */
  tiles?: string | null;
  /** Alternativa a `tiles`: función que devuelve la URL de cada tesela (para claves de proveedor, sin ponerlas en el código). */
  tileUrl?: (z: number, x: number, y: number) => string;
  /** Atribución visible. Obligatoria con OSM y la mayoría de proveedores. */
  attribution?: ReactNode;
  /** "auto" adapta las teselas al tema (filtro CSS en oscuros); "light"/"dark" fuerzan; "none" las deja tal cual. */
  tileTheme?: "auto" | "light" | "dark" | "none";
  center?: LatLng; defaultCenter?: LatLng; zoom?: number; defaultZoom?: number;
  onViewChange?: (v: MapView) => void;
  /** Encuadra estos límites al montar y cada vez que cambien. */
  bounds?: LatLngBounds; boundsPadding?: number; boundsMaxZoom?: number;
  minZoom?: number; maxZoom?: number;
  /** Botones +/− */ controls?: boolean;
  /** Botón «Mi ubicación» (geolocalización con permiso). */ locate?: boolean; onLocate?: (p: { lat: number; lng: number; accuracy: number }) => void;
  onMapClick?: (lat: number, lng: number) => void;
  label?: string; height?: number | string; className?: string; style?: CSSProperties; children?: ReactNode;
  apiRef?: { current: MapApi | null };
};

export function Map({ tiles = OSM, tileUrl, attribution, tileTheme = "auto", center, defaultCenter = [20, 0], zoom, defaultZoom = 2, onViewChange, bounds, boundsPadding = 48, boundsMaxZoom = 16, minZoom = 1, maxZoom = 19, controls = true, locate, onLocate, onMapClick, label = "Mapa", height = 420, className, style, children, apiRef }: MapProps) {
  const el = useRef<HTMLDivElement>(null), id = useId();
  const [st, setSt] = useState<MapView>({ center: defaultCenter, zoom: defaultZoom });
  const view: MapView = { center: center ?? st.center, zoom: zoom ?? st.zoom };
  const vr = useRef(view); vr.current = view;
  const [size, setSize] = useState({ w: 0, h: 0 }), sr = useRef(size); sr.current = size;
  const cb = useRef(onViewChange); cb.current = onViewChange;
  const dark = useDark(el);
  const [me, setMe] = useState<{ lat: number; lng: number; acc: number } | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const n = el.current!, ro = new ResizeObserver(() => setSize({ w: n.clientWidth, h: n.clientHeight }));
    ro.observe(n); setSize({ w: n.clientWidth, h: n.clientHeight }); return () => ro.disconnect();
  }, []);

  const commit = useCallback((v: MapView) => {
    v = { center: [clamp(v.center[0], -MAXLAT, MAXLAT), wrapLng(v.center[1])], zoom: clamp(v.zoom, minZoom, maxZoom) };
    vr.current = v; setSt(v); cb.current?.(v);
  }, [minZoom, maxZoom]);
  const raf = useRef(0), inertia = useRef(0);
  const halt = () => { cancelAnimationFrame(raf.current); cancelAnimationFrame(inertia.current); };
  const goTo = useCallback((t: MapView, ms = 320) => {
    cancelAnimationFrame(raf.current);
    if (!ms || reduced()) return commit(t);
    const f = vr.current, t0 = performance.now(), dl = wrapLng(t.center[1] - f.center[1]);
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / ms), e = 1 - (1 - p) ** 3;
      commit({ center: [f.center[0] + (t.center[0] - f.center[0]) * e, f.center[1] + dl * e], zoom: f.zoom + (t.zoom - f.zoom) * e });
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [commit]);
  const fit = useCallback((b: LatLngBounds, o?: { padding?: number; maxZoom?: number }, ms?: number) => {
    const s = sr.current; if (!s.w) return;
    goTo(fitView(b, s.w, s.h, o?.padding ?? boundsPadding, o?.maxZoom ?? boundsMaxZoom, minZoom), ms);
  }, [goTo, boundsPadding, boundsMaxZoom, minZoom]);

  /** Zoom manteniendo fijo el punto (px,py) del lienzo. */
  const zoomAt = (nz: number, px: number, py: number, base = vr.current): MapView => {
    nz = clamp(nz, minZoom, maxZoom);
    const s = sr.current, c = project(base.center[0], base.center[1], base.zoom), k = 2 ** (nz - base.zoom);
    const wx = (c.x + px - s.w / 2) * k, wy = (c.y + py - s.h / 2) * k;
    return { center: unproject(wx - px + s.w / 2, wy - py + s.h / 2, nz), zoom: nz };
  };
  const panBy = (base: MapView, dx: number, dy: number): MapView => {
    const c = project(base.center[0], base.center[1], base.zoom); return { center: unproject(c.x - dx, c.y - dy, base.zoom), zoom: base.zoom };
  };

  const bkey = bounds ? JSON.stringify(bounds) : "", first = useRef(true), ready = size.w > 0;
  useEffect(() => { if (bounds && ready) { fit(bounds, undefined, first.current ? 0 : 450); first.current = false; } }, [bkey, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!apiRef) return;
    apiRef.current = {
      flyTo: (lat, lng, z) => goTo({ center: [lat, lng], zoom: z ?? vr.current.zoom }),
      fitBounds: (b, o) => fit(b, o), getView: () => vr.current,
      zoomIn: () => goTo({ ...vr.current, zoom: Math.round(vr.current.zoom) + 1 }, 220), zoomOut: () => goTo({ ...vr.current, zoom: Math.round(vr.current.zoom) - 1 }, 220),
    };
    return () => { apiRef.current = null; };
  });

  // Rueda (no pasiva para poder evitar el scroll de la página)
  useEffect(() => {
    const n = el.current!;
    const w = (e: WheelEvent) => {
      e.preventDefault(); halt();
      const r = n.getBoundingClientRect(), d = -e.deltaY * (e.deltaMode === 1 ? 16 : 1) * (e.ctrlKey ? 0.01 : 0.0022);
      commit(zoomAt(vr.current.zoom + clamp(d, -1, 1), e.clientX - r.left, e.clientY - r.top));
    };
    n.addEventListener("wheel", w, { passive: false }); return () => n.removeEventListener("wheel", w);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  // Arrastre, pinza e inercia
  const ptrs = useRef<Record<number, { x: number; y: number }>>({}), g = useRef({ moved: 0, vx: 0, vy: 0, t: 0 });
  const [drag, setDrag] = useState(false);
  const local = (x: number, y: number) => { const r = el.current!.getBoundingClientRect(); return { x: x - r.left, y: y - r.top }; };
  const down = (e: React.PointerEvent) => {
    if (e.button > 0) return; halt(); el.current!.setPointerCapture(e.pointerId);
    ptrs.current[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (Object.keys(ptrs.current).length === 1) g.current = { moved: 0, vx: 0, vy: 0, t: e.timeStamp }; else g.current.moved = 99;
    setDrag(true);
  };
  const move = (e: React.PointerEvent) => {
    const p = ptrs.current[e.pointerId]; if (!p) return;
    const ids = Object.keys(ptrs.current);
    if (ids.length === 1) {
      const dx = e.clientX - p.x, dy = e.clientY - p.y, dt = Math.max(1, e.timeStamp - g.current.t);
      g.current.moved += Math.abs(dx) + Math.abs(dy); g.current.vx = 0.6 * dx / dt + 0.4 * g.current.vx; g.current.vy = 0.6 * dy / dt + 0.4 * g.current.vy; g.current.t = e.timeStamp;
      p.x = e.clientX; p.y = e.clientY; commit(panBy(vr.current, dx, dy));
    } else if (ids.length === 2) {
      const o = ids.map(i => ({ ...ptrs.current[+i] })), oi = ids.indexOf(String(e.pointerId));
      p.x = e.clientX; p.y = e.clientY;
      const n = ids.map(i => ptrs.current[+i]), d0 = Math.hypot(o[0].x - o[1].x, o[0].y - o[1].y) || 1, d1 = Math.hypot(n[0].x - n[1].x, n[0].y - n[1].y);
      void oi;
      const m0 = local((o[0].x + o[1].x) / 2, (o[0].y + o[1].y) / 2), m1 = { x: (n[0].x + n[1].x) / 2 - (o[0].x + o[1].x) / 2, y: (n[0].y + n[1].y) / 2 - (o[0].y + o[1].y) / 2 };
      commit(panBy(zoomAt(vr.current.zoom + Math.log2(d1 / d0), m0.x, m0.y), m1.x, m1.y));
    }
  };
  const up = (e: React.PointerEvent) => {
    if (!ptrs.current[e.pointerId]) return;
    delete ptrs.current[e.pointerId];
    if (Object.keys(ptrs.current).length) return;
    setDrag(false);
    const { moved, vx, vy } = g.current;
    if (moved <= 4 && e.type === "pointerup" && onMapClick) { const l = local(e.clientX, e.clientY), r = ll(l.x, l.y); onMapClick(r[0], r[1]); }
    if (moved > 4 && !reduced() && Math.hypot(vx, vy) > 0.12 && e.timeStamp - g.current.t < 90) {
      let last = performance.now(), vx2 = vx, vy2 = vy;
      const step = (now: number) => {
        const dt = Math.min(40, now - last); last = now; const f = 0.994 ** dt; vx2 *= f; vy2 *= f;
        commit(panBy(vr.current, vx2 * dt, vy2 * dt)); if (Math.hypot(vx2, vy2) > 0.02) inertia.current = requestAnimationFrame(step);
      };
      inertia.current = requestAnimationFrame(step);
    }
  };
  const key = (e: React.KeyboardEvent) => {
    const v = vr.current, d = e.shiftKey ? 240 : 80, pan = (dx: number, dy: number) => goTo(panBy(v, dx, dy), 140);
    if (e.key === "+" || e.key === "=") goTo({ ...v, zoom: Math.round(v.zoom) + 1 }, 220);
    else if (e.key === "-" || e.key === "_") goTo({ ...v, zoom: Math.round(v.zoom) - 1 }, 220);
    else if (e.target !== e.currentTarget) return;
    else if (e.key === "ArrowLeft") pan(d, 0); else if (e.key === "ArrowRight") pan(-d, 0);
    else if (e.key === "ArrowUp") pan(0, d); else if (e.key === "ArrowDown") pan(0, -d);
    else return;
    e.preventDefault();
  };
  const dbl = (e: React.MouseEvent) => { const l = local(e.clientX, e.clientY); goTo(zoomAt(Math.round(vr.current.zoom) + 1, l.x, l.y), 260); };

  const pt = useCallback((lat: number, lng: number) => {
    const v = vr.current, c = project(v.center[0], v.center[1], v.zoom), p = project(lat, lng, v.zoom), W = TILE * 2 ** v.zoom;
    let x = p.x - c.x; if (x > W / 2) x -= W; else if (x < -W / 2) x += W;
    return { x: sr.current.w / 2 + x, y: sr.current.h / 2 + p.y - c.y };
  }, []);
  const ll = (x: number, y: number) => { const v = vr.current, c = project(v.center[0], v.center[1], v.zoom); return unproject(c.x + x - sr.current.w / 2, c.y + y - sr.current.h / 2, v.zoom); };

  const doLocate = () => {
    if (!navigator.geolocation) return setMsg("Tu navegador no ofrece geolocalización.");
    setMsg("Buscando tu ubicación…");
    navigator.geolocation.getCurrentPosition(p => {
      const r = { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy };
      setMe({ lat: r.lat, lng: r.lng, acc: r.accuracy }); setMsg(""); goTo({ center: [r.lat, r.lng], zoom: Math.max(vr.current.zoom, 15) }); onLocate?.(r);
    }, err => setMsg(err.code === 1 ? "Permiso de ubicación denegado. Actívalo en el navegador." : err.code === 3 ? "Se agotó el tiempo buscando tu ubicación." : "No se pudo obtener tu ubicación."), { enableHighAccuracy: true, timeout: 10000 });
  };
  useEffect(() => { if (!msg || msg.startsWith("Buscando")) return; const t = setTimeout(() => setMsg(""), 5000); return () => clearTimeout(t); }, [msg]);

  // Teselas: nivel entero actual + el anterior debajo (evita huecos al cambiar de nivel)
  const tilesEls: ReactNode[] = [];
  if ((tiles || tileUrl) && ready) {
    const zi = Math.round(view.zoom);
    for (const l of [zi - 1, zi]) {
      if (l < 0) continue;
      const k = 2 ** (view.zoom - l), c = project(view.center[0], view.center[1], l), n = 2 ** l, ts = TILE * k;
      const x0 = Math.floor((c.x - size.w / 2 / k) / TILE), x1 = Math.floor((c.x + size.w / 2 / k) / TILE);
      const y0 = Math.max(0, Math.floor((c.y - size.h / 2 / k) / TILE)), y1 = Math.min(n - 1, Math.floor((c.y + size.h / 2 / k) / TILE));
      if ((x1 - x0 + 1) * (y1 - y0 + 1) > 80) continue;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const tx = ((x % n) + n) % n, url = tileUrl ? tileUrl(l, tx, y) : tiles!.replace("{z}", String(l)).replace("{x}", String(tx)).replace("{y}", String(y)).replace("{s}", "abc"[(tx + y) % 3]).replace("{r}", "");
        tilesEls.push(<img key={`${l}/${x}/${y}`} className="fx-map__tile" data-lv={l === zi ? "top" : "under"} src={url} alt="" draggable={false} decoding="async" referrerPolicy="strict-origin-when-cross-origin"
          onLoad={e => { e.currentTarget.dataset.ok = "1"; }} onError={e => { e.currentTarget.dataset.err = "1"; }}
          style={{ left: size.w / 2 + (x * TILE - c.x) * k, top: size.h / 2 + (y * TILE - c.y) * k, width: ts + 0.6, height: ts + 0.6 }} />);
      }
    }
  }
  const org = project(view.center[0], view.center[1], view.zoom);
  const ctx = useMemo<Ctx>(() => ({ size, view, pt, ll, goTo, fit }), [size, view.center[0], view.center[1], view.zoom, pt, goTo, fit]); // eslint-disable-line react-hooks/exhaustive-deps
  const mpp = me ? 156543.03392 * Math.cos(me.lat * Math.PI / 180) / 2 ** view.zoom : 1, mp = me ? pt(me.lat, me.lng) : { x: 0, y: 0 };

  return (
    <div ref={el} className={cx("fx-map", className)} role="region" aria-roledescription="mapa" aria-label={label} aria-describedby={id} tabIndex={0}
      data-dragging={drag || undefined} data-tone={dark ? "dark" : "light"} data-tile-theme={tileTheme}
      style={{ height, ...css({ "--fx-mx": `${-org.x % 64}px`, "--fx-my": `${-org.y % 64}px` }), ...style }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDoubleClick={dbl} onKeyDown={key}>
      <p id={id} className="fx-sr">Mapa interactivo. Flechas para desplazar, más y menos para acercar o alejar. Los marcadores son botones accesibles con Tab.</p>
      <div className="fx-map__tiles" aria-hidden>{tilesEls}</div>
      <MapCtx.Provider value={ctx}>
        <div className="fx-map__layer">
          {ready && me && <>
            <span className="fx-map__acc" style={{ left: mp.x, top: mp.y, width: Math.max(16, me.acc / mpp * 2), height: Math.max(16, me.acc / mpp * 2) }} />
            <span className="fx-map__me" style={{ left: mp.x, top: mp.y }} role="img" aria-label="Tu ubicación" />
          </>}
          {ready && children}
        </div>
      </MapCtx.Provider>
      {(controls || locate) && (
        <div className="fx-map__ctl" role="group" aria-label="Controles del mapa" onPointerDown={stop} onDoubleClick={stop}>
          {controls && <>
            <button type="button" aria-label="Acercar" disabled={view.zoom >= maxZoom} onClick={() => goTo({ ...vr.current, zoom: Math.round(vr.current.zoom) + 1 }, 220)}>+</button>
            <button type="button" aria-label="Alejar" disabled={view.zoom <= minZoom} onClick={() => goTo({ ...vr.current, zoom: Math.round(vr.current.zoom) - 1 }, 220)}>−</button>
          </>}
          {locate && <button type="button" aria-label="Mi ubicación" title="Mi ubicación" onClick={doLocate}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="12" cy="12" r="3.5" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" /></svg>
          </button>}
        </div>
      )}
      <div className="fx-map__msg" role="status" onPointerDown={stop}>{msg}</div>
      {(tiles || tileUrl) && (attribution !== undefined || tiles === OSM) && (
        <div className="fx-map__attr" onPointerDown={stop} onDoubleClick={stop}>
          {attribution ?? <>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">Colaboradores de OpenStreetMap</a></>}
        </div>
      )}
    </div>
  );
}

/* ───────── Marcadores y popups ───────── */
function PopCard({ children, onClose, label }: { children: ReactNode; onClose?: () => void; label?: string }) {
  return (
    <div className="fx-map__popup" role="group" aria-label={label ?? "Detalle del lugar"} onPointerDown={stop} onDoubleClick={stop} onKeyDown={e => { if (e.key === "Escape") { e.stopPropagation(); onClose?.(); } }}>
      {onClose && <button type="button" className="fx-map__x" aria-label="Cerrar" onClick={onClose}>×</button>}
      {children}
    </div>
  );
}

export type MarkerProps = {
  lat: number; lng: number;
  /** Texto junto al pin */ label?: string; /** Nombre accesible (por defecto, label) */ title?: string;
  color?: string; icon?: ReactNode; selected?: boolean;
  draggable?: boolean; onDragEnd?: (lat: number, lng: number) => void;
  onClick?: () => void;
  /** Contenido del popup anclado; se abre al pulsar el marcador. */
  popup?: ReactNode; open?: boolean; defaultOpen?: boolean; onOpenChange?: (o: boolean) => void;
};

export function Marker({ lat, lng, label, title, color, icon, selected, draggable, onDragEnd, onClick, popup, open, defaultOpen, onOpenChange }: MarkerProps) {
  const m = useMap(), [loc, setLoc] = useState<LatLng | null>(null), [off, setOff] = useState<{ x: number; y: number } | null>(null), [o, setO] = useState(!!defaultOpen);
  const drag = useRef({ x: 0, y: 0, moved: false, on: false });
  useEffect(() => setLoc(null), [lat, lng]);
  const isOpen = (open ?? o) && !!popup, setOpen = (v: boolean) => { setO(v); onOpenChange?.(v); };
  const p = m.pt(loc?.[0] ?? lat, loc?.[1] ?? lng), x = p.x + (off?.x ?? 0), y = p.y + (off?.y ?? 0);
  if (!isOpen && !off && (x < -80 || y < -80 || x > m.size.w + 80 || y > m.size.h + 140)) return null;
  const finish = (nx: number, ny: number) => { const r = m.ll(nx, ny); setLoc(r); onDragEnd?.(r[0], r[1]); };
  return (
    <div className="fx-map__mk" data-sel={selected || undefined} data-open={isOpen || undefined} data-drag={off ? "" : undefined} style={css({ left: x, top: y, "--mk": color })}
      onKeyDown={e => { if (e.key === "Escape" && isOpen) { e.stopPropagation(); setOpen(false); } }}>
      <button type="button" className="fx-map__pin" aria-label={title ?? label ?? "Marcador"} aria-pressed={selected} aria-expanded={popup ? isOpen : undefined} aria-roledescription={draggable ? "marcador arrastrable" : undefined}
        onDoubleClick={stop}
        onPointerDown={e => { e.stopPropagation(); if (!draggable || e.button > 0) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, moved: false, on: true }; }}
        onPointerMove={e => { const d = drag.current; if (!d.on) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 4) d.moved = true; if (d.moved) setOff({ x: dx, y: dy }); }}
        onPointerUp={e => { const d = drag.current; if (!d.on) return; d.on = false; if (d.moved) { finish(p.x + e.clientX - d.x, p.y + e.clientY - d.y); setOff(null); } }}
        onClick={() => { if (drag.current.moved) { drag.current.moved = false; return; } onClick?.(); if (popup) setOpen(!isOpen); }}
        onKeyDown={e => {
          if (!draggable || !e.key.startsWith("Arrow")) return;
          e.preventDefault(); e.stopPropagation(); const s = e.shiftKey ? 40 : 10;
          finish(p.x + (e.key === "ArrowRight" ? s : e.key === "ArrowLeft" ? -s : 0), p.y + (e.key === "ArrowDown" ? s : e.key === "ArrowUp" ? -s : 0));
        }}>
        <span className="fx-map__pinbody" aria-hidden>{icon ?? <i className="fx-map__dot" />}</span>
      </button>
      {label && <span className="fx-map__mklbl" aria-hidden>{label}</span>}
      {isOpen && <PopCard onClose={() => setOpen(false)} label={title ?? label}>{popup}</PopCard>}
    </div>
  );
}

/** Popup suelto anclado a unas coordenadas. */
export function Popup({ lat, lng, children, onClose, label }: { lat: number; lng: number; children: ReactNode; onClose?: () => void; label?: string }) {
  const m = useMap(), p = m.pt(lat, lng);
  return <div className="fx-map__mk fx-map__mk--pop" style={{ left: p.x, top: p.y }} data-open><PopCard onClose={onClose} label={label}>{children}</PopCard></div>;
}

/** Agrupa marcadores cercanos (rejilla en píxeles de mundo). El contador acerca al grupo. Hijos: <Marker/>. */
export function MarkerCluster({ children, radius = 56 }: { children: ReactNode; radius?: number }) {
  const m = useMap(), zi = Math.round(m.view.zoom);
  const items = Children.toArray(children).filter(isValidElement) as ReactElement<MarkerProps>[];
  const cells: Record<string, ReactElement<MarkerProps>[]> = {};
  for (const it of items) { const w = project(it.props.lat, it.props.lng, zi); (cells[`${Math.floor(w.x / radius)}:${Math.floor(w.y / radius)}`] ||= []).push(it); }
  return <>{Object.entries(cells).map(([k, g]) => {
    if (g.length === 1) return g[0];
    const pts = g.map(i => [i.props.lat, i.props.lng] as LatLng), c: LatLng = [pts.reduce((a, p) => a + p[0], 0) / g.length, pts.reduce((a, p) => a + p[1], 0) / g.length];
    const p = m.pt(c[0], c[1]); if (p.x < -80 || p.y < -80 || p.x > m.size.w + 80 || p.y > m.size.h + 80) return null;
    const sz = 34 + Math.min(14, Math.log2(g.length) * 4);
    return (
      <div key={`c${k}`} className="fx-map__mk fx-map__mk--cl" style={{ left: p.x, top: p.y }}>
        <button type="button" className="fx-map__cluster" style={{ width: sz, height: sz }} aria-label={`${g.length} lugares agrupados. Acercar`} onPointerDown={stop} onDoubleClick={stop}
          onClick={() => { const b = boundsOf(pts); if (b[0][0] === b[1][0] && b[0][1] === b[1][1]) m.goTo({ center: c, zoom: m.view.zoom + 2 }); else m.fit(b, { padding: 72 }); }}>
          {g.length}
        </button>
      </div>
    );
  })}</>;
}

/* ───────── Formas SVG ───────── */
function Svg({ children }: { children: ReactNode }) {
  const { size } = useMap();
  return <svg className="fx-map__svg" width={size.w} height={size.h} role="group">{children}</svg>;
}
type ShapeProps = { color?: string; label?: string; onClick?: () => void; dashed?: boolean };
const shapeProps = (p: ShapeProps, kind: string) => ({
  className: `fx-map__shape fx-map__shape--${kind}`, style: css({ "--c": p.color }), strokeDasharray: p.dashed ? "6 6" : undefined,
  "data-click": p.onClick ? "" : undefined, onPointerDown: p.onClick ? stop : undefined, onClick: p.onClick, onDoubleClick: p.onClick ? stop : undefined,
  ...(p.label ? { role: p.onClick ? "button" : "img", "aria-label": p.label, tabIndex: p.onClick ? 0 : undefined, onKeyDown: p.onClick ? (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); p.onClick!(); } } : undefined } : { "aria-hidden": true }),
});
export function Polyline({ points, width = 3, ...p }: { points: LatLng[]; width?: number } & ShapeProps) {
  const m = useMap(), d = points.map(([a, b], i) => { const q = m.pt(a, b); return `${i ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join("");
  return <Svg><path d={d} strokeWidth={width} fill="none" {...shapeProps(p, "line")} /></Svg>;
}
export function Polygon({ points, ...p }: { points: LatLng[] } & ShapeProps) {
  const m = useMap(), d = points.map(([a, b], i) => { const q = m.pt(a, b); return `${i ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join("") + "Z";
  return <Svg><path d={d} {...shapeProps(p, "area")} /></Svg>;
}
/** Círculo con radio en metros. */
export function Circle({ lat, lng, radius, ...p }: { lat: number; lng: number; radius: number } & ShapeProps) {
  const m = useMap(), q = m.pt(lat, lng), r = radius / (156543.03392 * Math.cos(lat * Math.PI / 180) / 2 ** m.view.zoom);
  return <Svg><circle cx={q.x} cy={q.y} r={Math.max(2, r)} {...shapeProps(p, "area")} /></Svg>;
}

/* ───────── Mapa esquemático (sin red) ───────── */
export type SchematicPoint = { id: string; lat: number; lng: number; label: string; value?: number; group?: string; color?: string; detail?: ReactNode };
export type SchematicRoute = { id: string; points: LatLng[]; label?: string; color?: string; dashed?: boolean };
export type SchematicZone = { id: string; points: LatLng[]; label?: string; color?: string };
const PALETTE = ["var(--fx-accent)", "var(--fx-ok)", "var(--fx-warn)", "var(--fx-bad)", "color-mix(in oklab, var(--fx-accent) 45%, var(--fx-fg))"];

export function SchematicMap({ points, routes = [], zones = [], selected, defaultSelected, onSelect, legend = true, labels = true, label = "Mapa esquemático", height, className, tooltip }: {
  points: SchematicPoint[]; routes?: SchematicRoute[]; zones?: SchematicZone[];
  selected?: string | null; defaultSelected?: string | null; onSelect?: (id: string | null) => void;
  /** Leyenda por grupo, con alternar visibilidad */ legend?: boolean; labels?: boolean; label?: string; height?: number | string; className?: string;
  tooltip?: (p: SchematicPoint) => ReactNode;
}) {
  const [sel0, setSel0] = useState(defaultSelected ?? null), sel = selected !== undefined ? selected : sel0;
  const [hover, setHover] = useState<string | null>(null), [hidden, setHidden] = useState<string[]>([]);
  // El lienzo SVG mide lo mismo que su caja (sin escalar), así el texto conserva su tamaño real en móvil.
  const stage = useRef<HTMLDivElement>(null), [dim, setDim] = useState({ w: 800, h: 480 }), SW = dim.w, SH = dim.h;
  useEffect(() => { const n = stage.current!, f = () => n.clientWidth && setDim({ w: n.clientWidth, h: n.clientHeight }); f(); const ro = new ResizeObserver(f); ro.observe(n); return () => ro.disconnect(); }, []);
  const pick = (id: string | null) => { setSel0(id); onSelect?.(id); };
  const groups = useMemo(() => { const g: Record<string, string> = {}; points.forEach(p => { if (p.group && !(p.group in g)) g[p.group] = p.color ?? PALETTE[Object.keys(g).length % PALETTE.length]; }); return g; }, [points]);
  const proj = useMemo(() => {
    const all = [...points.map(p => [p.lat, p.lng] as LatLng), ...routes.flatMap(r => r.points), ...zones.flatMap(z => z.points)];
    if (!all.length) return () => ({ x: SW / 2, y: SH / 2 });
    const b = boundsOf(all), a = project(b[0][0], b[0][1], 0), c = project(b[1][0], b[1][1], 0), pad = Math.min(64, Math.max(52, SW / 6));
    const k = Math.min((SW - 2 * pad) / (Math.abs(c.x - a.x) || 1), (SH - 2 * pad) / (Math.abs(c.y - a.y) || 1), 1e9), mx = (a.x + c.x) / 2, my = (a.y + c.y) / 2;
    return (lat: number, lng: number) => { const q = project(lat, lng, 0); return { x: SW / 2 + (q.x - mx) * k, y: SH / 2 + (q.y - my) * k }; };
  }, [points, routes, zones, SW, SH]);
  const vals = points.map(p => p.value ?? 0), vmax = Math.max(1, ...vals);
  const colorOf = (p: SchematicPoint) => p.color ?? (p.group ? groups[p.group] : PALETTE[0]);
  const shown = points.filter(p => !p.group || !hidden.includes(p.group));
  const active = shown.find(p => p.id === (hover ?? sel));
  const path = (pts: LatLng[]) => pts.map(([a, b], i) => { const q = proj(a, b); return `${i ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join("");
  const centroid = (pts: LatLng[]) => { const q = pts.map(([a, b]) => proj(a, b)); return { x: q.reduce((s, v) => s + v.x, 0) / q.length, y: q.reduce((s, v) => s + v.y, 0) / q.length }; };
  const press = (id: string) => ({ role: "button" as const, tabIndex: 0, "aria-pressed": sel === id, onClick: () => pick(sel === id ? null : id), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(sel === id ? null : id); } if (e.key === "Escape") pick(null); } });
  const uid = useId().replace(/:/g, "");

  return (
    <figure className={cx("fx-smap", className)} style={{ margin: 0, ...(height ? { height } : null) }}>
      <div ref={stage} className="fx-smap__stage">
        <svg viewBox={`0 0 ${SW} ${SH}`} preserveAspectRatio="xMidYMid meet" role="group" aria-label={label} className="fx-smap__svg">
          <defs>
            <pattern id={`${uid}g`} width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" className="fx-smap__minor" /></pattern>
            <pattern id={`${uid}G`} width="200" height="200" patternUnits="userSpaceOnUse"><path d="M200 0H0V200" className="fx-smap__major" /></pattern>
          </defs>
          <rect width={SW} height={SH} fill={`url(#${uid}g)`} /><rect width={SW} height={SH} fill={`url(#${uid}G)`} />
          {zones.map(z => { const c = centroid(z.points); return (
            <g key={z.id} className="fx-smap__zone" style={css({ "--c": z.color ?? PALETTE[4] })} data-on={sel === z.id || undefined} {...(z.label ? press(z.id) : {})} aria-label={z.label}>
              <path d={path(z.points) + "Z"} />{z.label && <text x={c.x} y={c.y} textAnchor="middle">{z.label}</text>}
            </g>); })}
          {routes.map(r => (
            <g key={r.id} className="fx-smap__route" style={css({ "--c": r.color ?? PALETTE[0] })} data-on={sel === r.id || undefined} data-dash={r.dashed || undefined} {...(r.label ? press(r.id) : {})} aria-label={r.label}>
              <path d={path(r.points)} className="fx-smap__hit" /><path d={path(r.points)} className="fx-smap__line" />
            </g>))}
          {shown.map(p => { const q = proj(p.lat, p.lng), r = 6 + (p.value ? Math.sqrt(p.value / vmax) * 9 : 2); return (
            <g key={p.id} className="fx-smap__pt" transform={`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`} style={css({ "--c": colorOf(p) })} data-on={sel === p.id || undefined}
              onPointerEnter={() => setHover(p.id)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(p.id)} onBlur={() => setHover(null)} {...press(p.id)} aria-label={p.label + (p.group ? `, ${p.group}` : "") + (p.value != null ? `, ${p.value}` : "")}>
              <circle className="fx-smap__halo" r={r + 7} /><circle className="fx-smap__dot" r={r} />
              {labels && <text y={r + 15} textAnchor="middle">{p.label}</text>}
            </g>); })}
        </svg>
        {active && (() => { const q = proj(active.lat, active.lng); return (
          <div className="fx-smap__tip" role="tooltip" style={{ left: `${q.x / SW * 100}%`, top: `${q.y / SH * 100}%` }}>
            {tooltip ? tooltip(active) : <><strong>{active.label}</strong>{active.group && <span>{active.group}</span>}{active.value != null && <span>{active.value}</span>}{active.detail}</>}
          </div>); })()}
      </div>
      {legend && Object.keys(groups).length > 0 && (
        <figcaption className="fx-smap__legend">
          {Object.entries(groups).map(([g, c]) => (
            <button key={g} type="button" aria-pressed={!hidden.includes(g)} onClick={() => setHidden(h => h.includes(g) ? h.filter(x => x !== g) : [...h, g])}>
              <i style={{ background: c }} />{g}
            </button>))}
        </figcaption>
      )}
    </figure>
  );
}

/* ───────── StoreLocator ───────── */
export type Place = { id: string; name: string; lat: number; lng: number; address?: string; category?: string; status?: string; phone?: string };
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function StoreLocator({ places, selected, defaultSelected, onSelect, title = "Sucursales", mode = "tiles", mapProps, height = 560, className, empty = "Ningún lugar coincide con tu búsqueda." }: {
  places: Place[]; selected?: string | null; defaultSelected?: string | null; onSelect?: (id: string | null) => void;
  title?: string; /** "schematic" dibuja el mapa sin red */ mode?: "tiles" | "schematic";
  mapProps?: Omit<MapProps, "children" | "apiRef" | "bounds" | "height">; height?: number | string; className?: string; empty?: ReactNode;
}) {
  const [s0, setS0] = useState(defaultSelected ?? null), sel = selected !== undefined ? selected : s0;
  const [q, setQ] = useState(""), [cat, setCat] = useState<string | null>(null), [sheet, setSheet] = useState(false);
  const api = useRef<MapApi | null>(null), listRef = useRef<HTMLUListElement>(null), id = useId();
  const cats = useMemo(() => [...new Set(places.map(p => p.category).filter(Boolean) as string[])], [places]);
  const list = useMemo(() => { const n = norm(q.trim()); return places.filter(p => (!cat || p.category === cat) && (!n || norm(`${p.name} ${p.address ?? ""} ${p.category ?? ""}`).includes(n))); }, [places, q, cat]);
  const bounds = useMemo(() => (list.length ? boundsOf(list.map(p => [p.lat, p.lng] as LatLng)) : undefined), [list]);
  const pick = (pid: string | null) => { setS0(pid); onSelect?.(pid); };
  const cur = places.find(p => p.id === sel);
  useEffect(() => { // lista -> mapa y mapa -> lista
    if (cur) api.current?.flyTo(cur.lat, cur.lng, Math.max(api.current.getView().zoom, 14));
    listRef.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest" });
  }, [sel]); // eslint-disable-line react-hooks/exhaustive-deps
  const open = (p: Place) => <><strong>{p.name}</strong>{p.address && <p>{p.address}</p>}{p.status && <p className="fx-sl__st">{p.status}</p>}{p.phone && <p>{p.phone}</p>}</>;
  const selMarker = list.find(p => p.id === sel);
  return (
    <div className={cx("fx-sl", className)} style={{ height }} data-sheet={sheet || undefined}>
      <section className="fx-sl__list" aria-label={`${title}: lista de lugares`}>
        <button type="button" className="fx-sl__handle" aria-expanded={sheet} aria-controls={`${id}b`} onClick={() => setSheet(s => !s)}><span aria-hidden />{sheet ? "Ver mapa" : `Ver lista (${list.length})`}</button>
        <div id={`${id}b`} className="fx-sl__body">
          <h3 className="fx-sl__title">{title}</h3>
          <input type="search" className="fx-input fx-sl__search" placeholder="Buscar por nombre o dirección" aria-label="Buscar lugares" value={q} onChange={e => setQ(e.target.value)} />
          {cats.length > 1 && <div className="fx-sl__cats" role="group" aria-label="Filtrar por categoría">
            {[null, ...cats].map(c => <button key={c ?? "todas"} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}>{c ?? "Todas"}</button>)}
          </div>}
          <p className="fx-sl__count" role="status">{list.length === 1 ? "1 lugar" : `${list.length} lugares`}</p>
          <ul ref={listRef} className="fx-sl__items">
            {list.map(p => (
              <li key={p.id}>
                <button type="button" aria-current={sel === p.id ? "true" : undefined} onClick={() => { pick(p.id); setSheet(false); }}>
                  <strong>{p.name}</strong>{p.address && <span>{p.address}</span>}
                  <span className="fx-sl__meta">{p.category}{p.category && p.status ? " · " : ""}{p.status}</span>
                </button>
              </li>
            ))}
          </ul>
          {!list.length && <p className="fx-sl__empty">{empty}</p>}
        </div>
      </section>
      <div className="fx-sl__map">
        {mode === "schematic" ? (
          <SchematicMap className="fx-sl__schem" height="100%" points={list.map(p => ({ id: p.id, lat: p.lat, lng: p.lng, label: p.name, group: p.category }))} selected={sel} onSelect={pick} label={`${title}: mapa esquemático`} />
        ) : (
          <Map {...mapProps} height="100%" bounds={bounds} apiRef={api} label={`${title}: mapa`} onMapClick={() => pick(null)}>
            <MarkerCluster>
              {list.filter(p => p.id !== sel).map(p => <Marker key={p.id} lat={p.lat} lng={p.lng} title={p.name} onClick={() => pick(p.id)} />)}
            </MarkerCluster>
            {selMarker && <Marker key={selMarker.id} lat={selMarker.lat} lng={selMarker.lng} title={selMarker.name} selected open popup={open(selMarker)} onOpenChange={o => { if (!o) pick(null); }} />}
          </Map>
        )}
      </div>
    </div>
  );
}
