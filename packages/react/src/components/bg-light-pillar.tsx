import type { CSSProperties } from "react";
import { Shader, hex, type ShaderCtx, type ShaderFrame } from "./shader";

/* ponytail: el original renderiza a baja resolución y suma un halo (bloom) en un segundo pase; aquí es un solo pase a 0.6x del DPR y el halo se aproxima en el color. */
const FRAG = `#version 300 es
precision highp float;
uniform float uTime; uniform vec2 uResolution; uniform vec2 uTarget; uniform vec2 uRot; uniform vec2 uPillarRot; uniform vec2 uWave;
uniform float uShift; uniform float uPillarWidth; uniform float uPillarHeight; uniform int uDetail; uniform vec3 uTopColor; uniform vec3 uBottomColor;
uniform float uGlowAmount; uniform float uWidthNorm; uniform float uIntensity; uniform float uNoise; uniform float uBloom;
out vec4 outColor;

void main() {
  vec2 vUv = gl_FragCoord.xy / uTarget;
  vec2 uv = (vUv * 2.0 - 1.0) * vec2(uResolution.x / uResolution.y, 1.0);
  uv.x -= uShift;
  uv = vec2(uPillarRot.x * uv.x - uPillarRot.y * uv.y, uPillarRot.y * uv.x + uPillarRot.x * uv.y);

  vec3 ro = vec3(0.0, 0.0, -10.0);
  vec3 rd = normalize(vec3(uv, 1.0));
  vec3 origin = vec3(uRot.x * ro.x - uRot.y * ro.z, ro.y, uRot.y * ro.x + uRot.x * ro.z);
  vec3 dir = vec3(uRot.x * rd.x - uRot.y * rd.z, rd.y, uRot.y * rd.x + uRot.x * rd.z);

  float glow = 0.0;
  float lift = 0.0;
  float t = 0.1;
  for (int i = 0; i < 80; i++) {
    vec3 p = origin + dir * t;
    vec3 q = p;
    q.y = p.y * uPillarHeight + uTime;
    float freq = 1.0;
    float amp = 1.0;
    for (int j = 0; j < 6; j++) {
      if (j >= uDetail) break;
      q.xz = vec2(uWave.y * q.x - uWave.x * q.z, uWave.x * q.x + uWave.y * q.z);
      q += cos(q.zxy * freq - uTime * float(j) * 2.0) * amp;
      freq *= 2.0;
      amp *= 0.5;
    }
    float d = length(cos(q.xz)) - 0.2;
    float bound = length(p.xz) - uPillarWidth;
    float h = max(4.0 - abs(d - bound), 0.0);
    d = max(d, bound) + h * h * 0.015625;
    d = abs(d) * 0.15 + 0.01;
    float weight = 1.0 / d;
    glow += weight;
    lift += clamp((15.0 - p.y) / 30.0, 0.0, 1.0) * weight;
    t += d;
    if (t > 50.0) break;
  }

  vec3 col = tanh((uBottomColor * glow + (uTopColor - uBottomColor) * lift) * uGlowAmount / uWidthNorm);
  float lum = max(col.r, max(col.g, col.b));
  col += col * smoothstep(0.3, 1.0, lum) * uBloom * 0.35;
  col -= fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) / 15.0 * uNoise;
  vec3 result = clamp(col * uIntensity, 0.0, 1.0);
  float a = max(result.r, max(result.g, result.b));
  outColor = vec4(result / max(a, 1e-3), a);
}`;

export type LightPillarProps = {
  topColor?: string; bottomColor?: string; intensity?: number; rotationSpeed?: number; flow?: number; interactive?: boolean; glowAmount?: number; bloom?: number;
  pillarWidth?: number; pillarHeight?: number; pillarRotation?: number; twist?: number; detail?: number; noiseIntensity?: number; className?: string; style?: CSSProperties;
};

/** Pilar de luz volumétrico que gira y ondula, con degradado entre dos colores y reacción al puntero. */
export function LightPillar({
  topColor, bottomColor, intensity = 1, rotationSpeed = 0.3, flow = 1, interactive = true, glowAmount = 0.002, bloom = 0.5, pillarWidth = 3,
  pillarHeight = 0.4, pillarRotation = 25, twist = 0.4, detail = 4, noiseIntensity = 0.5, className, style,
}: LightPillarProps) {
  const init = (c: ShaderCtx): ShaderFrame => {
    const { gl, u } = c, top = topColor ? hex(topColor) : c.col.a, bot = bottomColor ? hex(bottomColor) : c.col.b;
    let spin = 0, lean = 0, shift = 0;
    return (t, dt) => {
      const clock = t * 0.96 * rotationSpeed, aim = interactive && c.mouse.on ? c.mouse.x - 0.5 : 0, f = 1 - Math.exp(-dt * 2.4);
      spin += (aim * 1.4 - spin) * f; lean += (aim * 9 - lean) * f; shift += (aim * 0.35 * (c.w / c.h) - shift) * f;
      const tilt = ((pillarRotation + lean) * Math.PI) / 180, ang = clock * 0.3 + spin;
      gl.uniform1f(u("uTime"), clock * flow); gl.uniform2f(u("uResolution"), c.w, c.h); gl.uniform2f(u("uTarget"), c.w, c.h);
      gl.uniform2f(u("uRot"), Math.cos(ang), Math.sin(ang)); gl.uniform2f(u("uPillarRot"), Math.cos(tilt), Math.sin(tilt));
      gl.uniform2f(u("uWave"), Math.sin(twist), Math.cos(twist)); gl.uniform1f(u("uShift"), shift);
      gl.uniform1f(u("uPillarWidth"), pillarWidth); gl.uniform1f(u("uPillarHeight"), pillarHeight); gl.uniform1i(u("uDetail"), Math.round(Math.min(6, Math.max(1, detail))));
      gl.uniform3f(u("uTopColor"), top[0], top[1], top[2]); gl.uniform3f(u("uBottomColor"), bot[0], bot[1], bot[2]);
      gl.uniform1f(u("uGlowAmount"), glowAmount); gl.uniform1f(u("uWidthNorm"), pillarWidth / 3); gl.uniform1f(u("uIntensity"), intensity);
      gl.uniform1f(u("uNoise"), noiseIntensity); gl.uniform1f(u("uBloom"), bloom);
    };
  };
  return <Shader frag={FRAG} init={init} dpr={0.6} className={className} style={style} />;
}
