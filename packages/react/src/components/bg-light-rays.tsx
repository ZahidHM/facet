import type { CSSProperties } from "react";
import { Shader, hex, type ShaderCtx, type ShaderFrame } from "./shader";

type Origin = "top-center" | "top-left" | "top-right" | "right" | "left" | "bottom-center" | "bottom-right" | "bottom-left";
const ORIGINS: Record<Origin, { anchor: [number, number]; dir: [number, number] }> = {
  "top-left": { anchor: [0, -0.2], dir: [0, 1] }, "top-center": { anchor: [0.5, -0.2], dir: [0, 1] }, "top-right": { anchor: [1, -0.2], dir: [0, 1] },
  left: { anchor: [-0.2, 0.5], dir: [1, 0] }, right: { anchor: [1.2, 0.5], dir: [-1, 0] },
  "bottom-left": { anchor: [0, 1.2], dir: [0, -1] }, "bottom-center": { anchor: [0.5, 1.2], dir: [0, -1] }, "bottom-right": { anchor: [1, 1.2], dir: [0, -1] },
};

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uResolution; uniform float uScale; uniform float uTime; uniform vec2 uSource; uniform vec2 uAim; uniform float uReach;
uniform vec3 uColor; uniform float uSpread; uniform float uLength; uniform float uFade; uniform float uSaturation; uniform float uPulsating;
uniform float uNoise; uniform float uDistortion; uniform float uDensity; uniform float uSharpness; uniform float uGlow; uniform float uHaze;
uniform float uAtmosphere; uniform float uIntensity; uniform vec4 uShadow; uniform vec2 uIntro; uniform float uOpacity;
out vec4 fragColor;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float valueNoise(vec2 p) {
  vec2 i = floor(p); vec2 f = p - i;
  vec2 w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), w.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), w.x), w.y);
}
float shape(float strength, float width) {
  float edge = max(mix(0.5, 0.08, uSharpness), width);
  return mix(strength, smoothstep(0.62 - edge, 0.62 + edge, strength), uSharpness);
}
void main() {
  vec2 coord = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) / uScale;
  vec2 delta = coord - uSource;
  float distance = length(delta);
  vec2 dir = delta / max(distance, 1e-4);
  float cosAngle = dot(dir, uAim);
  float angle = cosAngle + uDistortion * sin(uTime * 2.0 + distance * 0.02) * 0.2;
  float slope = fwidth(angle);
  float depth = distance / uReach;

  float source = exp(-depth * depth * 9.0) * 0.9 + exp(-depth * 3.2) * 0.25;
  float glowLight = uGlow * source * smoothstep(-0.2, 0.6, cosAngle);
  float spread = pow(max(angle, 0.0), 1.0 / uSpread);
  float lengthFalloff = clamp(1.0 - distance / (uReach * uLength), 0.0, 1.0);
  float fadeFalloff = clamp(1.0 - distance / (uReach * uFade), 0.5, 1.0);
  float envelope = spread * lengthFalloff * fadeFalloff;
  float reveal = uIntensity * uIntro.y * (1.0 - smoothstep(uIntro.x - 0.35, uIntro.x, depth));
  if ((envelope * 1.6 + glowLight) * reveal < 0.0015) { fragColor = vec4(0.0); return; }

  float phaseA = angle * 36.2214 * uDensity + uTime * 1.5;
  float phaseB = -angle * 21.11349 * uDensity + uTime * 1.5;
  float phaseC = angle * 22.3991 * uDensity + uTime * 1.1;
  float phaseD = -angle * 18.0234 * uDensity + uTime * 1.1;
  float strengthA = clamp(0.75 + 0.15 * sin(phaseA) + 0.2 * cos(phaseB), 0.0, 1.0);
  float strengthB = clamp(0.75 + 0.15 * sin(phaseC) + 0.2 * cos(phaseD), 0.0, 1.0);
  float widthA = abs(0.15 * 36.2214 * cos(phaseA) + 0.2 * 21.11349 * sin(phaseB)) * uDensity * slope;
  float widthB = abs(0.15 * 22.3991 * cos(phaseC) + 0.2 * 18.0234 * sin(phaseD)) * uDensity * slope;
  float pulseA = uPulsating > 0.5 ? 0.8 + 0.2 * sin(uTime * 4.5) : 1.0;
  float pulseB = uPulsating > 0.5 ? 0.8 + 0.2 * sin(uTime * 3.3) : 1.0;
  float rayLight = envelope * (0.5 * shape(strengthA, widthA) * pulseA + 0.4 * shape(strengthB, widthB) * pulseB);

  if (uHaze > 0.0) {
    float around = atan(uAim.x * dir.y - uAim.y * dir.x, cosAngle);
    vec2 drift = vec2(around * 2.2 + uTime * 0.035, depth * 2.6 - uTime * 0.11);
    float fog = 0.65 * valueNoise(drift * vec2(3.0, 1.0)) + 0.35 * valueNoise(drift * vec2(7.0, 2.3) + 4.1);
    rayLight *= mix(1.0, 0.25 + 1.2 * fog, uHaze);
  }

  if (uShadow.z > 0.0) {
    vec2 toCursor = uShadow.xy - uSource;
    float cursorDistance = length(toCursor);
    float along = dot(delta, toCursor) / max(cursorDistance * cursorDistance, 1e-4);
    float side = abs(delta.x * toCursor.y - delta.y * toCursor.x) / max(cursorDistance, 1e-4);
    float trail = max(along - 1.0, 0.0);
    float width = uShadow.w * along + 0.22 * trail * cursorDistance;
    float behind = smoothstep(0.97, 1.25, along) * exp(-trail * 1.1);
    float shade = (1.0 - smoothstep(width * 0.3, width * 1.6, side)) * behind;
    rayLight *= 1.0 - uShadow.z * 0.62 * shade;
  }

  float light = (rayLight + glowLight) * reveal;
  if (uNoise > 0.0) {
    float n = fract(sin(dot(coord * 0.02 + uTime * 0.1, vec2(12.9898, 78.233))) * 43758.5453123);
    light *= 1.0 - uNoise + uNoise * n;
  }

  float near = clamp(1.2 - distance / (uResolution.y / uScale), 0.0, 1.0);
  vec3 tint = mix(vec3(0.9), vec3(0.1, 0.3, 0.5) + near * vec3(0.8, 0.6, 0.5), uAtmosphere);
  float gray = dot(tint, vec3(0.299, 0.587, 0.114));
  vec3 hue = max(mix(vec3(gray), tint, uSaturation), 0.0) * uColor;

  float grain = (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  float level = light < 0.75 ? light : 0.75 + 0.25 * (1.0 - exp(-(light - 0.75) / 0.25));
  float top = max(hue.r, max(hue.g, hue.b));
  hue = mix(hue, vec3(top), smoothstep(0.8, 1.0, level) * 0.45);
  vec3 shown = clamp(hue * level, 0.0, 1.0) * level;
  float a = level * uOpacity;
  fragColor = vec4(clamp(shown + grain, 0.0, level) * uOpacity / max(a, 1e-4), clamp(a, 0.0, 1.0));
}`;

export type LightRaysProps = {
  raysOrigin?: Origin; raysColor?: string; raysSpeed?: number; lightSpread?: number; rayLength?: number; rayDensity?: number; tilt?: number;
  raySharpness?: number; glow?: number; haze?: number; atmosphere?: number; intensity?: number; pulsating?: boolean; fadeDistance?: number;
  saturation?: number; followMouse?: boolean; mouseInfluence?: number; cursorShadow?: boolean; noiseAmount?: number; distortion?: number;
  intro?: boolean; opacity?: number; className?: string; style?: CSSProperties;
};

const sm = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x * x * x * (x * (x * 6 - 15) + 10); };

/** Rayos de luz volumétricos que nacen de un borde y se abren en abanico, con bruma y sombra del cursor. */
export function LightRays({
  raysOrigin = "top-center", raysColor, raysSpeed = 1, lightSpread = 0.5, rayLength = 3, rayDensity = 1, tilt = 0, raySharpness = 0.35, glow = 0.6,
  haze = 0.25, atmosphere = 1, intensity = 1, pulsating = false, fadeDistance = 1, saturation = 1, followMouse = true, mouseInfluence = 0.1,
  cursorShadow = true, noiseAmount = 0, distortion = 0, intro = true, opacity = 1, className, style,
}: LightRaysProps) {
  const init = (c: ShaderCtx): ShaderFrame => {
    const { gl, u } = c, o = ORIGINS[raysOrigin] || ORIGINS["top-center"];
    const W = c.w / c.dpr, H = c.h / c.dpr, tl = (Math.max(-90, Math.min(90, tilt)) * Math.PI) / 180;
    const col = raysColor ? hex(raysColor) : (c.col.a.map((v) => v * 0.35 + 0.65) as [number, number, number]);
    const sx = o.anchor[0] * W, sy = o.anchor[1] * H;
    let ax = 0.5, ay = 0.5, sxp = 0.5, syp = 0.5, pres = 0;
    return (t, dt) => {
      const time = t * raysSpeed, op = intro && !c.calm ? Math.min(1, t / 1.8) : 1, ease = 1 - Math.pow(1 - op, 3);
      const mx = c.mouse.x, my = 1 - c.mouse.y;
      ax += ((followMouse ? mx : 0.5) - ax) * (1 - Math.exp(-dt / 0.2)); ay += ((followMouse ? my : 0.5) - ay) * (1 - Math.exp(-dt / 0.2));
      sxp += (mx - sxp) * (1 - Math.exp(-dt / 0.08)); syp += (my - syp) * (1 - Math.exp(-dt / 0.08));
      pres += (((c.mouse.on && cursorShadow) ? 1 : 0) - pres) * (1 - Math.exp(-dt / 0.3));
      let dx = o.dir[0] * Math.cos(tl) - o.dir[1] * Math.sin(tl), dy = o.dir[0] * Math.sin(tl) + o.dir[1] * Math.cos(tl);
      if (followMouse && mouseInfluence > 0) {
        const vx = ax * W - sx, vy = ay * H - sy, l = Math.hypot(vx, vy) || 1;
        const bx = dx + (vx / l - dx) * mouseInfluence, by = dy + (vy / l - dy) * mouseInfluence, bl = Math.hypot(bx, by) || 1; dx = bx / bl; dy = by / bl;
      }
      gl.uniform2f(u("uResolution"), c.w, c.h); gl.uniform1f(u("uScale"), c.dpr); gl.uniform1f(u("uTime"), time);
      gl.uniform2f(u("uSource"), sx, sy); gl.uniform2f(u("uAim"), dx, dy); gl.uniform1f(u("uReach"), Math.max(W, H));
      gl.uniform3f(u("uColor"), col[0], col[1], col[2]); gl.uniform1f(u("uSpread"), Math.max(0.001, lightSpread)); gl.uniform1f(u("uLength"), Math.max(0.01, rayLength));
      gl.uniform1f(u("uFade"), Math.max(0.01, fadeDistance)); gl.uniform1f(u("uSaturation"), saturation); gl.uniform1f(u("uPulsating"), pulsating ? 1 : 0);
      gl.uniform1f(u("uNoise"), noiseAmount); gl.uniform1f(u("uDistortion"), distortion); gl.uniform1f(u("uDensity"), Math.min(6, Math.max(0.1, rayDensity)));
      gl.uniform1f(u("uSharpness"), raySharpness); gl.uniform1f(u("uGlow"), glow); gl.uniform1f(u("uHaze"), haze); gl.uniform1f(u("uAtmosphere"), atmosphere);
      gl.uniform1f(u("uIntensity"), intensity); gl.uniform4f(u("uShadow"), sxp * W, syp * H, pres, 16);
      gl.uniform2f(u("uIntro"), ease * 2.6, sm(op / 0.5)); gl.uniform1f(u("uOpacity"), opacity);
    };
  };
  return <Shader frag={FRAG} init={init} className={className} style={style} />;
}
