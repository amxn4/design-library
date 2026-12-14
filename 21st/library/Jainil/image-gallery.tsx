"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";

export interface ExperimentItem {
  id: string;
  label: string;
  description: string;
}

export type PaletteName = "BLACK" | "RED" | "GREEN" | "YELLOW" | "BLUE";

export interface VektorLabGalleryProps {
  experiments?: ExperimentItem[];
  crossVideoUrl?: string;
  brandName?: string;
  studioCode?: string;
  copyrightText?: string;
  initialPalette?: PaletteName;
  className?: string;
}

export const DEFAULT_EXPERIMENTS: ExperimentItem[] = [
  {
    id: "115951_dfbb63e2-69b4-466d-9ad7-f4f7de9cd24c",
    label: "GLT PRFL",
    description: "A portrait torn apart by its own compression artifacts.",
  },
  {
    id: "115952_fa09b8fe-2f53-4d81-9284-5d78071532bd",
    label: "NBL BLB",
    description: "A liquid metaball that reshapes itself around a tiny nebula.",
  },
  {
    id: "115951_23ecfa34-c7f3-4075-8dcb-d8e0e502fcba",
    label: "DTH FRM",
    description: "Portraits rebuilt from ordered dither blocks.",
  },
  {
    id: "115844_f4f7427a-8b16-4e63-aa5c-b27873498709",
    label: "PXL GLPH",
    description: "An 8-bit glyph engine that turns sound into a pixel sigil.",
  },
  {
    id: "115845_9e7421de-5902-47f8-81a3-d02392c56fb0",
    label: "CHR KNOT",
    description: "An endless chrome knot, tied and re-tied in real time.",
  },
  {
    id: "115844_481db69e-e141-4bb7-869c-4d56cd1a609a",
    label: "TYP ARC",
    description: "Condensed type reprinted through a virtual xerox loop.",
  },
  {
    id: "115845_d2d9b7b9-4f9b-417d-92f4-3cac1fc68881",
    label: "MSC CUBE",
    description: "A low-res voxel cube glowing in a field of tiles.",
  },
  {
    id: "115844_68bb6bd9-4c0b-4fa9-b6ae-e521d48fabeb",
    label: "MLT SPHR",
    description: "A wireframe planet melting into a neon puddle.",
  },
  {
    id: "115844_e3917370-94ca-4fde-b231-938c6630c739",
    label: "HLO SILK",
    description: "Iridescent fabric folding under a wind you steer.",
  },
  {
    id: "115845_bc9dcc9e-09cd-4e45-9072-8d19420c45ac",
    label: "HEX 7F",
    description: "Hex numbers cut, glitched and halftoned.",
  },
];

const DEFAULT_CROSS_VIDEO_URL =
  "https://cdn.21st.dev/assets/mirror/87/87377d3768cfc64b7e909ac6ec383c6ec0d10da004ff15daad77c61615cb8025.mp4";

const PALETTES: ReadonlyArray<{
  name: PaletteName;
  rgb: readonly [number, number, number];
}> = [
  { name: "BLACK", rgb: [0.055, 0.055, 0.065] },
  { name: "RED", rgb: [0.085, 0.05, 0.06] },
  { name: "GREEN", rgb: [0.059, 0.055, 0.078] },
  { name: "YELLOW", rgb: [0.08, 0.075, 0.05] },
  { name: "BLUE", rgb: [0.05, 0.06, 0.09] },
];

const CARD_W_RATIO = 0.174;
const GAP_RATIO = 0.0046;
const PITCH = CARD_W_RATIO + GAP_RATIO;
const COPIES = 3;
const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function proxyUrl(id: string, w: number): string {
  const pngUrl = `https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261119_${id}.png`;
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(pngUrl)}&w=${w}&q=85`;
}

function randomCode(): string {
  const len1 = 2 + Math.floor(Math.random() * 2);
  const len2 = 3 + Math.floor(Math.random() * 2);
  let out = "";
  for (let i = 0; i < len1; i++) {
    out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
  }
  out += " ";
  for (let i = 0; i < len2; i++) {
    out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
  }
  return out;
}

function wrapX(val: number, span: number): number {
  let r = ((val % span) + span) % span;
  if (r > span * 0.5) r -= span;
  return r;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

interface GridRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function getGridRect(expIdx: number, W: number, H: number): GridRect {
  const gw = 0.13 * W;
  const gh = gw / 0.68;
  const gapX = 0.024 * W;
  const gapY = 0.024 * W;
  const col = expIdx % 5;
  const row = Math.floor(expIdx / 5);
  return {
    x: 0.5 * W + (col - 2) * (gw + gapX),
    y: 0.5 * H + (row - 0.5) * (gh + gapY),
    w: gw,
    h: gh,
  };
}

function cardPt(
  xNorm: number,
  u: number,
  v: number,
  scale: number,
  gridProg: number,
  gr: GridRect,
  W: number,
  H: number,
): { x: number; y: number } {
  const isMobile = W < 760;
  const topBase = isMobile ? 0.26 : 0.217;
  const botBase = isMobile ? 0.6 : 0.659;
  const distMul = isMobile ? 1.6 : 1.0;

  const cardW = CARD_W_RATIO * W;
  const cx = (0.5 + xNorm) * W;
  const sx = cx + (u - 0.5) * cardW * scale;
  const dxn = (sx - 0.5 * W) / W;

  const topY = H * (topBase - 0.03 * smoothstep(0.3, 0.45, Math.abs(dxn) * distMul));
  const botY = H * (botBase - 0.135 * smoothstep(0.12, 0.39, Math.abs(xNorm) * distMul));

  const cy = 0.5 * (topY + botY);
  const cardH = (botY - topY) * scale;
  const sy = cy + (0.5 - v) * cardH;

  const gx = gr.x + (u - 0.5) * gr.w * scale;
  const gy = gr.y + (0.5 - v) * gr.h * scale;

  return {
    x: sx + (gx - sx) * gridProg,
    y: sy + (gy - sy) * gridProg,
  };
}

const BG_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const BG_FRAGMENT_SHADER = `
  uniform vec3 uBase;
  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    float dist = clamp(length(vUv - 0.5) * 2.0, 0.0, 1.0);
    vec3 col = uBase * (1.0 + 0.25 * (1.0 - dist));
    float grain = (hash12(gl_FragCoord.xy) - 0.5) * 0.012;
    col += grain;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const CARD_VERTEX_SHADER = `
  uniform float uX;
  uniform vec2 uRes;
  uniform float uS;
  uniform float uGrid;
  uniform vec4 uGR;
  uniform float uTopBase;
  uniform float uBotBase;
  uniform float uDistMul;

  varying vec2 vUv;
  varying vec2 vSize;

  void main() {
    float cardW = ${CARD_W_RATIO.toFixed(4)} * uRes.x;
    float cx = (0.5 + uX) * uRes.x;
    float sx = cx + (uv.x - 0.5) * cardW * uS;
    float dxn = (sx - 0.5 * uRes.x) / uRes.x;

    float topY = uRes.y * (uTopBase - 0.03 * smoothstep(0.30, 0.45, abs(dxn) * uDistMul));
    float botY = uRes.y * (uBotBase - 0.135 * smoothstep(0.12, 0.39, abs(uX) * uDistMul));

    float cy = 0.5 * (topY + botY);
    float cardH = (botY - topY) * uS;
    float sy = cy + (0.5 - uv.y) * cardH;

    float gx = uGR.x + (uv.x - 0.5) * uGR.z * uS;
    float gy = uGR.y + (0.5 - uv.y) * uGR.w * uS;

    float px = mix(sx, gx, uGrid);
    float py = mix(sy, gy, uGrid);

    vUv = uv;
    vSize = vec2(
      mix(cardW, uGR.z, uGrid) * uS,
      mix(botY - topY, uGR.w, uGrid) * uS
    );

    float ndcX = (px / uRes.x) * 2.0 - 1.0;
    float ndcY = 1.0 - (py / uRes.y) * 2.0;
    gl_Position = vec4(ndcX, ndcY, 0.0, 1.0);
  }
`;

const CARD_FRAGMENT_SHADER = `
  uniform sampler2D uTex;
  uniform float uLoaded;
  uniform float uImgAspect;
  uniform float uRev;
  uniform float uSeed;
  uniform float uHover;
  uniform float uAlpha;

  varying vec2 vUv;
  varying vec2 vSize;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  vec2 coverUv(vec2 uv, float cardAsp, float imgAsp) {
    if (imgAsp <= 0.0) return uv;
    if (cardAsp > imgAsp) {
      float sc = imgAsp / cardAsp;
      return vec2(uv.x, (uv.y - 0.5) * sc + 0.5);
    } else {
      float sc = cardAsp / imgAsp;
      return vec2((uv.x - 0.5) * sc + 0.5, uv.y);
    }
  }

  void main() {
    vec2 p = (vUv - 0.5) * vSize;
    vec2 halfSize = 0.5 * vSize;
    float r = 0.048 * vSize.x;
    vec2 q = abs(p) - (halfSize - r);
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
    float alpha = (1.0 - smoothstep(-0.8, 0.8, d)) * uAlpha;
    if (alpha <= 0.001) discard;

    float cardAsp = vSize.x / max(vSize.y, 1.0);
    vec2 sampleUv = coverUv(vUv, cardAsp, uImgAspect);

    vec2 grid = vec2(5.0, 7.0);
    vec2 cell = floor(clamp(vUv, 0.0, 0.999) * grid);
    vec2 cellCenterUv = coverUv((cell + 0.5) / grid, cardAsp, uImgAspect);

    vec3 texCol = uLoaded > 0.5 ? texture2D(uTex, sampleUv).rgb : vec3(0.05);
    vec3 cellCol = uLoaded > 0.5 ? texture2D(uTex, cellCenterUv).rgb : vec3(0.05);

    float thresh = hash(cell + uSeed) * 0.92 + 0.04;
    vec3 col;
    if (thresh > uRev) {
      col = vec3(0.043, 0.043, 0.058);
    } else {
      float distOpen = uRev - thresh;
      float pixMask = step(distOpen, 0.12) * (1.0 - smoothstep(0.88, 1.0, uRev));
      vec3 pixCol = mix(texCol, cellCol * 0.8, 0.85);
      col = mix(texCol, pixCol, pixMask);
    }

    col *= 1.0 + 0.08 * uHover;
    gl_FragColor = vec4(col, alpha);
  }
`;

const GLASS_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const GLASS_FRAGMENT_SHADER = `
  uniform sampler2D tScene;
  uniform vec2 uRes;
  uniform float uTime;

  varying vec2 vUv;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - (b - r);
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 uv = vUv;
    vec2 px = uv * uRes;
    float minDim = min(uRes.x, uRes.y);
    float cornerR = 0.22 * minDim;

    vec2 halfB = 0.5 * uRes;
    vec2 centerP = px - halfB;

    float sd = sdRoundedBox(centerP, halfB, cornerR);
    float d = max(0.0, -sd);

    float rim = 0.17 * minDim * (1.0 + 0.30 * smoothstep(0.25, 0.0, uv.y));
    float t = clamp(1.0 - d / rim, 0.0, 1.0);

    float eps = 1.0;
    float dX = sdRoundedBox(centerP + vec2(eps, 0.0), halfB, cornerR) -
               sdRoundedBox(centerP - vec2(eps, 0.0), halfB, cornerR);
    float dY = sdRoundedBox(centerP + vec2(0.0, eps), halfB, cornerR) -
               sdRoundedBox(centerP - vec2(0.0, eps), halfB, cornerR);
    vec2 n = normalize(vec2(dX, dY) + vec2(1e-6));
    vec2 tang = vec2(-n.y, n.x);

    vec2 disp = n * (t * t * rim * 0.46);
    float spread = t * t * t * 0.003 * minDim;

    vec3 col = vec3(0.0);
    for (int i = -2; i <= 2; i++) {
      vec2 tOff = tang * (float(i) * spread);
      vec2 uvR = clamp((px - disp * 1.06 + tOff) / uRes, 0.001, 0.999);
      vec2 uvG = clamp((px - disp * 1.00 + tOff) / uRes, 0.001, 0.999);
      vec2 uvB = clamp((px - disp * 0.94 + tOff) / uRes, 0.001, 0.999);
      col.r += texture2D(tScene, uvR).r;
      col.g += texture2D(tScene, uvG).g;
      col.b += texture2D(tScene, uvB).b;
    }
    col /= 5.0;

    float ang = atan((px.y - 0.5 * uRes.y) / uRes.y, (px.x - 0.5 * uRes.x) / uRes.x);
    float T = uTime;

    float lr = 0.5 + 0.5 * (0.62 * sin(2.0 * ang + 0.55 * T) + 0.38 * sin(3.0 * ang - 0.41 * T + 1.7));
    float lg = 0.5 + 0.5 * (0.62 * sin(2.0 * ang - 0.47 * T + 2.3) + 0.38 * sin(ang - 0.33 * T + 4.1));
    float lb = 0.5 + 0.5 * (0.62 * sin(ang + 0.38 * T + 4.6) + 0.38 * sin(3.0 * ang + 0.52 * T + 0.9));

    lr = smoothstep(0.32, 0.9, lr);
    lg = smoothstep(0.32, 0.9, lg);
    lb = smoothstep(0.32, 0.9, lb);
    lg *= 1.0 - 0.65 * lr;

    float k = clamp(
      min(
        min(uv.x, 1.0 - uv.x) / 0.12,
        min(uv.y / 0.19, (1.0 - uv.y) / 0.09)
      ),
      0.0,
      1.0
    );
    float mask = pow(1.0 - k, 1.7);

    vec3 L = vec3(lr, lg, lb);
    vec3 light = L + vec3(0.16, 0.15, 0.34);
    float lum = dot(light, vec3(0.299, 0.587, 0.114));
    light = mix(light, vec3(lum), 0.12);

    col += light * mask * 0.34;
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function VektorLabGallery({
  experiments = DEFAULT_EXPERIMENTS,
  crossVideoUrl = DEFAULT_CROSS_VIDEO_URL,
  brandName = "VEKTOR",
  studioCode = "VZX",
  copyrightText = "©2026",
  initialPalette = "GREEN",
  className = "",
}: VektorLabGalleryProps) {
  const totalCards = experiments.length * COPIES;
  const span = totalCards * PITCH;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);

  const initPal = PALETTES.find((p) => p.name === initialPalette) ?? PALETTES[2];

  const [activeIndex, setActiveIndex] = useState(0);
  const [gridMode, setGridMode] = useState(false);
  const [sfxOn, setSfxOn] = useState(false);
  const [palette, setPalette] = useState<PaletteName>(initPal.name);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [detailExp, setDetailExp] = useState<number | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailBlocksHidden, setDetailBlocksHidden] = useState<boolean[]>(() =>
    Array(35).fill(false),
  );
  const [detailImgError, setDetailImgError] = useState(false);

  const sfxRef = useRef(false);
  const gridModeRef = useRef(false);
  const detailOpenRef = useRef(false);
  const targetRef = useRef(0);
  const posRef = useRef(0);
  const targetBaseRef = useRef<[number, number, number]>([
    initPal.rgb[0],
    initPal.rgb[1],
    initPal.rgb[2],
  ]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const blockTimersRef = useRef<number[]>([]);
  const triggerGridRevealRef = useRef<(() => void) | null>(null);
  const selectGridWinnersRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    sfxRef.current = sfxOn;
  }, [sfxOn]);

  useEffect(() => {
    gridModeRef.current = gridMode;
  }, [gridMode]);

  useEffect(() => {
    detailOpenRef.current = detailOpen;
  }, [detailOpen]);

  const playBlip = useCallback((freq: number, force = false) => {
    if (!force && !sfxRef.current) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.038, ctx.currentTime + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.065);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.07);
    } catch {
      // Audio unavailable
    }
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 1800);
  }, []);

  const openDetail = useCallback(
    (expIndex: number) => {
      blockTimersRef.current.forEach((id) => window.clearTimeout(id));
      blockTimersRef.current = [];
      setDetailImgError(false);
      setDetailExp(expIndex);
      setDetailBlocksHidden(Array(35).fill(false));
      setDetailOpen(true);
      playBlip(440);

      for (let i = 0; i < 35; i++) {
        const delay = 300 + Math.random() * 700;
        const t = window.setTimeout(() => {
          setDetailBlocksHidden((prev) => {
            const next = [...prev];
            next[i] = true;
            return next;
          });
        }, delay);
        blockTimersRef.current.push(t);
      }
    },
    [playBlip],
  );

  const closeDetail = useCallback(() => {
    blockTimersRef.current.forEach((id) => window.clearTimeout(id));
    blockTimersRef.current = [];
    setDetailOpen(false);
  }, []);

  const handleToggleGrid = useCallback(() => {
    setGridMode((prev) => {
      const next = !prev;
      gridModeRef.current = next;
      if (next) {
        selectGridWinnersRef.current?.();
      }
      triggerGridRevealRef.current?.();
      return next;
    });
  }, []);

  const handleToggleSfx = useCallback(() => {
    setSfxOn((prev) => {
      const next = !prev;
      sfxRef.current = next;
      if (next) {
        playBlip(660, true);
      }
      return next;
    });
  }, [playBlip]);

  const handleSelectPalette = useCallback((p: (typeof PALETTES)[number]) => {
    setPalette(p.name);
    targetBaseRef.current = [p.rgb[0], p.rgb[1], p.rgb[2]];
  }, []);

  const handleCrossClick = useCallback(() => {
    if (gridModeRef.current || detailOpenRef.current) return;
    const jump = 3 + Math.floor(Math.random() * 4);
    targetRef.current += jump * PITCH;
    playBlip(220);
  }, [playBlip]);

  useEffect(() => {
    const v = videoRef.current;
    if (v) {
      v.play().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let W = window.innerWidth;
    let H = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    renderer.autoClear = true;

    const rt = new THREE.WebGLRenderTarget(
      Math.max(1, Math.round(W * dpr)),
      Math.max(1, Math.round(H * dpr)),
      {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
      },
    );

    const scene = new THREE.Scene();
    const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);

    const resVec = new THREE.Vector2(W, H);
    const baseVec = new THREE.Vector3(...targetBaseRef.current);

    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const bgMat = new THREE.ShaderMaterial({
      uniforms: {
        uBase: { value: baseVec },
      },
      vertexShader: BG_VERTEX_SHADER,
      fragmentShader: BG_FRAGMENT_SHADER,
      depthTest: false,
      depthWrite: false,
    });
    const bgMesh = new THREE.Mesh(quadGeo, bgMat);
    bgMesh.renderOrder = 0;
    bgMesh.frustumCulled = false;
    scene.add(bgMesh);

    const texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin("anonymous");

    const loadedTex: Array<THREE.Texture | null> = Array(experiments.length).fill(null);
    const imgAspects: number[] = Array(experiments.length).fill(0.68);
    const cardGeo = new THREE.PlaneGeometry(1, 1, 48, 1);

    interface CardState {
      mesh: THREE.Mesh;
      mat: THREE.ShaderMaterial;
      expIdx: number;
      xNorm: number;
      hoverVal: number;
      scaleVal: number;
      alphaVal: number;
      revVal: number;
      revStart: number;
      revActive: boolean;
      wasVisible: boolean;
      introDone: boolean;
      gridRect: GridRect;
    }

    const cards: CardState[] = [];
    const gridWinners = new Array<number>(experiments.length).fill(experiments.length);

    for (let i = 0; i < totalCards; i++) {
      const expIdx = i % experiments.length;
      const gr = getGridRect(expIdx, W, H);
      const isMob = W < 760;
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uX: { value: 0 },
          uRes: { value: resVec },
          uS: { value: 1 },
          uGrid: { value: 0 },
          uGR: { value: new THREE.Vector4(gr.x, gr.y, gr.w, gr.h) },
          uTopBase: { value: isMob ? 0.26 : 0.217 },
          uBotBase: { value: isMob ? 0.6 : 0.659 },
          uDistMul: { value: isMob ? 1.6 : 1.0 },
          uTex: { value: null },
          uLoaded: { value: 0 },
          uImgAspect: { value: 0.68 },
          uRev: { value: 0 },
          uSeed: { value: i * 1.37 + 0.23 },
          uHover: { value: 0 },
          uAlpha: { value: 1 },
        },
        vertexShader: CARD_VERTEX_SHADER,
        fragmentShader: CARD_FRAGMENT_SHADER,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      });

      const mesh = new THREE.Mesh(cardGeo, mat);
      mesh.renderOrder = 1;
      mesh.frustumCulled = false;
      scene.add(mesh);

      const initX = wrapX(i * PITCH - posRef.current, span);
      cards.push({
        mesh,
        mat,
        expIdx,
        xNorm: initX,
        hoverVal: 0,
        scaleVal: 1,
        alphaVal: 1,
        revVal: 0,
        revStart: 0,
        revActive: false,
        wasVisible: Math.abs(initX) < 0.62,
        introDone: false,
        gridRect: gr,
      });
    }

    experiments.forEach((exp, idx) => {
      texLoader.load(
        proxyUrl(exp.id, 800),
        (tex) => {
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          loadedTex[idx] = tex;
          const img = tex.image as HTMLImageElement | undefined;
          if (img && img.width && img.height) {
            imgAspects[idx] = img.width / img.height;
          }
          for (const c of cards) {
            if (c.expIdx === idx) {
              c.mat.uniforms.uTex.value = tex;
              c.mat.uniforms.uLoaded.value = 1;
              c.mat.uniforms.uImgAspect.value = imgAspects[idx];
            }
          }
        },
        undefined,
        () => {
          // Keep flat dark fallback
        },
      );
    });

    const postScene = new THREE.Scene();
    const postMat = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: rt.texture },
        uRes: { value: resVec },
        uTime: { value: 0 },
      },
      vertexShader: GLASS_VERTEX_SHADER,
      fragmentShader: GLASS_FRAGMENT_SHADER,
      depthTest: false,
      depthWrite: false,
    });
    const postMesh = new THREE.Mesh(quadGeo, postMat);
    postMesh.frustumCulled = false;
    postScene.add(postMesh);

    const selectGridWinners = () => {
      for (let e = 0; e < experiments.length; e++) {
        let bestIdx = e;
        let bestDist = Infinity;
        for (let copy = 0; copy < COPIES; copy++) {
          const m = copy * experiments.length + e;
          const dist = Math.abs(wrapX(m * PITCH - posRef.current, span));
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = m;
          }
        }
        gridWinners[e] = bestIdx;
      }
    };
    selectGridWinnersRef.current = selectGridWinners;
    selectGridWinners();

    const triggerGridReveal = () => {
      const now = performance.now();
      for (let i = 0; i < cards.length; i++) {
        const c = cards[i];
        c.introDone = true;
        c.revVal = 0;
        c.revStart = now + Math.random() * 120;
        c.revActive = true;
      }
    };
    triggerGridRevealRef.current = triggerGridReveal;

    let gridProg = 0;
    let hoveredCardIdx = -1;
    let lastCenterIdx = 0;
    let scrambleCounter = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartTarget = 0;
    let dragMoved = 0;

    const pickCard = (clientX: number, clientY: number): number => {
      for (let i = 0; i < cards.length; i++) {
        const c = cards[i];
        if (c.alphaVal < 0.25) continue;
        const tl = cardPt(c.xNorm, 0, 1, c.scaleVal, gridProg, c.gridRect, W, H);
        const tr = cardPt(c.xNorm, 1, 1, c.scaleVal, gridProg, c.gridRect, W, H);
        const bl = cardPt(c.xNorm, 0, 0, c.scaleVal, gridProg, c.gridRect, W, H);
        if (clientX < tl.x || clientX > tr.x) continue;
        const u = (clientX - tl.x) / Math.max(1, tr.x - tl.x);
        const topY = tl.y + (tr.y - tl.y) * u;
        if (clientY >= topY && clientY <= bl.y) {
          return i;
        }
      }
      return -1;
    };

    const onResize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(W, H, false);
      rt.setSize(Math.max(1, Math.round(W * dpr)), Math.max(1, Math.round(H * dpr)));
      resVec.set(W, H);
      const isMob = W < 760;
      for (let i = 0; i < cards.length; i++) {
        const c = cards[i];
        const gr = getGridRect(c.expIdx, W, H);
        c.gridRect = gr;
        c.mat.uniforms.uGR.value.set(gr.x, gr.y, gr.w, gr.h);
        c.mat.uniforms.uTopBase.value = isMob ? 0.26 : 0.217;
        c.mat.uniforms.uBotBase.value = isMob ? 0.6 : 0.659;
        c.mat.uniforms.uDistMul.value = isMob ? 1.6 : 1.0;
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (detailOpenRef.current || gridModeRef.current) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const mult = W < 760 ? 2 : 1;
      targetRef.current += delta * 0.00042 * mult;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (detailOpenRef.current) return;
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartTarget = targetRef.current;
      dragMoved = 0;
      const v = videoRef.current;
      if (v && v.paused) {
        v.play().catch(() => {});
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (detailOpenRef.current) {
        hoveredCardIdx = -1;
        canvas.style.cursor = "default";
        return;
      }
      if (isDragging && !gridModeRef.current) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        dragMoved = Math.max(dragMoved, Math.hypot(dx, dy));
        targetRef.current = dragStartTarget - (dx / Math.max(1, W)) * 1.1;
      }
      hoveredCardIdx = pickCard(e.clientX, e.clientY);
      canvas.style.cursor = hoveredCardIdx !== -1 ? "pointer" : "default";
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (detailOpenRef.current) return;
      if (dragMoved < 6) {
        const picked = pickCard(e.clientX, e.clientY);
        if (picked !== -1) {
          openDetail(cards[picked].expIdx);
        }
      }
    };

    const onPointerLeave = () => {
      isDragging = false;
      hoveredCardIdx = -1;
      canvas.style.cursor = "default";
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && detailOpenRef.current) {
        closeDetail();
        return;
      }
      if (detailOpenRef.current || gridModeRef.current) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        targetRef.current = Math.round(targetRef.current / PITCH + 1) * PITCH;
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        targetRef.current = Math.round(targetRef.current / PITCH - 1) * PITCH;
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };

    window.addEventListener("resize", onResize);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("keydown", onKeyDown);
    canvas.addEventListener("webglcontextlost", onContextLost);

    let rafId = 0;
    let cancelled = false;
    let startTime = performance.now();
    let lastTime = startTime;

    const tick = (now: number) => {
      if (cancelled) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsedSec = (now - startTime) / 1000;

      const tb = targetBaseRef.current;
      baseVec.x += (tb[0] - baseVec.x) * 0.05;
      baseVec.y += (tb[1] - baseVec.y) * 0.05;
      baseVec.z += (tb[2] - baseVec.z) * 0.05;

      const ease = 1 - Math.pow(1 - 0.12, dt * 30);
      posRef.current += (targetRef.current - posRef.current) * ease;

      const gridTarget = gridModeRef.current ? 1 : 0;
      gridProg += (gridTarget - gridProg) * (1 - Math.pow(0.88, dt * 60));

      let bestCenterMesh = 0;
      let bestCenterAbs = Infinity;

      for (let i = 0; i < cards.length; i++) {
        const c = cards[i];
        const x = wrapX(i * PITCH - posRef.current, span);
        c.xNorm = x;

        const absX = Math.abs(x);
        if (absX < bestCenterAbs) {
          bestCenterAbs = absX;
          bestCenterMesh = i;
        }

        const isHov = hoveredCardIdx === i ? 1 : 0;
        c.hoverVal += (isHov - c.hoverVal) * Math.min(1, dt * 14);
        c.scaleVal = 1 + 0.015 * c.hoverVal;

        const isWinner = gridWinners[c.expIdx] === i;
        const targetAlpha = gridModeRef.current ? (isWinner ? 1 : 0) : isWinner ? 1 : 1 - gridProg;
        c.alphaVal += (targetAlpha - c.alphaVal) * Math.min(1, dt * 12);

        const visible = absX < 0.62;
        if (!c.introDone) {
          if (visible) {
            const intro = Math.max(0, Math.min(1, (elapsedSec - 0.2 - absX * 0.8) / 0.9));
            c.revVal = intro;
            if (intro >= 1) {
              c.introDone = true;
              c.wasVisible = true;
            }
          } else {
            c.introDone = true;
            c.wasVisible = false;
            c.revVal = 0;
          }
        } else {
          if (visible && !c.wasVisible) {
            c.wasVisible = true;
            c.revVal = 0;
            c.revStart = now + Math.random() * 120;
            c.revActive = true;
          } else if (!visible && c.wasVisible && !gridModeRef.current) {
            c.wasVisible = false;
            c.revActive = false;
            c.revVal = 0;
          }
          if (c.revActive) {
            const prog = (now - c.revStart) / 750;
            if (prog >= 1) {
              c.revVal = 1;
              c.revActive = false;
            } else if (prog > 0) {
              c.revVal = prog;
            } else {
              c.revVal = 0;
            }
          }
        }

        const u = c.mat.uniforms;
        u.uX.value = x;
        u.uS.value = c.scaleVal;
        u.uGrid.value = gridProg;
        u.uRev.value = c.revVal;
        u.uHover.value = c.hoverVal;
        u.uAlpha.value = c.alphaVal;

        const lblEl = labelRefs.current[i];
        if (lblEl) {
          const tl = cardPt(x, 0, 1, c.scaleVal, gridProg, c.gridRect, W, H);
          const tr = cardPt(x, 1, 1, c.scaleVal, gridProg, c.gridRect, W, H);
          const onScreen = tr.x > -80 && tl.x < W + 80 && c.alphaVal > 0.04;
          if (onScreen) {
            const angle = (Math.atan2(tr.y - tl.y, tr.x - tl.x) * 180) / Math.PI;
            lblEl.style.transform = `translate3d(${(tl.x + 2).toFixed(2)}px, ${(tl.y - 0.006 * H).toFixed(2)}px, 0) translateY(-100%) rotate(${angle.toFixed(3)}deg)`;
            lblEl.style.opacity = String(c.alphaVal);
          } else {
            lblEl.style.opacity = "0";
          }
        }
      }

      const centerExp = cards[bestCenterMesh].expIdx;
      if (centerExp !== lastCenterIdx) {
        lastCenterIdx = centerExp;
        setActiveIndex(centerExp);
        playBlip(1400);
      }

      const delta = Math.abs(targetRef.current - posRef.current);
      if (titleRef.current) {
        if (delta > 0.004) {
          if (scrambleCounter % 3 === 0) {
            titleRef.current.textContent = randomCode();
          }
          scrambleCounter++;
        } else {
          titleRef.current.textContent = experiments[centerExp].label;
          scrambleCounter = 0;
        }
      }

      const v = videoRef.current;
      if (v && !v.paused) {
        const rate = Math.min(4.0, 1.0 + delta * 9.0);
        if (Math.abs(v.playbackRate - rate) > 0.05) {
          v.playbackRate = rate;
        }
      }

      renderer.setRenderTarget(rt);
      renderer.clear();
      renderer.render(scene, orthoCam);

      postMat.uniforms.uTime.value = elapsedSec;
      renderer.setRenderTarget(null);
      renderer.render(postScene, orthoCam);

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (cancelled) return;
      startTime = performance.now();
      lastTime = startTime;
      rafId = requestAnimationFrame(tick);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(startLoop);
    } else {
      startLoop();
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("keydown", onKeyDown);
      canvas.removeEventListener("webglcontextlost", onContextLost);

      for (const c of cards) c.mat.dispose();
      for (const tex of loadedTex) {
        if (tex) tex.dispose();
      }
      cardGeo.dispose();
      quadGeo.dispose();
      bgMat.dispose();
      postMat.dispose();
      rt.dispose();
      renderer.dispose();
    };
  }, [closeDetail, experiments, openDetail, playBlip, span, totalCards]);

  const activeExperiment = detailExp !== null ? experiments[detailExp] : null;
  const maxRuleIdx = Math.max(1, experiments.length - 1);

  return (
    <div className={`vektor-stage ${className}`}>
      <canvas
        ref={canvasRef}
        className="gl-canvas"
        aria-label={`${brandName} LAB experiments gallery`}
      />

      <div className="card-labels-layer" aria-hidden="true">
        {Array.from({ length: totalCards }).map((_, i) => (
          <div
            key={i}
            ref={(el) => {
              labelRefs.current[i] = el;
            }}
            className="card-label"
            style={{ opacity: 0 }}
          >
            {experiments[i % experiments.length].label}
          </div>
        ))}
      </div>

      <header>
        <div className="nav-item nav-lab-exp ui-small">
          <button
            type="button"
            className="ui-link"
            onClick={() => showToast(`LAB.EXP — ${experiments.length} EXPERIMENTS`)}
          >
            LAB.EXP
          </button>
        </div>

        <div className="nav-item nav-list-grid ui-small">
          <button type="button" className="ui-link" onClick={handleToggleGrid}>
            LIST/GRID
          </button>
        </div>

        <button
          type="button"
          className="nav-item nav-logo"
          aria-label={`${brandName} LAB Home`}
          onClick={() => {
            if (gridMode) handleToggleGrid();
            targetRef.current = 0;
          }}
        >
          <svg
            className="nav-logo-svg"
            viewBox="0 0 40 46"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <line x1="20" y1="3" x2="20" y2="33" stroke="#e7e4ee" strokeWidth="1.6" />
            <line x1="12" y1="9" x2="28" y2="9" stroke="#e7e4ee" strokeWidth="1.6" />
            <circle cx="20" cy="21" r="7" stroke="#e7e4ee" strokeWidth="1.6" />
            <circle cx="20" cy="21" r="2.4" fill="#e7e4ee" />
            <line x1="6" y1="21" x2="10.5" y2="21" stroke="#e7e4ee" strokeWidth="1.6" />
            <line x1="29.5" y1="21" x2="34" y2="21" stroke="#e7e4ee" strokeWidth="1.6" />
            <line x1="20" y1="33" x2="13.5" y2="43" stroke="#e7e4ee" strokeWidth="1.6" />
            <line x1="20" y1="33" x2="26.5" y2="43" stroke="#e7e4ee" strokeWidth="1.6" />
          </svg>
          <span className="nav-logo-text">{studioCode}</span>
        </button>

        <div className="nav-item nav-about ui-small">
          <button
            type="button"
            className="ui-link"
            onClick={() => showToast(`${brandName} LAB · CREATIVE CODE STUDIO`)}
          >
            ABOUT
          </button>
        </div>

        <div className="nav-item nav-talk ui-small">
          <button
            type="button"
            className="ui-link"
            onClick={() => showToast(`HELLO@${brandName}.LAB`)}
          >
            LET&apos;S TALK
          </button>
        </div>
      </header>

      <button
        type="button"
        className={`stage-cross ${gridMode ? "is-grid-hidden" : ""}`}
        onClick={handleCrossClick}
        aria-label="Jump ahead 3 to 6 experiments"
      >
        <video
          ref={videoRef}
          src={crossVideoUrl}
          muted
          loop
          playsInline
          autoPlay
          crossOrigin="anonymous"
        />
      </button>

      <div
        ref={titleRef}
        className={`stage-title ${gridMode ? "is-grid-hidden" : ""}`}
        aria-live="polite"
      >
        {experiments[0]?.label ?? ""}
      </div>

      <div
        className={`stage-rule ${gridMode ? "is-grid-hidden" : ""}`}
        aria-hidden="true"
      >
        <div
          className="stage-rule-tick"
          style={{ left: `${(activeIndex / maxRuleIdx) * 100}%` }}
        />
      </div>

      <footer>
        <div className="footer-item footer-sfx ui-small">
          <button
            type="button"
            className="ui-link"
            onClick={handleToggleSfx}
            aria-pressed={sfxOn}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              style={{ display: "inline-block", verticalAlign: "middle", marginRight: "5px" }}
            >
              <path
                d="M2.5 6H5.5L9.5 2.8V13.2L5.5 10H2.5V6Z"
                stroke="#e7e4ee"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              {sfxOn && (
                <>
                  <path
                    d="M11.5 5.8C12.2 6.5 12.6 7.2 12.6 8C12.6 8.8 12.2 9.5 11.5 10.2"
                    stroke="#e7e4ee"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M13.3 4.1C14.4 5.2 15 6.5 15 8C15 9.5 14.4 10.8 13.3 11.9"
                    stroke="#e7e4ee"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </>
              )}
            </svg>
            <span>SFX</span>
          </button>
        </div>

        <div className="footer-item footer-hub ui-small">EXPERIMENTS HUB</div>
        <div className="footer-item footer-vektor ui-small">{brandName}</div>
        <div className="footer-item footer-copy ui-small">{copyrightText}</div>

        <div className="footer-palette" role="group" aria-label="Background palette">
          {PALETTES.map((p) => {
            const isActive = palette === p.name;
            return (
              <button
                key={p.name}
                type="button"
                className={`palette-btn ${isActive ? "is-active" : ""}`}
                onClick={() => handleSelectPalette(p)}
                aria-pressed={isActive}
              >
                {isActive ? `▪ ${p.name}` : p.name}
              </button>
            );
          })}
        </div>
      </footer>

      <div
        className={`toast-banner ui-small ${toastMsg ? "is-visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        {toastMsg || ""}
      </div>

      <div
        className={`detail-overlay ${detailOpen ? "is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!detailOpen}
        aria-label={activeExperiment ? activeExperiment.label : "Experiment detail"}
      >
        <button
          type="button"
          className="detail-close ui-small ui-link"
          onClick={closeDetail}
        >
          CLOSE
        </button>

        <div className="detail-media-wrap">
          <div className="detail-media-frame">
            {activeExperiment && !detailImgError && (
              <img
                src={proxyUrl(activeExperiment.id, 1100)}
                alt={activeExperiment.label}
                referrerPolicy="no-referrer"
                onError={() => setDetailImgError(true)}
              />
            )}
            {activeExperiment && detailImgError && (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--mute)",
                  fontSize: "12px",
                  letterSpacing: "0.08em",
                }}
              >
                {activeExperiment.label}
              </div>
            )}
            <div className="detail-blocks" aria-hidden="true">
              {detailBlocksHidden.map((hidden, idx) => (
                <div
                  key={idx}
                  className="detail-block"
                  style={{ opacity: hidden ? 0 : 1 }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="detail-meta">
          {detailExp !== null && activeExperiment && (
            <>
              <div className="detail-kicker ui-small">
                EXPERIMENT {String(detailExp + 1).padStart(2, "0")}
              </div>
              <h2 className="detail-title">{activeExperiment.label}</h2>
              <p className="detail-desc">{activeExperiment.description}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default VektorLabGallery;