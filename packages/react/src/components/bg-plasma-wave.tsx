import type { CSSProperties } from "react";
import { Shader, hex } from "./shader";

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
const float PI = 3.14159265;
const float TAU = 6.28318531;
const float HALF_PI = 1.5707963;
uniform vec2 uView;
uniform vec2 uOffset;
uniform float uRotation;
uniform float uFocalLength;
uniform float uTime;
uniform float uSpeed1;
uniform float uSpeed2;
uniform float uDir2;
uniform float uBend1;
uniform float uBend2;
uniform float uThickness;
uniform vec3 uHeat;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform float uCore;
uniform float uExposure;
uniform float uGlow;
uniform float uPresence;
uniform float uGrain;
uniform vec3 uLens;
out vec4 outColor;

vec4 traceLight(vec2 pixel) {
  vec2 coord = pixel + uOffset - 0.5 * uView;
  float c = cos(uRotation);
  float sn = sin(uRotation);
  coord = mat2(c, -sn, sn, c) * coord;
  vec3 u = normalize(vec3(coord / uView.y, uFocalLength));
  vec3 o = vec3(0.0, 0.0, -7.0);
  float t = uTime * PI;
  float t1 = t * 0.7;
  float t2 = t * 0.9;
  float tSpeed1 = t * uSpeed1;
  float tSpeed2 = t * uSpeed2 * uDir2;
  float s = 1.0;
  float d = 0.0;
  vec2 k = vec2(0.0);
  for (int i = 0; i < 14; ++i) {
    vec3 p = o + u * d;
    p.x -= 15.0;
    float px = p.x;
    float swell = uHeat.y * exp(-pow((px - uHeat.x) / uHeat.z, 2.0));
    float wob1 = uBend1 + swell * (0.16 + 0.2 * uBend1) + sin(t1 + px * 0.8) * 0.1;
    float wob2 = uBend2 + swell * (0.16 + 0.2 * uBend2) + cos(t2 + px * 1.1) * 0.1;
    vec2 a = sin(vec2(px, px + HALF_PI) + tSpeed1) * wob1;
    vec2 b = cos(vec2(px, px + HALF_PI) + tSpeed2) * wob2;
    float cut = px + uThickness;
    k.x = max(cut, length(p.yz - a) - uThickness);
    k.y = max(cut, length(p.yz - b) - uThickness);
    s = min(s, min(k.x, k.y));
    if (s < 0.001 || d > 300.0) break;
    d += s * 0.7;
  }
  vec3 raw = max(cos(d * TAU) - s * sqrt(d) - vec3(k, 0.0), 0.0);
  float field = max(raw.r, max(raw.g, raw.b));
  raw.gb += 0.1;
  raw = raw * 0.4 + raw.brg * 0.6 + raw * raw;
  float lum = dot(raw, vec3(0.299, 0.587, 0.114));
  float w1 = max(0.0, 1.0 - k.x * 2.0) + 0.0001;
  float w2 = max(0.0, 1.0 - k.y * 2.0) + 0.0001;
  vec3 base = (uColor1 * w1 + uColor2 * w2) / (w1 + w2);
  float soft = smoothstep(0.03, 0.36, field);
  float hot = smoothstep(0.32, 0.8, field);
  vec3 light = base * lum * 2.6 * soft + mix(base, vec3(1.0), 0.55) * hot * uCore * 2.0;
  return vec4(light, field);
}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 fc = gl_FragCoord.xy;
  vec3 light = traceLight(fc).rgb;
  // resplandor: dos anillos de muestras en lugar de la pirámide de desenfoque del original
  vec3 near = vec3(0.0), far = vec3(0.0);
  for (int i = 0; i < 6; i++) {
    float a = float(i) * 1.0472 + 0.4;
    vec2 dir = vec2(cos(a), sin(a));
    near += traceLight(fc + dir * uView.y * 0.025).rgb;
    far += traceLight(fc + dir * uView.y * 0.08).rgb;
  }
  vec3 bloom = near / 6.0 * 0.55 + far / 6.0 * 0.9;
  vec2 offset = fc - uLens.xy;
  float lens = uLens.z * exp(-dot(offset, offset) / (uView.y * uView.y * 0.045));
  vec3 hdr = light * uExposure * uPresence * (1.0 + lens * 0.35);
  hdr += bloom * uExposure * uPresence * uGlow * (0.5 + lens * 0.08);
  float grain = (hash(fc + fract(uTime * 7.31) * 113.0) - 0.5) * uGrain;
  vec3 mapped = 1.0 - exp(-hdr);
  float level = max(mapped.r, max(mapped.g, mapped.b));
  mapped = clamp(mapped + grain * level, 0.0, 1.0);
  float a = max(mapped.r, max(mapped.g, mapped.b));
  outColor = vec4(a > 0.0001 ? mapped / a : vec3(0.0), a);
}`;

const smooth = (x: number) => x * x * (3 - 2 * x);

/** Onda de plasma: dos hebras de luz entrelazadas (raymarching) con resplandor y colores del tema. */
export function PlasmaWave({ colors, speed = 1, speed1 = 0.05, speed2 = 0.05, dir2 = 1, bend1 = 1, bend2 = 0.5, thickness = 0.3, focalLength = 1.25, rotationDeg = 0, xOffset = 0, yOffset = 0, brightness = 1, glow = 1, core = 0.6, grain = 0.03, mouseInteraction = true, intro = true, className, style }: {
  colors?: string[]; speed?: number; speed1?: number; speed2?: number; dir2?: number; bend1?: number; bend2?: number; thickness?: number; focalLength?: number;
  rotationDeg?: number; xOffset?: number; yOffset?: number; brightness?: number; glow?: number; core?: number; grain?: number; mouseInteraction?: boolean; intro?: boolean;
  className?: string; style?: CSSProperties;
}) {
  // ponytail: una sola pasada con el resplandor muestreado en anillos (el original hace trazado grueso/fino + pirámide de bloom)
  return <Shader frag={FRAG} dpr={1} className={className} style={style} init={(c) => {
    const { gl, u } = c;
    gl.disable(gl.BLEND);
    const lin = (css: string | undefined, d: number[]) => (css ? hex(css) : d).map((v) => Math.pow(v, 2.2));
    const rot = rotationDeg * Math.PI / 180, th = Math.max(0.02, thickness), fl = Math.max(0.05, focalLength), cr = Math.min(1, Math.max(0, core));
    gl.uniform2f(u("uView"), c.w, c.h); gl.uniform2f(u("uOffset"), xOffset * c.dpr, yOffset * c.dpr);
    gl.uniform1f(u("uRotation"), rot); gl.uniform1f(u("uFocalLength"), fl);
    gl.uniform1f(u("uSpeed1"), speed1); gl.uniform1f(u("uSpeed2"), speed2); gl.uniform1f(u("uDir2"), dir2);
    gl.uniform1f(u("uThickness"), th); gl.uniform1f(u("uCore"), cr);
    gl.uniform3fv(u("uColor1"), lin(colors?.[0], c.col.a)); gl.uniform3fv(u("uColor2"), lin(colors?.[1] ?? colors?.[0], c.col.b));
    gl.uniform1f(u("uExposure"), 2.4 * brightness); gl.uniform1f(u("uGlow"), glow); gl.uniform1f(u("uGrain"), grain);
    let heat = 0, hx = 0;
    return (t, dt) => {
      const m = c.mouse, on = mouseInteraction && m.on, k = 1 - Math.exp(-dt * 6);
      if (on) {
        const x = (m.x - 0.5) * c.w + xOffset * c.dpr, y = (m.y - 0.5) * c.h + yOffset * c.dpr;
        hx += (7 * (Math.cos(rot) * x + Math.sin(rot) * y) / c.h / fl - 15 - hx) * k;
      }
      heat += ((on ? 1 : 0) - heat) * k;
      const p = intro ? smooth(Math.min(1, t / 1.8)) : 1;
      gl.uniform1f(u("uTime"), t * speed);
      gl.uniform1f(u("uBend1"), bend1 * (0.3 + 0.7 * p)); gl.uniform1f(u("uBend2"), bend2 * (0.3 + 0.7 * p));
      gl.uniform3f(u("uHeat"), hx, heat, 1.4); gl.uniform1f(u("uPresence"), p * p);
      gl.uniform3f(u("uLens"), m.x * c.w, m.y * c.h, heat);
    };
  }} />;
}
