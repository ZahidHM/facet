import type { CSSProperties } from "react";
import { Shader, hex, type ShaderCtx, type ShaderFrame } from "./shader";

/* Las líneas se evalúan por píxel (el original dibuja tiras instanciadas); el ruido de la 2ª capa no depende de la línea y se calcula una vez. */
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uResolution; uniform float uTime; uniform vec2 uFrame; uniform float uAmplitude; uniform float uDistance; uniform vec2 uMouse;
uniform float uCount; uniform float uThickness; uniform float uSoftness; uniform float uWaves; uniform float uSplit; uniform float uFray;
uniform float uSeed; uniform vec2 uTurn; uniform float uTaper; uniform vec3 uColor; uniform vec3 uAccent; uniform float uCurve; uniform float uOpacity;
out vec4 outColor;

float Perlin2D(vec2 P) {
  vec2 Pi = floor(P);
  vec4 Pf_Pfmin1 = P.xyxy - vec4(Pi, Pi + 1.0);
  vec4 Pt = vec4(Pi.xy, Pi.xy + 1.0);
  Pt = Pt - floor(Pt * (1.0 / 71.0)) * 71.0;
  Pt += vec2(26.0, 161.0).xyxy;
  Pt *= Pt;
  Pt = Pt.xzxz * Pt.yyww;
  vec4 hash_x = fract(Pt * (1.0 / 951.135664));
  vec4 hash_y = fract(Pt * (1.0 / 642.949883));
  vec4 grad_x = hash_x - 0.49999;
  vec4 grad_y = hash_y - 0.49999;
  vec4 grad_results = inversesqrt(grad_x * grad_x + grad_y * grad_y) * (grad_x * Pf_Pfmin1.xzxz + grad_y * Pf_Pfmin1.yyww);
  grad_results *= 1.4142135623730950;
  vec2 blend = Pf_Pfmin1.xy * Pf_Pfmin1.xy * Pf_Pfmin1.xy * (Pf_Pfmin1.xy * (Pf_Pfmin1.xy * 6.0 - 15.0) + 10.0);
  vec4 blend2 = vec4(blend, vec2(1.0 - blend));
  return dot(grad_results, blend2.zxzx * blend2.wwyy);
}

void main() {
  vec2 p = gl_FragCoord.xy - uResolution * 0.5;
  vec2 local = vec2(p.x * uTurn.x + p.y * uTurn.y, -p.x * uTurn.y + p.y * uTurn.x);
  float x = local.x / uFrame.x + 0.5;
  if (x < 0.0 || x > 1.0) { outColor = vec4(0.0); return; }
  float pixel = 1.0 / max(uResolution.x, uResolution.y);
  float timeScaled = uTime / 10.0 + (uMouse.x - 0.5);
  float second = Perlin2D(vec2(timeScaled * 3.5 + uSeed, (x * uWaves + timeScaled) * 3.5)) / 1.5;

  vec4 acc = vec4(0.0);
  for (int i = 0; i < 400; i++) {
    if (float(i) >= uCount) break;
    float perc = float(i) / uCount;
    float splitPoint = uSplit + perc * uFray;
    float amplitudeNormal = smoothstep(splitPoint, max(0.7, splitPoint + 0.2), x);
    float finalAmplitude = amplitudeNormal * 0.5 * uAmplitude * (1.0 + (uMouse.y - 0.5) * 0.2);
    float blur = smoothstep(splitPoint, splitPoint + 0.05, x) * perc;
    float width = 7.0 * uThickness * pixel * (1.0 - perc);
    float band = (width / 2.0 + 10.0 * uSoftness * pixel * blur) * uFrame.y;
    float draw = max(band, 1.0);
    float yc = (0.5 + (perc - 0.5) * uDistance) * uFrame.y - 0.5 * uFrame.y;
    if (abs(local.y - yc) > draw + uAmplitude * uFrame.y * 0.5) continue;
    float xnoise = mix(Perlin2D(vec2(timeScaled * 2.5 + uSeed, (x * uWaves + perc) * 2.5)), second, x * 0.3);
    yc += xnoise / 2.0 * finalAmplitude * uFrame.y;
    float edge = abs(local.y - yc);
    float vAlpha = 1.0 - smoothstep(0.0, 1.0, pow(perc, 0.3)) * uTaper;
    float cov = (1.0 - smoothstep(0.0, draw, edge)) * (band / draw) * vAlpha;
    vec4 src = vec4(mix(uColor, uAccent, perc) * cov, cov);
    acc = src + acc * (1.0 - src.a);
  }
  float a = acc.a;
  vec3 color = a > 0.0001 ? acc.rgb / a : vec3(0.0);
  outColor = vec4(color * pow(a, uCurve - 1.0), a * uOpacity);
}`;

export type ThreadsProps = {
  color?: string; accentColor?: string; amplitude?: number; distance?: number; enableMouseInteraction?: boolean; lineCount?: number; thickness?: number;
  softness?: number; speed?: number; waves?: number; split?: number; fray?: number; angle?: number; seed?: number; taper?: number; brightness?: number;
  opacity?: number; className?: string; style?: CSSProperties;
};

/** Hilos finos que ondulan en abanico, con degradado entre dos colores del tema y deriva según el puntero. */
export function Threads({
  color, accentColor, amplitude = 1.7, distance = 0.4, enableMouseInteraction = false, lineCount = 90, thickness = 0.6, softness = 1.3, speed = 0.6,
  waves = 1.05, split = 0.04, fray = 0.5, angle = 25, seed = 0, taper = 0.85, brightness = 1.4, opacity = 1, className, style,
}: ThreadsProps) {
  const init = (c: ShaderCtx): ShaderFrame => {
    const { gl, u } = c, rad = (angle * Math.PI) / 180, cos = Math.cos(rad), sin = Math.sin(rad);
    const col = color ? hex(color) : c.col.a, acc = accentColor ? hex(accentColor) : color ? col : c.col.b;
    const len = Math.abs(c.w * cos) + Math.abs(c.h * sin), across = Math.abs(c.w * sin) + Math.abs(c.h * cos);
    return (t) => {
      gl.uniform2f(u("uResolution"), c.w, c.h); gl.uniform1f(u("uTime"), t * speed); gl.uniform2f(u("uFrame"), len, across);
      gl.uniform1f(u("uAmplitude"), amplitude); gl.uniform1f(u("uDistance"), distance);
      gl.uniform2f(u("uMouse"), enableMouseInteraction ? c.mouse.x : 0.5, enableMouseInteraction ? c.mouse.y : 0.5);
      gl.uniform1f(u("uCount"), Math.min(400, Math.max(1, Math.round(lineCount)))); gl.uniform1f(u("uThickness"), thickness); gl.uniform1f(u("uSoftness"), softness);
      gl.uniform1f(u("uWaves"), waves); gl.uniform1f(u("uSplit"), split); gl.uniform1f(u("uFray"), fray); gl.uniform1f(u("uSeed"), seed * 13.37);
      gl.uniform2f(u("uTurn"), cos, sin); gl.uniform1f(u("uTaper"), taper);
      gl.uniform3f(u("uColor"), col[0], col[1], col[2]); gl.uniform3f(u("uAccent"), acc[0], acc[1], acc[2]);
      gl.uniform1f(u("uCurve"), 2 / Math.min(2, Math.max(0.25, brightness))); gl.uniform1f(u("uOpacity"), opacity);
    };
  };
  return <Shader frag={FRAG} init={init} className={className} style={style} />;
}
