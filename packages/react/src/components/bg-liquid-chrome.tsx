import type { CSSProperties } from "react";
import { Shader, hex, type Rgb } from "./shader";

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uUnit;
uniform float uTime;
uniform float uAmplitude;
uniform vec2 uFrequency;
uniform float uDetail;
uniform float uSharpness;
uniform float uDepth;
uniform float uPresence;
uniform vec3 uTint;
uniform vec2 uShift;
uniform float uRoughness;
uniform float uExposure;
out vec4 fragColor;

float lamp(vec2 p, vec2 center, vec2 size, float soft) {
  vec2 grown = size + soft;
  vec2 q = (p - center) / grown;
  q *= q;
  float d = sqrt(sqrt(dot(q, q)));
  float edge = soft / min(grown.x, grown.y);
  float shape = (1.0 - smoothstep(1.0 - edge, 1.0 + edge, d)) * (1.0 - 0.45 * d * d);
  return shape * size.x * size.y / (grown.x * grown.y);
}

vec3 studio(vec3 r, float blur) {
  vec2 p = r.xy / max(r.z + 1.0, 0.05);
  p += uShift * smoothstep(0.3, 1.0, length(p));
  float radius = length(p);
  float soft = 0.008 + blur;
  vec2 dir = p / max(radius, 1e-3);
  float key = lamp(p, vec2(-0.25, 0.42), vec2(0.3, 0.12), soft);
  float side = lamp(p, vec2(0.48, 0.12), vec2(0.06, 0.3), soft);
  float ground = lamp(p, vec2(-0.1, -0.55), vec2(0.45, 0.06), soft);
  float rise = smoothstep(-1.0, 1.0, dir.y);
  float width = 0.015 + soft * 2.0;
  float rim = exp(-abs(radius - 1.0) / width) * 0.031 / width * (0.8 + smoothstep(-0.5, 0.8, p.y));
  float band = 1.0 - 0.95 * smoothstep(1.04 - soft, 1.12 + soft, radius);
  float wall = smoothstep(1.25, 1.55, radius) * (0.6 + 0.4 * rise);
  float streak = smoothstep(0.2, 0.8, 0.5 + 0.5 * sin(atan(dir.y, dir.x) * 3.0 + 0.6));
  vec3 color = vec3(0.004, 0.004, 0.005) + 0.02 * smoothstep(-0.4, 0.6, p.y);
  color += vec3(1.0, 0.97, 0.94) * key * 4.0 + vec3(0.9, 0.95, 1.0) * side * 3.0 + ground * 1.2;
  color += vec3(1.0, 0.98, 0.95) * rim;
  color *= band;
  return color + vec3(mix(0.45, 1.8, streak)) * wall;
}

vec3 shade(vec2 slope, vec3 v, float blur, vec3 f0) {
  float steep = length(slope);
  slope *= 3.0 * tanh(steep / 3.0) / max(steep, 1e-6);
  vec3 n = normalize(vec3(-slope, 1.0));
  vec3 r = reflect(v, n);
  float facing = clamp(dot(n, -v), 0.0, 1.0);
  return studio(r, blur) * (f0 + (1.0 - f0) * pow(1.0 - facing, 5.0));
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = (2.0 * frag - uResolution) / uUnit;
  vec2 p = uv;
  vec2 rowX = vec2(1.0, 0.0);
  vec2 rowY = vec2(0.0, 1.0);
  float amplitude = uAmplitude * uPresence;
  for (float i = 1.0; i < 9.0; i++) {
    if (i > uDetail) break;
    float a = amplitude / i;
    float soften = exp(0.3 - 0.3 * i);
    float argX = i * uFrequency.x * p.y + uTime;
    p.x += a * cos(argX);
    rowX -= a * sin(argX) * i * uFrequency.x * soften * rowY;
    float argY = i * uFrequency.y * p.x + uTime;
    p.y += a * cos(argY);
    rowY -= a * sin(argY) * i * uFrequency.y * soften * rowX;
  }
  float phase = uTime - p.x - p.y;
  vec2 field = -(rowX + rowY);
  float density = max(length(field), 1e-3);
  vec2 across = field / density;
  float k = uSharpness;
  float sn = sin(phase);
  float cs = cos(phase);
  float th = tanh(k * sn);
  float bevel = (1.0 - th * th) / tanh(k);
  float fade = smoothstep(3.0, 9.0, 3.14159 * uUnit / density);
  float weight = uDepth * uPresence * fade;
  vec2 slope = k * cs * bevel * weight * across;
  vec2 sweep = -k * bevel * (sn + 2.0 * k * cs * cs * th) * weight * density * 2.0 / uUnit * across;
  vec2 stepX = dFdx(slope);
  vec2 stepY = dFdy(slope);
  vec2 crease = dot(stepX, stepX) > dot(stepY, stepY) ? stepX : stepY;
  if (dot(crease, crease) > dot(sweep, sweep)) sweep = crease;
  float bend = length(sweep);
  float alpha = smoothstep(0.0, 0.1, length(slope));
  vec3 f0 = mix(vec3(1.0), uTint, smoothstep(0.05, 0.6, length(slope))) * 0.92;
  vec3 v = normalize(vec3(uv * 0.08, -1.0));
  float blur = uRoughness * 0.35;
  vec3 light;
  if (bend < 0.01) {
    light = shade(slope, v, blur + bend * 0.5, f0);
  } else {
    light = vec3(0.0);
    for (float t = -0.375; t < 0.4; t += 0.25) {
      light += shade(slope + sweep * t, v, blur + bend * 0.15, f0);
    }
    light *= 0.25;
  }
  vec3 color = pow(aces(light * uExposure), vec3(1.0 / 2.2));
  float grain = fract(52.9829189 * fract(dot(frag, vec2(0.06711056, 0.00583715))));
  color += (grain - 0.5) / 255.0;
  fragColor = vec4(clamp(color, 0.0, 1.0), alpha);
}`;

/** Cromo líquido: superficie metálica ondulada que refleja un estudio de luces y se inclina con el puntero. */
export function LiquidChrome({ color, speed = 0.2, amplitude = 0.3, frequencyX = 3, frequencyY = 3, detail = 4, thickness = 1, depth = 1, roughness = 0.3, exposure = 1, tilt = 1, intro = true, className, style }: {
  color?: string; speed?: number; amplitude?: number; frequencyX?: number; frequencyY?: number; detail?: number; thickness?: number; depth?: number;
  roughness?: number; exposure?: number; tilt?: number; intro?: boolean; className?: string; style?: CSSProperties;
}) {
  return <Shader frag={FRAG} className={className} style={style} init={(c) => {
    const { gl } = c;
    // tinte: acento del tema mezclado con blanco (en espacio lineal, como el original)
    const base: Rgb = color ? hex(color) : [0, 1, 2].map((i) => 0.45 * c.col.a[i] + 0.35 * c.col.b[i] + 0.2) as Rgb;
    const tint = base.map((v) => Math.pow(v, 2.2));
    const v = { yaw: 0, pitch: 0, vy: 0, vp: 0, time: c.mem.t ?? 0, pres: intro && c.first && !c.calm ? 0 : 1 };
    gl.uniform2f(c.u("uResolution"), c.w, c.h); gl.uniform1f(c.u("uUnit"), Math.min(c.w, c.h));
    gl.uniform1f(c.u("uAmplitude"), amplitude); gl.uniform2f(c.u("uFrequency"), Math.max(0.1, frequencyX), Math.max(0.1, frequencyY));
    gl.uniform1f(c.u("uDepth"), depth); gl.uniform1f(c.u("uDetail"), Math.min(8, Math.max(1, Math.round(detail))));
    gl.uniform1f(c.u("uSharpness"), 5 / (3 * Math.min(4, Math.max(0.25, thickness))));
    gl.uniform3fv(c.u("uTint"), tint); gl.uniform1f(c.u("uRoughness"), roughness); gl.uniform1f(c.u("uExposure"), exposure);
    return (_t, dt) => {
      dt = Math.max(dt, 0.001);
      v.time += dt * speed; c.mem.t = v.time; v.pres = Math.min(1, v.pres + dt / 1.8);
      const hov = c.mouse.on, reach = c.calm ? 0 : tilt;
      const ty = (hov ? (c.mouse.x * 2 - 1) * 0.35 : 0.22 * Math.sin(v.time * 1.3)) * reach;
      const tp = (hov ? (c.mouse.y * 2 - 1) * 0.28 : 0.16 * Math.sin(v.time * 0.9 + 1.7)) * reach;
      const k = 36, d = 2 * Math.sqrt(k) * 0.95;
      v.vy += ((ty - v.yaw) * k - v.vy * d) * dt; v.vp += ((tp - v.pitch) * k - v.vp * d) * dt;
      v.yaw += v.vy * dt; v.pitch += v.vp * dt;
      gl.uniform1f(c.u("uTime"), v.time + 12); gl.uniform1f(c.u("uPresence"), 1 - Math.pow(1 - v.pres, 3));
      gl.uniform2f(c.u("uShift"), v.yaw, v.pitch);
    };
  }} />;
}
