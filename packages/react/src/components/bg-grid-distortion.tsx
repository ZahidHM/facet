import type { CSSProperties } from "react";
import { Shader, hex, type ShaderCtx, type ShaderFrame } from "./shader";

/* Rejilla de líneas cuyo espacio se deforma: una lente que empuja la malla alrededor del puntero (y la arrastra según su velocidad) sobre un vaivén suave. */
const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform vec2 uRes; uniform float uTime; uniform float uSize; uniform vec2 uMouse; uniform vec2 uVel; uniform float uRadius; uniform float uStrength; uniform float uWarp; uniform float uOpacity;
uniform vec3 uA; uniform vec3 uB;
void main() {
  vec2 p = gl_FragCoord.xy;
  vec2 dv = p - uMouse; float d = length(dv) / uRadius;
  float fall = exp(-d * d * 2.0);
  vec2 q = p - dv * fall * uStrength - uVel * fall * uRadius * 2.0;
  q += uWarp * uSize * 0.35 * vec2(sin(p.y / uSize * 0.35 + uTime * 0.6), cos(p.x / uSize * 0.35 + uTime * 0.5));
  vec2 g = q / uSize, f = abs(fract(g) - 0.5);
  float px = fwidth(g.x) + fwidth(g.y) + 0.0005, w = 0.02 + 0.03 * fall;
  float l = max(1.0 - smoothstep(w, w + px, 0.5 - f.x), 1.0 - smoothstep(w, w + px, 0.5 - f.y));
  float a = l * (0.55 + 0.45 * fall) * uOpacity;
  outColor = vec4(mix(uA, uB, clamp(fall + vUv.y * 0.4, 0.0, 1.0)), clamp(a, 0.0, 1.0));
}`;

export type GridDistortionProps = {
  /** lado de cada celda en px */ size?: number;
  /** radio de la lente en px */ radius?: number;
  /** empuje de la lente (0..1) */ strength?: number;
  /** vaivén de la malla en reposo (0 = quieta) */ warp?: number;
  opacity?: number; color?: string; accentColor?: string; className?: string; style?: CSSProperties;
};

/** Rejilla que se deforma con el puntero como una lente elástica; sin puntero, un punto virtual la recorre. */
export function GridDistortion({ size = 34, radius = 190, strength = 0.5, warp = 0.5, opacity = 1, color, accentColor, className, style }: GridDistortionProps) {
  const init = (c: ShaderCtx): ShaderFrame => {
    const { gl, u } = c, a = color ? hex(color) : c.col.a, b = accentColor ? hex(accentColor) : color ? a : c.col.b; let px = c.mouse.x, py = c.mouse.y;
    return (t, dt) => {
      const gx = c.mouse.on ? c.mouse.x : 0.5 + Math.cos(t * 0.7) * 0.3, gy = c.mouse.on ? c.mouse.y : 0.5 + Math.sin(t * 0.55) * 0.25;
      const vx = (gx - px) / Math.max(dt, 0.008) * 0.016, vy = (gy - py) / Math.max(dt, 0.008) * 0.016; px = gx; py = gy;
      gl.uniform2f(u("uRes"), c.w, c.h); gl.uniform1f(u("uTime"), t); gl.uniform1f(u("uSize"), size * c.dpr);
      gl.uniform2f(u("uMouse"), gx * c.w, gy * c.h); gl.uniform2f(u("uVel"), Math.max(-0.05, Math.min(0.05, vx)) * c.w / (radius * c.dpr), Math.max(-0.05, Math.min(0.05, vy)) * c.h / (radius * c.dpr));
      gl.uniform1f(u("uRadius"), radius * c.dpr); gl.uniform1f(u("uStrength"), strength); gl.uniform1f(u("uWarp"), warp); gl.uniform1f(u("uOpacity"), opacity);
      gl.uniform3fv(u("uA"), a); gl.uniform3fv(u("uB"), b);
    };
  };
  return <Shader frag={FRAG} init={init} dpr={1.5} className={className} style={style} />;
}
