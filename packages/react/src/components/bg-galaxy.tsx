import type { CSSProperties } from "react";
import { Shader, hex, type Rgb } from "./shader";

/* Galaxia: capas de estrellas con destellos, parpadeo, rotación lenta y repulsión al pasar el puntero (port de vue-bits). */

const FRAG = `#version 300 es
precision highp float;
precision highp int;
uniform float uTime;
uniform vec2 uResolution;
uniform float uGloss;
uniform float uDepth;
uniform float uDensity;
uniform float uSpeed;
uniform vec2 uMouse;
uniform float uStarGlow;
uniform float uFlareGain;
uniform float uMouseRepulsion;
uniform float uTwinkleIntensity;
uniform float uRotationAngle;
uniform float uRepulsionStrength;
uniform float uMouseActiveFactor;
uniform int uLayers;
uniform vec3 uColors[4];
uniform int uColorCount;
in vec2 vUv;
out vec4 outColor;

#define MAT45 mat2(0.7071, -0.7071, 0.7071, 0.7071)
#define PERIOD 3.0

float Hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float tri(float x) { return abs(fract(x) * 2.0 - 1.0); }
float tris(float x) {
  float t = fract(x);
  return 1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0));
}
float trisn(float x) {
  float t = fract(x);
  return 2.0 * (1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0))) - 1.0;
}

float Star(vec2 uv, float flare, float invReach) {
  float d = length(uv);
  float m = uStarGlow / d;
  float rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));
  m += rays * flare * uFlareGain;
  uv *= MAT45;
  rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));
  m += rays * 0.3 * flare * uFlareGain;
  m *= smoothstep(1.0, 0.2, d * invReach);
  return m;
}

vec3 StarLayer(vec2 uv, vec2 repelAt, float pushCells, float spread) {
  vec3 col = vec3(0.0);
  vec2 gv = fract(uv) - 0.5;
  vec2 id = floor(uv);
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 offset = vec2(float(x), float(y));
      vec2 si = id + offset;
      float seed = Hash21(si);
      float size = fract(seed * 345.32);
      float glossLocal = tri(uGloss / (PERIOD * seed + 1.0));
      float flareSize = smoothstep(0.9, 1.0, size) * glossLocal;

      float pick = Hash21(si + 7.0) * float(uColorCount);
      vec3 base = uColors[int(min(floor(pick), float(uColorCount - 1)))];

      vec2 pad = vec2(tris(seed * 34.0 + uTime * uSpeed / 10.0), tris(seed * 38.0 + uTime * uSpeed / 30.0)) - 0.5;
      vec2 away = si + 0.5 + pad - repelAt;
      float dist = length(away);
      float q = dist * spread;
      float cells = pushCells * exp(-q * q);
      float moved = cells * inversesqrt(1.0 + cells * cells * 2.78);
      vec2 shift = away * (moved / max(dist, 0.0001));
      float invReach = 1.0 / (1.0 - moved);

      float star = Star(gv - offset - pad - shift, flareSize, invReach);
      float twinkle = trisn(uTime * uSpeed + seed * 6.2831) * 0.5 + 1.0;
      twinkle = mix(1.0, twinkle, uTwinkleIntensity);
      col += star * twinkle * size * base;
    }
  }
  return col;
}

void main() {
  vec2 focalPx = 0.5 * uResolution;
  vec2 uv = (gl_FragCoord.xy - focalPx) / uResolution.y;

  vec2 repelAt = vec2(0.0);
  float strength = 0.0;
  float push = 0.0;
  if (uMouseRepulsion > 0.5) {
    repelAt = (uMouse * uResolution - focalPx) / uResolution.y;
    strength = max(uRepulsionStrength, 0.0);
    push = strength * 0.05 * uMouseActiveFactor;
  } else {
    uv += (uMouse - vec2(0.5)) * 0.1 * uMouseActiveFactor;
  }
  float radius = 0.16 + 0.04 * strength;

  mat2 rot = mat2(cos(uRotationAngle), -sin(uRotationAngle), sin(uRotationAngle), cos(uRotationAngle));
  uv = rot * uv;
  repelAt = rot * repelAt;

  vec3 col = vec3(0.0);
  float layers = float(uLayers);
  for (int k = 0; k < 8; k++) {
    if (k >= uLayers) break;
    float i = float(k) / layers;
    float depth = fract(i + uDepth);
    float scale = mix(20.0 * uDensity, 0.5 * uDensity, depth);
    float fade = depth * smoothstep(1.0, 0.9, depth);
    vec2 offset = vec2(i * 453.32);
    col += StarLayer(uv * scale + offset, repelAt * scale + offset, push * scale, 1.0 / (scale * radius)) * fade;
  }
  float alpha = min(smoothstep(0.0, 0.3, length(col)), 1.0);
  outColor = vec4(col * alpha, 1.0);
}`;

export type GalaxyProps = {
  /** colores CSS de las estrellas (hasta 4); por defecto salen del tema */
  colors?: string[];
  speed?: number; starSpeed?: number; density?: number; glowIntensity?: number; twinkleIntensity?: number;
  rotationSpeed?: number; repulsionStrength?: number; starSize?: number; flareIntensity?: number; layers?: number;
  mouseInteraction?: boolean; mouseRepulsion?: boolean;
  className?: string; style?: CSSProperties;
};

const mix = (a: Rgb, b: Rgb, k: number): Rgb => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** Galaxia de estrellas parpadeantes con destellos, que gira despacio y se aparta del puntero. */
export function Galaxy({
  colors, speed = 1, starSpeed = 0.5, density = 2.4, glowIntensity = 0.7, twinkleIntensity = 0.3, rotationSpeed = 0.1,
  repulsionStrength = 2, starSize = 1.5, flareIntensity = 1, layers = 4, mouseInteraction = true, mouseRepulsion = true, className, style,
}: GalaxyProps) {
  return <Shader frag={FRAG} className={className} style={style} init={(c) => {
    const { gl, u } = c;
    const pal = colors?.length ? colors.slice(0, 4).map(hex) : [c.col.a, mix(c.col.a, c.col.b, 0.5), c.col.b, mix(c.col.b, c.col.fg, 0.5)];
    const flat = new Float32Array(12); pal.forEach((p, i) => flat.set(p, i * 3));
    const L = Math.max(2, Math.min(8, Math.round(layers)));
    let gloss = 0, depth = 0, angle = 0, active = 0;
    gl.uniform1f(u("uDensity"), Math.max(0.01, density));
    gl.uniform1f(u("uSpeed"), speed);
    gl.uniform2f(u("uResolution"), c.w, c.h);
    gl.uniform1f(u("uStarGlow"), 0.05 * glowIntensity * starSize);
    gl.uniform1f(u("uFlareGain"), glowIntensity * flareIntensity);
    gl.uniform1f(u("uMouseRepulsion"), mouseRepulsion ? 1 : 0);
    gl.uniform1f(u("uTwinkleIntensity"), Math.min(1, Math.max(0, twinkleIntensity)));
    gl.uniform1f(u("uRepulsionStrength"), repulsionStrength);
    gl.uniform1i(u("uLayers"), L);
    gl.uniform3fv(u("uColors"), flat);
    gl.uniform1i(u("uColorCount"), pal.length);
    return (t, dt) => {
      const flight = starSpeed / 10;
      gloss += dt * flight; depth += dt * flight * speed; angle += dt * rotationSpeed;
      active += ((mouseInteraction && c.mouse.on ? 1 : 0) - active) * (1 - Math.exp(-dt / 0.325));
      gl.uniform1f(u("uTime"), t); gl.uniform1f(u("uGloss"), gloss); gl.uniform1f(u("uDepth"), depth);
      gl.uniform1f(u("uRotationAngle"), angle); gl.uniform1f(u("uMouseActiveFactor"), active);
      gl.uniform2f(u("uMouse"), c.mouse.x, c.mouse.y);
    };
  }} />;
}
