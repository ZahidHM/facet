import type { CSSProperties } from "react";
import { Shader, hex, type Rgb } from "./shader";

/* Prisma: pirámide luminosa raymarcheada con bandas de color que giran (port de vue-bits). */

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform mat3 uRay;
uniform float uGlow;
uniform float uColorFreq;
uniform float uCenterShift;
uniform float uInvBaseHalf;
uniform float uInvHeight;
uniform float uMinAxis;
uniform float uPxScale;
uniform vec3 uPal[8];
uniform int uPalCount;
uniform float uSaturation;
out vec4 outColor;

const vec4 PHASE_COS = vec4(1.0, 0.5403023058681398, -0.4161468365471424, -0.9899924966004454);
const vec4 PHASE_SIN = vec4(0.0, 0.8414709848078965, 0.9092974268256817, 0.1411200080598672);

float pyramid(vec3 p) {
  vec3 q = vec3(abs(p.x) * uInvBaseHalf, abs(p.y) * uInvHeight, abs(p.z) * uInvBaseHalf);
  return max((q.x + q.y + q.z - 1.0) * uMinAxis * 0.5773502691896258, -p.y);
}

// misma interpolación suave y cíclica que la textura de paleta original
vec3 palette(float phase) {
  float pos = fract(phase * 0.15915494309189535) * float(uPalCount);
  int i = int(floor(pos));
  float t = pos - float(i);
  t = t * t * (3.0 - 2.0 * t);
  return mix(uPal[i], uPal[(i + 1) % uPalCount], t);
}

void main() {
  vec2 f = (gl_FragCoord.xy - 0.5 * uResolution) * uPxScale;
  vec3 origin = uRay * vec3(f, 0.0);
  vec3 axis = uRay[2];
  float z = 5.0;
  vec4 o = vec4(0.0);
  for (int i = 0; i < 100; i++) {
    vec3 p = origin + axis * z;
    float d = 0.1 + 0.2 * abs(pyramid(p + vec3(0.0, uCenterShift, 0.0)));
    z -= d;
    float phase = (p.y + z) * uColorFreq;
    vec4 band = sin(phase) * PHASE_COS + cos(phase) * PHASE_SIN + 1.0;
    band.rgb = palette(phase) * 2.0;
    o += band / d;
  }
  vec4 raw = o * o * uGlow / 1e5;
  vec4 e = exp(2.0 * raw);
  vec4 mapped = (e - 1.0) / (e + 1.0);
  vec3 col = clamp(mapped.rgb, 0.0, 1.0);
  float L = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = clamp(mix(vec3(L), col, uSaturation), 0.0, 1.0);
  outColor = vec4(col * mapped.a, 1.0);
}`;

export type PrismProps = {
  /** colores CSS de las bandas (hasta 8); por defecto salen del tema */
  colors?: string[];
  height?: number; baseWidth?: number; glow?: number; scale?: number; colorFrequency?: number; saturation?: number; timeScale?: number;
  animationType?: "rotate" | "3drotate" | "hover" | "static"; interactive?: boolean; hoverStrength?: number; inertia?: number;
  /** resolución interna respecto al contenedor (0.25–1) */
  resolution?: number;
  className?: string; style?: CSSProperties;
};

// matrices 3x3 en columnas, como el original
const rotation = (yaw: number, pitch: number, roll: number) => {
  const [cy, sy, cx, sx, cz, sz] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)];
  return [cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz, -cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz, sy * cx, -sx, cy * cx];
};
const multiply = (a: number[], b: number[]) => {
  const o: number[] = new Array(9);
  for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2];
  return o;
};
const mix = (a: Rgb, b: Rgb, k: number): Rgb => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** Pirámide de cristal luminosa que gira y descompone la luz en bandas de color del tema. */
export function Prism({
  colors, height = 3.5, baseWidth = 5.5, glow = 1, scale = 3.6, colorFrequency = 1, saturation = 1.5, timeScale = 0.5,
  animationType = "rotate", interactive = true, hoverStrength = 2, inertia = 0.05, resolution = 0.5, className, style,
}: PrismProps) {
  return <Shader frag={FRAG} dpr={Math.min(1, Math.max(0.25, resolution))} className={className} style={style} init={(c) => {
    const { gl, u } = c;
    const pal = colors?.length ? colors.slice(0, 8).map(hex) : [c.col.a, c.col.b, mix(c.col.a, c.col.fg, 0.35)];
    const flat = new Float32Array(24); pal.forEach((p, i) => flat.set(p, i * 3));
    const half = Math.max(0.1, baseWidth) * 0.5, H = Math.max(0.1, height);
    gl.uniform2f(u("uResolution"), c.w, c.h);
    gl.uniform1f(u("uColorFreq"), colorFrequency);
    gl.uniform1f(u("uCenterShift"), H * 0.25);
    gl.uniform1f(u("uInvBaseHalf"), 1 / half);
    gl.uniform1f(u("uInvHeight"), 1 / H);
    gl.uniform1f(u("uMinAxis"), Math.min(half, H));
    gl.uniform1f(u("uPxScale"), 1 / (c.h * 0.1 * Math.max(0.1, scale)));
    gl.uniform3fv(u("uPal"), flat);
    gl.uniform1i(u("uPalCount"), pal.length);
    gl.uniform1f(u("uSaturation"), saturation);
    let yaw = 0, pitch = 0, time = 0;
    return (t, dt) => {
      time += dt;
      const hover = animationType === "hover", aim = c.mouse.on && (hover || interactive);
      const reach = (hover ? 0.6 : 0.09) * hoverStrength;
      const follow = 1 - Math.pow(1 - inertia, dt * 60);
      yaw += ((aim ? -(c.mouse.x * 2 - 1) * reach : 0) - yaw) * follow;
      pitch += ((aim ? -(c.mouse.y * 2 - 1) * reach : 0) - pitch) * follow;
      const tilt = rotation(yaw, pitch, 0), a = (c.calm ? 4 : time) * timeScale;
      let m = tilt;
      if (animationType === "rotate") { const c0 = Math.cos(a), c1 = Math.cos(a + 33), c2 = Math.cos(a + 11); m = multiply(tilt, [c0, 0, c2, 0, 1, 0, c1, 0, c0]); }
      else if (animationType === "3drotate") m = multiply(tilt, rotation(a * 0.55, Math.sin(a * 0.6 + 0.6) * 0.6, Math.sin(a * 0.35 + 1.9) * 0.5));
      const k = Math.min(1, t / 1.4), ig = k * k * (3 - 2 * k);
      gl.uniformMatrix3fv(u("uRay"), false, m);
      gl.uniform1f(u("uGlow"), glow * ig * ig);
    };
  }} />;
}
