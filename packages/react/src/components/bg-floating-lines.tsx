import type { CSSProperties } from "react";
import { Shader, hex, type Rgb } from "./shader";

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec2 uView;
uniform float uTime;
uniform vec3 uCount;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uFg;
uniform vec2 uPointer;
uniform float uBend;
uniform float uParallax;
uniform float uGradient;
uniform float uPresence;
out vec4 outColor;

void main() {
  float asp = uView.x / uView.y;
  vec2 uv = vec2(vUv.x * asp, vUv.y);
  vec2 m = vec2(uPointer.x * asp, uPointer.y);
  vec3 acc = vec3(0.0);
  float alpha = 0.0;
  // tres capas (fondo, medio, frente): cada una con su paralaje y su rango vertical
  for (int l = 0; l < 3; l++) {
    float fl = float(l);
    float n = uCount[l];
    if (n < 0.5) continue;
    float depth = 0.35 + 0.325 * fl;
    vec2 p = uv + (uPointer - 0.5) * uParallax * depth * vec2(0.35, 0.18);
    float base = 0.5 + (fl - 1.0) * 0.22;
    float spread = 0.26 + 0.05 * fl;
    for (int i = 0; i < 12; i++) {
      if (float(i) >= n) break;
      float k = float(i) / max(n - 1.0, 1.0) - 0.5;
      float ph = fl * 2.1 + float(i) * 0.9;
      float y = base + k * spread;
      y += sin(p.x * (1.1 + 0.25 * fl) + uTime * (0.35 + 0.12 * fl) + ph) * (0.06 + 0.02 * fl);
      y += sin(p.x * 2.3 - uTime * 0.27 + ph * 1.7) * 0.025;
      float dx = (p.x - m.x);
      float pull = exp(-dx * dx * 5.0) * uBend * (0.35 + 0.4 * depth);
      y += (uPointer.y - y) * pull * 0.45;
      float d = abs(vUv.y - y);
      float w = (1.2 + 0.8 * depth) / uView.y * 1.6;
      float line = smoothstep(w, 0.0, d) * 0.9 + exp(-d * (60.0 - 18.0 * depth)) * 0.28;
      float t = clamp(fl / 2.0 * 0.6 + k * 0.5 + 0.5 * (0.5 + 0.5 * sin(p.x * 0.9 + ph)), 0.0, 1.0);
      vec3 c = mix(uA, uB, mix(t, vUv.x, uGradient));
      c = mix(c, uFg, 0.12 * depth);
      float a = clamp(line * (0.45 + 0.4 * depth), 0.0, 1.0);
      acc = acc * (1.0 - a) + c * a;
      alpha = alpha + a * (1.0 - alpha);
    }
  }
  float edge = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
  vec3 col = alpha > 0.001 ? acc / alpha : vec3(0.0);
  outColor = vec4(col, alpha * edge * uPresence);
}`;

/** Líneas flotantes: hebras onduladas en tres capas con paralaje que se curvan hacia el puntero. */
export function FloatingLines({ colors, lines = [6, 5, 4], speed = 1, bend = 1, parallax = 1, gradient = 0.5, mouseInteraction = true, intro = true, className, style }: {
  colors?: string[]; lines?: [number, number, number] | number; speed?: number; bend?: number; parallax?: number; gradient?: number;
  mouseInteraction?: boolean; intro?: boolean; className?: string; style?: CSSProperties;
}) {
  return <Shader frag={FRAG} className={`fx-bg--plain ${className ?? ""}`} style={style} init={(c) => {
    const { gl, u } = c;
    const cnt = (Array.isArray(lines) ? lines : [lines, lines, lines]).map((n) => Math.max(0, Math.min(12, n)));
    const A: Rgb = colors?.[0] ? hex(colors[0]) : c.col.a, B: Rgb = colors?.[1] ? hex(colors[1]) : colors?.[0] ? hex(colors[0]) : c.col.b;
    gl.uniform2f(u("uView"), c.w, c.h); gl.uniform3f(u("uCount"), cnt[0], cnt[1], cnt[2]);
    gl.uniform3fv(u("uA"), A); gl.uniform3fv(u("uB"), B); gl.uniform3fv(u("uFg"), c.col.fg);
    gl.uniform1f(u("uParallax"), parallax); gl.uniform1f(u("uGradient"), gradient);
    let eng = 0;
    return (t, dt) => {
      eng += (((mouseInteraction && c.mouse.on) ? 1 : 0) - eng) * (1 - Math.exp(-dt * 4));
      gl.uniform1f(u("uTime"), t * speed + 3);
      gl.uniform2f(u("uPointer"), c.mouse.x, c.mouse.y);
      gl.uniform1f(u("uBend"), bend * eng);
      gl.uniform1f(u("uPresence"), intro && !c.calm ? Math.min(1, t / 1.2) : 1);
    };
  }} />;
}
