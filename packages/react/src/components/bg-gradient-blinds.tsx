import type { CSSProperties } from "react";
import { Shader, hex, type ShaderCtx, type ShaderFrame } from "./shader";

/* ponytail: sin ondas por clic (el runner no expone clics); uWaves queda a cero. */
const FRAG = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uResolution; uniform float uTime; uniform vec2 uMouse; uniform float uAngle; uniform float uNoise; uniform float uBlindCount;
uniform float uSpotlightRadius; uniform float uSpotlightSoftness; uniform float uSpotlightOpacity; uniform float uMirror; uniform float uDistort;
uniform float uShineFlip; uniform vec3 uColors[8]; uniform int uColorCount; uniform float uShine; uniform float uRelief; uniform float uGlow;
uniform float uSway; uniform float uSwayTime; uniform float uHover; uniform float uIntro; uniform float uGrainTime; uniform vec3 uLightColor;
uniform float uPerspective; uniform float uGradientShift;
out vec4 outColor;

float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 rotate2D(vec2 p, float a) { float c = cos(a); float s = sin(a); return mat2(c, -s, s, c) * p; }

vec2 blindSpace(vec2 uv0) {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = uv0 * 2.0 - 1.0;
  p.x *= aspect;
  vec2 pr = rotate2D(p, uAngle);
  pr.x /= aspect;
  vec2 uv = pr * 0.5 + 0.5;
  if (abs(uPerspective) > 0.001) { float k = uPerspective * 2.2; uv.x = (exp(k * uv.x) - 1.0) / (exp(k) - 1.0); }
  if (uDistort > 0.0) { float a = uv.y * 6.0; float b = uv.x * 6.0; float w = 0.01 * uDistort; uv.x += sin(a) * w; uv.y += cos(b) * w; }
  return uv;
}

vec3 gradientColor(float t) {
  float tt = clamp(t, 0.0, 1.0);
  int count = max(uColorCount, 2);
  float scaled = tt * float(count - 1);
  int seg = min(int(floor(scaled)), count - 2);
  float f = scaled - float(seg);
  if (tt >= 1.0) return uColors[count - 1];
  return mix(uColors[seg], uColors[seg + 1], f);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv0 = frag / uResolution;
  vec2 uvMod = blindSpace(uv0);

  float count = max(uBlindCount, 1.0);
  float stripePhase = uvMod.x * count;

  float t = uvMod.x;
  if (uGradientShift != 0.0) t = 1.0 - abs(1.0 - fract((t + uGradientShift) * 0.5) * 2.0);
  if (uMirror > 0.5) t = 1.0 - abs(1.0 - 2.0 * fract(t));
  vec3 base = gradientColor(t);

  vec2 offset = uMouse / uResolution;
  float d = length(uv0 - offset);
  float r = max(uSpotlightRadius, 1e-4);
  float spot = (1.0 - 2.0 * pow(d / r, uSpotlightSoftness)) * uSpotlightOpacity;

  float slat = floor(stripePhase);
  float s = stripePhase - slat;
  float stripeAA = clamp(count * 1.25 / min(uResolution.x, uResolution.y), 0.001, 0.12);
  float edgeBlend = 1.0 - smoothstep(0.0, stripeAA, min(s, 1.0 - s));
  float across = mix(s, 0.5, edgeBlend);
  float ramp = uShineFlip > 0.5 ? 1.0 - across : across;

  float unit = min(uResolution.x, uResolution.y);
  float reach = max(uSpotlightRadius, 0.05) * unit;
  vec2 toLight = uMouse - frag;
  float nearLight = exp(-dot(toLight, toLight) / (reach * reach));

  float tilt = 0.0;
  if (uSway > 0.0) tilt += uSway * 0.5 * sin(uSwayTime * 0.9 + slat * 0.55) * (0.6 + 0.4 * sin(uSwayTime * 0.37 + slat * 0.21));
  tilt += uHover * nearLight * 0.7;
  if (uIntro < 1.0) {
    float settle = smoothstep(0.0, 1.0, clamp(uIntro * 1.5 - uv0.x * 0.5, 0.0, 1.0));
    tilt -= (1.0 - settle) * 1.2;
  }

  float edge = ramp;
  ramp = pow(clamp(ramp, 0.0, 1.0), exp(tilt * 0.9));
  float crease = uRelief * 0.38 * smoothstep(0.62, 1.0, ramp);
  float sheen = uShine * exp(-pow((edge - 0.035) / 0.07, 2.0)) * (0.3 + 0.7 * nearLight) * (1.0 - edgeBlend);

  vec3 lit = spot > 0.0 ? uLightColor * spot : vec3(spot);
  vec3 revealSignal = lit + base - vec3(ramp + crease);

  vec3 haze = base * uGlow * 0.4 * smoothstep(0.0, 1.0, spot) * (0.4 + 0.6 * ramp);
  vec3 col = revealSignal + haze + mix(base, uLightColor, 0.45) * sheen * 0.7;
  vec3 over = max(col - 0.8, 0.0);
  col = min(col, vec3(0.8)) + 0.2 * (1.0 - exp(-over / 0.2));
  float luma = dot(clamp(col, 0.0, 1.0), vec3(0.2126, 0.7152, 0.0722));
  float grain = 0.5 * (hash(frag + uGrainTime) + hash(frag.yx + uGrainTime * 1.7)) - 0.5;
  col += grain * uNoise * (0.45 + 0.55 * smoothstep(0.0, 0.5, luma));

  col *= smoothstep(0.0, 0.65, uIntro);
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export type GradientBlindsProps = {
  gradientColors?: string[]; angle?: number; noise?: number; blindCount?: number; blindMinWidth?: number; mouseDampening?: number; mirrorGradient?: boolean;
  spotlightRadius?: number; spotlightSoftness?: number; spotlightOpacity?: number; distortAmount?: number; shineDirection?: "left" | "right"; lightColor?: string;
  perspective?: number; gradientSpeed?: number; shine?: number; relief?: number; glow?: number; sway?: number; speed?: number; hoverTilt?: number;
  idle?: "drift" | "center" | "stay"; intro?: boolean; className?: string; style?: CSSProperties;
};

/** Persiana de láminas con degradado: cada lámina se inclina y brilla bajo un foco que sigue al puntero (o deriva solo). */
export function GradientBlinds({
  gradientColors, angle = 0, noise = 0.3, blindCount = 16, blindMinWidth = 60, mouseDampening = 0.15, mirrorGradient = false, spotlightRadius = 1.3,
  spotlightSoftness = 1, spotlightOpacity = 1, distortAmount = 0, shineDirection = "left", lightColor = "#ffffff", perspective = 0, gradientSpeed = 0,
  shine = 0.4, relief = 0.5, glow = 0.4, sway = 0.35, speed = 1, hoverTilt = 0.6, idle = "drift", intro = true, className, style,
}: GradientBlindsProps) {
  const init = (c: ShaderCtx): ShaderFrame => {
    const { gl, u } = c, W = c.w / c.dpr, H = c.h / c.dpr;
    const stops = (gradientColors?.length ? gradientColors.slice(0, 8).map((s) => hex(s)) : [c.col.a, c.col.b]);
    if (stops.length === 1) stops.push(stops[0]);
    const n = stops.length, flat = new Float32Array(24);
    for (let i = 0; i < 8; i++) flat.set(stops[Math.min(i, n - 1)], i * 3);
    const lc = hex(lightColor), count = blindMinWidth > 0 ? Math.max(1, blindCount ? Math.min(blindCount, Math.floor(W / blindMinWidth)) : Math.floor(W / blindMinWidth)) : Math.max(1, blindCount);
    let lx = W / 2, ly = H / 2, hover = 0;
    return (t, dt) => {
      const sw = t * speed;
      let tx = lx, ty = ly;
      if (c.mouse.on) { tx = c.mouse.x * W; ty = (1 - c.mouse.y) * H; }
      else if (idle === "center") { tx = W / 2; ty = H / 2; }
      else if (idle === "drift" && !c.calm) { tx = W * (0.5 + 0.22 * Math.sin(sw * 0.23) + 0.05 * Math.sin(sw * 0.61 + 1.3)); ty = H * (0.5 + 0.16 * Math.sin(sw * 0.31 + 0.7) + 0.04 * Math.sin(sw * 0.83)); }
      const k = mouseDampening > 0 ? 1 - Math.exp(-dt * 2.4 / mouseDampening) : 1;
      lx += (tx - lx) * k; ly += (ty - ly) * k;
      hover += ((c.mouse.on ? 1 : 0) - hover) * (1 - Math.exp(-dt / 0.35));
      gl.uniform2f(u("uResolution"), c.w, c.h); gl.uniform1f(u("uTime"), t); gl.uniform2f(u("uMouse"), lx * c.dpr, (H - ly) * c.dpr);
      gl.uniform1f(u("uAngle"), (angle * Math.PI) / 180); gl.uniform1f(u("uNoise"), noise); gl.uniform1f(u("uBlindCount"), count);
      gl.uniform1f(u("uSpotlightRadius"), spotlightRadius); gl.uniform1f(u("uSpotlightSoftness"), spotlightSoftness); gl.uniform1f(u("uSpotlightOpacity"), spotlightOpacity);
      gl.uniform1f(u("uMirror"), mirrorGradient ? 1 : 0); gl.uniform1f(u("uDistort"), distortAmount); gl.uniform1f(u("uShineFlip"), shineDirection === "right" ? 1 : 0);
      gl.uniform3fv(u("uColors"), flat); gl.uniform1i(u("uColorCount"), Math.max(2, n)); gl.uniform1f(u("uShine"), shine); gl.uniform1f(u("uRelief"), relief);
      gl.uniform1f(u("uGlow"), glow); gl.uniform1f(u("uSway"), c.calm ? 0 : sway); gl.uniform1f(u("uSwayTime"), sw); gl.uniform1f(u("uHover"), hover * hoverTilt);
      gl.uniform1f(u("uIntro"), intro && !c.calm ? Math.min(1, t / 1.8) : 1); gl.uniform1f(u("uGrainTime"), Math.floor(t * 24) * 17.13);
      gl.uniform3f(u("uLightColor"), lc[0], lc[1], lc[2]); gl.uniform1f(u("uPerspective"), Math.min(1, Math.max(-1, perspective)));
      gl.uniform1f(u("uGradientShift"), (t * gradientSpeed * 0.06) % 2);
    };
  };
  return <Shader frag={FRAG} init={init} className={className} style={style} />;
}
