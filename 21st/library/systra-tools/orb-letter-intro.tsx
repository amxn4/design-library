import { Fragment, useEffect, useId, useRef, useState } from "react";
import { useReducedMotion, useScroll } from "framer-motion";
import { ArrowRight } from "lucide-react";
import {
  Camera,
  DataTexture,
  HalfFloatType,
  LinearFilter,
  LinearSRGBColorSpace,
  Matrix3,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  WebGLRenderer,
  type Texture,
} from "three";

/* Scroll hero: a WebGL orb grows, then the headline rises in over it,
   CSS gradient fallback. The orb runs a small stable fluids solver in its
   screen disc; the cursor drags it and the colour pattern is advected by it.
   Letters are real text, warped near the pointer by an SVG filter.
   Needs: npm i three framer-motion lucide-react */

const PAGE = "#ecebe8";
const INK = "#161615";
const MUTED = "#5d5c58";
const DISPLAY = '"Archivo", ui-sans-serif, system-ui, sans-serif';
const MONO = '"IBM Plex Mono", ui-monospace, SFMono-Regular, monospace';

const COPY = {
  brand: "Orrin",
  links: ["Work", "Studio"],
  contact: "Contact",
  headline: "A quieter way to launch",
  body: "We plan, design and ship first releases for small product teams. Twelve weeks, one team, no handoffs.",
  cta: "See selected work",
  hint: "Scroll",
};

const WORDS = COPY.headline.toUpperCase().split(" ");

// Max displacement as a share of letter height. Higher tears the strokes.
const LIQUID_DEPTH = 0.55;

// Composited over black in the filter: white = full warp, black = none.
const LIQUID_MASK = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
    '<defs><radialGradient id="m">' +
    '<stop offset="0" stop-color="#fff"/>' +
    '<stop offset="0.3" stop-color="#fff" stop-opacity="0.85"/>' +
    '<stop offset="0.62" stop-color="#fff" stop-opacity="0.35"/>' +
    '<stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
    "</radialGradient></defs>" +
    '<circle cx="50" cy="50" r="50" fill="url(#m)"/></svg>',
)}`;

/* ---------- orb shaders ---------- */

const NOISE = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

// Half width of the fluid grid in orb radii, so the flow reaches past the rim.
const SPAN = 1.5;
const SIM = 128;
const JACOBI = 18;

const COMMON = /* glsl */ `
const float SPAN = ${SPAN.toFixed(2)};
`;

const SWELL = /* glsl */ `
uniform float uTime;
// Two low octaves only, higher ones produce spikes.
float swell(vec3 n) {
  return snoise(n * 0.9 + vec3(0.0, uTime * 0.1, uTime * 0.06));
}
`;

const VERTEX = /* glsl */ `
uniform float uAmp;
uniform sampler2D uFlow;
uniform vec2 uCenter;
uniform float uScale;
uniform float uPull;
varying vec3 vNormal;
varying vec3 vWorld;
varying vec2 vDisc;
${COMMON}
${NOISE}
${SWELL}
float field(vec3 n) {
  return swell(n) * 0.82 + snoise(n * 1.7 + vec3(uTime * 0.08, 0.0, -uTime * 0.05)) * 0.18;
}
void main() {
  vec3 n = normalize(position);
  vec3 helper = abs(n.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 t = normalize(cross(n, helper));
  vec3 b = normalize(cross(n, t));
  float e = 0.012;
  vec3 n1 = normalize(n + t * e);
  vec3 n2 = normalize(n + b * e);
  float f0 = field(n);
  vec3 p0 = n * (1.0 + uAmp * f0);
  vec3 p1 = n1 * (1.0 + uAmp * field(n1));
  vec3 p2 = n2 * (1.0 + uAmp * field(n2));
  // Normal from displaced neighbours, otherwise lighting ignores the swell.
  vec3 dn = normalize(cross(p1 - p0, p2 - p0));
  if (dot(dn, n) < 0.0) dn = -dn;
  vec4 world = modelMatrix * vec4(p0, 1.0);
  vec2 q = (world.xy - uCenter) / uScale;
  vDisc = q;
  vec2 fuv = q / (2.0 * SPAN) + 0.5;
  // Wide average, a single tap creases the outline where a stroke ends.
  const float o = 0.035;
  vec4 flow = (texture2D(uFlow, fuv) * 2.0
    + texture2D(uFlow, fuv + vec2(o, 0.0)) + texture2D(uFlow, fuv - vec2(o, 0.0))
    + texture2D(uFlow, fuv + vec2(0.0, o)) + texture2D(uFlow, fuv - vec2(0.0, o))) / 6.0;
  // flow.xy points back to where the material came from, so the surface
  // moves the other way. Stirred areas swell a little.
  world.xy += (q * flow.z * 0.05 - flow.xy * uPull) * uScale;
  vWorld = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * dn);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const FRAGMENT = /* glsl */ `
uniform vec3 uLight;
uniform vec3 uPage;
uniform float uShift;
uniform sampler2D uFlow;
uniform mat3 uToObject;
varying vec3 vNormal;
varying vec3 vWorld;
varying vec2 vDisc;
${COMMON}
${NOISE}
${SWELL}

// Closed warm ramp instead of a full spectrum, never reaches green or blue.
vec3 film(float s) {
  s = fract(s) * 5.0;
  vec3 c0 = vec3(0.985, 0.965, 0.945);
  vec3 c1 = vec3(1.000, 0.835, 0.430);
  vec3 c2 = vec3(1.000, 0.640, 0.400);
  vec3 c3 = vec3(0.985, 0.520, 0.585);
  vec3 c4 = vec3(0.995, 0.760, 0.700);
  float f = fract(s);
  f = f * f * (3.0 - 2.0 * f);
  if (s < 1.0) return mix(c0, c1, f);
  if (s < 2.0) return mix(c1, c2, f);
  if (s < 3.0) return mix(c2, c3, f);
  if (s < 4.0) return mix(c3, c4, f);
  return mix(c4, c0, f);
}

// Front hemisphere point under a disc position, clamped inside the rim.
vec3 cap(vec2 q) {
  float l = length(q);
  if (l > 0.995) q *= 0.995 / l;
  return vec3(q, sqrt(max(0.0, 1.0 - dot(q, q))));
}

void main() {
  vec4 flow = texture2D(uFlow, vDisc / (2.0 * SPAN) + 0.5);
  float stir = clamp(flow.z, 0.0, 1.0);
  // Colour and highlights are read where the flow carried this point from,
  // so rim colour gets dragged across the face.
  vec3 home = cap(vDisc + flow.xy);
  vec3 N = normalize(vNormal);
  vec3 Nc = normalize(N + home - cap(vDisc));
  vec3 V = normalize(cameraPosition - vWorld);
  float edge = 1.0 - clamp(dot(N, V), 0.0, 1.0);
  float edgeC = 1.0 - clamp(dot(Nc, V), 0.0, 1.0);

  vec3 L = normalize(uLight);
  vec3 L2 = normalize(vec3(-0.7, -0.45, 0.55));
  float wrap = dot(Nc, L) * 0.5 + 0.5;

  vec3 source = uToObject * home;
  float thickness = swell(source) * 0.35 + edgeC * 0.95
    + dot(Nc, vec3(0.25, 0.55, 0.2)) * 0.18 + uTime * 0.012 + uShift + stir * 0.3;
  // Finer bands only where stirred, the base pattern is too wide to show
  // the swirl on its own.
  if (stir > 0.01) thickness += snoise(source * 2.6 + vec3(0.0, uTime * 0.05, 0.0)) * stir * 0.28;
  // Channels sampled slightly apart along the smear, max a third of one ramp
  // step so the fringe stays inside the warm range.
  float spread = min(0.065, length(flow.xy) * 0.1 + stir * 0.035);
  vec3 tint = vec3(
    film(thickness - spread).r,
    film(thickness).g,
    film(thickness + spread).b
  );

  vec3 pearl = vec3(0.958, 0.947, 0.938) * (0.82 + 0.18 * wrap);
  // Tint at the rim, the shaded half and wherever the flow is stirred.
  float amount = smoothstep(0.05, 0.8, edgeC) * 0.9 + (1.0 - wrap) * 0.35 + stir * 0.7;
  vec3 col = mix(pearl, tint * (0.9 + 0.1 * wrap), clamp(amount, 0.0, 0.92));

  col *= 0.93 + 0.07 * smoothstep(-1.0, 0.6, Nc.y);

  vec3 H = normalize(L + V);
  float nh = max(dot(Nc, H), 0.0);
  float spec = pow(nh, 90.0) * 0.75 + pow(nh, 12.0) * 0.16;
  float spec2 = pow(max(dot(Nc, normalize(L2 + V)), 0.0), 26.0) * 0.18;
  col += vec3(spec) + vec3(1.0, 0.86, 0.78) * spec2;

  // Blend the rim into the page colour to avoid a cut-out edge.
  float rim = smoothstep(0.82, 1.0, edge);
  col = mix(col, uPage, rim * 0.28);

  gl_FragColor = vec4(min(col, vec3(1.0)), 1.0);
}
`;

/* ---------- fluid passes, all on a SIM x SIM grid in disc space ---------- */

const SIM_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const SPLAT = /* glsl */ `
uniform sampler2D uSrc;
uniform vec2 uA;
uniform vec2 uB;
uniform vec2 uVel;
uniform float uRadius;
uniform float uMix;
uniform float uEnergy;
varying vec2 vUv;
void main() {
  vec2 p = (vUv - 0.5) * 2.0 * SPAN;
  vec2 ab = uB - uA;
  float t = clamp(dot(p - uA, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
  vec2 off = p - uA - ab * t;
  float g = exp(-dot(off, off) / (uRadius * uRadius));
  vec4 c = texture2D(uSrc, vUv);
  // Liquid under the pointer takes its velocity, adding force instead
  // would keep accelerating on slow drags.
  c.xy = mix(c.xy, uVel, g * uMix);
  c.z = min(1.2, c.z + uEnergy * g);
  gl_FragColor = c;
}
`;

const CURL = /* glsl */ `
uniform sampler2D uVel;
uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  float l = texture2D(uVel, vUv - vec2(uTexel.x, 0.0)).y;
  float r = texture2D(uVel, vUv + vec2(uTexel.x, 0.0)).y;
  float b = texture2D(uVel, vUv - vec2(0.0, uTexel.y)).x;
  float t = texture2D(uVel, vUv + vec2(0.0, uTexel.y)).x;
  gl_FragColor = vec4(0.5 * (r - l - t + b), 0.0, 0.0, 1.0);
}
`;

const VORTICITY = /* glsl */ `
uniform sampler2D uVel;
uniform sampler2D uCurl;
uniform vec2 uTexel;
uniform float uDt;
uniform float uSwirl;
varying vec2 vUv;
void main() {
  float l = abs(texture2D(uCurl, vUv - vec2(uTexel.x, 0.0)).x);
  float r = abs(texture2D(uCurl, vUv + vec2(uTexel.x, 0.0)).x);
  float b = abs(texture2D(uCurl, vUv - vec2(0.0, uTexel.y)).x);
  float t = abs(texture2D(uCurl, vUv + vec2(0.0, uTexel.y)).x);
  float c = texture2D(uCurl, vUv).x;
  vec2 force = vec2(t - b, l - r);
  force *= uSwirl * c / (length(force) + 1e-4);
  vec2 v = texture2D(uVel, vUv).xy + force * uDt;
  gl_FragColor = vec4(clamp(v, -8.0, 8.0), 0.0, 1.0);
}
`;

const DIVERGENCE = /* glsl */ `
uniform sampler2D uVel;
uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  float l = texture2D(uVel, vUv - vec2(uTexel.x, 0.0)).x;
  float r = texture2D(uVel, vUv + vec2(uTexel.x, 0.0)).x;
  float b = texture2D(uVel, vUv - vec2(0.0, uTexel.y)).y;
  float t = texture2D(uVel, vUv + vec2(0.0, uTexel.y)).y;
  gl_FragColor = vec4(0.5 * (r - l + t - b), 0.0, 0.0, 1.0);
}
`;

const PRESSURE = /* glsl */ `
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  float l = texture2D(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float r = texture2D(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float b = texture2D(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float t = texture2D(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  float d = texture2D(uDivergence, vUv).x;
  gl_FragColor = vec4((l + r + b + t - d) * 0.25, 0.0, 0.0, 1.0);
}
`;

const GRADIENT = /* glsl */ `
uniform sampler2D uVel;
uniform sampler2D uPressure;
uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  float l = texture2D(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float r = texture2D(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float b = texture2D(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float t = texture2D(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  vec2 v = texture2D(uVel, vUv).xy - 0.5 * vec2(r - l, t - b);
  gl_FragColor = vec4(v, 0.0, 1.0);
}
`;

const ADVECT_VELOCITY = /* glsl */ `
uniform sampler2D uVel;
uniform float uDt;
uniform float uKeep;
varying vec2 vUv;
void main() {
  vec2 v = texture2D(uVel, vUv).xy;
  vec2 moved = texture2D(uVel, vUv - v * uDt / (2.0 * SPAN)).xy * uKeep;
  // Fade out at the grid border, clamped edge texels would feed back.
  vec2 e = smoothstep(0.0, 0.1, vUv) * smoothstep(0.0, 0.1, 1.0 - vUv);
  gl_FragColor = vec4(moved * e.x * e.y, 0.0, 1.0);
}
`;

// xy: offset back to the source point, z: stir amount.
const ADVECT_FLOW = /* glsl */ `
uniform sampler2D uVel;
uniform sampler2D uFlow;
uniform float uDt;
uniform float uRelax;
uniform float uFade;
varying vec2 vUv;
void main() {
  vec2 v = texture2D(uVel, vUv).xy;
  vec4 f = texture2D(uFlow, vUv - v * uDt / (2.0 * SPAN));
  vec2 d = (f.xy - v * uDt) * uRelax;
  float l = length(d);
  // Past this the source point lands outside the orb and the smear tears.
  if (l > 0.7) d *= 0.7 / l;
  vec2 e = smoothstep(0.0, 0.1, vUv) * smoothstep(0.0, 0.1, 1.0 - vUv);
  gl_FragColor = vec4(d * e.x * e.y, f.z * uFade, 1.0);
}
`;

// Pointer segment of one frame, in orb radii, y up.
type Stroke = {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  vx: number;
  vy: number;
  radius: number;
  energy: number;
};

type Orb = {
  layout: (w: number, h: number) => void;
  step: (dt: number, stroke: Stroke | null) => void;
  draw: (
    time: number,
    cx: number,
    cy: number,
    radiusPx: number,
    tiltX: number,
    tiltY: number,
  ) => void;
  dispose: () => void;
};

const hexToVec = (hex: string) => {
  const v = parseInt(hex.slice(1), 16);
  return new Vector3(((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255);
};

function createOrb(canvas: HTMLCanvasElement): Orb | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  // Narrow FOV, less perspective distortion off-centre.
  const camera = new PerspectiveCamera(18, 1, 1, 60);
  camera.position.set(0, 0, 20);
  camera.lookAt(0, 0, 0);

  // Zero texture keeps the orb shader valid when float targets are missing.
  const blank = new DataTexture(new Uint8Array(4), 1, 1);
  blank.needsUpdate = true;

  // Dense mesh so the silhouette stays smooth at 600 px and DPR 2.
  const geometry = new SphereGeometry(1, 256, 192);
  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uAmp: { value: 0.06 },
      uLight: { value: new Vector3(0.55, 0.75, 0.6) },
      uPage: { value: hexToVec(PAGE) },
      uShift: { value: 0 },
      uFlow: { value: blank as Texture },
      uCenter: { value: new Vector2() },
      uScale: { value: 1 },
      uPull: { value: 0.3 },
      uToObject: { value: new Matrix3() },
    },
  });
  const mesh = new Mesh(geometry, material);
  const scene = new Scene();
  scene.add(mesh);
  const rotation = new Matrix4();

  // Half float render targets: core in WebGL2 only with this extension.
  const canFlow =
    renderer.extensions.has("EXT_color_buffer_float") ||
    renderer.extensions.has("EXT_color_buffer_half_float");

  const target = () =>
    new WebGLRenderTarget(SIM, SIM, {
      type: HalfFloatType,
      format: RGBAFormat,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      depthBuffer: false,
    });
  const pair = () => {
    const p = { read: target(), write: target() };
    return {
      p,
      swap() {
        [p.read, p.write] = [p.write, p.read];
      },
    };
  };
  const velocity = canFlow ? pair() : null;
  const flow = canFlow ? pair() : null;
  const pressure = canFlow ? pair() : null;
  const curl = canFlow ? target() : null;
  const divergence = canFlow ? target() : null;

  const texel = new Vector2(1 / SIM, 1 / SIM);
  const sim = (fragment: string, uniforms: Record<string, { value: unknown }>) =>
    new ShaderMaterial({
      vertexShader: SIM_VERTEX,
      fragmentShader: COMMON + fragment,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });
  const splat = sim(SPLAT, {
    uSrc: { value: null },
    uA: { value: new Vector2() },
    uB: { value: new Vector2() },
    uVel: { value: new Vector2() },
    uRadius: { value: 0.2 },
    uMix: { value: 0 },
    uEnergy: { value: 0 },
  });
  const curlPass = sim(CURL, { uVel: { value: null }, uTexel: { value: texel } });
  const vorticity = sim(VORTICITY, {
    uVel: { value: null },
    uCurl: { value: null },
    uTexel: { value: texel },
    uDt: { value: 0 },
    uSwirl: { value: 9 },
  });
  const divergencePass = sim(DIVERGENCE, { uVel: { value: null }, uTexel: { value: texel } });
  const pressurePass = sim(PRESSURE, {
    uPressure: { value: null },
    uDivergence: { value: null },
    uTexel: { value: texel },
  });
  const gradient = sim(GRADIENT, {
    uVel: { value: null },
    uPressure: { value: null },
    uTexel: { value: texel },
  });
  const advectVelocity = sim(ADVECT_VELOCITY, {
    uVel: { value: null },
    uDt: { value: 0 },
    uKeep: { value: 1 },
  });
  const advectFlow = sim(ADVECT_FLOW, {
    uVel: { value: null },
    uFlow: { value: null },
    uDt: { value: 0 },
    uRelax: { value: 1 },
    uFade: { value: 1 },
  });
  const passes = [
    splat,
    curlPass,
    vorticity,
    divergencePass,
    pressurePass,
    gradient,
    advectVelocity,
    advectFlow,
  ];

  const quad = new Mesh(new PlaneGeometry(2, 2), splat);
  quad.frustumCulled = false;
  const simScene = new Scene();
  simScene.add(quad);
  const simCamera = new Camera();

  const run = (pass: ShaderMaterial, out: WebGLRenderTarget) => {
    quad.material = pass;
    renderer.setRenderTarget(out);
    renderer.render(simScene, simCamera);
  };
  const clearAll = () => {
    if (!velocity || !flow || !pressure || !curl || !divergence) return;
    for (const t of [
      velocity.p.read,
      velocity.p.write,
      flow.p.read,
      flow.p.write,
      pressure.p.read,
      pressure.p.write,
      curl,
      divergence,
    ]) {
      renderer.setRenderTarget(t);
      renderer.clear();
    }
    renderer.setRenderTarget(null);
  };
  clearAll();
  if (flow) material.uniforms.uFlow.value = flow.p.read.texture;

  let width = 1;
  let height = 1;
  let gone = false;
  // Seconds since the last stroke, the solver sleeps once the flow is flat.
  let idle = Infinity;

  return {
    layout(w, h) {
      width = Math.max(1, w);
      height = Math.max(1, h);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },
    step(rawDt, stroke) {
      if (gone || !velocity || !flow || !pressure || !curl || !divergence || rawDt <= 0) return;
      if (stroke) idle = 0;
      else if (idle === Infinity) return;
      else idle += rawDt;
      if (idle > 4.5) {
        idle = Infinity;
        clearAll();
        material.uniforms.uFlow.value = flow.p.read.texture;
        return;
      }
      const dt = Math.min(rawDt, 1 / 30);
      const u = (m: ShaderMaterial) => m.uniforms;

      if (stroke) {
        u(splat).uA.value.set(stroke.ax, stroke.ay);
        u(splat).uB.value.set(stroke.bx, stroke.by);
        u(splat).uVel.value.set(stroke.vx, stroke.vy);
        u(splat).uRadius.value = stroke.radius;
        u(splat).uSrc.value = velocity.p.read.texture;
        u(splat).uMix.value = 0.8;
        u(splat).uEnergy.value = 0;
        run(splat, velocity.p.write);
        velocity.swap();
        u(splat).uSrc.value = flow.p.read.texture;
        u(splat).uMix.value = 0;
        u(splat).uEnergy.value = stroke.energy;
        run(splat, flow.p.write);
        flow.swap();
      }

      u(curlPass).uVel.value = velocity.p.read.texture;
      run(curlPass, curl);
      u(vorticity).uVel.value = velocity.p.read.texture;
      u(vorticity).uCurl.value = curl.texture;
      u(vorticity).uDt.value = dt;
      run(vorticity, velocity.p.write);
      velocity.swap();

      u(divergencePass).uVel.value = velocity.p.read.texture;
      run(divergencePass, divergence);
      renderer.setRenderTarget(pressure.p.read);
      renderer.clear();
      u(pressurePass).uDivergence.value = divergence.texture;
      for (let i = 0; i < JACOBI; i++) {
        u(pressurePass).uPressure.value = pressure.p.read.texture;
        run(pressurePass, pressure.p.write);
        pressure.swap();
      }
      u(gradient).uVel.value = velocity.p.read.texture;
      u(gradient).uPressure.value = pressure.p.read.texture;
      run(gradient, velocity.p.write);
      velocity.swap();

      // Flow first, it should move with the velocity of this step.
      u(advectFlow).uVel.value = velocity.p.read.texture;
      u(advectFlow).uFlow.value = flow.p.read.texture;
      u(advectFlow).uDt.value = dt;
      // Offset settles in about 1.5 s, the stir colour a bit slower.
      u(advectFlow).uRelax.value = Math.exp(-dt * 1.5);
      u(advectFlow).uFade.value = Math.exp(-dt * 1.15);
      run(advectFlow, flow.p.write);
      flow.swap();

      u(advectVelocity).uVel.value = velocity.p.read.texture;
      u(advectVelocity).uDt.value = dt;
      u(advectVelocity).uKeep.value = Math.exp(-dt * 1.4);
      run(advectVelocity, velocity.p.write);
      velocity.swap();

      renderer.setRenderTarget(null);
      material.uniforms.uFlow.value = flow.p.read.texture;
    },
    draw(time, cx, cy, radiusPx, tiltX, tiltY) {
      if (gone) return;
      const perPx = (2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360)) / height;
      const scale = Math.max(0.0001, radiusPx * perPx);
      mesh.position.set((cx - width / 2) * perPx, -(cy - height / 2) * perPx, 0);
      mesh.scale.setScalar(scale);
      mesh.rotation.set(0.25 + tiltY, time * 0.09 + tiltX, 0.08);
      rotation.makeRotationFromEuler(mesh.rotation);
      const uniforms = material.uniforms;
      (uniforms.uToObject.value as Matrix3).setFromMatrix4(rotation).transpose();
      (uniforms.uCenter.value as Vector2).set(mesh.position.x, mesh.position.y);
      uniforms.uScale.value = scale;
      uniforms.uTime.value = time;
      uniforms.uShift.value = tiltX * 0.35;
      (uniforms.uLight.value as Vector3).set(0.55 + tiltX * 0.8, 0.75 - tiltY * 0.8, 0.6);
      renderer.render(scene, camera);
    },
    dispose() {
      gone = true;
      geometry.dispose();
      material.dispose();
      blank.dispose();
      quad.geometry.dispose();
      for (const p of passes) p.dispose();
      for (const t of [velocity, flow, pressure]) {
        t?.p.read.dispose();
        t?.p.write.dispose();
      }
      curl?.dispose();
      divergence?.dispose();
      renderer.dispose();
    },
  };
}

/* ---------- letters ---------- */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2);
const easeOut = (v: number) => 1 - (1 - v) ** 3;

const orbRadius = (w: number, h: number) => Math.min(w * 0.4, h * 0.31);

export function OrbLetterIntro() {
  const reduce = useReducedMotion();
  const still = reduce === true;
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flatRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const turbRef = useRef<SVGFETurbulenceElement>(null);
  const spotRef = useRef<SVGFEImageElement>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);
  const smoothRef = useRef<SVGFEGaussianBlurElement>(null);
  const [webgl, setWebgl] = useState(true);
  // CSS url() references break on the colons React puts into ids.
  const filterId = `oli-liquid-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    if (reduce === null) return;
    const stage = stageRef.current;
    const head = headRef.current;
    if (!stage || !head) return;

    const letters = Array.from(head.querySelectorAll<HTMLSpanElement>("[data-letter]"));
    const canvas = canvasRef.current;
    const orb = canvas && webgl ? createOrb(canvas) : null;
    if (canvas && webgl && !orb) {
      setWebgl(false);
      return;
    }

    let w = stage.clientWidth;
    let h = stage.clientHeight;
    let fontPx = 64;

    const measure = () => {
      w = stage.clientWidth;
      h = stage.clientHeight;
      fontPx = parseFloat(getComputedStyle(head).fontSize) || 64;
      orb?.layout(w, h);
    };

    let progress = scrollYProgress.get();
    let time = 0;
    let intro = 0;
    let tiltX = 0;
    let tiltY = 0;
    let aimX = 0;
    let aimY = 0;
    let orbX = 0;
    let orbY = 0;
    let orbR = 0;
    // Pointer in unscaled stage pixels, NaN while outside or lifted.
    let pointerX = Number.NaN;
    let pointerY = Number.NaN;
    let pointerTouch = false;
    // Previous frame's pointer in orb radii and its smoothed velocity.
    let prevQx = Number.NaN;
    let prevQy = Number.NaN;
    let velX = 0;
    let velY = 0;

    const stroke = (dt: number): Stroke | null => {
      if (Number.isNaN(pointerX) || orbR < 1 || dt <= 0) {
        prevQx = prevQy = Number.NaN;
        velX = velY = 0;
        return null;
      }
      const qx = (pointerX - orbX) / orbR;
      const qy = -(pointerY - orbY) / orbR;
      const ax = prevQx;
      const ay = prevQy;
      prevQx = qx;
      prevQy = qy;
      if (Number.isNaN(ax)) return null;
      const mx = qx - ax;
      const my = qy - ay;
      const moved = Math.hypot(mx, my);
      // Light smoothing only, heavier lag makes the drag feel detached.
      const k = 1 - Math.exp(-dt * 30);
      velX += (mx / dt - velX) * k;
      velY += (my / dt - velY) * k;
      // A jump of almost a radius in one frame is re-entry, not a drag.
      if (moved < 0.002 || moved > 0.9) return null;
      if (Math.min(Math.hypot(ax, ay), Math.hypot(qx, qy)) > SPAN - 0.15) return null;
      const speed = Math.hypot(velX, velY);
      const cap = speed > 7 ? 7 / speed : 1;
      return {
        ax,
        ay,
        bx: qx,
        by: qy,
        vx: velX * cap,
        vy: velY * cap,
        radius: pointerTouch ? 0.3 : 0.22,
        energy: Math.min(0.3, moved * 1.1),
      };
    };

    // Liquid only once the line is fully in, moving letters would smear.
    let assembled = false;

    // energy: pointer input, ripple: smoothed filter amount,
    // spot: patch centre in unscaled headline pixels.
    let energy = 0;
    let ripple = 0;
    let spotX = 0;
    let spotY = 0;
    let aimSpotX = 0;
    let aimSpotY = 0;
    let lastX = Number.NaN;
    let lastY = Number.NaN;
    let filterOn = false;

    const write = () => {
      const p = still ? 1 : progress;
      const grow = still ? 1 : easeOut(clamp01((intro - 0.55) / 1.7));
      // Remaining 22 percent of scroll is for the paragraph and a hold.
      const gather = clamp01(p / 0.78);
      assembled = !still && gather >= 1;
      const settle = clamp01((p - 0.7) / 0.22);

      const radius = orbRadius(w, h) * (0.62 + 0.38 * easeInOut(gather)) * grow;
      const cx = w / 2;
      const cy = h / 2 - h * 0.035 * easeInOut(settle);
      orbX = cx;
      orbY = cy;
      orbR = radius;
      orb?.draw(time, cx, cy, radius, tiltX, tiltY);
      if (flatRef.current) {
        const d = orbRadius(w, h) * 2;
        flatRef.current.style.width = `${d}px`;
        flatRef.current.style.height = `${d}px`;
        flatRef.current.style.transform = `translate(${cx - d / 2}px, ${cy - d / 2}px) scale(${radius / (d / 2)})`;
      }

      letters.forEach((el, i) => {
        if (still) {
          el.style.transform = "none";
          el.style.opacity = "1";
          return;
        }
        // Letters wait until the orb has grown, then rise in place one by one.
        const shown = easeOut(clamp01((p - 0.6 - (i / letters.length) * 0.12) / 0.16));
        el.style.transform =
          shown >= 1 ? "none" : `translate3d(0, ${((1 - shown) * 0.35).toFixed(3)}em, 0)`;
        el.style.opacity = String(shown);
      });

      if (bodyRef.current) {
        const b = still ? 1 : easeOut(clamp01((p - 0.74) / 0.18));
        bodyRef.current.style.opacity = String(b);
        bodyRef.current.style.transform = `translateY(${(1 - b) * 18}px)`;
      }
      if (hintRef.current) {
        const show = still ? 0 : clamp01((intro - 2.2) / 0.6) * (1 - clamp01(p / 0.06));
        hintRef.current.style.opacity = String(show);
      }
    };

    const turb = turbRef.current;
    const spot = spotRef.current;
    const disp = dispRef.current;
    const smooth = smoothRef.current;

    // Filter is detached at rest, so idle text renders without it.
    const liquid = (dt: number) => {
      if (!turb || !spot || !disp || !smooth) return;
      if (!assembled) {
        energy = 0;
        ripple = 0;
      } else {
        // ~1 s decay. The linear term cuts the exponential tail so the
        // filter detaches soon after the warp is invisible.
        energy = Math.max(0, energy * Math.exp(-dt * 1.35) - dt * 0.06);
        ripple += (energy - ripple) * (1 - Math.exp(-dt * 6));
        spotX += (aimSpotX - spotX) * (1 - Math.exp(-dt * 5));
        spotY += (aimSpotY - spotY) * (1 - Math.exp(-dt * 5));
      }
      if (ripple < 0.01 && energy < 0.01) {
        if (filterOn) {
          head.style.filter = "";
          disp.setAttribute("scale", "0");
          filterOn = false;
        }
        return;
      }
      if (!filterOn) {
        head.style.filter = `url(#${filterId})`;
        filterOn = true;
      }
      const amount = Math.min(1, ripple);
      disp.setAttribute("scale", (amount * fontPx * LIQUID_DEPTH).toFixed(2));
      const dpr = window.devicePixelRatio || 1;
      smooth.setAttribute(
        "stdDeviation",
        (Math.min(1, amount * 2) * Math.max(0.42, 0.8 / dpr)).toFixed(3),
      );
      const r = fontPx * (1.25 + 0.45 * amount);
      spot.setAttribute("x", (spotX - r).toFixed(1));
      spot.setAttribute("y", (spotY - r).toFixed(1));
      spot.setAttribute("width", (r * 2).toFixed(1));
      spot.setAttribute("height", (r * 2).toFixed(1));
      // Wavelength about two letter heights, shorter tears strokes.
      // Slight frequency drift keeps the pattern moving while idle.
      const f = 1 / fontPx;
      const fx = f * 0.42 * (1 + 0.08 * Math.sin(time * 0.9));
      const fy = f * 0.55 * (1 + 0.08 * Math.cos(time * 0.75));
      turb.setAttribute("baseFrequency", `${fx.toFixed(5)} ${fy.toFixed(5)}`);
    };

    measure();
    write();

    let raf = 0;
    let last = 0;
    let visible = false;

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      time += dt;
      intro += dt;
      // Smooth wheel steps.
      const target = scrollYProgress.get();
      progress += (target - progress) * (1 - Math.exp(-dt * 9));
      if (Math.abs(target - progress) < 0.0004) progress = target;
      tiltX += (aimX - tiltX) * (1 - Math.exp(-dt * 3));
      tiltY += (aimY - tiltY) * (1 - Math.exp(-dt * 3));
      orb?.step(dt, stroke(dt));
      write();
      liquid(dt);
      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (still || raf || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) wake();
      },
      { rootMargin: "60px" },
    );
    io.observe(stage);
    const onVisibility = () => wake();
    document.addEventListener("visibilitychange", onVisibility);

    // Unscaled headline pixels, correct when a parent applies a CSS scale.
    const inHead = (e: PointerEvent) => {
      const rect = head.getBoundingClientRect();
      const k = rect.width / (head.offsetWidth || 1) || 1;
      return { x: (e.clientX - rect.left) / k, y: (e.clientY - rect.top) / k };
    };
    // 1 over the headline, 0 at 0.9 letter heights away.
    const nearness = (x: number, y: number) => {
      const ox = Math.max(0, -x, x - head.offsetWidth);
      const oy = Math.max(0, -y, y - head.offsetHeight);
      return 1 - clamp01(Math.hypot(ox, oy) / (fontPx * 0.9));
    };

    const track = (clientX: number, clientY: number, touch: boolean) => {
      const rect = stage.getBoundingClientRect();
      const k = rect.width / (stage.clientWidth || 1) || 1;
      pointerX = (clientX - rect.left) / k;
      pointerY = (clientY - rect.top) / k;
      pointerTouch = touch;
    };
    const release = () => {
      pointerX = pointerY = Number.NaN;
    };

    const onPointer = (e: PointerEvent) => {
      if (still) return;
      const rect = stage.getBoundingClientRect();
      aimX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.5;
      aimY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.35;
      // Touch drags are scrolls, the touch listeners below handle them.
      if (e.pointerType === "touch") return;
      track(e.clientX, e.clientY, false);
      const { x, y } = inHead(e);
      if (assembled) {
        const near = nearness(x, y);
        if (near > 0 && !Number.isNaN(lastX)) {
          // Capped per event so re-entering from far away does not spike.
          const moved = Math.min(Math.hypot(x - lastX, y - lastY), fontPx);
          energy = Math.min(1, energy + (moved / (fontPx * 2.6)) * near);
        }
        // Snap the patch to the pointer when idle instead of sliding in.
        if (energy < 0.02 && ripple < 0.02) {
          spotX = x;
          spotY = y;
        }
        aimSpotX = x;
        aimSpotY = y;
      }
      lastX = x;
      lastY = y;
    };
    stage.addEventListener("pointermove", onPointer);
    stage.addEventListener("pointerleave", release);

    // Passive touch events keep firing while the page scrolls, so a swipe
    // over the orb still stirs it without blocking the scroll.
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (still || !t) return;
      if (e.type === "touchstart") prevQx = prevQy = Number.NaN;
      track(t.clientX, t.clientY, true);
    };
    const touchOpts = { passive: true } as const;
    stage.addEventListener("touchstart", onTouch, touchOpts);
    stage.addEventListener("touchmove", onTouch, touchOpts);
    stage.addEventListener("touchend", release);
    stage.addEventListener("touchcancel", release);

    const onDown = (e: PointerEvent) => {
      if (still || e.pointerType !== "touch" || !assembled) return;
      const { x, y } = inHead(e);
      const near = nearness(x, y);
      if (near <= 0) return;
      spotX = aimSpotX = x;
      spotY = aimSpotY = y;
      energy = Math.max(energy, 0.55 * near);
    };
    stage.addEventListener("pointerdown", onDown);

    const ro = new ResizeObserver(() => {
      measure();
      write();
    });
    ro.observe(stage);
    let alive = true;
    document.fonts?.ready.then(() => {
      if (!alive) return;
      measure();
      write();
    });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      stage.removeEventListener("pointermove", onPointer);
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointerleave", release);
      stage.removeEventListener("touchstart", onTouch);
      stage.removeEventListener("touchmove", onTouch);
      stage.removeEventListener("touchend", release);
      stage.removeEventListener("touchcancel", release);
      head.style.filter = "";
      orb?.dispose();
    };
  }, [reduce, still, webgl, scrollYProgress, filterId]);

  const stage = (
    <div
      ref={stageRef}
      className="oli-stage @container relative h-full w-full overflow-hidden"
      style={{ background: PAGE }}
    >
      <style>{`
        .oli-motion .oli-letter { opacity: 0; }
        .oli-motion .oli-body { opacity: 0; }
        .oli-motion .oli-hint { opacity: 0; }
        .oli-link { background-image: linear-gradient(currentColor, currentColor); background-size: 0% 1px; background-repeat: no-repeat; background-position: 0 100%; transition: background-size 0.35s cubic-bezier(0.22, 1, 0.36, 1); }
        .oli-link:hover { background-size: 100% 1px; }
        .oli-cta svg { transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1); }
        .oli-cta:hover svg { transform: translateX(3px); }
      `}</style>

      {/* Noise masked by a radial patch around 0.5 grey. sRGB keeps 0.5
          at exactly zero displacement. */}
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        className="pointer-events-none absolute"
        style={{ width: 0, height: 0, overflow: "hidden" }}
      >
        <defs>
          <filter
            id={filterId}
            x="-8%"
            y="-30%"
            width="116%"
            height="160%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              ref={turbRef}
              type="fractalNoise"
              baseFrequency="0.012 0.016"
              numOctaves={1}
              seed={11}
              result="noise"
            />
            <feColorMatrix
              in="noise"
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0 1"
              result="noiseSolid"
            />
            <feFlood floodColor="#000" floodOpacity="1" result="black" />
            <feImage
              ref={spotRef}
              href={LIQUID_MASK}
              x="0"
              y="0"
              width="1"
              height="1"
              preserveAspectRatio="none"
              result="patch"
            />
            <feComposite in="patch" in2="black" operator="over" result="mask" />
            <feComposite
              in="noiseSolid"
              in2="mask"
              operator="arithmetic"
              k1="1"
              k2="0"
              k3="-0.5"
              k4="0.5"
              result="rawMap"
            />
            {/* Blur the map, not the type, to remove per-pixel steps. */}
            <feGaussianBlur in="rawMap" stdDeviation="2.5" result="map" />
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="map"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
              result="warped"
            />
            {/* feDisplacementMap samples whole pixels and leaves stair steps.
                Sub-pixel blur, applied only inside the patch. */}
            <feGaussianBlur ref={smoothRef} in="warped" stdDeviation="0" result="soft" />
            <feComponentTransfer in="patch" result="reach">
              {/* Steep slope avoids blending original and warped type,
                  which shows as a grey double edge. */}
              <feFuncA type="linear" slope="12" intercept="0" />
            </feComponentTransfer>
            <feComposite in="soft" in2="reach" operator="in" result="inside" />
            <feComposite in="SourceGraphic" in2="reach" operator="out" result="outside" />
            <feComposite in="inside" in2="outside" operator="arithmetic" k2="1" k3="1" />
          </filter>
        </defs>
      </svg>

      {webgl ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block h-full w-full"
        />
      ) : (
        <div
          ref={flatRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 rounded-full"
          style={{
            transformOrigin: "50% 50%",
            background:
              "radial-gradient(circle at 34% 28%, #ffffff 0%, #f6f2ee 18%, transparent 42%), " +
              "radial-gradient(circle at 72% 70%, #fda08a 0%, transparent 46%), " +
              "radial-gradient(circle at 26% 76%, #ffd36e 0%, transparent 44%), " +
              "radial-gradient(circle at 82% 30%, #fbc3b6 0%, transparent 40%), " +
              "radial-gradient(circle at 50% 50%, #f3eee9 0%, #f0c9c0 70%, #f4dcd4 100%)",
          }}
        />
      )}

      <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 py-4 md:px-8 md:py-6">
        <a
          href="#"
          className="text-[19px] font-semibold tracking-[-0.01em]"
          style={{ fontFamily: DISPLAY, color: INK, fontStretch: "112%" }}
        >
          {COPY.brand}
        </a>
        <nav className="flex items-center gap-5 md:gap-8" style={{ fontFamily: MONO }}>
          {COPY.links.map((l) => (
            <a
              key={l}
              href="#"
              className="oli-link hidden text-[12px] uppercase tracking-[0.08em] sm:inline"
              style={{ color: INK }}
            >
              {l}
            </a>
          ))}
          <a
            href="#"
            className="rounded-[8px] px-3.5 py-2 text-[12px] uppercase tracking-[0.08em] text-white"
            style={{ background: INK }}
          >
            {COPY.contact}
          </a>
        </nav>
      </header>

      <h1 className="sr-only">{COPY.headline}</h1>
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4">
        <div
          ref={headRef}
          aria-hidden="true"
          className="relative max-w-[11.5em] text-center text-[clamp(38px,12.5cqw,64px)] uppercase leading-[0.98] [text-wrap:balance] md:max-w-[12.5em] md:text-[clamp(56px,7.4cqw,132px)]"
          style={{
            fontFamily: DISPLAY,
            color: INK,
            fontWeight: 600,
            fontStretch: "110%",
            letterSpacing: "-0.035em",
          }}
        >
          {WORDS.map((word, wi) => (
            <Fragment key={wi}>
              <span className="inline-block whitespace-nowrap">
                {Array.from(word).map((ch, ci) => (
                  <span key={ci} data-letter="" className="oli-letter inline-block">
                    {ch}
                  </span>
                ))}
              </span>
              {wi < WORDS.length - 1 ? " " : null}
            </Fragment>
          ))}
        </div>
      </div>

      <div
        ref={bodyRef}
        className="oli-body absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-4 px-6 pb-8 text-center md:pb-10"
      >
        <p
          className="max-w-[30em] text-[15px] leading-[1.5] [text-wrap:balance] md:text-[16px]"
          style={{ fontFamily: DISPLAY, color: MUTED }}
        >
          {COPY.body}
        </p>
        <a
          href="#"
          className="oli-cta inline-flex items-center gap-2 rounded-[8px] px-4 py-2.5 text-[12px] uppercase tracking-[0.08em]"
          style={{ fontFamily: MONO, color: INK, background: "#ffffff" }}
        >
          {COPY.cta}
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        </a>
      </div>

      <div
        ref={hintRef}
        aria-hidden="true"
        className="oli-hint pointer-events-none absolute inset-x-0 bottom-7 text-center text-[11px] uppercase tracking-[0.14em]"
        style={{ fontFamily: MONO, color: MUTED }}
      >
        {COPY.hint}
      </div>
    </div>
  );

  if (still) {
    return (
      <section
        ref={sectionRef}
        aria-label="Studio intro"
        className="relative h-screen min-h-[620px] w-full"
        style={{ background: PAGE }}
      >
        {stage}
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Studio intro"
      className="oli-motion relative h-[300vh] w-full"
      style={{ background: PAGE }}
    >
      <div className="sticky top-0 h-screen w-full">{stage}</div>
    </section>
  );
}

export default OrbLetterIntro;
