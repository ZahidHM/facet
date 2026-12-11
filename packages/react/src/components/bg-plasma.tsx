import type { CSSProperties } from "react";
import { Shader, hex } from "./shader";

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec2 uRes;
uniform float uZoom;
uniform float uTime;
uniform float uTwist;
uniform float uWave;
uniform float uSharpness;
uniform vec2 uOrbit;
uniform vec3 uColor;
uniform vec3 uHighlight;
uniform float uGain;
uniform float uShine;
uniform float uPresence;
uniform float uGrain;
uniform float uClock;
uniform vec3 uHeat;
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 c = (gl_FragCoord.xy - 0.5 * uRes) / uZoom;
  vec3 rd = normalize(vec3(c, uRes.y));
  vec3 ro = vec3(0.0, 0.0, -4.0);
  float cy = cos(uOrbit.x);
  float sy = sin(uOrbit.x);
  float cx = cos(uOrbit.y);
  float sx = sin(uOrbit.y);
  mat3 orbit = mat3(cy, 0.0, -sy, 0.0, 1.0, 0.0, sy, 0.0, cy) * mat3(1.0, 0.0, 0.0, 0.0, cx, sx, 0.0, -sx, cx);
  ro = orbit * ro;
  rd = orbit * rd;
  float z = 0.0;
  float density = 0.0;
  float band = 0.0;
  for (int i = 0; i < 60; i++) {
    vec3 p = ro + rd * z;
    vec3 s = p;
    float d = p.y - uTime;
    p.x += uWave * (1.0 + p.y) * sin(d + p.x * 0.1) * cos(0.34 * d + p.x * 0.05);
    vec2 q = p.xz *= mat2(cos(p.y * uTwist + vec4(0.0, 11.0, 33.0, 0.0) - uTime));
    float shell = abs(sqrt(length(q * q)) - 0.25 * (5.0 + s.y)) / 3.0;
    float stepLength = shell + 0.0008;
    z += stepLength;
    float phase = s.y + p.z * 0.5 + s.z - length(s - p);
    float weight = (1.0 + sin(phase + 8.0)) * exp(-shell * uSharpness) * stepLength;
    density += weight;
    band += weight * (0.5 + 0.5 * sin(phase * 0.5 + 1.0));
  }

  vec2 offset = (gl_FragCoord.xy - uHeat.xy) / uRes.y;
  float heat = uHeat.z * exp(-dot(offset, offset) / 0.05);
  float dens = density * uGain * uPresence * (1.0 + heat * 0.35);
  float bnd = clamp(band / max(density, 0.00001), 0.0, 1.0);
  vec3 tint = mix(uColor, uHighlight, bnd * 0.35);
  vec3 hdr = tint * dens + uHighlight * dens * dens * uShine;
  float peak = max(hdr.r, max(hdr.g, hdr.b));
  float level = 1.0 - exp(-peak);
  float hot = smoothstep(1.0, 3.0, peak);
  float grain = (hash(gl_FragCoord.xy + fract(uClock * 7.31) * 113.0) - 0.5) * uGrain;
  vec3 hue = hdr / max(peak, 0.0001);
  vec3 col = mix(hue * level, vec3(level), hot * 0.6);
  col = pow(col, vec3(1.0 / 2.2));
  col = clamp(col + grain * level, 0.0, 1.0);
  float a = max(col.r, max(col.g, col.b));
  outColor = vec4(a > 0.0001 ? col / a : vec3(0.0), a);
}`;

const smooth = (x: number) => x * x * (3 - 2 * x);

/** Plasma volumétrico: columna de luz retorcida (raymarching) teñida con el color de acento del tema. */
export function Plasma({ color, speed = 1, direction = "forward", scale = 1, twist = 1, wave = 1, softness = 0.5, shine = 1, brightness = 1, grain = 0.04, mouseInteractive = true, intro = true, className, style }: {
  color?: string; speed?: number; direction?: "forward" | "reverse" | "pingpong"; scale?: number; twist?: number; wave?: number; softness?: number;
  shine?: number; brightness?: number; grain?: number; mouseInteractive?: boolean; intro?: boolean; className?: string; style?: CSSProperties;
}) {
  // ponytail: una sola pasada (sin textura de volumen intermedia); resolución reducida como el `quality` 0.75 original
  return <Shader frag={FRAG} dpr={0.75} className={className} style={style} init={(c) => {
    const { gl, u } = c;
    gl.disable(gl.BLEND);
    const base = (color ? hex(color) : c.col.a).map((v) => Math.pow(v, 2.2));
    gl.uniform2f(u("uRes"), c.w, c.h);
    gl.uniform1f(u("uZoom"), Math.max(0.1, scale) * c.dpr); // el original usa píxeles CSS
    gl.uniform1f(u("uTwist"), twist); gl.uniform1f(u("uWave"), 0.4 * Math.max(0, wave));
    gl.uniform1f(u("uSharpness"), 100 - Math.min(1, Math.max(0, softness)) * 90);
    gl.uniform3fv(u("uColor"), base); gl.uniform3fv(u("uHighlight"), base.map((v) => v + (1 - v) * 0.85));
    gl.uniform1f(u("uGain"), 4.8 * brightness); gl.uniform1f(u("uShine"), 0.025 * shine); gl.uniform1f(u("uGrain"), grain);
    let yaw = 0, pitch = 0, heat = 0;
    return (t, dt) => {
      const m = c.mouse, on = mouseInteractive && m.on, f = 1 - Math.exp(-dt * 6);
      yaw += ((on ? (m.x - 0.5) * 0.9 : 0) - yaw) * f; pitch += ((on ? (0.5 - m.y) * 0.18 : 0) - pitch) * f;
      heat += ((on ? 1 : 0) - heat) * (1 - Math.exp(-dt * (on ? 4 : 2)));
      const clock = t * speed, k = clock * 0.4;
      let tt = k;
      if (direction === "reverse") tt = -k;
      else if (direction === "pingpong") { const seg = (clock % 10) / 10; tt = (Math.floor(clock / 10) % 2 === 0 ? smooth(seg) : 1 - smooth(seg)) * 4; }
      const p = intro ? smooth(Math.min(1, t / 1.6)) : 1;
      gl.uniform1f(u("uTime"), tt + (1 - p) * 1.4); gl.uniform1f(u("uPresence"), p); gl.uniform1f(u("uClock"), clock % 1000);
      gl.uniform2f(u("uOrbit"), yaw, pitch);
      gl.uniform3f(u("uHeat"), m.x * c.w, m.y * c.h, heat);
    };
  }} />;
}
