import { useEffect, useRef, type CSSProperties } from "react";
import { Shader, hex, type ShaderCtx, type ShaderFrame } from "./shader";
const lum = (c: number[]) => c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1;
/* los fondos GL se invierten en temas claros (filter en .fx-bg--gl): la tinta neutra debe ser el más claro de fg/bg */
const ink = (c: ShaderCtx) => (lum(c.col.fg) > lum(c.col.bg) ? c.col.fg : c.col.bg);

/* Cuadrícula de puntos o líneas por la que viajan ondas anulares. Hasta 8 ondas a la vez: nacen al hacer clic, al mover el puntero y, solas, cada pocos segundos. */
const N = 8;
const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform vec2 uRes; uniform float uTime; uniform float uSize; uniform float uLines; uniform float uSpeed; uniform float uWave; uniform float uLife; uniform float uOpacity;
uniform vec3 uR[${N}]; uniform vec3 uA; uniform vec3 uB; uniform vec3 uFg;
void main() {
  vec2 p = gl_FragCoord.xy;
  vec2 g = p / uSize, f = fract(g) - 0.5, cell = floor(g);
  vec2 centre = (cell + 0.5) * uSize;
  float k = 0.0;
  for (int i = 0; i < ${N}; i++) {
    float age = uTime - uR[i].z;
    if (age < 0.0 || age > uLife) continue;
    float d = length(centre - uR[i].xy) / uSize, front = age * uSpeed, x = d - front;
    k += exp(-x * x / (uWave * uWave)) * (1.0 - age / uLife) * 1.0;
  }
  k = min(k, 1.6);
  float px = 1.0 / uSize * 1.2;
  float base = 0.45;
  float shape;
  if (uLines > 0.5) {
    float w = (0.025 + 0.06 * k);
    shape = max(1.0 - smoothstep(w, w + px, abs(f.x)), 1.0 - smoothstep(w, w + px, abs(f.y)));
  } else {
    float r = 0.07 + 0.16 * k;
    shape = 1.0 - smoothstep(r - px, r + px, length(f));
  }
  vec3 col = mix(uFg, mix(uA, uB, clamp(k * 0.8, 0.0, 1.0)), clamp(k * 1.5, 0.0, 1.0));
  float a = shape * (base + 0.9 * k) * uOpacity;
  outColor = vec4(col, clamp(a, 0.0, 1.0));
}`;

export type RippleGridProps = {
  /** separación de la cuadrícula en px */ size?: number;
  variant?: "dots" | "lines";
  /** velocidad de la onda en celdas/s */ speed?: number;
  /** grosor de la onda en celdas */ wave?: number;
  /** segundos que dura cada onda */ life?: number;
  /** nace una onda al mover el puntero */ followPointer?: boolean;
  /** ondas automáticas cada n segundos (0 = ninguna) */ auto?: number;
  opacity?: number; color?: string; accentColor?: string; className?: string; style?: CSSProperties;
};

/** Cuadrícula de puntos o líneas con ondas que nacen del puntero, de los clics y, a intervalos, solas. */
export function RippleGrid({ size = 30, variant = "dots", speed = 4.5, wave = 1.6, life = 3.2, followPointer = true, auto = 2.6, opacity = 1, color, accentColor, className, style }: RippleGridProps) {
  const rip = useRef(new Float32Array(N * 3).fill(0)), nxt = useRef(0), tRef = useRef(0), dim = useRef({ w: 1, h: 1 }), off = useRef<(() => void) | null>(null);
  const spawn = (x: number, y: number) => { const i = nxt.current++ % N; rip.current.set([x, y, tRef.current], i * 3); };
  useEffect(() => () => off.current?.(), []);
  const init = (c: ShaderCtx): ShaderFrame => {
    const { gl, u } = c, a = color ? hex(color) : c.col.a, b = accentColor ? hex(accentColor) : color ? a : c.col.b, sz = size * c.dpr;
    dim.current = { w: c.w, h: c.h };
    if (!off.current) {
      const par = (c.gl.canvas as HTMLCanvasElement).parentElement!; let lx = -1e4, ly = -1e4;
      const at = (e: PointerEvent) => { const r = par.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * dim.current.w, (1 - (e.clientY - r.top) / r.height) * dim.current.h]; };
      const dn = (e: PointerEvent) => spawn(...(at(e) as [number, number]));
      const mv = (e: PointerEvent) => { const [x, y] = at(e); if (Math.hypot(x - lx, y - ly) > 90 * (dim.current.w / par.clientWidth)) { lx = x; ly = y; spawn(x, y); } };
      par.addEventListener("pointerdown", dn); if (followPointer) par.addEventListener("pointermove", mv);
      off.current = () => { par.removeEventListener("pointerdown", dn); par.removeEventListener("pointermove", mv); off.current = null; };
    }
    let next = 0.4;
    if (c.calm) { rip.current.set([c.w * 0.5, c.h * 0.5, 4 - life * 0.35], 0); }
    return (t) => {
      tRef.current = t;
      if (!c.calm && auto > 0 && t > next) { next = t + auto; spawn(c.w * (0.15 + Math.random() * 0.7), c.h * (0.15 + Math.random() * 0.7)); }
      gl.uniform2f(u("uRes"), c.w, c.h); gl.uniform1f(u("uTime"), t); gl.uniform1f(u("uSize"), sz); gl.uniform1f(u("uLines"), variant === "lines" ? 1 : 0);
      gl.uniform1f(u("uSpeed"), speed); gl.uniform1f(u("uWave"), wave); gl.uniform1f(u("uLife"), life); gl.uniform1f(u("uOpacity"), opacity);
      gl.uniform3fv(u("uR"), rip.current);
      gl.uniform3fv(u("uA"), a); gl.uniform3fv(u("uB"), b); gl.uniform3fv(u("uFg"), ink(c));
    };
  };
  return <Shader frag={FRAG} init={init} dpr={1.5} className={className} style={style} />;
}
