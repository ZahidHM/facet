import type { CSSProperties } from "react";
import { Shader, hex, lightBg, type Rgb } from "./shader";

const FRAG = `#version 300 es
precision highp float;
uniform float uAspect;
uniform float uTime;
uniform vec3 uRamp[8];
uniform int uCount;
uniform int uType;
uniform vec2 uDir;
uniform float uExtent;
uniform float uBands;
uniform float uSoftness;
uniform float uFlow;
uniform float uScale;
uniform float uSilk;
uniform vec4 uStir;
uniform float uStirW;
uniform vec2 uSeed;
uniform float uContrast;
uniform float uSaturation;
uniform float uSettle;
uniform float uReveal;
uniform float uGrain;
uniform float uGrainSize;
uniform float uFrame;
in vec2 vUv;
out vec4 outColor;

vec2 hash2(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy) * 2.0 - 1.0;
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash2(i), f);
  float b = dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return 0.5 + 0.5 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec2 drift(vec2 p, float t) {
  vec2 w1 = vec2(
    noise(p * 0.85 + vec2(t * 0.11, t * 0.07)),
    noise(p * 0.85 + vec2(4.1, 1.7) - vec2(t * 0.08, t * 0.12))
  );
  vec2 w2 = vec2(
    noise(p * 1.55 + w1 * 1.8 + vec2(1.3, 7.1) + t * 0.05),
    noise(p * 1.55 + w1 * 1.8 + vec2(6.4, 2.2) - t * 0.06)
  );
  return (w1 - 0.5) * 1.1 + (w2 - 0.5) * 0.55;
}

vec2 warp(vec2 p) {
  vec2 q = p / uScale;
  if (uType == 1) {
    float turn = uTime * 0.35;
    q = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * q;
  } else {
    q += vec2(-uDir.y, uDir.x) * uTime * 0.45;
  }
  return p + drift(q + uSeed, uTime) * uFlow * uScale * uSettle;
}

float coord(vec2 p) {
  vec2 w = warp(p);
  return uType == 1 ? 1.0 - length(w) * 1.1 : dot(w, uDir) / uExtent + 0.5;
}

vec3 labToRgb(vec3 lab) {
  float l = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  float m = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  float s = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 encode(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float clump(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  vec2 sd = p - uStir.xy;
  p -= uStir.zw * uStirW * exp(-dot(sd, sd) / 0.045);
  float raw = coord(p);
  float s = raw;
  if (uBands > 1.0) {
    s *= uBands;
    float cycle = floor(s);
    s = fract(s);
    if (mod(cycle, 2.0) > 0.5) s = 1.0 - s;
  }
  s = clamp(s, 0.0, 1.0);
  float scaled = s * float(uCount - 1);
  int index = int(min(floor(scaled), float(uCount - 2)));
  float f = scaled - float(index);
  float edge = max(uSoftness * 0.5, fwidth(scaled) * 0.75);
  float shaped = smoothstep(0.5 - edge, 0.5 + edge, f);
  vec3 from = uRamp[0];
  vec3 to = uRamp[1];
  for (int i = 0; i < 7; i++) {
    if (i == index) {
      from = uRamp[i];
      to = uRamp[i + 1];
    }
  }
  vec3 lab = mix(from, to, shaped);
  if (uSilk > 0.0) {
    vec2 grad = vec2(coord(p + vec2(0.004, 0.0)) - raw, coord(p + vec2(0.0, 0.004)) - raw) / 0.004;
    vec2 slope = grad * sin(3.14159265 * clamp(raw, 0.0, 1.0) * uBands) * uSilk * 4.0;
    vec3 normal = normalize(vec3(-slope, 1.0));
    vec3 light = normalize(vec3(-uDir.y, uDir.x, 1.2));
    float diffuse = dot(normal, light) - light.z;
    lab = uRamp[0] + (lab - uRamp[0]) * (1.0 + (diffuse * 0.35 + max(diffuse, 0.0) * diffuse * 0.6) * uSilk);
  }
  lab = mix(uRamp[0], lab, smoothstep(0.0, 1.0, uReveal * 1.5 - length(vUv - 0.5) * 0.6));
  lab.x = (lab.x - 0.55) * uContrast + 0.55;
  lab.yz *= uSaturation;
  vec3 color = encode(labToRgb(lab));

  vec2 pixel = gl_FragCoord.xy + uFrame * vec2(17.0, 59.0);
  float fine = hash(pixel) + hash(pixel + 7.13) - 1.0;
  float coarse = (clump(pixel / max(uGrainSize, 1.0)) - 0.5) * 2.0;
  float grain = mix(fine, coarse, clamp(uGrainSize - 1.0, 0.0, 1.0) * 0.8);
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color += grain * uGrain * (0.45 + 2.2 * luma * (1.0 - luma));
  outColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}`;

const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toLab = ([r, g, b]: Rgb): Rgb => {
  const lr = lin(r), lg = lin(g), lb = lin(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const mixc = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Degradado granulado: bandas de color que fluyen como seda con grano de película y remolinos al mover el puntero. */
export function Grainient({ colors, type = "linear", angle = 55, bands = 1, speed = 1, flow = 0.8, scale = 1, softness = 1, silk = 0.35, grainAmount = 0.08, grainSize = 1.2, grainAnimated = true, contrast = 1, saturation = 1, variation = 0, interactive = true, stir = 1, intro = true, className, style }: {
  colors?: string[]; type?: "linear" | "radial"; angle?: number; bands?: number; speed?: number; flow?: number; scale?: number; softness?: number; silk?: number;
  grainAmount?: number; grainSize?: number; grainAnimated?: boolean; contrast?: number; saturation?: number; variation?: number; interactive?: boolean; stir?: number;
  intro?: boolean; className?: string; style?: CSSProperties;
}) {
  return <Shader frag={FRAG} className={`fx-bg--plain ${className ?? ""}`} style={style} init={(c) => {
    const { gl } = c, { a, b } = c.col;
    const pal: Rgb[] = (colors?.length ? colors : null)?.slice(0, 8).map((x) => hex(x)) ?? (lightBg(c.col.bg) ? [c.col.bg, mixc(c.col.bg, a, 0.2), mixc(c.col.bg, a, 0.55), mixc(c.col.bg, b, 0.4), mixc(c.col.bg, [1, 1, 1], 0.7)] : [[0.05, 0.05, 0.07], mixc([0, 0, 0], a, 0.28), a, b, mixc(b, [1, 1, 1], 0.78)]);
    const ramp = new Float32Array(24); const lab = (pal.length > 1 ? pal : [pal[0], pal[0]]).map(toLab); lab.forEach((l, i) => ramp.set(l, i * 3));
    const rad = angle * Math.PI / 180, asp = c.w / c.h;
    gl.uniform1f(c.u("uAspect"), asp); gl.uniform3fv(c.u("uRamp"), ramp); gl.uniform1i(c.u("uCount"), lab.length);
    gl.uniform1i(c.u("uType"), type === "radial" ? 1 : 0); gl.uniform2f(c.u("uDir"), Math.sin(rad), Math.cos(rad));
    gl.uniform1f(c.u("uExtent"), asp * Math.abs(Math.sin(rad)) + Math.abs(Math.cos(rad)));
    gl.uniform1f(c.u("uBands"), Math.min(8, Math.max(1, bands))); gl.uniform1f(c.u("uSoftness"), softness); gl.uniform1f(c.u("uFlow"), flow);
    gl.uniform1f(c.u("uScale"), scale); gl.uniform1f(c.u("uSilk"), silk); gl.uniform2f(c.u("uSeed"), variation * 3.17, variation * 1.91);
    gl.uniform1f(c.u("uContrast"), contrast); gl.uniform1f(c.u("uSaturation"), saturation);
    gl.uniform1f(c.u("uGrain"), grainAmount); gl.uniform1f(c.u("uGrainSize"), grainSize * c.dpr);
    let time = c.mem.t ?? 0, intr = intro && c.first && !c.calm ? 0 : 1, frame = 0, gc = 0, px = c.mouse.x, py = c.mouse.y, w = 0, sx = 0, sy = 0, vx = 0, vy = 0;
    return (_t, dt) => {
      dt = Math.max(dt, 0.001);
      time += dt * speed * 0.16; c.mem.t = time; if (intr < 1) intr = Math.min(1, intr + dt / 1.6);
      gc += dt; if (grainAnimated && gc > 1 / 24) { gc = 0; frame = (frame + 1) % 97; }
      // un solo "removedor" que sigue al puntero; su peso decae cuando se detiene
      const mx = (c.mouse.x - px) / dt * asp, my = (c.mouse.y - py) / dt; px = c.mouse.x; py = c.mouse.y;
      const sp = Math.hypot(mx, my), live = interactive && c.mouse.on && sp > 0.02;
      if (live) { const cap = Math.min(1, 2.2 / sp); vx = mx * cap; vy = my * cap; sx = (c.mouse.x - 0.5) * asp; sy = c.mouse.y - 0.5; }
      w += ((live ? 1 : 0) - w) * (1 - Math.exp(-dt * (live ? 12 : 3)));
      gl.uniform1f(c.u("uTime"), time); gl.uniform4f(c.u("uStir"), sx, sy, vx, vy); gl.uniform1f(c.u("uStirW"), w * stir * 0.05);
      gl.uniform1f(c.u("uSettle"), intr * intr * (3 - 2 * intr)); gl.uniform1f(c.u("uReveal"), intr); gl.uniform1f(c.u("uFrame"), frame);
    };
  }} />;
}
