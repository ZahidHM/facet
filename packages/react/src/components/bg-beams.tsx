import type { CSSProperties } from "react";
import { Shader, hex, type ShaderCtx, type ShaderFrame } from "./shader";

/* Haces que nacen de un punto fuera de la pantalla y se abren en abanico: cada rayo tiene su ancho, color y pulso, y se desvanece con la distancia. */
const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform vec2 uRes; uniform float uTime; uniform float uCount; uniform float uSpread; uniform float uTilt; uniform float uSoft; uniform float uOpacity;
uniform vec3 uA; uniform vec3 uB;
float h(float n) { return fract(sin(n * 127.1 + 31.7) * 43758.5453); }
void main() {
  float asp = uRes.x / uRes.y;
  vec2 p = vec2((vUv.x - 0.5) * asp, 1.15 - vUv.y);
  float r = length(p), th = atan(p.x, p.y) - uTilt;
  float s = th / uSpread * uCount + uCount * 0.5;
  float i = floor(s), f = fract(s);
  float inside = step(0.0, i) * step(i, uCount - 1.0);
  float w = 0.25 + 0.3 * h(i), c = 0.5 + (h(i + 7.0) - 0.5) * 0.2;
  float aa = fwidth(s) + 0.001;
  float body = smoothstep(c - w - aa, c - w + aa + uSoft * 0.25, f) * (1.0 - smoothstep(c + w - aa - uSoft * 0.25, c + w + aa, f));
  float core = exp(-pow((f - c) / (w * 0.55), 2.0));
  float pulse = 0.55 + 0.45 * sin(uTime * (0.6 + h(i + 3.0)) + r * (1.5 + 3.0 * h(i + 5.0)) - h(i) * 6.28);
  float fade = smoothstep(0.0, 0.25, r) * exp(-r * 0.45);
  float a = (body * 0.75 + core * 0.6) * pulse * fade * inside;
  vec3 col = mix(uA, uB, h(i + 11.0));
  outColor = vec4(col, clamp(a * uOpacity, 0.0, 1.0));
}`;

export type BeamsProps = {
  /** número de haces */ count?: number;
  /** apertura del abanico en grados */ spread?: number;
  /** giro del abanico en grados */ angle?: number;
  /** 0 = bordes nítidos, 1 = muy difusos */ softness?: number;
  speed?: number; opacity?: number; color?: string; accentColor?: string; className?: string; style?: CSSProperties;
};

/** Haces de luz en perspectiva que se abren desde arriba y laten; toman los colores del tema. */
export function Beams({ count = 14, spread = 70, angle = 0, softness = 0.5, speed = 1, opacity = 0.85, color, accentColor, className, style }: BeamsProps) {
  const init = (c: ShaderCtx): ShaderFrame => {
    const { gl, u } = c, a = color ? hex(color) : c.col.a, b = accentColor ? hex(accentColor) : color ? a : c.col.b, rad = Math.PI / 180;
    return (t) => {
      gl.uniform2f(u("uRes"), c.w, c.h); gl.uniform1f(u("uTime"), t * speed); gl.uniform1f(u("uCount"), Math.max(1, Math.round(count)));
      gl.uniform1f(u("uSpread"), spread * rad); gl.uniform1f(u("uTilt"), angle * rad + (c.mouse.on ? (c.mouse.x - 0.5) * 0.15 : 0));
      gl.uniform1f(u("uSoft"), softness); gl.uniform1f(u("uOpacity"), opacity);
      gl.uniform3fv(u("uA"), a); gl.uniform3fv(u("uB"), b);
    };
  };
  return <Shader frag={FRAG} init={init} dpr={1} className={`fx-bg--plain ${className ?? ""}`} style={style} />;
}
