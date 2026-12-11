import type { CSSProperties } from "react";
import { Shader, type ShaderCtx, type ShaderFrame } from "./shader";

// .fx-bg--gl se invierte por CSS en temas claros: la escena se compone siempre "de noche" (fondo casi negro, tinta clara)
const night = (c: ShaderCtx) => { const dk = (c.col.bg[0] + c.col.bg[1] + c.col.bg[2]) / 3 < 0.5; return { bg: dk ? c.col.bg : [0.03, 0.03, 0.04], fg: dk ? c.col.fg : [0.95, 0.95, 0.95] }; };

/* Carretera nocturna que serpentea hacia el horizonte: asfalto con líneas de carril, estelas largas de faros (carriles izquierdos)
   y pilotos (derechos) con su reflejo en el suelo mojado, farolas con su charco de luz y siluetas de colinas. Distinta del túnel de Hyperspeed. */
const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform vec2 uRes; uniform float uTime; uniform float uS; uniform vec2 uVp; uniform vec3 uA; uniform vec3 uB; uniform vec3 uFg; uniform vec3 uBg;
float h(float n) { return fract(sin(n * 91.345) * 47453.5453); }
float curve(float z) { return z * z * (0.0055 * sin(uTime * 0.11) + 0.0025 * sin(uTime * 0.29 + 1.0)); }
vec3 lamp() { return mix(uFg, vec3(1.0, 0.75, 0.4), 0.6); }
// faros/pilotos a la altura z (profundidad) y posición horizontal en pantalla xs
vec3 cars(float z, float xs) {
  float x = xs * z - curve(z);
  vec3 acc = vec3(0.0);
  for (int l = 0; l < 4; l++) {
    float fl = float(l), xc = fl - 1.5;
    bool onc = l < 2;
    float k = onc ? 1.7 + 0.2 * h(fl) : 0.45 + 0.15 * h(fl);
    float P = z + uS * k + h(fl + 5.0) * 60.0;
    float cell = floor(P / 8.0), g = fract(P / 8.0);
    float on = step(0.5, h(cell * 1.3 + fl * 7.7));
    float trail = g > 0.3 ? exp(-(g - 0.3) * (onc ? 5.0 : 16.0)) : 0.0;
    float head = smoothstep(0.26, 0.3, g) * trail;
    float wd = 0.06 + z * 0.003;
    float lx = abs(abs(x - xc) - 0.3);
    vec3 c = onc ? mix(uFg, uB, 0.35) * 1.5 : uA * 1.6;
    acc += c * head * exp(-pow(lx / wd, 2.0)) * on * (0.55 + 0.6 * h(cell + fl)) * (1.0 + 0.4 * wd / 0.06);
  }
  return acc * exp(-z * 0.022) * smoothstep(0.4, 2.0, z);
}
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float hz = 0.05 + uVp.y;
  vec2 d = uv - vec2(uVp.x, hz);
  vec3 col = uBg * 0.28 + mix(uA, uB, 0.5) * 0.5 * exp(-abs(d.y) * 9.0) * exp(-d.x * d.x * 2.5);
  float ridge = hz + 0.018 + 0.028 * sin(d.x * 5.0 + 1.0) + 0.014 * sin(d.x * 13.0 + 2.0);
  if (d.y >= 0.0) {
    if (uv.y < ridge) col = uBg * 0.06 + mix(uA, uB, 0.5) * 0.03;
    else { vec2 g = floor((uv + 4.0) * 80.0); col += step(0.9965, h(g.x * 7.0 + g.y * 131.0)) * 0.5 * (0.5 + 0.5 * sin(uTime * 1.5 + g.x)); }
  }
  if (d.y < -0.002) {
    float zg = 1.0 / -d.y;
    if (zg < 90.0) {
      float x = d.x * zg - curve(zg), fog = exp(-zg * 0.022), ax = abs(x);
      float road = smoothstep(2.12, 2.0, ax);
      col = mix(col, uBg * 0.05 + uA * 0.025, road * fog + (1.0 - fog) * 0.0);
      float along = zg + uS;
      float aa = 0.04 + zg * 0.0025;
      float dash = step(0.5, fract(along / 6.0));
      float ln = smoothstep(aa + 0.02, 0.0, abs(ax - 1.0)) * dash + smoothstep(aa + 0.02, 0.0, abs(ax - 2.0)) + smoothstep(aa + 0.02, 0.0, abs(ax - 0.07)) * 0.8;
      col += uFg * ln * 0.45 * fog * road;
      float pool = pow(0.5 + 0.5 * cos(6.2832 * along / 7.0), 6.0) * exp(-pow(ax / 3.2, 2.0));
      col += lamp() * pool * 0.11 * fog * smoothstep(1.0, 3.0, zg);
      col += cars(zg * 1.35, d.x) * 0.4 * road;   // reflejo en el asfalto mojado
    }
  }
  float zl = -d.y > 0.002 ? 0.65 / -d.y : 1e4;
  if (zl < 90.0) col += cars(zl, d.x);
  // farolas a ambos lados: poste + cabeza luminosa
  float fr = fract(uS / 7.0);
  for (int i = 0; i < 12; i++) {
    float z = (float(i) + 1.0 - fr) * 7.0;
    if (z < 2.0) continue;
    for (int s = 0; s < 2; s++) {
      float sd = s == 0 ? -1.0 : 1.0, cv = curve(z);
      float sx = (sd * 2.9 + cv) / z + uVp.x, hx = (sd * 1.9 + cv) / z + uVp.x;
      float yb = hz - 1.0 / z, yt = hz + 3.4 / z;
      float pw = 0.05 / z + 0.0007;
      float pf = smoothstep(2.0, 9.0, z);
      float pole = smoothstep(pw, pw * 0.4, abs(uv.x - sx)) * step(yb, uv.y) * step(uv.y, yt);
      float arm = smoothstep(pw, pw * 0.4, abs(uv.y - yt)) * step(min(sx, hx), uv.x) * step(uv.x, max(sx, hx));
      float r = length(uv - vec2(hx, yt)) * z;
      float f = exp(-z * 0.022);
      col += (uBg * 0.9 + uFg * 0.15) * (pole + arm) * f * 0.5 * pf + lamp() * (exp(-r * r * 90.0) * 2.2 + exp(-r * 4.0) * 0.25) * f;
    }
  }
  col *= 1.0 - 0.55 * dot(uv * vec2(0.8, 1.0), uv * vec2(0.8, 1.0));
  col = 1.0 - exp(-col * 1.4);
  outColor = vec4(col, 1.0);
}`;

/** Conducción nocturna por una carretera con curvas: estelas de faros y pilotos, farolas y colinas. El puntero mueve la cámara y acelera. */
export function Hyperspeed2({ speed = 1, className, style }: { speed?: number; className?: string; style?: CSSProperties }) {
  const init = (c: ShaderCtx): ShaderFrame => {
    const { gl, u } = c, nt = night(c); let boost = 0, ox = 0, oy = 0, s = 0;
    return (t, dt) => {
      const k = Math.min(1, dt * 3);
      boost += ((c.mouse.on ? 0.8 : 0) - boost) * k;
      ox += ((c.mouse.on ? c.mouse.x - 0.5 : 0) * 0.3 - ox) * k; oy += ((c.mouse.on ? c.mouse.y - 0.5 : 0) * 0.12 - oy) * k;
      s += dt * 16 * speed * (1 + boost) || 0; if (!dt) s = 16 * speed * t;
      gl.uniform2f(u("uRes"), c.w, c.h); gl.uniform1f(u("uTime"), t); gl.uniform1f(u("uS"), s); gl.uniform2f(u("uVp"), ox, oy);
      gl.uniform3fv(u("uA"), c.col.a); gl.uniform3fv(u("uB"), c.col.b); gl.uniform3fv(u("uFg"), nt.fg); gl.uniform3fv(u("uBg"), nt.bg);
    };
  };
  return <Shader frag={FRAG} init={init} dpr={1} className={className} style={style} />;
}
