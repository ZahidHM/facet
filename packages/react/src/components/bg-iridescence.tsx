import type { CSSProperties } from "react";
import { Shader, hex, type Rgb } from "./shader";

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uColor;
uniform vec2 uMouse;
uniform float uAmplitude;
uniform float uScale;
uniform float uRotation;
uniform int uDetail;
uniform float uWarp;
uniform float uHue;
uniform float uSaturation;
uniform float uBrightness;
uniform float uContrast;
uniform vec3 uPointer;
uniform float uSheen;
in vec2 vUv;
out vec4 outColor;

vec3 hueRotate(vec3 c, float angle) {
  const vec3 k = vec3(0.57735027);
  float ca = cos(angle);
  return c * ca + cross(k, c) * sin(angle) + k * dot(k, c) * (1.0 - ca);
}

void main() {
  float mr = min(uResolution.x, uResolution.y);
  vec2 aspect = uResolution / mr;
  vec2 uv = (vUv * 2.0 - 1.0) * aspect;
  float c = cos(uRotation);
  float s = sin(uRotation);
  uv = mat2(c, -s, s, c) * uv / uScale;
  uv += (uMouse - vec2(0.5)) * uAmplitude;

  float d = -uTime * 0.5;
  float a = 0.0;
  for (int i = 0; i < 24; i++) {
    if (i >= uDetail) break;
    float fi = float(i);
    a += cos(fi - d - a * uv.x * uWarp);
    d += sin(uv.y * fi + a);
  }
  d += uTime * 0.5;
  vec3 col = vec3(cos(uv * vec2(d, a)) * 0.6 + 0.4, cos(a + d) * 0.5 + 0.5);
  col = cos(col * cos(vec3(d, a, 2.5)) * 0.5 + 0.5) * uColor;

  vec2 toPointer = (vUv - uPointer.xy) * aspect;
  col += col * uPointer.z * uSheen * 0.8 * exp(-dot(toPointer, toPointer) / 0.09);

  col = hueRotate(col, uHue);
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(luma), col, uSaturation);
  col = (col - 0.5) * uContrast + 0.5;
  col *= uBrightness;
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

/** Fondo iridiscente: bandas de color tipo película de aceite que fluyen y siguen al puntero. */
export function Iridescence({ color, speed = 1, amplitude = 0.1, mouseReact = true, scale = 1, detail = 8, rotation = 0, warp = 1, hueShift = 0, saturation = 1, brightness = 1.5, contrast = 1, sheen = 0.3, className, style }: {
  color?: string; speed?: number; amplitude?: number; mouseReact?: boolean; scale?: number; detail?: number; rotation?: number; warp?: number;
  hueShift?: number; saturation?: number; brightness?: number; contrast?: number; sheen?: number; className?: string; style?: CSSProperties;
}) {
  return <Shader frag={FRAG} className={className} style={style} init={(c) => {
    const { gl } = c;
    const tint: Rgb = color ? hex(color) : [0, 1, 2].map((i) => 0.55 + 0.45 * (c.col.a[i] + c.col.b[i]) / 2) as Rgb;
    const m = { x: 0.5, y: 0.5, p: 0 };
    let ph = 0;
    gl.uniform2f(c.u("uResolution"), c.w, c.h);
    gl.uniform3fv(c.u("uColor"), tint);
    gl.uniform1f(c.u("uAmplitude"), amplitude); gl.uniform1f(c.u("uScale"), Math.max(0.05, scale));
    gl.uniform1f(c.u("uRotation"), rotation * Math.PI / 180); gl.uniform1i(c.u("uDetail"), Math.min(24, Math.max(1, Math.round(detail))));
    gl.uniform1f(c.u("uWarp"), warp); gl.uniform1f(c.u("uHue"), hueShift * Math.PI / 180);
    gl.uniform1f(c.u("uSaturation"), saturation); gl.uniform1f(c.u("uBrightness"), brightness);
    gl.uniform1f(c.u("uContrast"), contrast); gl.uniform1f(c.u("uSheen"), sheen);
    return (_t, dt) => {
      ph += dt * speed; const k = 1 - Math.exp(-dt * 5), on = mouseReact && c.mouse.on;
      m.x += ((on ? c.mouse.x : 0.5) - m.x) * k; m.y += ((on ? c.mouse.y : 0.5) - m.y) * k; m.p += ((on ? 1 : 0) - m.p) * (1 - Math.exp(-dt * 4));
      gl.uniform1f(c.u("uTime"), ph); gl.uniform2f(c.u("uMouse"), m.x, m.y); gl.uniform3f(c.u("uPointer"), c.mouse.x, c.mouse.y, m.p);
    };
  }} />;
}
