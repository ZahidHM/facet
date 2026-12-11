import type { CSSProperties } from "react";
import { Shader, hex, type ShaderCtx, type ShaderFrame } from "./shader";
const lum = (c: number[]) => c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1;
/* los fondos GL se invierten en temas claros (filter en .fx-bg--gl): la tinta neutra debe ser el más claro de fg/bg */
const ink = (c: ShaderCtx) => (lum(c.col.fg) > lum(c.col.bg) ? c.col.fg : c.col.bg);

/* Cuadrícula de cuadrados que se desplaza; el cuadrado bajo el puntero se rellena y se apaga suave (el puntero ya llega suavizado, lo que deja estela). */
const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform vec2 uRes; uniform vec2 uOff; uniform float uSize; uniform float uBw; uniform vec2 uMouse; uniform float uOn; uniform float uFade; uniform float uOpacity;
uniform vec3 uA; uniform vec3 uB; uniform vec3 uFg;
void main() {
  vec2 p = gl_FragCoord.xy + uOff;
  vec2 cell = floor(p / uSize), f = fract(p / uSize);
  vec2 e2 = min(f, 1.0 - f) * uSize;
  float e = min(e2.x, e2.y);
  float line = 1.0 - smoothstep(uBw - 0.6, uBw + 0.6, e);
  vec2 centre = (cell + 0.5) * uSize - uOff;
  float d = length(centre - uMouse) / uSize;
  float hv = uOn * (1.0 - smoothstep(0.35, 1.25, d));
  float fill = hv * smoothstep(uBw, uBw + 1.5, e);
  vec2 q = vUv - 0.5;
  float vig = mix(1.0, (1.0 - smoothstep(0.3, 1.05, length(q * vec2(uRes.x / uRes.y, 1.0)))), uFade);
  float a = (line * (0.6 + 0.4 * hv) + fill * 0.7) * vig * uOpacity;
  outColor = vec4(mix(uFg, mix(uA, uB, vUv.y), clamp(hv * 1.6, 0.0, 1.0)), clamp(a, 0.0, 1.0));
}`;

const DIR = { diagonal: [1, 1], right: [1, 0], left: [-1, 0], up: [0, 1], down: [0, -1] } as const;
export type SquaresProps = {
  /** lado de cada cuadrado en px */ size?: number;
  /** velocidad de desplazamiento en px/s */ speed?: number;
  direction?: keyof typeof DIR;
  /** 0..1: desvanece los bordes hacia el centro (viñeta) */ fade?: number;
  opacity?: number; color?: string; accentColor?: string; className?: string; style?: CSSProperties;
};

/** Cuadrícula de cuadrados que se desplaza; el cuadrado bajo el puntero se ilumina. */
export function Squares({ size = 44, speed = 24, direction = "diagonal", fade = 0.4, opacity = 1, color, accentColor, className, style }: SquaresProps) {
  const init = (c: ShaderCtx): ShaderFrame => {
    const { gl, u } = c, a = color ? hex(color) : c.col.a, b = accentColor ? hex(accentColor) : color ? a : c.col.b, [dx, dy] = DIR[direction], k = c.dpr, sz = size * k;
    return (t) => {
      const o = ((t * speed * k) % (sz * 1000));
      gl.uniform2f(u("uRes"), c.w, c.h); gl.uniform2f(u("uOff"), -dx * o, -dy * o); gl.uniform1f(u("uSize"), sz); gl.uniform1f(u("uBw"), Math.max(0.6, 0.75 * k));
      gl.uniform2f(u("uMouse"), c.mouse.x * c.w, c.mouse.y * c.h); gl.uniform1f(u("uOn"), c.mouse.on ? 1 : 0);
      gl.uniform1f(u("uFade"), fade); gl.uniform1f(u("uOpacity"), opacity);
      gl.uniform3fv(u("uA"), a); gl.uniform3fv(u("uB"), b); gl.uniform3fv(u("uFg"), ink(c));
    };
  };
  return <Shader frag={FRAG} init={init} className={className} style={style} />;
}
