import { useEffect, useRef } from "react";
import { cx } from "../lib/cx";

/**
 * Gráfico hecho de partículas (`variant`: area, bars o line): se ensamblan sobre la curva, el puntero las aparta y al pasar sobre una columna se lee su valor.
 * Canvas 2D; pausa fuera de pantalla; con reduced-motion se pinta quieto. `label` es el texto accesible, `unit` se añade al valor.
 */
export function ParticleChart({ data, labels, variant = "area", height = 180, density = 1, unit = "", label, className }: { data: number[]; variant?: "area" | "bars" | "line"; labels?: string[]; height?: number; density?: number; unit?: string; label: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), tip = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext("2d")!, par = cv.parentElement!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches && !document.documentElement.hasAttribute("data-fx-motion");
    type P = { x: number; y: number; tx: number; ty: number; vx: number; vy: number; r: number; a: number; k: number; delay: number };
    let frame = 0, w = 0, h = 0, ps: P[] = [], raf = 0, vis = true, hover = -1, mx = -999, my = -999, dpr = 1, ca = "#888", cb = "#aaa", cm = "#888";
    const max = Math.max(...data), min = Math.min(...data, 0), span = max - min || 1;
    const yOf = (i: number) => h - 22 - ((data[i] - min) / span) * (h - 44);
    const curve = (x: number) => { const t = Math.max(0, Math.min(data.length - 1, (x / w) * (data.length - 1))), i = Math.min(data.length - 2, Math.floor(t)), f = t - i, s = f * f * (3 - 2 * f); return yOf(i) * (1 - s) + yOf(i + 1) * s; };
    const bars = variant === "bars", n0 = data.length, xOf = (i: number) => (bars ? ((i + 0.5) / n0) * w : (i / (n0 - 1)) * w), idxAt = (x: number) => Math.max(0, Math.min(n0 - 1, bars ? Math.floor((x / w) * n0) : Math.round((x / w) * (n0 - 1))));
    const colors = () => { const s = getComputedStyle(cv); ca = s.getPropertyValue("--fx-accent").trim() || ca; cb = s.getPropertyValue("--fx-accent-2").trim() || cb; cm = s.getPropertyValue("--fx-muted").trim() || cm; };
    const build = () => {
      const r = par.getBoundingClientRect(); w = r.width; h = height; dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + "px"; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); colors();
      const n = Math.round((w / 1.25) * density * (variant === "bars" ? 2.4 : 1) * (matchMedia("(pointer: coarse)").matches ? 0.6 : 1)), seed = (i: number) => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); };
      ps = Array.from({ length: n }, (_, i) => {
        if (bars) {
          const b = Math.min(n0 - 1, Math.floor((i / n) * n0)), bw = w / n0, tx = b * bw + bw * 0.15 + seed(i) * bw * 0.7, top = yOf(b), ty = top + seed(i + 5) * (h - 22 - top), k = (ty - top) / Math.max(1, h - 22 - top);
          return { x: tx, y: calm ? ty : h + seed(i + 3) * 30, tx, ty, vx: 0, vy: 0, r: 1.1 + (1 - k) * 0.9, a: 0.95 - k * 0.55, k: k * 0.3, delay: b * 4 + (1 - k) * 18 } as P;
        }
        const tx = (i / n) * w + seed(i) * 3, top = curve(tx), depth = variant === "line" ? seed(i + 7) * 0.08 : Math.pow(seed(i + 7), 1.5), ty = top + depth * (h - 22 - top);
        return { x: tx, y: calm ? ty : h + seed(i + 3) * 40, tx, ty, vx: 0, vy: 0, r: variant === "line" ? 1.7 : 0.9 + (1 - depth) * 1.1, a: variant === "line" ? 1 : 0.95 - depth * 0.75, k: depth, delay: (tx / w) * 30 };
      });
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = cm; ctx.globalAlpha = 0.18; ctx.lineWidth = 1;
      for (const g of [0.25, 0.5, 0.75]) { ctx.beginPath(); ctx.moveTo(0, h * g); ctx.lineTo(w, h * g); ctx.stroke(); }
      for (const p of ps) {
        const near = hover >= 0 && idxAt(p.tx) === hover;
        ctx.globalAlpha = Math.min(1, p.a + (near ? 0.35 : 0)); ctx.fillStyle = p.k < 0.25 ? ca : cb;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r + (near ? 0.5 : 0), 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (hover >= 0) { const x = xOf(hover), y = yOf(hover); ctx.strokeStyle = ca; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, h - 22); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = ca; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 6.283); ctx.fill(); }
      if (labels) { ctx.fillStyle = cm; ctx.font = "11px " + getComputedStyle(cv).fontFamily; ctx.textAlign = "center"; labels.forEach((l, i) => { if (data.length <= 8 || i % Math.ceil(data.length / 8) === 0) ctx.fillText(l, Math.min(w - 14, Math.max(14, xOf(i))), h - 6); }); }
    };
    const step = () => {
      raf = requestAnimationFrame(step); if (!vis) return;
      frame++;
      for (const p of ps) {
        if (frame < p.delay) continue;
        p.vx += (p.tx - p.x) * 0.045; p.vy += (p.ty - p.y) * 0.045;
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy; if (d2 < 3600 && d2 > 0.1) { const f = (1 - Math.sqrt(d2) / 60) * 2.2, d = Math.sqrt(d2); p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
        p.vx *= 0.82; p.vy *= 0.82; p.x += p.vx; p.y += p.vy;
      }
      draw();
    };
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
      hover = idxAt(mx);
      const t = tip.current; if (t) { t.hidden = false; t.textContent = `${labels?.[hover] ? labels[hover] + ": " : ""}${data[hover]}${unit}`; t.style.transform = `translate(${Math.min(r.width - 90, Math.max(0, xOf(hover) - 40))}px, ${Math.max(0, yOf(hover) - 34)}px)`; }
      if (calm) draw();
    };
    const leave = () => { mx = my = -999; hover = -1; if (tip.current) tip.current.hidden = true; if (calm) draw(); };
    build(); const ro = new ResizeObserver(build); ro.observe(par);
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }); io.observe(cv);
    const mo = new MutationObserver(() => { colors(); if (calm) draw(); }); for (const el of new Set([document.documentElement, cv.closest("[data-fx-theme]")])) el && mo.observe(el, { attributes: true, attributeFilter: ["data-fx-theme"] });
    cv.addEventListener("pointermove", move); cv.addEventListener("pointerleave", leave);
    if (calm) draw(); else raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); mo.disconnect(); cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerleave", leave); };
  }, [data, labels, variant, height, density, unit]);
  return (
    <div className={cx("fx-pchart", className)} role="img" aria-label={`${label}: ${data.join(", ")}${unit}`}>
      <canvas ref={ref} aria-hidden="true" />
      <span ref={tip} className="fx-pchart__tip" hidden />
    </div>
  );
}
