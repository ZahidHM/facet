import type { CSSProperties } from "react";
import { Shader, hex, type Rgb } from "./shader";

const N = 16;
const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec2 uView;
uniform float uTime;
uniform vec4 uTrail[${N}];
uniform float uRadius;
uniform float uSwirl;
uniform float uScale;
uniform float uSpeed;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uFg;
uniform float uPresence;
out vec4 outColor;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; } return s; }

void main() {
  vec2 p = vec2(vUv.x * uView.x / uView.y, vUv.y);
  // la estela del puntero (posición + velocidad con desvanecido) empuja y arremolina el dominio, como una tinta removida
  vec2 w = vec2(0.0);
  float heat = 0.0;
  for (int i = 0; i < ${N}; i++) {
    vec4 k = uTrail[i];
    vec2 d = p - k.xy;
    float g = exp(-dot(d, d) / (uRadius * uRadius));
    w += (k.zw + vec2(-d.y, d.x) * length(k.zw) * uSwirl / uRadius) * g;
    heat += g * length(k.zw);
  }
  vec2 q = p * uScale - w * 0.9;
  float t = uTime * 0.08 * uSpeed;
  vec2 a = vec2(fbm(q + vec2(t, 0.0)), fbm(q + vec2(5.2, 1.3) - t));
  vec2 b = vec2(fbm(q + 3.0 * a + vec2(1.7 + t, 9.2)), fbm(q + 3.0 * a + vec2(8.3, 2.8 - t)));
  float f = fbm(q + 3.2 * b);
  float ink = smoothstep(0.28, 0.78, f + heat * 0.12);
  vec3 col = mix(uA, uB, clamp(b.x * 1.3 - 0.1 + a.y * 0.3, 0.0, 1.0));
  col = mix(col, uFg, smoothstep(0.62, 1.0, f + heat * 0.2) * 0.35);
  float alpha = (0.14 + 0.78 * ink) * uPresence;
  outColor = vec4(col, alpha);
}`;

/** Éter líquido: tinta fluida (ruido con deformación de dominio) que el puntero remueve y arremolina; sin puntero se mueve sola. */
export function LiquidEther({ colors, scale = 1.6, speed = 1, radius = 0.22, force = 1, swirl = 0.6, autoDemo = true, mouseInteraction = true, className, style }: {
  colors?: string[]; scale?: number; speed?: number; radius?: number; force?: number; swirl?: number; autoDemo?: boolean; mouseInteraction?: boolean;
  className?: string; style?: CSSProperties;
}) {
  // ponytail: aproximación barata (una pasada, 16 puntos de estela) en lugar de una simulación de fluido con ping-pong; cuesta lo mismo en móvil y escritorio
  return <Shader frag={FRAG} dpr={1} className={className} style={style} init={(c) => {
    const { gl, u } = c;
    const A: Rgb = colors?.[0] ? hex(colors[0]) : c.col.a, B: Rgb = colors?.[1] ? hex(colors[1]) : colors?.[0] ? hex(colors[0]) : c.col.b;
    const asp = c.w / c.h;
    gl.uniform2f(u("uView"), c.w, c.h); gl.uniform1f(u("uRadius"), radius); gl.uniform1f(u("uSwirl"), swirl); gl.uniform1f(u("uScale"), scale);
    gl.uniform1f(u("uSpeed"), speed); gl.uniform3fv(u("uA"), A); gl.uniform3fv(u("uB"), B); gl.uniform3fv(u("uFg"), c.col.fg);
    const arr = new Float32Array(N * 4), life = new Float32Array(N);
    let head = 0, px = -1, py = -1;
    return (t, dt) => {
      dt = Math.max(dt, 0.001);
      const auto = autoDemo && !(mouseInteraction && c.mouse.on);
      // sin puntero, un cursor virtual recorre la pantalla para que el fluido siga vivo
      const x = auto ? 0.5 + 0.38 * Math.sin(t * 0.43 * speed) : c.mouse.x, y = auto ? 0.5 + 0.3 * Math.sin(t * 0.61 * speed + 1) : c.mouse.y;
      if (auto || mouseInteraction) {
        if (px >= 0) {
          const vx = (x - px) * asp / dt, vy = (y - py) / dt, sp = Math.hypot(vx, vy);
          if (sp > 0.02) {
            const k = Math.min(1, 0.5 / sp) * 0.045 * force;
            arr.set([x * asp, y, vx * k, vy * k], head * 4); life[head] = 1; head = (head + 1) % N;
          }
        }
        px = x; py = y;
      }
      const f = Math.exp(-dt * 1.2);
      for (let i = 0; i < N; i++) { life[i] *= f; arr[i * 4 + 2] *= f; arr[i * 4 + 3] *= f; }
      gl.uniform4fv(u("uTrail"), arr);
      gl.uniform1f(u("uTime"), t + 4);
      gl.uniform1f(u("uPresence"), c.calm ? 1 : Math.min(1, t / 1.2));
    };
  }} />;
}
