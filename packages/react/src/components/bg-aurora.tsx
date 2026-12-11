import type { CSSProperties } from "react";
import { Shader, hex, type Rgb } from "./shader";

const FRAG = `#version 300 es
precision highp float;
precision highp int;
in vec2 vUv;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uStops[5];
uniform int uStopCount;
uniform float uAmplitude;
uniform float uBlend;
uniform float uHeight;
uniform float uScale;
uniform float uGlow;
uniform float uBrightness;
uniform int uLayers;
uniform float uFlip;
uniform vec3 uPointer;
uniform float uReveal;
out vec4 outColor;

vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float smootherstep(float edge0, float edge1, float x) {
  float t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

vec3 ramp(float t) {
  float x = clamp(t, 0.0, 1.0) * float(uStopCount - 1);
  int i = int(min(floor(x), float(uStopCount - 2)));
  float f = x - float(i);
  f = f * f * (3.0 - 2.0 * f);
  return mix(uStops[i], uStops[i + 1], f);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  float y = 1.0 - frag.y / uResolution.y;
  y = mix(y, 1.0 - y, uFlip);
  float u = frag.x / uResolution.x;
  float X = (frag.x - uResolution.x * 0.5) / uResolution.y;
  float t = uTime;
  float reach = uPointer.z * exp(-pow((X - uPointer.x) / 0.38, 2.0));

  vec3 glow = vec3(0.0);
  float cover = 0.0;
  for (int k = 0; k < 3; k++) {
    if (k >= uLayers) break;
    float layer = float(k);
    float seed = layer * 13.7;
    float pace = t * (1.0 - layer * 0.18);
    float warp = snoise(vec2(X * 0.45 * uScale + pace * 0.02 + seed, pace * 0.05 + seed));
    float wave = snoise(vec2(X * 0.75 * uScale + warp * 0.35 - pace * 0.03 + seed, pace * 0.07 - seed)) * 0.72
      + snoise(vec2(X * 1.6 * uScale + warp * 0.5 + pace * 0.04 - seed, pace * 0.1 + seed * 0.5)) * 0.28;
    float hem = uHeight + layer * 0.07 + wave * 0.15 * uAmplitude;
    hem += reach * 0.08 * (layer < 0.5 ? 1.0 : 0.4);
    hem = mix(-0.25, hem, uReveal);

    float soft = (0.04 + uBlend * 0.16) * (1.0 + layer * 0.9);
    float rise = hem - y;
    float low = -soft - uGlow * 0.14;
    float high = 0.26 + soft * 0.6;
    float body = pow(smootherstep(low, high, rise), 1.5 + uGlow * 0.6);
    float lobes = 0.86 + 0.14 * snoise(vec2(X * 0.9 * uScale - pace * 0.025 + seed, y * 0.3 + pace * 0.04));
    float alpha = body * lobes * (layer < 0.5 ? 1.0 : 0.32 / layer);
    alpha = clamp(alpha * (1.0 + reach * 0.25 * smootherstep(0.9, 0.0, abs(y - hem))), 0.0, 1.0);

    vec3 tint = ramp(u + 0.05 * sin(pace * 0.08 + layer * 2.3) + layer * 0.1 + max(rise, 0.0) * 0.05);
    glow = 1.0 - (1.0 - glow) * (1.0 - tint * alpha);
    cover = 1.0 - (1.0 - cover) * (1.0 - alpha);
  }

  float fade = smootherstep(0.0, 0.7, uReveal);
  float strength = clamp(uBrightness, 0.0, 2.0);
  glow *= fade * min(strength, 1.0);
  cover *= fade * min(strength, 1.0);
  glow = 1.0 - pow(1.0 - glow, vec3(max(strength, 1.0)));
  float a = clamp(cover, 0.0, 1.0);
  outColor = vec4(a > 0.0001 ? glow / a : vec3(0.0), a);
}`;

/** Aurora boreal: cortina de ruido simplex con degradado de colores del tema, que reacciona al puntero. */
export function Aurora({ colors, amplitude = 1, blend = 0.5, speed = 1, height = 0.45, scale = 1, glow = 0.6, brightness = 1, layers = 1, direction = "top", mouseInteraction = true, intro = true, className, style }: {
  colors?: string[]; amplitude?: number; blend?: number; speed?: number; height?: number; scale?: number; glow?: number; brightness?: number; layers?: number;
  direction?: "top" | "bottom"; mouseInteraction?: boolean; intro?: boolean; className?: string; style?: CSSProperties;
}) {
  return <Shader frag={FRAG} className={className} style={style} init={(c) => {
    const { gl, u } = c;
    gl.disable(gl.BLEND);
    const stops: Rgb[] = colors?.length ? colors.slice(0, 5).map(hex) : [c.col.a, c.col.b, c.col.a];
    if (stops.length < 2) stops.push(stops[0]);
    const flip = direction === "bottom";
    gl.uniform2f(u("uResolution"), c.w, c.h);
    gl.uniform3fv(u("uStops"), new Float32Array(stops.flat()));
    gl.uniform1i(u("uStopCount"), stops.length);
    gl.uniform1f(u("uAmplitude"), amplitude); gl.uniform1f(u("uBlend"), Math.min(1, Math.max(0, blend)));
    gl.uniform1f(u("uHeight"), height); gl.uniform1f(u("uScale"), scale); gl.uniform1f(u("uGlow"), glow);
    gl.uniform1f(u("uBrightness"), brightness); gl.uniform1i(u("uLayers"), Math.min(3, Math.max(1, Math.round(layers))));
    gl.uniform1f(u("uFlip"), flip ? 1 : 0);
    let px = 0, py = 0.5, reach = 0;
    return (t, dt) => {
      const m = c.mouse, on = mouseInteraction && m.on, f = 1 - Math.exp(-dt / 0.6);
      if (on) { px += ((m.x - 0.5) * c.w / c.h - px) * f; py += ((flip ? m.y : 1 - m.y) - py) * f; }
      reach += ((on ? 1 : 0) - reach) * (1 - Math.exp(-dt / (on ? 0.9 : 1.4)));
      const r = intro ? Math.min(1, t / 2.4) : 1;
      gl.uniform1f(u("uTime"), t * speed);
      gl.uniform3f(u("uPointer"), px, py, reach);
      gl.uniform1f(u("uReveal"), 1 - Math.pow(1 - r, 3));
    };
  }} />;
}
