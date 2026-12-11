import type { CSSProperties } from "react";
import { Shader, hex, type Rgb } from "./shader";

/* Orbe: esfera de ruido con halo, destello orbitante y reacción al puntero (port de vue-bits; sin tilt ni pulso de clic). */

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform float uRotation;
uniform vec2 uReach;
uniform float uNear;
uniform float uAwake;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
uniform float uScale;
uniform float uWobble;
uniform float uGlow;
uniform float uBleed;
uniform float uHighlight;
uniform float uSwirl;
uniform float uOrbit;
uniform float uReveal;
uniform float uTrail;
out vec4 outColor;

vec3 hash33(vec3 p3) {
  p3 = fract(p3 * vec3(0.1031, 0.11369, 0.13787));
  p3 += dot(p3, p3.yxz + 19.19);
  return -1.0 + 2.0 * fract(vec3(p3.x + p3.y, p3.x + p3.z, p3.y + p3.z) * p3.zyx);
}

float snoise3(vec3 p) {
  const float K1 = 0.333333333;
  const float K2 = 0.166666667;
  vec3 i = floor(p + (p.x + p.y + p.z) * K1);
  vec3 d0 = p - (i - (i.x + i.y + i.z) * K2);
  vec3 e = step(vec3(0.0), d0 - d0.yzx);
  vec3 i1 = e * (1.0 - e.zxy);
  vec3 i2 = 1.0 - e.zxy * (1.0 - e);
  vec3 d1 = d0 - (i1 - K2);
  vec3 d2 = d0 - (i2 - K1);
  vec3 d3 = d0 - 0.5;
  vec4 h = max(0.6 - vec4(dot(d0, d0), dot(d1, d1), dot(d2, d2), dot(d3, d3)), 0.0);
  vec4 n = h * h * h * h * vec4(dot(d0, hash33(i)), dot(d1, hash33(i + i1)), dot(d2, hash33(i + i2)), dot(d3, hash33(i + 1.0)));
  return dot(vec4(31.316), n);
}

float light1(float intensity, float attenuation, float dist) { return intensity / (1.0 + dist * attenuation); }
float light2(float intensity, float attenuation, float dist) { return intensity / (1.0 + dist * dist * attenuation); }

vec4 draw(vec2 uv) {
  float rawLen = length(uv);
  vec2 dir = rawLen > 0.0001 ? uv / rawLen : vec2(1.0, 0.0);
  float reachAmount = length(uReach);
  vec2 reachDir = reachAmount > 0.00001 ? uReach / reachAmount : vec2(1.0, 0.0);
  float facing = exp((dot(dir, reachDir) - 1.0) * 3.2);
  float len = max(rawLen - reachAmount * facing * smoothstep(0.25, 0.65, rawLen), 0.0);
  uv = dir * len;
  float ang = atan(dir.y, dir.x);
  float invLen = len > 0.0 ? 1.0 / len : 0.0;
  float near = facing * uNear;

  float n0 = snoise3(vec3(uv * 0.65, uTime * 0.5)) * 0.5 + 0.5;
  float r0 = mix(0.8 - 0.04 * uWobble, 0.8 + 0.04 * uWobble, n0);
  float d0 = distance(uv, (r0 * invLen) * uv);
  float v0 = light1(1.0, 10.0 / uGlow, d0);
  v0 *= smoothstep(r0 * 1.05, r0, len);
  float reach = max(uBleed, 0.04);
  v0 *= smoothstep(r0 * (1.0 - 0.2 * reach), r0 * (1.0 - 0.05 * reach), len);
  float body = smoothstep(0.8 - 0.2 * reach, 0.8, len);
  float cl = cos(ang + uSwirl) * 0.5 + 0.5;

  vec2 pos = vec2(cos(uOrbit), sin(uOrbit)) * r0;
  float d = distance(uv, pos);
  vec2 head = vec2(cos(uOrbit), sin(uOrbit));
  float lag = atan(head.x * dir.y - head.y * dir.x, dot(dir, head));
  float trail = uTrail > 0.0 ? smoothstep(0.0, 0.35, lag) * exp(-max(lag, 0.0) * 2.6 / uTrail) : 0.0;
  float v1 = (light2(1.5, 5.0, d) + trail * 0.6) * uHighlight;
  v1 *= light1(1.0, 50.0, d0);
  float band = v0 * smoothstep(1.0, mix(0.6, 1.0, n0 * 0.5), len) * body;
  float heat = pow(clamp(band / 0.82, 0.0, 1.0), 3.0);
  float bloom = light2(1.0, 160.0 / uGlow, max(len - r0, 0.0)) * smoothstep(0.4, 0.0, len - r0) * step(r0, len);

  float v2 = smoothstep(1.0, mix(0.6, 1.0, n0 * 0.5), len);
  float v3 = body;
  vec3 colBase = mix(uColor1, uColor2, cl);

  vec3 c = mix(uColor3, colBase, v0);
  c = (c + v1) * v2 * v3 * (1.0 + uAwake + near * 0.35) + mix(colBase, vec3(1.0), 0.25) * heat * (0.28 + near * 0.3);
  c = clamp(c + colBase * bloom * 0.1, 0.0, 1.0);
  float alpha = max(max(c.r, c.g), c.b);
  return vec4(c / (alpha + 1e-5), alpha);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - uResolution * 0.5) / min(uResolution.x, uResolution.y) * 2.0;
  uv *= uScale;
  float s = sin(uRotation), c = cos(uRotation);
  uv = vec2(c * uv.x - s * uv.y, s * uv.x + c * uv.y);
  vec4 col = draw(uv);
  float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  float alpha = clamp(col.a * uReveal + dither, 0.0, 1.0);
  outColor = vec4(col.rgb * alpha * alpha, 1.0);
}`;

export type OrbProps = {
  /** hasta 3 colores CSS (principal, secundario, núcleo); por defecto salen del tema */
  colors?: string[];
  size?: number; glow?: number; bleed?: number; wobble?: number; highlight?: number; trail?: number; speed?: number;
  hoverIntensity?: number; rotateOnHover?: boolean; forceHoverState?: boolean; followCursor?: boolean;
  className?: string; style?: CSSProperties;
};

const mix = (a: Rgb, b: Rgb, k: number): Rgb => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Orbe luminoso de ruido orgánico con un destello que lo orbita y se inclina hacia el puntero. */
export function Orb({
  colors, size = 1, glow = 1, bleed = 1, wobble = 1, highlight = 1, trail = 1, speed = 1,
  hoverIntensity = 1, rotateOnHover = true, forceHoverState = false, followCursor = true, className, style,
}: OrbProps) {
  return <Shader frag={FRAG} className={className} style={style} init={(c) => {
    const { gl, u } = c;
    const [c1, c2, c3]: Rgb[] = colors?.length
      ? [hex(colors[0]), hex(colors[1] ?? colors[0]), hex(colors[2] ?? "#0c1a30")]
      : [c.col.a, c.col.b, mix(c.col.b, [0, 0, 0], 0.75)];
    gl.uniform2f(u("uResolution"), c.w, c.h);
    gl.uniform3fv(u("uColor1"), c1); gl.uniform3fv(u("uColor2"), c2); gl.uniform3fv(u("uColor3"), c3);
    gl.uniform1f(u("uWobble"), wobble); gl.uniform1f(u("uGlow"), Math.min(5, Math.max(0.1, glow)));
    gl.uniform1f(u("uBleed"), bleed); gl.uniform1f(u("uHighlight"), highlight); gl.uniform1f(u("uTrail"), trail);
    gl.uniform1f(u("uScale"), 1 / Math.min(3, Math.max(0.1, size)));
    let time = 0, swirl = 0, orbit = 0, rot = 0, hover = 0, near = 0, rx = 0, ry = 0, vx = 0, vy = 0, kick = 2.5;
    return (t, dt) => {
      // puntero en coordenadas del orbe (y hacia arriba)
      const side = Math.min(c.w, c.h) / size;
      const px = ((c.mouse.x * c.w - c.w / 2) / side) * 2, py = ((c.mouse.y * c.h - c.h / 2) / side) * 2;
      const dist = Math.hypot(px, py);
      const region = c.mouse.on ? Math.min(1, Math.max(0, (1.45 - dist) / 0.4)) : 0;
      const zone = region * region * (3 - 2 * region), aimed = zone * Math.min(1, Math.max(0, (dist - 0.15) / 0.45));
      hover += ((forceHoverState ? 1 : zone) - hover) * (1 - Math.exp(-dt / 0.16));
      const reach = 0.075 * hoverIntensity * aimed, gx = dist > 1e-4 ? (px / dist) * reach : 0, gy = dist > 1e-4 ? (py / dist) * reach : 0;
      vx += (70 * (gx - rx) - 7 * vx) * dt; vy += (70 * (gy - ry) - 7 * vy) * dt; rx += vx * dt; ry += vy * dt;
      near += (aimed * hoverIntensity - near) * (1 - Math.exp(-dt / 0.12));
      const step = dt * speed;
      time += step; swirl += step * 2 * (1 + kick);
      if (rotateOnHover) rot += dt * 0.3 * hover;
      if (followCursor && zone > 0.5) orbit += wrap(Math.atan2(py, px) - orbit) * (1 - Math.exp(-dt * 6)); else orbit -= step;
      orbit = wrap(orbit); kick *= Math.exp(-dt * 2.5);
      const k = Math.min(1, t / 1.1 / 0.55), rev = k * k * (3 - 2 * k), back = Math.min(1, t / 1.1) - 1;
      const grow = 1 + 2.2 * back * back * back + 1.2 * back * back;
      gl.uniform1f(u("uTime"), time); gl.uniform2f(u("uReach"), rx, ry); gl.uniform1f(u("uNear"), near);
      gl.uniform1f(u("uAwake"), hover * hoverIntensity * 0.18); gl.uniform1f(u("uRotation"), rot);
      gl.uniform1f(u("uScale"), 1 / (size * (0.62 + 0.38 * grow))); gl.uniform1f(u("uSwirl"), swirl); gl.uniform1f(u("uOrbit"), orbit);
      gl.uniform1f(u("uReveal"), rev);
    };
  }} />;
}
