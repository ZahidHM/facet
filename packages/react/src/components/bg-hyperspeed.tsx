import type { CSSProperties } from "react";
import { Shader, type ShaderCtx, type ShaderFrame } from "./shader";

/* Autopista de luz: faros que se acercan y pilotos que se alejan en carriles, postes laterales y un punto de fuga. Un solo pasada, barata incluso en móvil. */
const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform vec2 uRes; uniform float uTime; uniform float uBoost; uniform vec2 uVp; uniform vec3 uA; uniform vec3 uB; uniform vec3 uBg;
float h(float n) { return fract(sin(n * 91.345) * 47453.5453); }
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec2 vp = uVp;
  vec3 col = uBg * 0.35;
  vec2 d = uv - vp;
  col += mix(uA, uB, 0.5) * 0.55 * exp(-length(vec2(d.x * 0.7, d.y * 1.6)) * 7.0);
  col += uB * 0.12 * exp(-abs(d.y) * 5.0);
  float t = uTime * (0.55 + uBoost);
  if (d.y < -0.002) {
    float z = 1.0 / -d.y;
    float x = d.x * z;
    col += uA * 0.02;
    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      float lx = (fi - 3.5) * 0.4;
      float r = h(fi + 3.1);
      bool toward = lx < 0.0;
      float spd = 1.4 + r * 1.8;
      float pos = z * 0.16 + (toward ? 1.0 : -1.0) * t * spd * 0.5 + r * 40.0;
      float cell = floor(pos);
      float f = fract(pos);
      float on = step(0.45, h(cell * 1.7 + fi * 13.0));
      float head = smoothstep(0.0, 0.03, f) * smoothstep(toward ? 0.5 : 0.4, 0.0, f);
      float lane = exp(-pow((x - lx) / 0.045, 2.0));
      vec3 c = toward ? uB * 1.5 + 0.25 : uA * 1.4;
      col += c * head * lane * on * exp(-z * 0.02) * 2.6;
    }
    for (int s = 0; s < 2; s++) {
      float sx = s == 0 ? -1.75 : 1.75;
      float pos = z * 0.3 - t * 1.6;
      float f = fract(pos);
      float post = smoothstep(0.0, 0.08, f) * smoothstep(0.35, 0.08, f);
      col += mix(uB, vec3(1.0), 0.4) * post * exp(-pow((x - sx) / 0.04, 2.0)) * exp(-z * 0.02) * 2.0;
    }
    col += (uA + uB) * 0.04 * exp(-pow(x / 2.0, 2.0)) * exp(-z * 0.02);
  } else if (d.y > 0.0) {
    vec2 g = floor((uv + 3.0) * 90.0);
    float star = step(0.9965, h(g.x * 7.0 + g.y * 131.0));
    col += star * 0.55 * (0.5 + 0.5 * sin(uTime * 2.0 + g.x));
  }
  col = 1.0 - exp(-col * 1.35);
  outColor = vec4(col, 1.0);
}`;

/** Viaje a velocidad de luz por una autopista: faros y pilotos que cruzan en perspectiva; el puntero mueve el punto de fuga y acelera. */
export function Hyperspeed({ speed = 1, className, style }: { speed?: number; className?: string; style?: CSSProperties }) {
  const init = (c: ShaderCtx): ShaderFrame => {
    const { gl, u } = c; let boost = 0, ox = 0, oy = 0;
    return (t, dt) => {
      boost += ((c.mouse.on ? 0.9 : 0) - boost) * Math.min(1, dt * 3);
      ox += ((c.mouse.on ? c.mouse.x - 0.5 : 0) * 0.35 - ox) * Math.min(1, dt * 3); oy += ((c.mouse.on ? c.mouse.y - 0.5 : 0) * 0.2 - oy) * Math.min(1, dt * 3);
      gl.uniform2f(u("uRes"), c.w, c.h); gl.uniform1f(u("uTime"), t * speed); gl.uniform1f(u("uBoost"), boost); gl.uniform2f(u("uVp"), ox, 0.06 + oy);
      gl.uniform3fv(u("uA"), c.col.a); gl.uniform3fv(u("uB"), c.col.b); gl.uniform3fv(u("uBg"), c.col.bg);
    };
  };
  return <Shader frag={FRAG} init={init} dpr={1} className={className} style={style} />;
}
