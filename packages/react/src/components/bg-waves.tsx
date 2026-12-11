import type { CSSProperties } from "react";
import { Shader, type ShaderCtx, type ShaderFrame } from "./shader";

// .fx-bg--gl se invierte por CSS en temas claros: la escena se compone siempre "de noche" (fondo casi negro, tinta clara)
const night = (c: ShaderCtx) => { const dk = (c.col.bg[0] + c.col.bg[1] + c.col.bg[2]) / 3 < 0.5; return { bg: dk ? c.col.bg : [0.03, 0.03, 0.04], fg: dk ? c.col.fg : [0.95, 0.95, 0.95] }; };

/* Ondas de líneas: curvas de nivel de un campo que fluye (suma de senos), con grosor constante en píxeles gracias a fwidth.
   Un solo fragment shader sin bucles: barato incluso en móvil. El puntero levanta una "colina" que dobla las líneas. */
const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform float uAsp; uniform float uTime; uniform float uDens; uniform float uAmp; uniform float uW; uniform vec3 uM;
uniform vec3 uA; uniform vec3 uB; uniform vec3 uBg;
void main() {
  vec2 p = vUv * vec2(uAsp, 1.0);
  float t = uTime;
  float w = sin(p.x * 1.7 + t * 0.55 + sin(p.y * 2.2 - t * 0.35) * 1.3) * 0.5
          + sin(p.x * 3.9 - t * 0.8 + p.y * 3.1) * 0.22
          + sin(p.x * 0.8 + p.y * 1.6 + t * 0.25) * 0.55;
  vec2 dm = p - vec2(uM.x * uAsp, uM.y);
  w += exp(-dot(dm, dm) * 16.0) * uM.z * 1.6;
  float h = (p.y + w * uAmp * 0.16) * uDens;
  float d = abs(fract(h - 0.5) - 0.5) / max(fwidth(h), 1e-4);   // distancia a la línea en píxeles
  float a = 1.0 - smoothstep(uW - 0.5, uW + 0.8, d);
  a *= smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.88, vUv.y) * (0.55 + 0.45 * smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x));
  vec3 c = mix(uA, uB, clamp(vUv.x * 0.8 + w * 0.25 + 0.1, 0.0, 1.0));
  outColor = vec4(mix(uBg, c, a * 0.9), 1.0);
}`;

/** Ondas de líneas que fluyen despacio y se doblan alrededor del puntero. `density` = número de líneas en alto, `amplitude` = alto de las olas. */
export function Waves({ speed = 1, density = 26, amplitude = 1, lineWidth = 1.2, className, style }: { speed?: number; density?: number; amplitude?: number; lineWidth?: number; className?: string; style?: CSSProperties }) {
  const init = (c: ShaderCtx): ShaderFrame => {
    const { gl, u } = c, nt = night(c); let k = 0;
    return (t, dt) => {
      k += ((c.mouse.on ? 1 : 0) - k) * Math.min(1, dt * 4);
      gl.uniform1f(u("uAsp"), c.w / c.h); gl.uniform1f(u("uTime"), t * speed); gl.uniform1f(u("uDens"), density); gl.uniform1f(u("uAmp"), amplitude);
      gl.uniform1f(u("uW"), lineWidth * c.dpr * 0.5); gl.uniform3f(u("uM"), c.mouse.x, c.mouse.y, k);
      gl.uniform3fv(u("uA"), c.col.a); gl.uniform3fv(u("uB"), c.col.b); gl.uniform3fv(u("uBg"), nt.bg);
    };
  };
  return <Shader frag={FRAG} init={init} dpr={1.5} className={className} style={style} />;
}
