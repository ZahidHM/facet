import { useEffect, useRef, type CSSProperties } from "react";
import { Shader, hex, type Rgb } from "./shader";

const MAX_CLICKS = 8;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uView;
uniform float uTime;
uniform float uPixel;
uniform float uShape;
uniform float uDensity;
uniform float uScale;
uniform float uEdge;
uniform float uSpeed;
uniform float uRipple;
uniform float uThick;
uniform vec3 uA;
uniform vec3 uB;
uniform vec4 uPointer;
uniform vec4 uClick[${MAX_CLICKS}];
uniform float uPresence;
out vec4 outColor;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
float bayer4(vec2 c) {
  vec2 q = mod(c, 4.0);
  int x = int(q.x), y = int(q.y);
  int v[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  return (float(v[y * 4 + x]) + 0.5) / 16.0;
}

void main() {
  vec2 fc = gl_FragCoord.xy;
  vec2 cell = floor(fc / uPixel);
  vec2 centre = (cell + 0.5) * uPixel;
  vec2 loc = fract(fc / uPixel) - 0.5;
  // campo base: ruido que fluye lentamente
  vec2 q = cell * uScale * 0.06;
  float f = fbm(q + vec2(uTime * 0.12 * uSpeed, -uTime * 0.07 * uSpeed));
  f += (fbm(q * 2.0 - uTime * 0.05 * uSpeed) - 0.5) * 0.35;
  // puntero: mancha que hincha los píxeles cercanos
  vec2 dm = (centre - uPointer.xy) / uView.y;
  f += uPointer.z * 0.55 * exp(-dot(dm, dm) * 40.0);
  // ondas de los clics: anillo que se expande y se desvanece
  float ring = 0.0;
  for (int i = 0; i < ${MAX_CLICKS}; i++) {
    vec4 k = uClick[i];
    if (k.w < 0.0) continue;
    float r = k.w * uRipple * uView.y;
    float d = length(centre - k.xy);
    float w = uThick * uView.y;
    ring += exp(-pow((d - r) / w, 2.0)) * exp(-k.w * 1.1);
  }
  f += ring * 0.9;
  float thr = 1.0 - uDensity;
  float v = f + (bayer4(cell) - 0.5) * 0.22;
  float size = clamp((v - thr) * 3.2 + 0.2, 0.0, 1.0);
  if (v < thr) size = 0.0;
  float s = 0.18 + 0.34 * size;
  float m;
  if (uShape < 0.5) m = max(abs(loc.x), abs(loc.y)) - s;
  else if (uShape < 1.5) m = length(loc) - s * 1.12;
  else if (uShape < 2.5) m = max(abs(loc.x) * 0.866 + (loc.y + 0.12) * 0.5, -(loc.y + 0.12) - s * 0.2) - s * 0.9;
  else m = abs(loc.x) + abs(loc.y) - s * 1.35;
  float a = (1.0 - smoothstep(-0.04, 0.04, m)) * step(0.001, size);
  vec2 uv = fc / uView;
  float fade = 1.0 - uEdge * pow(length((uv - 0.5) * vec2(1.0, 1.15)) * 1.35, 3.0);
  vec3 col = mix(uA, uB, clamp(f * 1.15 - 0.15 + ring * 0.4, 0.0, 1.0));
  outColor = vec4(col, a * clamp(fade, 0.0, 1.0) * (0.55 + 0.45 * size) * uPresence);
}`;

const SHAPES = { square: 0, circle: 1, triangle: 2, diamond: 3 } as const;

/** Pixel Blast: campo de píxeles (cuadrados, círculos, triángulos o rombos) que ondula, se hincha bajo el puntero y lanza ondas al hacer clic. */
export function PixelBlast({ variant = "square", pixelSize = 5, colors, density = 0.5, scale = 1, speed = 1, edgeFade = 0.5, rippleSpeed = 0.5, rippleThickness = 0.08, clickRipples = true, mouseInteraction = true, className, style }: {
  variant?: keyof typeof SHAPES; pixelSize?: number; colors?: string[]; density?: number; scale?: number; speed?: number; edgeFade?: number;
  rippleSpeed?: number; rippleThickness?: number; clickRipples?: boolean; mouseInteraction?: boolean; className?: string; style?: CSSProperties;
}) {
  const clicks = useRef<{ x: number; y: number; t: number | null }[]>([]);
  const host = useRef<Element | null>(null), off = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => off.current?.(), []);
  return <Shader frag={FRAG} className={className} style={style} init={(c) => {
    const { gl, u } = c;
    const cv = gl.canvas as HTMLCanvasElement, par = cv.parentElement;
    if (par && host.current !== par && clickRipples) {
      off.current?.(); host.current = par;
      const dn = (e: Event) => {
        const p = e as PointerEvent, r = par.getBoundingClientRect(), k = c.w / r.width;
        clicks.current = [...clicks.current.slice(-(MAX_CLICKS - 1)), { x: (p.clientX - r.left) * k, y: (r.bottom - p.clientY) * k, t: null }];
      };
      par.addEventListener("pointerdown", dn); off.current = () => par.removeEventListener("pointerdown", dn);
    }
    const A: Rgb = colors?.[0] ? hex(colors[0]) : c.col.a, B: Rgb = colors?.[1] ? hex(colors[1]) : colors?.[0] ? hex(colors[0]) : c.col.b;
    gl.uniform2f(u("uView"), c.w, c.h); gl.uniform1f(u("uPixel"), Math.max(2, pixelSize * c.dpr)); gl.uniform1f(u("uShape"), SHAPES[variant] ?? 0);
    gl.uniform1f(u("uDensity"), Math.min(0.95, Math.max(0.05, density))); gl.uniform1f(u("uScale"), scale / c.dpr); gl.uniform1f(u("uEdge"), edgeFade);
    gl.uniform1f(u("uSpeed"), speed); gl.uniform1f(u("uRipple"), rippleSpeed); gl.uniform1f(u("uThick"), rippleThickness);
    gl.uniform3fv(u("uA"), A); gl.uniform3fv(u("uB"), B);
    const arr = new Float32Array(MAX_CLICKS * 4);
    let eng = 0;
    return (t, dt) => {
      eng += (((mouseInteraction && c.mouse.on) ? 1 : 0) - eng) * (1 - Math.exp(-dt * 5));
      clicks.current = clicks.current.filter((k) => k.t === null || t - k.t < 4);
      arr.fill(-1);
      clicks.current.forEach((k, i) => { k.t ??= t; arr.set([k.x, k.y, 0, t - k.t], i * 4); });
      gl.uniform4fv(u("uClick"), arr);
      gl.uniform1f(u("uTime"), t + 5);
      gl.uniform4f(u("uPointer"), c.mouse.x * c.w, c.mouse.y * c.h, eng, 0);
      gl.uniform1f(u("uPresence"), c.calm ? 1 : Math.min(1, t / 1));
    };
  }} />;
}
