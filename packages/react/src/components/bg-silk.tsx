import type { CSSProperties } from "react";
import { Shader, hex, lightBg, type Rgb } from "./shader";

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uView;
uniform float uScale;
uniform float uRotation;
uniform float uTime;
uniform float uWave;
uniform float uRipple;
uniform float uFold;
uniform vec2 uShift;
uniform vec4 uPointer;
uniform vec2 uDrag;
uniform vec3 uColor;
uniform vec3 uSheenColor;
uniform vec3 uBg;
uniform float uLightMode;
uniform float uNoiseIntensity;
uniform float uDepth;
uniform float uSheen;
uniform float uGlow;
uniform vec3 uLight;
uniform vec2 uStep;
uniform float uPresence;
out vec4 outColor;

const float e = 2.71828182845904523536;

float noise(vec2 texCoord) {
  float G = e;
  vec2 r = (G * sin(G * texCoord));
  return fract(r.x * r.y * (1.0 + texCoord.x));
}

vec2 rotateUvs(vec2 uv, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  mat2 rot = mat2(c, -s, s, c);
  return rot * uv;
}

vec2 bend(vec2 uv) {
  vec2 aspect = vec2(uView.x / uView.y, 1.0);
  vec2 offset = (uv - uPointer.xy) * aspect;
  float touch = uPointer.z * exp(-dot(offset, offset) / (uPointer.w * uPointer.w));
  return uv - uDrag * touch;
}

float silk(vec2 vUv) {
  vec2 uv = rotateUvs(vUv * uScale, uRotation);
  vec2 tex = uv * uScale + uShift;
  float tOffset = uTime;
  tex.y += 0.03 * uWave * sin(8.0 * tex.x - tOffset);
  return 0.6 + 0.4 * uFold * sin(5.0 * (tex.x + tex.y + cos(3.0 * tex.x + 5.0 * tex.y) + 0.02 * tOffset) + uRipple * sin(20.0 * (tex.x + tex.y - 0.1 * tOffset)));
}

vec3 softClip(vec3 c) {
  vec3 over = max(c - 0.75, 0.0);
  return min(c, 0.75) + 0.25 * (1.0 - exp(-over * 4.0));
}

void main() {
  vec2 vUv = gl_FragCoord.xy / uView;
  vec2 coord = bend(vUv);
  float pattern = silk(coord);
  float rnd = noise(gl_FragCoord.xy);
  float n = clamp((pattern - 0.2) / 0.8, 0.0, 1.0);

  float gx = silk(coord + vec2(uStep.x, 0.0)) - pattern;
  float gy = silk(coord + vec2(0.0, uStep.y)) - pattern;
  vec3 normal = normalize(vec3(-gx * 26.0, -gy * 26.0, 1.0));
  vec3 toLight = normalize(vec3(uLight.xy, 0.85));
  float relief = 1.0 + (dot(normal, toLight) - toLight.z) * 1.8 * uDepth;
  vec3 halfway = normalize(toLight + vec3(0.0, 0.0, 1.0));
  float gloss = pow(max(dot(normal, halfway), 0.0), 48.0) * smoothstep(0.25, 0.85, n);
  float crest = pow(n, 5.0);
  float shine = (gloss * 0.85 + crest * 0.4) * uSheen * (1.0 + uLight.z * 0.6);

  // sin pase de bloom: aproximación con la propia cresta
  float bloom = uGlow > 0.0 ? pow(n, 4.0) * 0.6 : 0.0;

  float grain = rnd / 15.0 * uNoiseIntensity;
  float floorValue = mix(0.2, 0.03, uDepth);
  float curve = uDepth > 0.0 ? pow(n, 1.0 + 1.4 * uDepth) : n;
  float shade = uDepth > 0.0 ? floorValue + (1.0 - floorValue) * curve : pattern;
  vec3 tone = mix(uColor, pow(uColor, vec3(1.45)), (1.0 - n) * uDepth);
  vec3 lit = tone * shade * relief - vec3(grain);
  vec3 tint = mix(uColor, uSheenColor, 0.8);
  vec3 extra = tint * (shine + bloom * uGlow * 0.55);
  float blend = clamp((uSheen + uGlow) * 4.0, 0.0, 1.0);
  vec3 result = mix(clamp(lit, 0.0, 1.0), clamp(softClip(lit + extra), 0.0, 1.0), blend);
  float lum = clamp(shade * relief, 0.0, 1.0);
  vec3 paper = mix(mix(uBg, uColor, 0.6), uBg, pow(lum, 1.4)) + vec3(shine * 0.18);
  result = mix(result, clamp(paper, 0.0, 1.0), uLightMode);
  outColor = vec4(result, uPresence);
}`;

const LIGHT = [-0.55, 0.7], TILT = Math.hypot(LIGHT[0], LIGHT[1]);
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** Seda: pliegues de tela satinada con brillo y relieve que reaccionan al puntero. */
export function Silk({ speed = 5, scale = 1, color, sheenColor, noiseIntensity = 1.5, rotation = 0, sheen = 0.5, depth = 0.5, glow = 0.3, ripple = 1, wave = 1, mouseInteraction = true, interactionStrength = 1, intro = true, className, style }: {
  speed?: number; scale?: number; color?: string; sheenColor?: string; noiseIntensity?: number; rotation?: number; sheen?: number; depth?: number;
  glow?: number; ripple?: number; wave?: number; mouseInteraction?: boolean; interactionStrength?: number; intro?: boolean; className?: string; style?: CSSProperties;
}) {
  return <Shader frag={FRAG} className={`fx-bg--plain ${className ?? ""}`} style={style} init={(c) => {
    const { gl } = c;
    const col: Rgb = color ? hex(color) : [0, 1, 2].map((i) => (c.col.a[i] + c.col.b[i]) / 2) as Rgb;
    const sc: Rgb = sheenColor ? hex(sheenColor) : c.col.fg;
    const s = { flow: c.mem.t ?? 0, intro: intro && c.first && !c.calm ? 0 : 1, touch: 0, x: 0.5, y: 0.5, dx: 0, dy: 0, lx: LIGHT[0], ly: LIGHT[1] };
    let px = 0.5, py = 0.5;
    gl.uniform2f(c.u("uView"), c.w, c.h); gl.uniform1f(c.u("uScale"), scale); gl.uniform1f(c.u("uRotation"), rotation);
    gl.uniform1f(c.u("uWave"), wave); gl.uniform1f(c.u("uRipple"), ripple); gl.uniform2f(c.u("uShift"), 0, 0);
    gl.uniform3fv(c.u("uColor"), col); gl.uniform3fv(c.u("uBg"), c.col.bg); gl.uniform1f(c.u("uLightMode"), lightBg(c.col.bg) ? 1 : 0); gl.uniform3fv(c.u("uSheenColor"), sc);
    gl.uniform1f(c.u("uNoiseIntensity"), noiseIntensity); gl.uniform1f(c.u("uDepth"), depth); gl.uniform1f(c.u("uSheen"), sheen); gl.uniform1f(c.u("uGlow"), glow);
    gl.uniform2f(c.u("uStep"), c.dpr / c.w, c.dpr / c.h);
    const asp = c.w / c.h;
    return (_t, dt) => {
      dt = Math.max(dt, 0.001);
      s.flow += dt * 0.1 * speed; c.mem.t = s.flow;
      if (s.intro < 1) s.intro = Math.min(1, s.intro + dt / 2.2);
      const unfold = ease(s.intro), eng = mouseInteraction && c.mouse.on;
      const vx = (c.mouse.x - px) / dt * asp, vy = (c.mouse.y - py) / dt; px = c.mouse.x; py = c.mouse.y;
      const clampd = (v: number) => Math.max(-0.06, Math.min(0.06, v * 0.03));
      const b = 1 - Math.exp(-dt * 4);
      s.dx += (clampd(vx) - s.dx) * b; s.dy += (clampd(vy) - s.dy) * b;
      s.touch += ((eng ? 1 : 0) - s.touch) * (1 - Math.exp(-dt * (eng ? 3.5 : 1.4)));
      let gx = LIGHT[0], gy = LIGHT[1];
      if (eng) { const ax = (c.mouse.x - 0.5) * asp, ay = c.mouse.y - 0.5, r = Math.hypot(ax, ay); if (r > 0.04) { gx = ax / r * TILT; gy = ay / r * TILT; } else { gx = s.lx; gy = s.ly; } }
      const f = 1 - Math.exp(-dt * 3); s.lx += (gx - s.lx) * f; s.ly += (gy - s.ly) * f;
      const t = s.touch * interactionStrength;
      gl.uniform1f(c.u("uTime"), s.flow - 1.6 * (1 - unfold)); gl.uniform1f(c.u("uFold"), 0.25 + 0.75 * unfold);
      gl.uniform4f(c.u("uPointer"), c.mouse.x, c.mouse.y, t, 0.32); gl.uniform2f(c.u("uDrag"), s.dx, s.dy);
      gl.uniform3f(c.u("uLight"), s.lx, s.ly, t); gl.uniform1f(c.u("uPresence"), 1 - Math.pow(1 - s.intro, 3));
    };
  }} />;
}
