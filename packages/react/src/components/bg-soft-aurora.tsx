import type { CSSProperties } from "react";
import { Shader, hex } from "./shader";

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec2 uResolution;
uniform float uFlow;
uniform float uHue;
uniform float uScale;
uniform float uBrightness;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform float uNoiseFreq;
uniform float uNoiseAmp;
uniform float uBandHeight;
uniform float uBandSpread;
uniform float uOctaveDecay;
uniform float uLayerOffset;
uniform vec2 uShift;
uniform vec4 uCursor;
uniform float uSpectrum;
uniform float uTilt;
uniform vec3 uIntro;
out vec4 fragColor;

#define TAU 6.28318

vec3 gradientHash(vec3 p) {
  p = vec3(
    dot(p, vec3(127.1, 311.7, 234.6)),
    dot(p, vec3(269.5, 183.3, 198.3)),
    dot(p, vec3(169.5, 283.3, 156.9))
  );
  vec3 h = fract(sin(p) * 43758.5453123);
  float phi = acos(2.0 * h.x - 1.0);
  float theta = TAU * h.y;
  return vec3(cos(theta) * sin(phi), sin(theta) * cos(phi), cos(phi));
}

float quinticSmooth(float t) {
  float t2 = t * t;
  float t3 = t * t2;
  return 6.0 * t3 * t2 - 15.0 * t2 * t2 + 10.0 * t3;
}

vec3 cosineGradient(float t, vec3 a, vec3 b, vec3 c, vec3 d) {
  return a + b * cos(TAU * (c * t + d));
}

float perlin3D(float amplitude, float frequency, float px, float py, float pz) {
  float x = px * frequency;
  float y = py * frequency;

  float fx = floor(x);
  float fy = floor(y);
  float fz = floor(pz);
  float cx = ceil(x);
  float cy = ceil(y);
  float cz = ceil(pz);

  vec3 g000 = gradientHash(vec3(fx, fy, fz));
  vec3 g100 = gradientHash(vec3(cx, fy, fz));
  vec3 g010 = gradientHash(vec3(fx, cy, fz));
  vec3 g110 = gradientHash(vec3(cx, cy, fz));
  vec3 g001 = gradientHash(vec3(fx, fy, cz));
  vec3 g101 = gradientHash(vec3(cx, fy, cz));
  vec3 g011 = gradientHash(vec3(fx, cy, cz));
  vec3 g111 = gradientHash(vec3(cx, cy, cz));

  float d000 = dot(g000, vec3(x - fx, y - fy, pz - fz));
  float d100 = dot(g100, vec3(x - cx, y - fy, pz - fz));
  float d010 = dot(g010, vec3(x - fx, y - cy, pz - fz));
  float d110 = dot(g110, vec3(x - cx, y - cy, pz - fz));
  float d001 = dot(g001, vec3(x - fx, y - fy, pz - cz));
  float d101 = dot(g101, vec3(x - cx, y - fy, pz - cz));
  float d011 = dot(g011, vec3(x - fx, y - cy, pz - cz));
  float d111 = dot(g111, vec3(x - cx, y - cy, pz - cz));

  float sx = quinticSmooth(x - fx);
  float sy = quinticSmooth(y - fy);
  float sz = quinticSmooth(pz - fz);

  float lx00 = mix(d000, d100, sx);
  float lx10 = mix(d010, d110, sx);
  float lx01 = mix(d001, d101, sx);
  float lx11 = mix(d011, d111, sx);

  float ly0 = mix(lx00, lx10, sy);
  float ly1 = mix(lx01, lx11, sy);

  return amplitude * mix(ly0, ly1, sz);
}

float auroraGlow(float t, vec2 uv, float bend) {
  float noiseVal = 0.0;
  float freq = uNoiseFreq;
  float amp = uNoiseAmp;
  vec2 samplePos = uv * uScale;

  for (float i = 0.0; i < 3.0; i += 1.0) {
    noiseVal += perlin3D(amp, freq, samplePos.x, samplePos.y, t);
    amp *= uOctaveDecay;
    freq *= 2.0;
  }

  float yBand = uv.y * 10.0 - (uBandHeight + bend) * 10.0;
  return 0.3 * max(exp(uBandSpread * (1.0 - 1.1 * uIntro.y * abs(noiseVal * uIntro.z + yBand))), 0.0);
}

vec2 turn(vec2 p, vec2 center) {
  float c = cos(uTilt);
  float s = sin(uTilt);
  vec2 d = p - center;
  return center + vec2(c * d.x - s * d.y, s * d.x + c * d.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  vec2 center = vec2(0.5 * uResolution.x / uResolution.y, 0.5);
  vec2 screen = turn(gl_FragCoord.xy / uResolution.y, center);
  vec2 cursor = turn(uCursor.xy, center);
  vec2 field = screen + uShift;
  float t = 0.4 * uFlow;

  float reach = exp(-pow((screen.x - cursor.x) / 0.32, 2.0)) * uCursor.z;
  float gap = cursor.y + uShift.y - uBandHeight;
  float near = exp(-gap * gap / 0.16);
  float bend = reach * gap * near * 0.55;

  float boost = (1.0 + reach * near * 0.25) * uIntro.x;

  float glow1 = auroraGlow(t, field, bend) * boost;
  float glow2 = auroraGlow(t + uLayerOffset, field, bend) * boost;
  vec3 gradient1 = mix(vec3(1.0), cosineGradient(uv.x + uHue * 0.2, vec3(0.5), vec3(0.5), vec3(1.0), vec3(0.3, 0.20, 0.20)), uSpectrum);
  vec3 gradient2 = mix(vec3(1.0), cosineGradient(uv.x + uHue * 0.1, vec3(0.5), vec3(0.5), vec3(2.0, 1.0, 0.0), vec3(0.5, 0.20, 0.25)), uSpectrum);

  vec3 col = 0.99 * glow1 * gradient1 * uColor1;
  col += 0.99 * glow2 * gradient2 * uColor2;
  col *= uBrightness;

  float alpha = clamp(length(col), 0.0, 1.0);
  vec3 color = clamp(col, 0.0, 1.0);
  fragColor = vec4(alpha > 0.0001 ? clamp(color, 0.0, alpha) / alpha : vec3(0.0), alpha);
}`;

const smoother = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };

/** Aurora suave: bandas de ruido Perlin 3D teñidas con un espectro cosenoidal y los colores del tema. */
export function SoftAurora({ speed = 0.6, scale = 1.5, brightness = 1, color1, color2, noiseFrequency = 2.5, noiseAmplitude = 1, bandHeight = 0.5, bandSpread = 1, octaveDecay = 0.1, layerOffset = 0, colorSpeed = 1, spectrum = 0.6, tilt = 0, mouseInteraction = true, mouseInfluence = 0.25, intro = true, className, style }: {
  speed?: number; scale?: number; brightness?: number; color1?: string; color2?: string; noiseFrequency?: number; noiseAmplitude?: number; bandHeight?: number; bandSpread?: number;
  octaveDecay?: number; layerOffset?: number; colorSpeed?: number; spectrum?: number; tilt?: number; mouseInteraction?: boolean; mouseInfluence?: number; intro?: boolean; className?: string; style?: CSSProperties;
}) {
  // ponytail: sin pulsos de clic (el núcleo no expone clics); media resolución, el efecto es muy suave
  return <Shader frag={FRAG} dpr={1} className={className} style={style} init={(c) => {
    const { gl, u } = c;
    gl.disable(gl.BLEND);
    const c1 = color1 ? hex(color1) : c.col.a, c2 = color2 ? hex(color2) : c.col.b;
    gl.uniform2f(u("uResolution"), c.w, c.h);
    gl.uniform1f(u("uScale"), scale); gl.uniform1f(u("uBrightness"), brightness);
    gl.uniform3fv(u("uColor1"), c1); gl.uniform3fv(u("uColor2"), c2);
    gl.uniform1f(u("uNoiseFreq"), noiseFrequency); gl.uniform1f(u("uNoiseAmp"), noiseAmplitude);
    gl.uniform1f(u("uBandHeight"), bandHeight); gl.uniform1f(u("uBandSpread"), bandSpread);
    gl.uniform1f(u("uOctaveDecay"), octaveDecay); gl.uniform1f(u("uLayerOffset"), layerOffset);
    gl.uniform1f(u("uSpectrum"), spectrum); gl.uniform1f(u("uTilt"), tilt * Math.PI / 180);
    let mx = 0.5, my = 0.5, pres = 0;
    return (t, dt) => {
      const m = c.mouse, on = mouseInteraction && m.on, aspect = c.w / c.h, f = 1 - Math.exp(-dt / 0.325);
      mx += ((on ? m.x : 0.5) - mx) * f; my += ((on ? m.y : 0.5) - my) * f;
      pres += ((on ? 1 : 0) - pres) * (1 - Math.exp(-dt / (on ? 0.45 : 0.8)));
      const o = intro ? Math.min(1, t / 2) : 1, e = 1 - Math.pow(1 - o, 3);
      gl.uniform1f(u("uFlow"), t * speed); gl.uniform1f(u("uHue"), t * speed * colorSpeed);
      gl.uniform2f(u("uShift"), (mx - 0.5) * mouseInfluence, (my - 0.5) * mouseInfluence);
      gl.uniform4f(u("uCursor"), mx * aspect, my, Math.min(1, mouseInfluence * 4) * pres, 0);
      gl.uniform3f(u("uIntro"), smoother(o / 0.7), 1 + 3 * (1 - e) * (1 - e), 0.25 + 0.75 * e);
    };
  }} />;
}
