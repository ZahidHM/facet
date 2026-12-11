import type { CSSProperties } from "react";
import { Shader, type ShaderCtx, type ShaderFrame } from "./shader";

/* Synthwave: cielo en degradado, sol con franjas que se ensanchan hacia abajo, estrellas y un suelo de cuadrícula en perspectiva que avanza. */
const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform vec2 uRes; uniform float uTime; uniform vec2 uShift; uniform vec3 uA; uniform vec3 uB; uniform vec3 uBg;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float hor = -0.06 + uShift.y;
  uv.x -= uShift.x;
  vec3 col;
  float dy = uv.y - hor;
  if (dy >= 0.0) {
    float t = clamp(dy / 0.62, 0.0, 1.0);
    col = mix(uB * 0.7, uBg * 0.5, smoothstep(0.0, 0.85, t));
    col += uA * 0.4 * exp(-t * 7.0);
    vec2 g = floor((uv + 4.0) * 70.0);
    col += step(0.993, h(g)) * (0.3 + 0.7 * t) * (0.6 + 0.4 * sin(uTime * 2.0 + h(g) * 20.0));
    vec2 sp = uv - vec2(0.0, hor + 0.2);
    float r = length(sp);
    float k = clamp((hor + 0.2 - uv.y) / 0.4 + 0.5, 0.0, 1.0);
    float band = step(k * 0.85, fract(uv.y * 14.0));
    float sunMask = smoothstep(0.215, 0.2, r) * mix(1.0, band, smoothstep(0.35, 0.65, 1.0 - (uv.y - hor) / 0.4));
    vec3 sun = mix(uA, uB * 0.6 + 0.5, smoothstep(hor, hor + 0.4, uv.y));
    col = mix(col, sun * 1.25, sunMask);
    col += mix(uA, uB, 0.5) * 0.45 * exp(-r * 3.4);
  } else {
    float z = 0.55 / -dy;
    float x = uv.x * z;
    col = mix(uBg * 0.25, uA * 0.12, exp(dy * 4.0));
    vec2 q = vec2(x * 1.0, z * 1.0 + uTime * 0.7);
    vec2 d = abs(fract(q) - 0.5);
    float wx = min(0.22, 0.0028 * z), wy = min(0.22, 0.004 * z * z);
    float line = max(smoothstep(0.5 - wx * 2.0, 0.5 - wx, d.x), smoothstep(0.5 - wy * 2.0, 0.5 - wy, d.y));
    col += mix(uA, uB, clamp(z * 0.03, 0.0, 1.0)) * line * (1.7 * exp(-z * 0.03));
    col += uA * 0.5 * exp(dy * 9.0);
  }
  col = 1.0 - exp(-col * 1.25);
  outColor = vec4(col, 1.0);
}`;

/** Suelo de cuadrícula en perspectiva con sol rayado, estilo synthwave; el puntero mueve el horizonte. */
export function RetroGrid({ className, style }: { className?: string; style?: CSSProperties }) {
  const init = (c: ShaderCtx): ShaderFrame => {
    const { gl, u } = c; let sx = 0, sy = 0;
    return (t, dt) => {
      sx += ((c.mouse.on ? c.mouse.x - 0.5 : 0) * 0.3 - sx) * Math.min(1, dt * 3); sy += ((c.mouse.on ? c.mouse.y - 0.5 : 0) * 0.12 - sy) * Math.min(1, dt * 3);
      gl.uniform2f(u("uRes"), c.w, c.h); gl.uniform1f(u("uTime"), t); gl.uniform2f(u("uShift"), sx, sy);
      gl.uniform3fv(u("uA"), c.col.a); gl.uniform3fv(u("uB"), c.col.b); gl.uniform3fv(u("uBg"), c.col.bg);
    };
  };
  return <Shader frag={FRAG} init={init} dpr={1} className={className} style={style} />;
}
