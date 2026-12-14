"use client";
import { useEffect, useRef, useState, useId } from "react";
import "@fontsource/albert-sans/400.css";
import "@fontsource/albert-sans/500.css";
import "@fontsource/albert-sans/600.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import {
  BufferAttribute,
  BufferGeometry,
  Group,
  LinearSRGBColorSpace,
  Mesh,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from "three";

/* A pre-order call to action for a smart ring, built around the ring itself.

   The ring is polished metal, tilted back, and the headline runs straight
   through it: the near half of the band passes in front of the letters, the
   far half behind them. That is done with two transparent canvases, one
   under the headline and one over it. Both draw the same ring, the lower
   canvas only the part behind the text plane, the upper canvas only the
   part in front of it, with a one pixel soft cut where they meet.

   The metal is a small shader. It reflects an imagined night studio (a dark
   room, a wide softbox above, a low strip in front, a thin horizon line)
   and splits the reflection slightly by wavelength, so the edges of every
   light carry a fine rainbow fringe. The lights drift slowly around the
   ring and the ring sways a little, so the reflections keep moving while
   the headline stays put. The ring measures the headline and sizes itself
   to it, at every width.

   The three finishes below the headline retint the same metal and change
   the price. With reduced motion the ring stands still and the finishes
   switch at once. Without WebGL a flat drawn ring takes its place.

   Brand, product and prices are invented.

   Needs: npm i three framer-motion lucide-react */

const SANS = '"Albert Sans", ui-sans-serif, system-ui, sans-serif';
const SERIF = '"Instrument Serif", ui-serif, Georgia, serif';
const PANEL = "#0b0b0d";
const EASE = [0.22, 1, 0.36, 1] as const;

const COPY = {
  brand: "Kesto",
  product: "Ring 2",
  status: "Pre-orders open",
  body: "Titanium, 3.8 grams, eight days on one charge. It reads sleep, pulse and skin temperature, and never lights up at night.",
  finishLabel: "Finish",
  cta: "Pre-order for",
  note: "Ships in March. We send a free sizing kit first.",
};

type Finish = {
  id: string;
  label: string;
  price: number;
  swatch: string;
  /** Colour the reflection is multiplied with. */
  tint: [number, number, number];
  /** How much of the brightest light stays closer to white. */
  spec: number;
};

const FINISHES: Finish[] = [
  {
    id: "polished",
    label: "Polished",
    price: 299,
    swatch: "linear-gradient(140deg, #f6f7f9 0%, #a4a8b0 46%, #eceef1 60%, #7b8089 100%)",
    tint: [1, 1, 1],
    spec: 0,
  },
  {
    id: "graphite",
    label: "Graphite",
    price: 299,
    swatch: "linear-gradient(140deg, #7a7d84 0%, #2a2c31 46%, #5d6067 60%, #1a1b1f 100%)",
    tint: [0.5, 0.51, 0.55],
    spec: 0.12,
  },
  {
    id: "gold",
    label: "Gold",
    price: 349,
    swatch: "linear-gradient(140deg, #f7e6bd 0%, #c9a05a 46%, #f2dca8 60%, #a77f3f 100%)",
    tint: [1, 0.8, 0.5],
    spec: 0.22,
  },
];

// Band profile, in units of the ring radius: half the radial thickness and
// half the width along the finger. Above 2 the profile turns into a rounded
// rectangle, which gives long, clean reflections on the outer face.
const HALF_THICK = 0.042;
const HALF_WIDTH = 0.088;
const SQUARENESS = 2.8;
// The outer face bulges a little, like a comfort fit band. A dead flat face
// reflects one even stripe; a slight dome gives each light a soft gradient
// across the band, which is most of what makes metal look real.
const DOME = 0.014;

// The ring leans back by this much, so it reads as a wide oval and the
// headline can pass through its middle.
const LEAN = -1.405;
// Ring radius as a share of the headline width.
const RING_TO_TEXT = 0.58;

function buildRing(): BufferGeometry {
  const around = 256;
  const profile = 48;
  const pos = new Float32Array(around * profile * 3);
  const e = 2 / SQUARENESS;
  for (let i = 0; i < around; i++) {
    const th = (i / around) * Math.PI * 2;
    const ct = Math.cos(th);
    const st = Math.sin(th);
    for (let j = 0; j < profile; j++) {
      const a = (j / profile) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const axial = Math.sign(s) * Math.abs(s) ** e * HALF_WIDTH;
      const across = axial / HALF_WIDTH;
      const bulge = c > 0 ? DOME * c * (1 - across * across) : 0;
      const radial = 1 + Math.sign(c) * Math.abs(c) ** e * HALF_THICK + bulge;
      const o = (i * profile + j) * 3;
      pos[o] = ct * radial;
      pos[o + 1] = st * radial;
      pos[o + 2] = axial;
    }
  }
  const index: number[] = [];
  for (let i = 0; i < around; i++) {
    const i2 = (i + 1) % around;
    for (let j = 0; j < profile; j++) {
      const j2 = (j + 1) % profile;
      const a = i * profile + j;
      const b = i * profile + j2;
      const c = i2 * profile + j;
      const d = i2 * profile + j2;
      index.push(a, c, b, b, c, d);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();

  // Normals must point out of the band. Vertex 0 sits on the outer face.
  const n = g.getAttribute("normal") as BufferAttribute;
  if (n.getX(0) < 0) {
    for (let v = 0; v < n.count; v++) n.setXYZ(v, -n.getX(v), -n.getY(v), -n.getZ(v));
  }
  return g;
}

const VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec3 vNormal;
  varying vec3 vWorld;
  uniform vec3 uCamera;
  uniform float uSplit;
  uniform float uSide;
  uniform float uFeather;
  uniform float uFade;
  uniform float uEnv;
  uniform vec3 uTint;
  uniform float uSpec;
  uniform float uRadius;

  // 1 inside a light, 0 outside, with a soft edge of the given width.
  float soft(float v, float centre, float size, float edge) {
    return 1.0 - smoothstep(size - edge, size + edge, abs(v - centre));
  }

  // A dark photo studio, returned as brightness per direction. Every light
  // has a soft edge and a falloff inside, the way a real softbox looks in a
  // polished surface; hard edged boxes read as computer graphics.
  vec3 studio(vec3 d) {
    float y = d.y;
    float az = atan(d.z, d.x);
    // Dark grey room, not black, so the shadow side of the band still reads
    // as metal against the page.
    vec3 c = mix(vec3(0.03, 0.031, 0.034), vec3(0.2, 0.202, 0.21), smoothstep(-0.7, 0.9, y));
    // A soft glow along the horizon.
    c += vec3(0.32) * exp(-pow((y + 0.03) / 0.07, 2.0));
    // Large softbox low in front. The visible faces of the band look down
    // towards the camera, so this is the light that makes the ring silver.
    // Brightest in its middle, split by one narrow dark gap.
    float low = soft(y, -0.58, 0.3, 0.14) * soft(az, 1.57, 1.0, 0.3);
    low *= 0.55 + 0.75 * exp(-pow((y + 0.5) / 0.22, 2.0));
    low *= 1.0 - 0.9 * soft(az, 1.2, 0.035, 0.03);
    c += vec3(2.0) * low;
    // Wide softbox overhead.
    c += vec3(1.7) * soft(y, 0.74, 0.2, 0.1) * soft(az, 1.2, 1.25, 0.3);
    // Two crisp strip lights at the sides, for the bright lines on the edges.
    c += vec3(2.2) * soft(az, -0.35, 0.06, 0.025) * soft(y, 0.15, 0.55, 0.12);
    c += vec3(1.1) * soft(az, -2.6, 0.1, 0.035) * soft(y, 0.25, 0.45, 0.12);
    // A soft panel straight behind the ring. Where the band turns away at
    // its two ends it reflects this one, so the ends keep a lit rim instead
    // of going black over the letters.
    c += vec3(0.9) * soft(az, -1.57, 0.5, 0.25) * soft(y, 0.05, 0.4, 0.2);
    return c;
  }

  vec3 spectrum(float t) {
    return clamp(vec3(
      1.0 - abs(t - 0.05) * 3.2 + max(0.0, t - 0.82) * 2.5,
      1.0 - abs(t - 0.42) * 3.0,
      1.0 - abs(t - 0.78) * 3.0
    ), 0.0, 1.0);
  }

  vec3 turn(vec3 d) {
    float c = cos(uEnv);
    float s = sin(uEnv);
    return vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z);
  }

  void main() {
    // Each canvas keeps one side of the text plane, with a soft cut.
    float keep = smoothstep(-uFeather, uFeather, vWorld.z * uSide);
    if (keep < 0.003) discard;

    vec3 n = normalize(vNormal);
    vec3 v = normalize(uCamera - vWorld);
    if (!gl_FrontFacing) n = -n;
    vec3 r = reflect(-v, n);
    // Grows towards grazing angles, where the fringes are widest. A small
    // fixed part keeps a thin fringe even where the band faces the camera.
    vec3 side = n - dot(n, r) * r;
    side += 0.08 * normalize(cross(r, vec3(0.3, 1.0, 0.2)));
    r = turn(r);
    side = turn(side);

    vec3 col = vec3(0.0);
    vec3 total = vec3(0.0);
    for (int i = 0; i < 9; i++) {
      float t = float(i) / 8.0;
      vec3 w = spectrum(t);
      col += studio(normalize(r + side * uSplit * (t * 2.0 - 1.0))) * w;
      total += w;
    }
    col /= total;

    // Polished silver reflects a little more at grazing angles.
    float facing = max(dot(n, v), 0.0);
    col *= 0.9 + 0.25 * pow(1.0 - facing, 4.0);
    // The far half of the band, which is mostly its inner face, gets less
    // light: the ring shades itself. It also keeps the letters in front of
    // it clear.
    col *= 0.5 + 0.5 * smoothstep(-0.95 * uRadius, 0.15 * uRadius, vWorld.z);
    // Silver is a little warm and never a perfect mirror.
    col *= vec3(0.97, 0.965, 0.95);
    // Exposure curve: bright lights roll off into white instead of clipping,
    // so a highlight keeps its gradient up to its peak.
    col = 1.0 - exp(-col * 1.35);
    // Tint after the tone curve, or the bright lights clip to white and the
    // finish only shows in the few mid tones.
    float hi = smoothstep(0.75, 1.05, dot(col, vec3(0.3333)));
    col = mix(col * uTint, col, hi * uSpec);

    float a = keep * uFade;
    gl_FragColor = vec4(col * a, a);
  }
`;

type RingStage = {
  layout: (cx: number, cy: number, radiusPx: number) => void;
  finish: (f: Finish) => void;
  aim: (x: number, y: number) => void;
  dispose: () => void;
};

function startRing(
  back: HTMLCanvasElement,
  front: HTMLCanvasElement,
  reduce: boolean,
  first: Finish,
): RingStage | null {
  const make = (canvas: HTMLCanvasElement) => {
    const r = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
    });
    r.outputColorSpace = LinearSRGBColorSpace;
    r.setClearColor(0x000000, 0);
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    return r;
  };
  let under: WebGLRenderer;
  let over: WebGLRenderer;
  try {
    under = make(back);
  } catch {
    return null;
  }
  try {
    over = make(front);
  } catch {
    under.dispose();
    return null;
  }

  // A long lens: the ring is wide and close, and a short one would stretch
  // its near half far more than its far half.
  const camera = new PerspectiveCamera(9.5, 1, 1, 80);
  camera.position.set(0, 0, 24);
  camera.lookAt(0, 0, 0);

  const geometry = buildRing();
  // Values both canvases read. Each canvas still needs its own material:
  // one material shared by two renderers mixes up their shader programs.
  const shared = {
    uCamera: { value: camera.position.clone() },
    uSplit: { value: 0.075 },
    uFeather: { value: 0.004 },
    uFade: { value: reduce ? 1 : 0 },
    uEnv: { value: 0 },
    uTint: { value: new Vector3(...first.tint) },
    uSpec: { value: first.spec },
    uRadius: { value: 1 },
  };
  const view = (renderer: WebGLRenderer, side: number) => {
    const material = new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: { ...shared, uSide: { value: side } },
    });
    const ring = new Mesh(geometry, material);
    ring.rotation.order = "YXZ";
    // The roll sits on a parent so it turns the oval on screen, not the band.
    const holder = new Group();
    holder.add(ring);
    const scene = new Scene();
    scene.add(holder);
    return { renderer, material, ring, holder, scene };
  };
  const views = [view(under, -1), view(over, 1)];

  const tint = new Vector3(...first.tint);
  const tintAim = new Vector3(...first.tint);
  let spec = first.spec;
  let specAim = first.spec;

  let t = 0;
  let intro = reduce ? 1 : 0;
  let started = reduce;
  let introStart = 0;
  let aimX = 0;
  let aimY = 0;
  let tiltX = 0;
  let tiltY = 0;
  let visible = false;
  let raf = 0;
  let last = 0;
  let gone = false;

  const draw = () => {
    // A late call after dispose would draw into a context that a fresh
    // instance on the same canvas now owns, and confuse its state.
    if (gone) return;
    const p = 1 - (1 - intro) ** 3;
    const sway = reduce ? 0 : 0.15 * Math.sin(t * 0.31);
    // Small: at this lean a few hundredths of a radian move the near half
    // of the band visibly up and down over the letters.
    const nod = reduce ? 0 : 0.018 * Math.sin(t * 0.43 + 1.2);
    shared.uEnv.value = reduce ? 0.35 : 0.35 + 0.55 * Math.sin(t * 0.17);
    shared.uFade.value = p;
    shared.uTint.value.copy(tint);
    shared.uSpec.value = spec;
    for (const v of views) {
      v.ring.rotation.set(LEAN + nod + tiltY - (1 - p) * 0.42, 0.1 + sway + tiltX, 0);
      v.holder.rotation.z = reduce ? -0.04 : -0.04 + 0.025 * Math.sin(t * 0.27 + 0.6);
      v.holder.scale.setScalar(0.94 + 0.06 * p);
      v.renderer.render(v.scene, camera);
    }
  };

  const settled = () =>
    reduce && tint.distanceTo(tintAim) < 0.001 && Math.abs(spec - specAim) < 0.001;

  const frame = (now: number) => {
    raf = 0;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;
    if (!reduce) {
      t += dt;
      // The entrance runs on the clock, not on frames, so a slow device
      // does not stretch it out.
      if (started && intro < 1) {
        if (!introStart) introStart = now;
        intro = Math.min(1, (now - introStart) / 1700);
      }
      tiltX += (aimX - tiltX) * Math.min(1, dt * 3);
      tiltY += (aimY - tiltY) * Math.min(1, dt * 3);
      tint.lerp(tintAim, Math.min(1, dt * 5));
      spec += (specAim - spec) * Math.min(1, dt * 5);
    } else {
      tint.copy(tintAim);
      spec = specAim;
    }
    draw();
    if (visible && !document.hidden && !settled()) raf = requestAnimationFrame(frame);
  };

  const wake = () => {
    if (!raf && visible && !document.hidden) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  };

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        started = true;
        wake();
        if (reduce) draw();
      }
    },
    { rootMargin: "40px" },
  );
  io.observe(back);
  const onVisibility = () => wake();
  document.addEventListener("visibilitychange", onVisibility);

  return {
    layout(cx, cy, radiusPx) {
      const w = back.clientWidth;
      const h = back.clientHeight;
      if (!w || !h) return;
      under.setSize(w, h, false);
      over.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // World units per CSS pixel on the text plane.
      const perPx = (2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360)) / h;
      for (const v of views) {
        v.holder.position.set((cx - w / 2) * perPx, -(cy - h / 2) * perPx, 0);
        v.ring.scale.setScalar(radiusPx * perPx);
      }
      shared.uRadius.value = radiusPx * perPx;
      shared.uFeather.value = perPx * 0.9;
      draw();
    },
    finish(f) {
      tintAim.set(...f.tint);
      specAim = f.spec;
      wake();
      if (reduce) draw();
    },
    aim(x, y) {
      if (reduce) return;
      // Turning sideways is free; tipping changes how far the band cuts
      // into the letters, so it stays very small.
      aimX = x * 0.14;
      aimY = y * 0.02;
      wake();
    },
    dispose() {
      gone = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      geometry.dispose();
      for (const v of views) v.material.dispose();
      under.dispose();
      over.dispose();
    },
  };
}

// Stand-in when WebGL is missing: the same oval drawn flat, its far half
// under the headline and its near half over it.
function FlatRing({ half, finish }: { half: "far" | "near"; finish: Finish }) {
  const colors = finish.id === "gold" ? ["#f7e6bd","#c9a05a","#6f4a1f","#f2dca8"] : finish.id === "graphite" ? ["#93969d","#42454b","#15161a","#686b74"] : ["#f3f4f6","#7c8088","#2a2c31","#c9ccd2"];
  const id = useId().replace(/:/g, "") + "-kesto-" + half;
  return (
    <svg
      viewBox="0 0 200 64"
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 w-[66%] -translate-x-1/2 -translate-y-1/2"
    >
      <defs>
        <linearGradient id={`${id}-steel`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={colors[0]} />
          <stop offset="0.45" stopColor={colors[1]} />
          <stop offset="0.55" stopColor={colors[2]} />
          <stop offset="1" stopColor={colors[3]} />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <rect x="0" y={half === "far" ? 0 : 32} width="200" height="32" />
        </clipPath>
      </defs>
      <ellipse
        cx="100"
        cy="32"
        rx="94"
        ry="25"
        fill="none"
        stroke={`url(#${id}-steel)`}
        strokeWidth="9"
        clipPath={`url(#${id}-clip)`}
      />
    </svg>
  );
}

type Aim = (x: number, y: number) => void;

function RingHeadline({
  reduce,
  finish,
  aimRef,
}: {
  reduce: boolean;
  finish: Finish;
  /** Filled with the ring's aim, so the whole section can steer it. */
  aimRef: { current: Aim | null };
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  const ringRef = useRef<RingStage | null>(null);
  const finishRef = useRef(finish);
  finishRef.current = finish;
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const head = headRef.current;
    const back = backRef.current;
    const front = frontRef.current;
    if (!stage || !head || !back || !front) return;
    const ring = startRing(back, front, reduce, finishRef.current);
    if (!ring) {
      setFlat(true);
      return;
    }
    ringRef.current = ring;
    aimRef.current = ring.aim;
    // offset* ignores the headline's own entrance transform.
    const place = () => {
      const w = head.offsetWidth;
      const fontSize = parseFloat(getComputedStyle(head).fontSize) || 100;
      ring.layout(
        head.offsetLeft + w / 2,
        head.offsetTop + head.offsetHeight / 2 + fontSize * 0.24,
        w * RING_TO_TEXT,
      );
    };
    const ro = new ResizeObserver(place);
    ro.observe(stage);
    ro.observe(head);
    place();
    // Instrument Serif may arrive after the first layout.
    let alive = true;
    document.fonts?.ready.then(() => alive && place());
    return () => {
      alive = false;
      ro.disconnect();
      ring.dispose();
      ringRef.current = null;
      aimRef.current = null;
    };
  }, [reduce, aimRef]);

  useEffect(() => {
    ringRef.current?.finish(finish);
  }, [finish]);

  return (
    <div
      ref={stageRef}
      data-ring-stage
      className="relative flex h-[max(190px,46cqw)] items-center justify-center md:h-[38cqw]"
    >
      {flat ? (
        <FlatRing half="far" finish={finish} />
      ) : (
        <canvas
          ref={backRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block h-full w-full"
        />
      )}
      <motion.h2
        ref={headRef}
        initial={reduce ? false : { opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, ease: EASE }}
        className="relative whitespace-nowrap text-[12.8cqw] font-normal leading-none tracking-[-0.02em] text-white md:text-[12.4cqw]"
        style={{ fontFamily: SERIF }}
      >
        Sleep, <em className="italic">measured.</em>
      </motion.h2>
      {flat ? (
        <FlatRing half="near" finish={finish} />
      ) : (
        <canvas
          ref={frontRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block h-full w-full"
        />
      )}
    </div>
  );
}

// The mark is a ring drawn as a crescent: a band that is thicker on one
// side, so it reads as a ring and a moon at once.
function KestoLogo() {
  return (
    <span className="inline-flex items-center gap-2 text-white" aria-label={COPY.brand}>
      <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" aria-hidden="true">
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M12 1.5a10.5 10.5 0 1 0 0 21a10.5 10.5 0 1 0 0-21ZM14.4 5.8a6.2 6.2 0 1 0 0 12.4a6.2 6.2 0 1 0 0-12.4Z"
        />
      </svg>
      <span
        aria-hidden="true"
        className="text-[20px] font-semibold leading-none tracking-[-0.045em]"
      >
        kesto
      </span>
    </span>
  );
}

function FinishPicker({ value, onChange }: { value: Finish; onChange: (f: Finish) => void }) {
  return (
    <div>
      <p className="text-[13px] text-white/45">
        {COPY.finishLabel}
        <span className="ml-2 text-white/85">{value.label}</span>
      </p>
      <div role="radiogroup" aria-label={COPY.finishLabel} className="mt-3 flex gap-3">
        {FINISHES.map((f) => {
          const on = f.id === value.id;
          return (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={f.label}
              onClick={() => onChange(f)}
              onKeyDown={(e) => {
                const i = FINISHES.indexOf(f);
                const step =
                  e.key === "ArrowRight" || e.key === "ArrowDown"
                    ? 1
                    : e.key === "ArrowLeft" || e.key === "ArrowUp"
                      ? -1
                      : 0;
                if (!step) return;
                e.preventDefault();
                const next = FINISHES[(i + step + FINISHES.length) % FINISHES.length];
                onChange(next);
                (
                  e.currentTarget.parentElement?.children[FINISHES.indexOf(next)] as
                    | HTMLElement
                    | undefined
                )?.focus();
              }}
              tabIndex={on ? 0 : -1}
              className={`relative h-8 w-8 rounded-full outline-none transition-[box-shadow] duration-300 focus-visible:ring-2 focus-visible:ring-white/70 ${
                on
                  ? "ring-[1.5px] ring-white/80 ring-offset-[3px] ring-offset-[#0b0b0d]"
                  : "ring-1 ring-white/15"
              }`}
              style={{ background: f.swatch }}
            />
          );
        })}
      </div>
    </div>
  );
}

export function ChromeRingPreorder({ preorderHref = "#pre-order" }: { preorderHref?: string } = {}) {
  const reduce = Boolean(useReducedMotion());
  const [finish, setFinish] = useState<Finish>(FINISHES[0]);
  const aimRef = useRef<Aim | null>(null);
  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, delay, ease: EASE },
        };

  return (
    // The ring follows the mouse anywhere in the section, not only over
    // itself; otherwise it would jump back every time the pointer crossed
    // into the copy below. Touch is left out, a finger is scrolling.
    <section
      className="chrome-ring relative w-full min-w-0 overflow-hidden text-white"
      style={{ width: "100%", minWidth: 0, fontFamily: SANS, background: PANEL }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        aimRef.current?.(
          ((e.clientX - r.left) / r.width - 0.5) * 2,
          ((e.clientY - r.top) / r.height - 0.5) * 2,
        );
      }}
      onPointerLeave={() => aimRef.current?.(0, 0)}
    >
      <style>{`
        @media (max-height: 600px) and (min-width: 560px) {
          .chrome-ring .chrome-ring-top { padding: 14px 20px 0; }
          .chrome-ring [data-ring-stage] { height: min(36cqw, 50svh); }
          .chrome-ring [data-ring-stage] h2 { font-size: min(12cqw, 13svh); }
          .chrome-ring .chrome-ring-bottom { grid-template-columns: minmax(0,1fr) auto; gap: 12px 20px; padding: 0 20px 16px; align-items: end; }
          .chrome-ring .chrome-ring-bottom > p { grid-column: 1 / -1; font-size: 12px; max-width: 70ch; line-height: 1.4; }
          .chrome-ring .chrome-ring-bottom a { height: 40px; }
          .chrome-ring .chrome-ring-bottom > div:last-child { gap: 5px; }
        }
      `}</style>
      <div className="@container relative mx-auto w-full min-w-0 max-w-[1240px]">
        <div className="chrome-ring-top flex items-center justify-between gap-4 px-5 pt-7 md:px-10 md:pt-10">
          <KestoLogo />
          <p className="text-[13px]">
            <span className="text-white/85">{COPY.product}</span>
            <span className="ml-3 text-white/45">{COPY.status}</span>
          </p>
        </div>

        <RingHeadline reduce={reduce} finish={finish} aimRef={aimRef} />

        <motion.div
          {...rise(0.3)}
          className="chrome-ring-bottom grid gap-8 px-5 pb-10 md:grid-cols-[minmax(0,1fr)_auto_auto] md:items-end md:gap-14 md:px-10 md:pb-14"
        >
          <p className="max-w-[22rem] text-[15px] leading-[1.55] text-white/60">{COPY.body}</p>
          <FinishPicker value={finish} onChange={setFinish} />
          <div className="flex flex-col items-start gap-3">
            <a
              href={preorderHref}
              className="group inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-[8px] bg-white px-5 text-[15px] font-medium text-[#0b0b0d] transition-colors duration-300 hover:bg-[#e6e7ea] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:w-auto"
            >
              <span>
                {COPY.cta}{" "}
                <span className="relative inline-grid overflow-hidden align-bottom tabular-nums">
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.span
                      key={finish.price}
                      initial={reduce ? false : { y: "100%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      exit={reduce ? undefined : { y: "-100%", opacity: 0 }}
                      transition={{ duration: 0.45, ease: EASE }}
                      className="inline-block"
                    >
                      ${finish.price}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </span>
              <ArrowRight
                size={17}
                strokeWidth={1.8}
                className="transition-transform duration-300 ease-out group-hover:translate-x-0.5"
              />
            </a>
            <p className="text-[13px] text-white/45">{COPY.note}</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default ChromeRingPreorder;
