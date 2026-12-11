import type { CSSProperties } from "react";
import { Shader, type ShaderCtx, type ShaderFrame } from "./shader";

// .fx-bg--gl se invierte por CSS en temas claros: la escena se compone siempre "de noche" (fondo casi negro, tinta clara)
const night = (c: ShaderCtx) => { const dk = (c.col.bg[0] + c.col.bg[1] + c.col.bg[2]) / 3 < 0.5; return { bg: dk ? c.col.bg : [0.03, 0.03, 0.04], fg: dk ? c.col.fg : [0.95, 0.95, 0.95] }; };

/* Terminal CRT averiada: cuadrícula de dígitos (fuente 3x5 en bits) que cambian y caen en columnas, con curvatura de pantalla,
   scanlines, ruido, parpadeo, franjas de glitch y una barra de refresco. El puntero ilumina y revuelve los dígitos cercanos.
   La tinta se mezcla sobre el fondo (no se suma), así que se lee igual en temas claros y oscuros. */
const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform vec2 uRes; uniform float uTime; uniform float uCell; uniform float uDpr; uniform float uGlitch; uniform float uScan; uniform vec3 uM;
uniform vec3 uA; uniform vec3 uB; uniform vec3 uFg; uniform vec3 uBg;
const int F[10] = int[10](0x7B6F, 0x2C97, 0x73E7, 0x73CF, 0x5BC9, 0x79CF, 0x79EF, 0x7249, 0x7BEF, 0x7BCF);
float h(float n) { return fract(sin(n * 91.345) * 47453.5453); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 cc = vUv * 2.0 - 1.0;
  cc *= 1.0 + dot(cc, cc) * 0.05;
  vec2 uv = cc * 0.5 + 0.5;
  float edge = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  vec2 p = uv * uRes;
  // franjas de glitch: desplazan líneas enteras de vez en cuando
  float band = floor(uv.y * 28.0), tk = floor(uTime * 7.0);
  float gl = step(0.992 - 0.02 * uGlitch, h(band * 1.7 + tk * 13.1)) * uGlitch;
  p.x += (h(band + tk) - 0.5) * uRes.x * 0.06 * gl;
  vec2 cs = vec2(uCell, uCell * 1.6);
  vec2 id = floor(p / cs), loc = fract(p / cs);
  float rows = uRes.y / cs.y;
  // dígito: cada celda cambia a su ritmo; cerca del puntero cambia mucho más rápido
  vec2 mp = uM.xy * uRes / cs;
  float md = length((id + 0.5 - mp) * vec2(1.0, 1.6));
  float near = exp(-md * md / 60.0) * uM.z;
  float rate = (0.4 + 2.5 * h2(id)) * (1.0 + near * 14.0);
  float digit = floor(h2(id + floor(uTime * rate + h2(id.yx) * 9.0) * 7.31) * 10.0);
  // lluvia de brillo por columna
  float cs0 = h(id.x + 3.0);
  float stream = pow(1.0 - fract(cs0 * 7.0 + uTime * (0.05 + 0.14 * h(id.x + 9.0)) + id.y / rows), 3.0);
  float on = step(0.12, h2(id * 1.9 + floor(uTime * 0.6)));
  float I = (0.16 + 0.84 * stream) * on * (0.82 + 0.18 * sin(uTime * (10.0 + 30.0 * h2(id)) + h2(id) * 6.0));
  I += near * 0.9;
  // glifo 3x5
  vec2 gq = vec2((loc.x - 0.17) / 0.66, 1.0 - (loc.y - 0.13) / 0.74);
  float gm = step(0.0, gq.x) * step(gq.x, 1.0) * step(0.0, gq.y) * step(gq.y, 1.0);
  ivec2 gi = ivec2(min(floor(gq.x * 3.0), 2.0), min(floor(gq.y * 5.0), 4.0));
  int d = int(digit);
  float bit = float((F[d] >> (14 - (gi.y * 3 + gi.x))) & 1);
  vec2 sub = fract(vec2(gq.x * 3.0, gq.y * 5.0));
  float dotm = smoothstep(0.5, 0.36, max(abs(sub.x - 0.5), abs(sub.y - 0.5)));
  float ink = bit * gm * dotm * I;
  float halo = I * 0.22 * (1.0 - length(loc - 0.5) * 1.3);
  float k = clamp(ink + max(halo, 0.0) * 0.55, 0.0, 1.0);
  // CRT: scanlines, ruido, barra de refresco y viñeta
  float sl = 1.0 - uScan * 0.32 * (0.5 + 0.5 * sin(gl_FragCoord.y * 6.2832 / (3.0 * uDpr)));
  float bar = smoothstep(0.1, 0.0, abs(uv.y - fract(1.0 - uTime * 0.08))) * 0.12;
  vec3 tint = mix(uA, uB, clamp(uv.y * 0.9 + 0.1 * sin(uTime * 0.3), 0.0, 1.0));
  vec3 ink3 = mix(tint, uFg, 0.18);
  vec3 col = mix(uBg, ink3, k * sl + bar + (h2(gl_FragCoord.xy + uTime) - 0.5) * 0.07 * uScan + gl * 0.12);
  col = mix(uBg * 0.7, col, 1.0 - 0.35 * dot(cc, cc));
  outColor = vec4(mix(uBg * 0.5, col, edge), 1.0);
}`;

/** Terminal CRT averiada: dígitos en cuadrícula que parpadean y caen, con scanlines, ruido y glitch. El puntero los ilumina y revuelve. `cell` = ancho de celda en px. */
export function FaultyTerminal({ speed = 1, cell = 14, glitch = 0.5, scanlines = 1, className, style }: { speed?: number; cell?: number; glitch?: number; scanlines?: number; className?: string; style?: CSSProperties }) {
  const init = (c: ShaderCtx): ShaderFrame => {
    const { gl, u } = c, nt = night(c); let k = 0;
    return (t, dt) => {
      k += ((c.mouse.on ? 1 : 0) - k) * Math.min(1, dt * 5);
      gl.uniform2f(u("uRes"), c.w, c.h); gl.uniform1f(u("uTime"), t * speed); gl.uniform1f(u("uCell"), cell * c.dpr); gl.uniform1f(u("uDpr"), c.dpr);
      gl.uniform1f(u("uGlitch"), c.calm ? 0 : glitch); gl.uniform1f(u("uScan"), scanlines); gl.uniform3f(u("uM"), c.mouse.x, c.mouse.y, k);
      gl.uniform3fv(u("uA"), c.col.a); gl.uniform3fv(u("uB"), c.col.b); gl.uniform3fv(u("uFg"), nt.fg); gl.uniform3fv(u("uBg"), nt.bg);
    };
  };
  return <Shader frag={FRAG} init={init} dpr={1.5} className={className} style={style} />;
}
