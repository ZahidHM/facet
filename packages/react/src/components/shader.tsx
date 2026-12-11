import { useEffect, useRef, type CSSProperties } from "react";
import { cx } from "../lib/cx";

/* Núcleo WebGL2 de los fondos de shader: un triángulo a pantalla completa y un fragment shader.
   Se encarga del canvas (tamaño, DPR), el puntero, los colores del tema, la pausa fuera de pantalla y prefers-reduced-motion. */

export type Rgb = [number, number, number];
export type ShaderCtx = {
  gl: WebGL2RenderingContext; prog: WebGLProgram;
  /** ubicación de un uniform (cacheada; null si el shader no lo usa) */
  u: (name: string) => WebGLUniformLocation | null;
  /** tamaño del canvas en píxeles de dispositivo */
  w: number; h: number; dpr: number;
  /** puntero normalizado 0..1 (y hacia arriba) y suavizado; `on` = está encima */
  mouse: { x: number; y: number; on: boolean };
  /** colores del tema en 0..1 */
  col: { a: Rgb; b: Rgb; fg: Rgb; bg: Rgb };
  /** menos movimiento: dibuja un solo fotograma */
  calm: boolean;
  /** true solo en el primer init; los siguientes (cambio de tamaño o de tema) no deben repetir la entrada */
  first: boolean;
  /** memoria que sobrevive a los re-init: guarda ahí el tiempo acumulado para que el fondo no salte */
  mem: Record<string, number>;
};
/** Se llama en cada fotograma con el tiempo en segundos: pone los uniforms; el núcleo dibuja después. */
export type ShaderFrame = (t: number, dt: number) => void;

export const VERT = `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() { vUv = aPosition * 0.5 + 0.5; gl_Position = vec4(aPosition, 0.0, 1.0); }`;

const toRgb = (() => {
  let c: CanvasRenderingContext2D | null = null;
  return (css: string): Rgb => {
    c ||= document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    c.canvas.width = c.canvas.height = 1; c.clearRect(0, 0, 1, 1); c.fillStyle = "#000"; c.fillStyle = css; c.fillRect(0, 0, 1, 1);
    const d = c.getImageData(0, 0, 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255];
  };
})();
/** '#rrggbb' o cualquier color CSS → [r,g,b] 0..1 */
export const hex = toRgb;

/** ¿el fondo del tema es claro? (luminancia > 0.5) */
export const lightBg = (bg: Rgb) => 0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2] > 0.5;

const calmNow = () => matchMedia("(prefers-reduced-motion: reduce)").matches && !document.documentElement.hasAttribute("data-fx-motion");

export function Shader({ frag, init, dpr: maxDpr = 2, className, style }: { frag: string; init: (c: ShaderCtx) => ShaderFrame; dpr?: number; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const initRef = useRef(init); initRef.current = init;
  useEffect(() => {
    const cv = ref.current!, par = cv.parentElement!, gl = cv.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: false });
    if (!gl) return;
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(prog, 0, "aPosition"); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return; }
    gl.useProgram(prog);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const locs = new Map<string, WebGLUniformLocation | null>();
    const ctx: ShaderCtx = {
      gl, prog, u: (n) => { if (!locs.has(n)) locs.set(n, gl.getUniformLocation(prog, n)); return locs.get(n)!; },
      w: 0, h: 0, dpr: 1, mouse: { x: 0.5, y: 0.5, on: false }, calm: false, first: true, mem: {}, col: { a: [1, 1, 1], b: [1, 1, 1], fg: [1, 1, 1], bg: [0, 0, 0] },
    };
    const target = { x: 0.5, y: 0.5 };
    // calidad: en táctil ya parte de DPR ≤ 1; si los fotogramas tardan, baja la resolución por pasos (el canvas se estira por CSS)
    let scale = matchMedia("(pointer: coarse)").matches ? 0.6 : 1, coarse = matchMedia("(pointer: coarse)").matches, ema = 0.016, slow = 0;
    let frame: ShaderFrame | null = null, raf = 0, vis = true, last = 0, t0 = 0, n = 0;
    const readCol = () => { const s = getComputedStyle(cv), g = (k: string) => toRgb(s.getPropertyValue(k).trim() || "#fff"); ctx.col = { a: g("--fx-accent"), b: g("--fx-accent-2"), fg: g("--fx-fg"), bg: g("--fx-bg") }; };
    const draw = (t: number, dt: number) => { frame?.(t, dt); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const resize = (force?: unknown) => {
      const r = par.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, maxDpr) * scale;
      if (!r.width || !r.height) return;
      const pw = Math.round(r.width * dpr), ph = Math.round(r.height * dpr);
      if (frame && !force && pw === ctx.w && ph === ctx.h) return; // mismo tamaño: no reiniciar
      ctx.dpr = dpr; ctx.w = Math.round(r.width * dpr); ctx.h = Math.round(r.height * dpr); cv.width = ctx.w; cv.height = ctx.h; gl.viewport(0, 0, ctx.w, ctx.h);
      readCol(); ctx.calm = calmNow(); frame = initRef.current(ctx); ctx.first = false;
      if (ctx.calm) draw(4, 0.016); else draw(t0 ? (performance.now() - t0) / 1000 : 0, 0.001); // repinta ya: al cambiar el tamaño el canvas se borra y parpadearía un cuadro
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!vis || document.hidden || ctx.calm || !frame) return;
      if (coarse && last && now - last < 30) return; // táctil: tope ~30 fps para ahorrar batería y evitar tirones
      if (!t0) t0 = now;
      if (++n % 90 === 0) readCol();
      ctx.mouse.x += (target.x - ctx.mouse.x) * 0.08; ctx.mouse.y += (target.y - ctx.mouse.y) * 0.08;
      const raw = (now - (last || now)) / 1000, dt = Math.min(0.05, raw); last = now; draw((now - t0) / 1000, dt);
      if (raw > 0) { ema += (raw - ema) * 0.1; slow = ema > 0.03 ? slow + 1 : 0; if (slow > 45 && scale > 0.36) { scale *= 0.75; slow = 0; ema = 0.016; resize(true); } }
    };
    const ro = new ResizeObserver(() => resize()); ro.observe(par);
    // al cambiar de tema (isla, selector…) las paletas ya calculadas en init quedan viejas: se reinicia con los colores nuevos
    let moq = 0;
    const mo = new MutationObserver(() => { cancelAnimationFrame(moq); moq = requestAnimationFrame(() => resize(true)); });
    for (const el of new Set([document.documentElement, cv.closest("[data-fx-theme]")])) if (el) mo.observe(el, { attributes: true, attributeFilter: ["data-fx-theme"] });
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; last = 0; }); io.observe(cv);
    const mv = (e: PointerEvent) => { const r = par.getBoundingClientRect(); target.x = (e.clientX - r.left) / r.width; target.y = 1 - (e.clientY - r.top) / r.height; ctx.mouse.on = true; };
    const lv = () => { ctx.mouse.on = false; };
    par.addEventListener("pointermove", mv); par.addEventListener("pointerleave", lv);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); cancelAnimationFrame(moq); mo.disconnect(); ro.disconnect(); io.disconnect(); par.removeEventListener("pointermove", mv); par.removeEventListener("pointerleave", lv); gl.getExtension("WEBGL_lose_context")?.loseContext(); };
  }, [frag, maxDpr]);
  return <canvas ref={ref} aria-hidden="true" className={cx("fx-bg fx-bg--cv fx-bg--gl", className)} style={style} />;
}
