import { useEffect, useRef, type CSSProperties } from "react";
import { cx } from "../lib/cx";

/* Fondos animados: sin dependencias. Llenan a su contenedor (que debe tener position: relative y overflow: hidden)
   y toman los colores del tema (--fx-accent, --fx-accent-2, --fx-fg). Los de canvas se pausan fuera de pantalla. */

type P = { className?: string; style?: CSSProperties };

const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches && !document.documentElement.hasAttribute("data-fx-motion");

/* ───────── CSS puro ───────── */

const css = (kind: string, n = 0) => function Background({ className, style }: P) {
  return <div aria-hidden="true" className={cx("fx-bg", `fx-bg--${kind}`, className)} style={style}>{Array.from({ length: n }, (_, i) => <i key={i} />)}</div>;
};


/* ───────── Canvas 2D ───────── */

type Env = { ctx: CanvasRenderingContext2D; w: number; h: number; p: { x: number; y: number; on: boolean; down?: boolean }; col: { a: string; b: string; fg: string }; dark: boolean };
type Scene = (e: Env) => (t: number, dt: number) => void;

/** Canvas del tamaño de su contenedor: reinicia la escena al redimensionar, relee los colores del tema y se pausa fuera de pantalla o con menos movimiento. */
function Cv({ scene, className, style }: { scene: Scene } & P) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, par = c.parentElement!, ctx = c.getContext("2d")!;
    const env: Env = { ctx, w: 0, h: 0, p: { x: -1e4, y: -1e4, on: false }, col: { a: "", b: "", fg: "" }, dark: true };
    let frame: ReturnType<Scene> | null = null, raf = 0, vis = true, last = 0, n = 0, still = false;
    const read = () => { const s = getComputedStyle(c), g = (k: string) => s.getPropertyValue(k).trim(); env.col.a = g("--fx-accent"); env.col.b = g("--fx-accent-2"); env.col.fg = g("--fx-fg"); env.dark = g("--fx-dark") !== "0"; };
    const init = () => {
      const r = par.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      if (!r.width || !r.height) return;
      env.w = r.width; env.h = r.height; c.width = r.width * dpr; c.height = r.height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      read(); still = calm(); frame = scene(env);
      if (still) frame(3000, 16);
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!vis || still || !frame) return;
      if (++n % 60 === 0) read();
      const dt = Math.min(50, now - (last || now)); last = now; frame(now, dt);
    };
    const ro = new ResizeObserver(init); ro.observe(par);
    const mo = new MutationObserver(read);
    for (const el of new Set([document.documentElement, c.closest("[data-fx-theme]")])) if (el) mo.observe(el, { attributes: true, attributeFilter: ["data-fx-theme"] });
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; last = 0; }); io.observe(c);
    const mv = (e: PointerEvent) => { const r = par.getBoundingClientRect(); env.p.x = e.clientX - r.left; env.p.y = e.clientY - r.top; env.p.on = true; };
    const lv = () => { env.p.on = false; env.p.down = false; }, dn = () => { env.p.down = true; }, up = () => { env.p.down = false; };
    par.addEventListener("pointermove", mv); par.addEventListener("pointerleave", lv); par.addEventListener("pointerdown", dn); addEventListener("pointerup", up);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); mo.disconnect(); ro.disconnect(); io.disconnect(); par.removeEventListener("pointermove", mv); par.removeEventListener("pointerleave", lv); par.removeEventListener("pointerdown", dn); removeEventListener("pointerup", up); };
  }, [scene]);
  return <canvas ref={ref} aria-hidden="true" className={cx("fx-bg fx-bg--cv", className)} style={style} />;
}

/** Si no hay puntero encima, uno virtual recorre la escena para que el fondo se vea vivo. */
const ghost = (p: Env["p"], w: number, h: number, t: number) => (p.on ? p : { x: w / 2 + Math.cos(t / 1400) * w * 0.32, y: h / 2 + Math.sin(t / 1100) * h * 0.3, on: true });
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const make = (scene: Scene) => function Background(p: P) { return <Cv scene={scene} {...p} />; };

const dotGrid: Scene = ({ ctx, w, h, p, col }) => {
  const gap = 26, cols = Math.ceil(w / gap) + 1, rows = Math.ceil(h / gap) + 1;
  return (t) => {
    ctx.clearRect(0, 0, w, h); const q = ghost(p, w, h, t); ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const x = i * gap, y = j * gap, k = Math.max(0, 1 - Math.hypot(x - q.x, y - q.y) / 170), wave = Math.sin(t / 700 + (x + y) / 90) * 0.5 + 0.5;
      ctx.globalAlpha = 0.22 + wave * 0.18 + k * 0.6; ctx.fillStyle = k > 0.05 ? col.a : col.fg;
      ctx.beginPath(); ctx.arc(x, y, 1.3 + wave * 0.7 + k * 5.5, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  };
};
/** Puntos que laten en onda y crecen cerca del puntero. */
export const DotGrid = make(dotGrid);

const particles: Scene = ({ ctx, w, h, p, col }) => {
  const n = Math.min(130, Math.floor((w * h) / 5200)), ps = Array.from({ length: n }, () => ({ x: rnd(0, w), y: rnd(0, h), vx: rnd(-0.3, 0.3), vy: rnd(-0.3, 0.3) }));
  return () => {
    ctx.clearRect(0, 0, w, h); ctx.lineWidth = 1;
    for (const a of ps) {
      a.x += a.vx; a.y += a.vy;
      if (a.x < 0 || a.x > w) a.vx *= -1; if (a.y < 0 || a.y > h) a.vy *= -1;
      const dx = a.x - p.x, dy = a.y - p.y, d = Math.hypot(dx, dy);
      if (p.on && d < 110 && d > 0) { a.x += (dx / d) * 1.6; a.y += (dy / d) * 1.6; }
    }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const d = Math.hypot(ps[i].x - ps[j].x, ps[i].y - ps[j].y);
      if (d < 130) { ctx.globalAlpha = (1 - d / 130) * 0.7; ctx.strokeStyle = col.b; ctx.beginPath(); ctx.moveTo(ps[i].x, ps[i].y); ctx.lineTo(ps[j].x, ps[j].y); ctx.stroke(); }
    }
    ctx.globalAlpha = 1; ctx.fillStyle = col.a; ctx.shadowColor = col.a; ctx.shadowBlur = 14;
    for (const a of ps) { ctx.beginPath(); ctx.arc(a.x, a.y, 2.4, 0, 6.283); ctx.fill(); }
    ctx.shadowBlur = 0;
  };
};
/** Partículas unidas por líneas que huyen del puntero. */
export const Particles = make(particles);



const letters: Scene = ({ ctx, w, h, col }) => {
  const cw = 13, ch = 19, cols = Math.ceil(w / cw), rows = Math.ceil(h / ch), set = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/\\{}[]#$%", pick = () => set[Math.floor(Math.random() * set.length)];
  const cells = Array.from({ length: cols * rows }, () => ({ c: pick(), k: Math.floor(Math.random() * 3), a: rnd(0.15, 0.8) })); let acc = 0;
  return (_, dt) => {
    acc += dt; if (acc < 50) return; acc = 0;
    for (let i = 0; i < cells.length * 0.04; i++) { const c = cells[Math.floor(Math.random() * cells.length)]; c.c = pick(); c.k = Math.floor(Math.random() * 3); c.a = rnd(0.15, 0.85); }
    ctx.clearRect(0, 0, w, h); ctx.font = "13px ui-monospace, monospace"; ctx.textBaseline = "top";
    cells.forEach((c, i) => { ctx.globalAlpha = c.a; ctx.fillStyle = [col.a, col.b, col.fg][c.k]; ctx.fillText(c.c, (i % cols) * cw, Math.floor(i / cols) * ch); });
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "destination-out";
    const v = ctx.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, Math.max(w, h) * 0.6); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.95)"); ctx.fillStyle = v; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = "source-over";
  };
};
/** Rejilla de letras que cambian de color al azar. */
export const LetterGlitch = make(letters);

const bolt = (x0: number, y0: number, x1: number, y1: number, d: number, out: number[][]) => {
  if (d < 6) { out.push([x1, y1]); return; }
  const mx = (x0 + x1) / 2 + rnd(-d, d), my = (y0 + y1) / 2 + rnd(-d / 3, d / 3);
  bolt(x0, y0, mx, my, d / 2, out); bolt(mx, my, x1, y1, d / 2, out);
};
const lightning: Scene = (env) => {
  const { ctx, w, h, p, col } = env;
  let life = 0, paths: number[][][] = [], next = 400;
  const strike = () => {
    const x = p.on ? p.x : rnd(w * 0.2, w * 0.8), main: number[][] = [[x + rnd(-40, 40), 0]];
    bolt(main[0][0], 0, x + rnd(-60, 60), h, w / 6, main); paths = [main];
    for (let i = 0; i < 2; i++) { const s = main[Math.floor(rnd(3, main.length - 3))], b: number[][] = [s]; bolt(s[0], s[1], s[0] + rnd(-w / 4, w / 4), s[1] + rnd(h / 4, h / 2), w / 10, b); paths.push(b); }
    life = 1;
  };
  return (t, dt) => {
    next -= dt; if (next <= 0) { strike(); next = rnd(700, 1700); }
    ctx.clearRect(0, 0, w, h); life = Math.max(0, life - dt / 700);
    const amb = ctx.createRadialGradient(w / 2, -h * 0.2, 0, w / 2, -h * 0.2, h * 1.3); amb.addColorStop(0, col.a); amb.addColorStop(1, "transparent"); ctx.globalAlpha = 0.14 + 0.06 * Math.sin(t / 700); ctx.fillStyle = amb; ctx.fillRect(0, 0, w, h);
    if (!life) return;
    const fl = ctx.createRadialGradient(paths[0][0][0], 0, 0, paths[0][0][0], 0, h); fl.addColorStop(0, col.a); fl.addColorStop(1, "transparent"); ctx.globalAlpha = life * 0.35; ctx.fillStyle = fl; ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = life * (0.6 + 0.4 * Math.sin(t / 25)); ctx.lineJoin = "round"; ctx.shadowColor = col.a; const dark = env.dark; ctx.shadowBlur = dark ? 30 : 14; ctx.globalCompositeOperation = dark ? "lighter" : "source-over";
    paths.forEach((pt, i) => { ctx.strokeStyle = i || !dark ? col.a : col.fg; ctx.lineWidth = i ? 1.8 : 3.4; ctx.beginPath(); pt.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); });
    ctx.shadowBlur = 0; ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  };
};
/** Rayos que caen de vez en cuando; si el puntero está encima, caen hacia él. */
export const Lightning = make(lightning);


const snow: Scene = ({ ctx, w, h, p, col }) => {
  const fl = Array.from({ length: Math.min(160, Math.floor((w * h) / 2200)) }, () => ({ x: rnd(0, w), y: rnd(0, h), s: rnd(1.5, 4), v: rnd(0.3, 1.2), ph: rnd(0, 6.28), c: Math.random() < 0.12 }));
  return (t) => {
    ctx.clearRect(0, 0, w, h); const wind = p.on ? (p.x / w - 0.5) * 2 : 0;
    for (const f of fl) {
      f.y += f.v * (f.s / 2.5); f.x += Math.sin(t / 900 + f.ph) * 0.3 + wind * f.s * 0.35;
      if (f.y > h) { f.y = -4; f.x = rnd(0, w); } if (f.x > w) f.x = 0; if (f.x < 0) f.x = w;
      ctx.globalAlpha = 0.25 + f.s / 6; ctx.fillStyle = f.c ? col.a : col.fg; ctx.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s);
    }
    ctx.globalAlpha = 1;
  };
};
/** Nieve de píxeles con paralaje; el puntero sopla el viento. */
export const PixelSnow = make(snow);

const ballpit: Scene = ({ ctx, w, h, p, col }) => {
  const n = Math.max(60, Math.min(240, Math.floor((w * h) / 1600))), k = Math.min(1, Math.max(0.55, w / 700));
  const bs = Array.from({ length: n }, (_, i) => ({ x: rnd(30, w - 30), y: rnd(-h * 1.5, -20), vx: rnd(-1, 1), vy: 0, r: rnd(3, 9) * k, c: i % 5 }));
  const hero = { x: w / 2, y: h * 0.3, r: 44 * k }, R = 170 * k;
  const tint = (i: number) => [col.a, col.b, col.fg, col.a, col.b][i];
  return (_, dt) => {
    const q = Math.min(2.5, dt / 16.67);
    ctx.clearRect(0, 0, w, h);
    // el puntero es una bola invisible que empuja a las demás; sin puntero se aparta de la escena
    const tx = p.on ? p.x : -1e4, ty = p.on ? p.y : -1e4;
    if (p.on) { const k2 = hero.x < -1e3 ? 1 : 0.25; hero.x += (tx - hero.x) * k2; hero.y += (ty - hero.y) * k2; } else { hero.x = tx; hero.y = ty; }
    for (const b of bs) {
      b.vy += 0.3 * q; b.vx *= 0.995; b.x += b.vx * q; b.y += b.vy * q;
      if (b.y + b.r > h) { b.y = h - b.r; b.vy *= -0.55; b.vx *= 0.98; } if (b.x - b.r < 0) { b.x = b.r; b.vx *= -0.7; } if (b.x + b.r > w) { b.x = w - b.r; b.vx *= -0.7; }
      const dx = b.x - hero.x, dy = b.y - hero.y, d = Math.hypot(dx, dy), m = b.r + hero.r;
      // clic: imán leve que solo atrae a las cercanas, más fuerte cuanto más cerca del puntero
      if (p.down && d < R && d > 1) { const f = (1 - d / R) * 0.55 * q; b.vx -= dx / d * f; b.vy -= dy / d * f; b.vx *= 0.985; b.vy *= 0.985; }
      else if (!p.down && d < m && d > 0) { const nx = dx / d, ny = dy / d; b.x = hero.x + nx * m; b.y = hero.y + ny * m; const v = b.vx * nx + b.vy * ny; if (v < 6) { b.vx += nx * (6 - v); b.vy += ny * (6 - v); } }
    }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = bs[i], b = bs[j], dx = b.x - a.x, dy = b.y - a.y, m = a.r + b.r;
      if (Math.abs(dx) > m || Math.abs(dy) > m) continue;
      const d = Math.hypot(dx, dy);
      if (d < m && d > 0) { const nx = dx / d, ny = dy / d, o = (m - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const j2 = rv * 0.75; a.vx += nx * j2; a.vy += ny * j2; b.vx -= nx * j2; b.vy -= ny * j2; } }
    }
    // partículas luminosas: estela según la velocidad, halo intenso y núcleo sólido
    ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
    for (const b of bs) {
      const { x, y, r } = b, c = tint(b.c), sp = Math.min(1, Math.hypot(b.vx, b.vy) / 8), g = ctx.createRadialGradient(x, y, 0, x, y, r * 4.5);
      g.addColorStop(0, c); g.addColorStop(1, "transparent");
      ctx.globalAlpha = 0.14 + 0.14 * sp; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 4.5, 0, 6.283); ctx.fill();
      if (sp > 0.05) { // estela cónica: ancha en la partícula y termina en punta
        const L = Math.hypot(b.vx, b.vy) || 1, nx = -b.vy / L * r, ny = b.vx / L * r;
        ctx.globalAlpha = 0.3 * sp; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x + nx, y + ny); ctx.lineTo(x - b.vx * 4, y - b.vy * 4); ctx.lineTo(x - nx, y - ny); ctx.fill();
      }
      ctx.globalAlpha = 0.8; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      ctx.globalAlpha = 0.55; ctx.fillStyle = col.fg; ctx.beginPath(); ctx.arc(x, y, r * 0.4, 0, 6.283); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  };
};
/** Piscina de bolas brillantes con gravedad y choques; el puntero las empuja y al hacer clic atrae las cercanas. */
export const Ballpit = make(ballpit);

const matrix: Scene = ({ ctx, w, h, col }) => {
  const fs = 15, cols = Math.ceil(w / fs), y = Array.from({ length: cols }, () => rnd(-h / fs, 0)), v = Array.from({ length: cols }, () => rnd(0.25, 0.7)), set = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿ0123456789ABCDEF"; let acc = 0;
  return (_, dt) => {
    acc += dt; if (acc < 45) return; acc = 0;
    ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "rgba(0,0,0,.14)"; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = "source-over"; ctx.font = `${fs}px ui-monospace, monospace`;
    for (let i = 0; i < cols; i++) {
      const ch = set[Math.floor(Math.random() * set.length)], py = y[i] * fs;
      ctx.globalAlpha = 0.95; ctx.fillStyle = col.fg; ctx.fillText(ch, i * fs, py);
      ctx.globalAlpha = 0.7; ctx.fillStyle = col.a; ctx.fillText(set[Math.floor(Math.random() * set.length)], i * fs, py - fs);
      y[i] += v[i] * 2; if (py > h && Math.random() > 0.975) y[i] = rnd(-8, 0);
    }
    ctx.globalAlpha = 1;
  };
};
/** Lluvia de código estilo Matrix. */
export const MatrixRain = make(matrix);

