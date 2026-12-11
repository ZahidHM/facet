import type { CSSProperties } from "react";
import { Shader, hex, type ShaderCtx, type ShaderFrame } from "./shader";

const MODES = { bayer: 0, bayer4: 1, bayer2: 2, halftone: 3, lines: 4, crosshatch: 5, noise: 6, none: 7 };

/* El original pinta el campo de ondas en una textura de una celda por píxel y lo tramado en un 2º pase; aquí ambos pasos van juntos (el campo se evalúa por celda). Sin estela ni ondas por clic. */
const FRAG = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uResolution; uniform float uCell; uniform float uCellDevice; uniform float uTime; uniform float uWaveSpeed; uniform float uWaveFrequency;
uniform float uWaveAmplitude; uniform float uScale; uniform float uContrast; uniform float uBrightness; uniform int uEffect; uniform float uRadius;
uniform float uStrength; uniform vec3 uHead; uniform float uIntro; uniform float uReach;
uniform int uMode; uniform float uColorNum; uniform vec3 uWave; uniform vec3 uBackground; uniform vec3 uPalette[8]; uniform int uPaletteCount; uniform float uTransparent;
out vec4 outColor;

vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
vec2 fade(vec2 t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

float cnoise(vec2 P) {
  vec4 Pi = floor(P.xyxy) + vec4(0.0, 0.0, 1.0, 1.0);
  vec4 Pf = fract(P.xyxy) - vec4(0.0, 0.0, 1.0, 1.0);
  Pi = mod289(Pi);
  vec4 ix = Pi.xzxz; vec4 iy = Pi.yyww; vec4 fx = Pf.xzxz; vec4 fy = Pf.yyww;
  vec4 i = permute(permute(ix) + iy);
  vec4 gx = fract(i * (1.0 / 41.0)) * 2.0 - 1.0;
  vec4 gy = abs(gx) - 0.5;
  vec4 tx = floor(gx + 0.5);
  gx = gx - tx;
  vec2 g00 = vec2(gx.x, gy.x); vec2 g10 = vec2(gx.y, gy.y); vec2 g01 = vec2(gx.z, gy.z); vec2 g11 = vec2(gx.w, gy.w);
  vec4 norm = taylorInvSqrt(vec4(dot(g00, g00), dot(g01, g01), dot(g10, g10), dot(g11, g11)));
  g00 *= norm.x; g01 *= norm.y; g10 *= norm.z; g11 *= norm.w;
  float n00 = dot(g00, vec2(fx.x, fy.x)); float n10 = dot(g10, vec2(fx.y, fy.y));
  float n01 = dot(g01, vec2(fx.z, fy.z)); float n11 = dot(g11, vec2(fx.w, fy.w));
  vec2 fadeXY = fade(Pf.xy);
  vec2 nx = mix(vec2(n00, n01), vec2(n10, n11), fadeXY.x);
  return 2.3 * mix(nx.x, nx.y, fadeXY.y);
}

float fbm(vec2 p) {
  float value = 0.0; float amp = 1.0;
  for (int i = 0; i < 4; i++) { value += amp * abs(cnoise(p)); p *= uWaveFrequency; amp *= uWaveAmplitude; }
  return value;
}
float pattern(vec2 p) { vec2 p2 = p - uTime * uWaveSpeed; return fbm(p + fbm(p2)); }

const float bayer8[64] = float[64](
  0.0 / 64.0, 48.0 / 64.0, 12.0 / 64.0, 60.0 / 64.0, 3.0 / 64.0, 51.0 / 64.0, 15.0 / 64.0, 63.0 / 64.0,
  32.0 / 64.0, 16.0 / 64.0, 44.0 / 64.0, 28.0 / 64.0, 35.0 / 64.0, 19.0 / 64.0, 47.0 / 64.0, 31.0 / 64.0,
  8.0 / 64.0, 56.0 / 64.0, 4.0 / 64.0, 52.0 / 64.0, 11.0 / 64.0, 59.0 / 64.0, 7.0 / 64.0, 55.0 / 64.0,
  40.0 / 64.0, 24.0 / 64.0, 36.0 / 64.0, 20.0 / 64.0, 43.0 / 64.0, 27.0 / 64.0, 39.0 / 64.0, 23.0 / 64.0,
  2.0 / 64.0, 50.0 / 64.0, 14.0 / 64.0, 62.0 / 64.0, 1.0 / 64.0, 49.0 / 64.0, 13.0 / 64.0, 61.0 / 64.0,
  34.0 / 64.0, 18.0 / 64.0, 46.0 / 64.0, 30.0 / 64.0, 33.0 / 64.0, 17.0 / 64.0, 45.0 / 64.0, 29.0 / 64.0,
  10.0 / 64.0, 58.0 / 64.0, 6.0 / 64.0, 54.0 / 64.0, 9.0 / 64.0, 57.0 / 64.0, 5.0 / 64.0, 53.0 / 64.0,
  42.0 / 64.0, 26.0 / 64.0, 38.0 / 64.0, 22.0 / 64.0, 41.0 / 64.0, 25.0 / 64.0, 37.0 / 64.0, 21.0 / 64.0
);
const float bayer4[16] = float[16](
  0.0 / 16.0, 8.0 / 16.0, 2.0 / 16.0, 10.0 / 16.0, 12.0 / 16.0, 4.0 / 16.0, 14.0 / 16.0, 6.0 / 16.0,
  3.0 / 16.0, 11.0 / 16.0, 1.0 / 16.0, 9.0 / 16.0, 15.0 / 16.0, 7.0 / 16.0, 13.0 / 16.0, 5.0 / 16.0
);
const float bayer2[4] = float[4](0.0 / 4.0, 2.0 / 4.0, 3.0 / 4.0, 1.0 / 4.0);

float threshold(vec2 cell) {
  if (uMode == 1) { ivec2 c = ivec2(mod(cell, 4.0)); return bayer4[c.y * 4 + c.x]; }
  if (uMode == 2) { ivec2 c = ivec2(mod(cell, 2.0)); return bayer2[c.y * 2 + c.x]; }
  if (uMode == 3) { vec2 r = vec2(cell.x + cell.y, cell.x - cell.y) * 0.70710678 / 4.0; return clamp(length(fract(r) - 0.5) * 1.41421356, 0.0, 0.999); }
  if (uMode == 4) return abs(fract(cell.y / 4.0) - 0.5) * 2.0 * 0.999;
  if (uMode == 5) { float a = abs(fract((cell.x + cell.y) / 6.0) - 0.5) * 2.0; float b = abs(fract((cell.x - cell.y) / 6.0) - 0.5) * 2.0; return min(a, b) * 0.999; }
  if (uMode == 6) return fract(52.9829189 * fract(dot(cell, vec2(0.06711056, 0.00583715))));
  if (uMode == 7) return 0.25;
  ivec2 c = ivec2(mod(cell, 8.0));
  return bayer8[c.y * 8 + c.x];
}
vec3 toSrgb(vec3 c) { c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }

void main() {
  vec2 cell = floor(gl_FragCoord.xy / uCellDevice);
  vec2 uv = cell * uCell / uResolution - 0.5;
  uv.x *= uResolution.x / uResolution.y;

  float touch = uHead.z * (1.0 - smoothstep(0.0, uRadius * 1.0, length(uv - uHead.xy)));
  vec2 warp = vec2(0.0);
  if (uEffect == 2 && touch > 0.0) {
    vec2 delta = uv - uHead.xy; float dist = length(delta);
    warp += (dist > 0.0001 ? delta / dist : vec2(0.0)) * sin(dist / max(uRadius, 0.001) * 16.0 - uTime * 7.0) * 0.04 * touch * uStrength;
  }
  float f = pattern((uv + warp) / uScale);
  if (uEffect == 0) f -= 0.5 * touch * uStrength;
  if (uEffect == 1) f += 0.5 * touch * uStrength;
  f = (f - 0.5) * uContrast + 0.5 + uBrightness;
  float show = clamp((uIntro * uReach - length(uv)) / 0.45, 0.0, 1.0);
  f = clamp(f, 0.0, 1.0) * show * show * (3.0 - 2.0 * show);
  float t = threshold(cell) - 0.25;

  if (uPaletteCount > 1) {
    float n = float(uPaletteCount);
    float v = f + t / (n - 1.0);
    v = clamp(v - mix(0.2, 0.0, smoothstep(0.45, 0.8, v)), 0.0, 1.0);
    int index = int(floor(v * (n - 1.0) + 0.5));
    outColor = vec4(toSrgb(uPalette[index]), 1.0);
    return;
  }
  float levels = max(uColorNum, 1.01) - 1.0;
  if (uTransparent > 0.5) {
    float v = f + t / levels;
    v = clamp(v - mix(0.2, 0.0, smoothstep(0.45, 0.8, v)), 0.0, 1.0);
    float a = floor(v * levels + 0.5) / levels;
    outColor = vec4(toSrgb(uWave), a);
    return;
  }
  float base = dot(uBackground, vec3(0.2126, 0.7152, 0.0722));
  vec3 offset = (uWave - vec3(base)) * f + t / levels;
  float luminance = dot(uBackground + offset, vec3(0.2126, 0.7152, 0.0722));
  offset -= mix(0.2, 0.0, smoothstep(0.45, 0.8, luminance));
  bool rising = dot(uWave, vec3(0.2126, 0.7152, 0.0722)) >= base;
  float lower = rising ? 0.0 : -max(uBackground.r, max(uBackground.g, uBackground.b));
  float upper = rising ? 1.0 - min(uBackground.r, min(uBackground.g, uBackground.b)) : 0.0;
  offset = floor(clamp(offset, lower, upper) * levels + 0.5) / levels;
  outColor = vec4(toSrgb(uBackground + offset), 1.0);
}`;

const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
const toLin = (css: string) => hex(css).map(lin) as [number, number, number];

export type DitherProps = {
  waveSpeed?: number; waveFrequency?: number; waveAmplitude?: number; waveColor?: string; backgroundColor?: string; colorNum?: number; pixelSize?: number;
  enableMouseInteraction?: boolean; mouseRadius?: number; ditherMode?: keyof typeof MODES; palette?: string[]; scale?: number; contrast?: number;
  brightness?: number; mouseEffect?: "erase" | "reveal" | "ripple"; mouseStrength?: number; intro?: boolean; className?: string; style?: CSSProperties;
};

/** Ondas de ruido tramadas (Bayer, semitono, líneas...) en pocos niveles de color, que el puntero borra o revela. */
export function Dither({
  waveSpeed = 0.05, waveFrequency = 3, waveAmplitude = 0.3, waveColor, backgroundColor, colorNum = 4, pixelSize = 2, enableMouseInteraction = true,
  mouseRadius = 1, ditherMode = "bayer", palette, scale = 1, contrast = 1, brightness = 0, mouseEffect = "erase", mouseStrength = 1, intro = true, className, style,
}: DitherProps) {
  const init = (c: ShaderCtx): ShaderFrame => {
    const { gl, u } = c, W = c.w / c.dpr, H = c.h / c.dpr, cell = Math.max(1, Math.round(Math.max(1, pixelSize) * c.dpr));
    const wave = waveColor ? toLin(waveColor) : (c.col.a.map(lin) as [number, number, number]);
    const bg = backgroundColor ? toLin(backgroundColor) : [0, 0, 0], pal = new Float32Array(24), pn = Math.min(8, palette?.length ?? 0);
    palette?.slice(0, 8).forEach((p, i) => pal.set(toLin(p), i * 3));
    let pres = 0;
    return (t, dt) => {
      const on = enableMouseInteraction && c.mouse.on && !c.calm;
      pres += ((on ? 1 : 0) - pres) * (1 - Math.exp(-dt / (on ? 0.12 : 0.35)));
      const k = intro && !c.calm ? Math.min(1, t / 1.8) : 1, ease = k * k * (3 - 2 * k);
      gl.uniform2f(u("uResolution"), W, H); gl.uniform1f(u("uCell"), cell / c.dpr); gl.uniform1f(u("uCellDevice"), cell);
      gl.uniform1f(u("uTime"), c.calm ? 4 : t); gl.uniform1f(u("uWaveSpeed"), waveSpeed); gl.uniform1f(u("uWaveFrequency"), waveFrequency);
      gl.uniform1f(u("uWaveAmplitude"), waveAmplitude); gl.uniform1f(u("uScale"), Math.max(0.05, scale)); gl.uniform1f(u("uContrast"), contrast);
      gl.uniform1f(u("uBrightness"), brightness); gl.uniform1i(u("uEffect"), mouseEffect === "reveal" ? 1 : mouseEffect === "ripple" ? 2 : 0);
      gl.uniform1f(u("uRadius"), Math.max(0.001, mouseRadius)); gl.uniform1f(u("uStrength"), mouseStrength);
      gl.uniform3f(u("uHead"), (c.mouse.x - 0.5) * (W / H), c.mouse.y - 0.5, pres);
      gl.uniform1f(u("uIntro"), ease); gl.uniform1f(u("uReach"), 0.5 * Math.hypot(W / H, 1) + 0.45);
      gl.uniform1i(u("uMode"), MODES[ditherMode] ?? 0); gl.uniform1f(u("uColorNum"), Math.max(2, colorNum));
      gl.uniform3f(u("uWave"), wave[0], wave[1], wave[2]); gl.uniform3f(u("uBackground"), bg[0], bg[1], bg[2]);
      gl.uniform3fv(u("uPalette"), pal); gl.uniform1i(u("uPaletteCount"), pn); gl.uniform1f(u("uTransparent"), backgroundColor ? 0 : 1);
    };
  };
  return <Shader frag={FRAG} init={init} dpr={1} className={className} style={style} />;
}
