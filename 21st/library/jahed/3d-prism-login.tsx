"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  1. Portable Motion Tokens (Respects 21st.dev :root & .dark Theme Tokens)  */
/* -------------------------------------------------------------------------- */

const DEFAULT_REDIRECT_URL = "https://designs.here/?via=y3n4bdt4cbfq";

const COMPONENT_THEME = {
  "--ease-optical": "cubic-bezier(0.22, 1, 0.36, 1)",
} as React.CSSProperties;

/* -------------------------------------------------------------------------- */
/*  2. Variants                                                               */
/* -------------------------------------------------------------------------- */

const stageVariants = cva(
  "relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-background p-4 text-foreground antialiased transition-colors duration-300 selection:bg-primary/20 selection:text-foreground",
  {
    variants: {
      themeMode: {
        auto: "",
        dark: "dark",
        light: "light",
      },
    },
    defaultVariants: {
      themeMode: "auto",
    },
  }
);

const bezelVariants = cva(
  "relative z-10 w-full rounded-[28px] p-[6px] backdrop-blur-[28px] backdrop-saturate-[190%] transition-[background,transform] duration-300",
  {
    variants: {
      size: {
        default: "max-w-[416px]",
        compact: "max-w-[388px]",
        wide: "max-w-[448px]",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
);

/* -------------------------------------------------------------------------- */
/*  3. Types                                                                  */
/* -------------------------------------------------------------------------- */

export interface VertexRefractiveLoginProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSubmit">,
    VariantProps<typeof stageVariants>,
    VariantProps<typeof bezelVariants> {
  asChild?: boolean;
  /** Pure typographic brand label aligned to the top-right of the card. */
  brandName?: string;
  /** Main sign-in heading on the top-left. */
  title?: string;
  /** Supporting subtitle beneath the main heading. */
  subtitle?: string;
  /** Pre-populated email value. */
  defaultEmail?: string;
  /** Pre-populated password value. */
  defaultPassword?: string;
  /** Prompt displayed inside the translucent bottom bezel tray. */
  trayPrompt?: string;
  /** Action link displayed inside the translucent bottom bezel tray (no arrow). */
  trayActionLabel?: string;
  /** Destination URL for Login, Forgot password?, and Create free account. */
  redirectUrl?: string;
  /** Optional override URL for Forgot password?. Defaults to redirectUrl. */
  forgotPasswordHref?: string;
  /** Optional override URL for Create free account. Defaults to redirectUrl. */
  createAccountHref?: string;
  /** Enables 60fps damped camera parallax and directional border light tracking. */
  interactiveLight?: boolean;
  /** Optional custom sign-in handler (overrides default redirect on submit). */
  onSignIn?: (credentials: {
    email: string;
    password: string;
  }) => void | Promise<void>;
}

/* -------------------------------------------------------------------------- */
/*  4. Live 21st.dev Sandbox Theme Detector (Light / Dark Auto-Sync)          */
/* -------------------------------------------------------------------------- */

function parseCssBackgroundDarkness(cssColor: string): boolean | null {
  const value = cssColor.trim().toLowerCase();
  if (!value || value === "transparent") return null;

  const rgbMatch = value.match(
    /rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/
  );
  if (rgbMatch) {
    const alpha =
      rgbMatch[4] !== undefined
        ? rgbMatch[4].endsWith("%")
          ? parseFloat(rgbMatch[4]) / 100
          : parseFloat(rgbMatch[4])
        : 1;
    if (alpha < 0.05) return null;
    const r = parseFloat(rgbMatch[1]);
    const g = parseFloat(rgbMatch[2]);
    const b = parseFloat(rgbMatch[3]);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance < 0.48;
  }

  const oklchMatch = value.match(/oklch\(\s*([\d.]+)(%?)/);
  if (oklchMatch) {
    const rawL = parseFloat(oklchMatch[1]);
    const lightness = oklchMatch[2] === "%" ? rawL / 100 : rawL;
    if (!Number.isNaN(lightness)) return lightness < 0.5;
  }

  return null;
}

function useResolvedDarkMode(
  containerRef: React.RefObject<HTMLElement | null>,
  themeMode: "auto" | "dark" | "light" | null | undefined
): boolean {
  const [isDark, setIsDark] = React.useState<boolean>(() => {
    if (themeMode === "dark") return true;
    if (themeMode === "light") return false;
    if (typeof document === "undefined") return false;
    return (
      document.documentElement.classList.contains("dark") ||
      document.body?.classList.contains("dark") ||
      false
    );
  });

  React.useEffect(() => {
    if (themeMode === "dark") {
      setIsDark(true);
      return;
    }
    if (themeMode === "light") {
      setIsDark(false);
      return;
    }

    const detectTheme = (): boolean => {
      const node = containerRef.current;

      let cursor: HTMLElement | null =
        node?.parentElement ?? document.documentElement;
      while (cursor) {
        const dataTheme = cursor.getAttribute("data-theme")?.toLowerCase();
        const colorSchemeAttr = cursor.getAttribute("data-mode")?.toLowerCase();
        if (
          cursor.classList.contains("dark") ||
          dataTheme === "dark" ||
          colorSchemeAttr === "dark"
        ) {
          return true;
        }
        if (
          cursor.classList.contains("light") ||
          dataTheme === "light" ||
          colorSchemeAttr === "light"
        ) {
          return false;
        }
        cursor = cursor.parentElement;
      }

      if (node) {
        const computedBg = window.getComputedStyle(node).backgroundColor;
        const parsed = parseCssBackgroundDarkness(computedBg);
        if (parsed !== null) return parsed;
      }

      const rootVar = window
        .getComputedStyle(document.documentElement)
        .getPropertyValue("--background");
      const parsedVar = parseCssBackgroundDarkness(rootVar);
      if (parsedVar !== null) return parsedVar;

      return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
    };

    const sync = () => setIsDark(detectTheme());
    sync();

    const observer = new MutationObserver(sync);
    const targets = new Set<Element>([document.documentElement]);
    if (document.body) targets.add(document.body);

    let anc: HTMLElement | null = containerRef.current?.parentElement ?? null;
    while (anc) {
      targets.add(anc);
      anc = anc.parentElement;
    }

    targets.forEach((el) => {
      observer.observe(el, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme", "data-mode"],
      });
    });

    const mql = window.matchMedia?.("(prefers-color-scheme: dark)");
    mql?.addEventListener?.("change", sync);

    return () => {
      observer.disconnect();
      mql?.removeEventListener?.("change", sync);
    };
  }, [containerRef, themeMode]);

  return isDark;
}

/* -------------------------------------------------------------------------- */
/*  5. Custom Gile Glyphs (Pointed-Almond Eye + 6-Spoke Geometric Asterisk)   */
/* -------------------------------------------------------------------------- */

const GileAlmondEye: React.FC<{ revealed: boolean }> = ({ revealed }) => (
  <svg
    width="18"
    height="14"
    viewBox="0 0 20 16"
    fill="none"
    aria-hidden="true"
    className="shrink-0"
  >
    <path
      d="M1.1 8C3.35 4.05 6.65 2.1 10 2.1C13.35 2.1 16.65 4.05 18.9 8C16.65 11.95 13.35 13.9 10 13.9C6.65 13.9 3.35 11.95 1.1 8Z"
      fill="#111827"
    />
    <circle cx="10" cy="8" r="3.15" fill="#FFFFFF" />
    <circle cx="10" cy="8" r="1.45" fill="#111827" />
    {revealed && (
      <path
        d="M3.2 13.6L16.8 2.4"
        stroke="#111827"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    )}
  </svg>
);

const GileAsteriskGlyph: React.FC = () => (
  <svg
    width="8"
    height="8"
    viewBox="0 0 10 10"
    fill="none"
    aria-hidden="true"
    className="shrink-0"
  >
    <path
      d="M5 0.9V9.1M1.45 2.95L8.55 7.05M8.55 2.95L1.45 7.05"
      stroke="#0F172A"
      strokeWidth="1.65"
      strokeLinecap="round"
    />
  </svg>
);

/* -------------------------------------------------------------------------- */
/*  6. 60fps Dual-Theme 3D SDF Prism Engine (Dark Obsidian & Light Cyclorama) */
/* -------------------------------------------------------------------------- */

interface StudioPrism {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  rx: number;
  ry: number;
  rz: number;
  blur: number;
  opacity: number;
  lightAngle: number;
  archOffset: number;
  exposure: number;
  phase: number;
  speed: number;
}

const STUDIO_PRISMS: StudioPrism[] = [
  // Layer 1: Deep Background Bokeh Prisms
  {
    x: -1.48, y: 0.96, z: -4.25, w: 1.38, h: 1.08,
    rx: 0.38, ry: 0.44, rz: -0.34,
    blur: 0.072, opacity: 0.92, lightAngle: 0.62, archOffset: -0.18, exposure: -0.03,
    phase: 0.4, speed: 0.22,
  },
  {
    x: 0.52, y: 1.24, z: -4.05, w: 1.34, h: 1.04,
    rx: 0.46, ry: -0.28, rz: -0.38,
    blur: 0.058, opacity: 0.94, lightAngle: 2.15, archOffset: 0.14, exposure: 0.01,
    phase: 1.7, speed: 0.20,
  },
  {
    x: 1.68, y: -0.92, z: -4.15, w: 1.42, h: 1.10,
    rx: -0.32, ry: -0.42, rz: 0.28,
    blur: 0.068, opacity: 0.90, lightAngle: -0.55, archOffset: 0.20, exposure: -0.02,
    phase: 3.1, speed: 0.21,
  },
  {
    x: -1.35, y: -1.08, z: -3.95, w: 1.30, h: 1.02,
    rx: -0.36, ry: 0.38, rz: 0.32,
    blur: 0.062, opacity: 0.92, lightAngle: 1.18, archOffset: -0.15, exposure: -0.02,
    phase: 4.6, speed: 0.23,
  },

  // Layer 2: Razor-Crisp Studio Focal Plane Prisms (behind center bezel & bottom tray)
  {
    x: 0.26, y: 0.72, z: -2.75, w: 1.06, h: 0.88,
    rx: 0.32, ry: -0.38, rz: -0.36,
    blur: 0.006, opacity: 0.99, lightAngle: 2.32, archOffset: -0.22, exposure: 0.03,
    phase: 0.9, speed: 0.29,
  },
  {
    x: -0.88, y: 0.34, z: -2.62, w: 1.08, h: 0.90,
    rx: 0.24, ry: 0.50, rz: -0.24,
    blur: 0.006, opacity: 0.99, lightAngle: 0.78, archOffset: 0.16, exposure: 0.02,
    phase: 2.3, speed: 0.28,
  },
  {
    x: 1.04, y: 0.14, z: -2.48, w: 1.04, h: 1.18,
    rx: -0.22, ry: -0.52, rz: 0.16,
    blur: 0.0055, opacity: 0.99, lightAngle: -0.72, archOffset: 0.24, exposure: 0.04,
    phase: 3.6, speed: 0.27,
  },
  {
    x: 0.38, y: -0.48, z: -2.36, w: 1.14, h: 0.88,
    rx: 0.20, ry: -0.34, rz: -0.28,
    blur: 0.0055, opacity: 0.99, lightAngle: 0.28, archOffset: -0.12, exposure: 0.05,
    phase: 4.9, speed: 0.30,
  },
  {
    x: -0.62, y: -0.54, z: -2.56, w: 1.02, h: 0.86,
    rx: -0.28, ry: 0.42, rz: 0.22,
    blur: 0.0065, opacity: 0.98, lightAngle: 1.65, archOffset: 0.18, exposure: 0.01,
    phase: 5.8, speed: 0.26,
  },
  {
    x: 0.74, y: -0.92, z: -2.68, w: 1.08, h: 0.84,
    rx: 0.34, ry: -0.30, rz: -0.34,
    blur: 0.008, opacity: 0.98, lightAngle: 0.42, archOffset: 0.10, exposure: 0.03,
    phase: 1.3, speed: 0.31,
  },

  // Layer 3: Near Foreground Shallow-DOF Cinema Bokeh Prisms
  {
    x: -1.16, y: -0.66, z: -1.52, w: 0.84, h: 0.76,
    rx: -0.26, ry: 0.56, rz: 0.24,
    blur: 0.064, opacity: 0.96, lightAngle: 0.88, archOffset: -0.20, exposure: 0.04,
    phase: 2.7, speed: 0.35,
  },
  {
    x: 1.28, y: 0.76, z: -1.62, w: 0.86, h: 0.74,
    rx: 0.30, ry: -0.52, rz: -0.22,
    blur: 0.052, opacity: 0.95, lightAngle: 0.58, archOffset: -0.18, exposure: 0.05,
    phase: 4.1, speed: 0.34,
  },
  {
    x: -1.34, y: 0.22, z: -1.72, w: 0.78, h: 0.92,
    rx: 0.18, ry: 0.58, rz: -0.30,
    blur: 0.046, opacity: 0.94, lightAngle: -0.42, archOffset: 0.15, exposure: 0.02,
    phase: 5.3, speed: 0.33,
  },
];

const PRISM_VERTEX_SHADER = `
  attribute vec2 aPos;
  varying vec2 vLocal;
  varying float vKeyLight;

  uniform mat4 uProj;
  uniform vec3 uPos;
  uniform vec3 uRot;
  uniform vec2 uSize;
  uniform vec2 uCam;

  const float QUAD_PAD = 1.38;

  mat3 rotX(float a) {
    float c = cos(a), s = sin(a);
    return mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c);
  }
  mat3 rotY(float a) {
    float c = cos(a), s = sin(a);
    return mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
  }
  mat3 rotZ(float a) {
    float c = cos(a), s = sin(a);
    return mat3(c, -s, 0.0, s, c, 0.0, 0.0, 0.0, 1.0);
  }

  void main() {
    vLocal = aPos * QUAD_PAD;

    mat3 R = rotZ(uRot.z) * rotY(uRot.y) * rotX(uRot.x);
    vec3 local = vec3(vLocal.x * uSize.x, vLocal.y * uSize.y, 0.0);
    vec3 world = R * local + uPos;

    float parallaxFactor = clamp(1.42 + uPos.z * 0.25, 0.22, 1.32);
    world.x -= uCam.x * parallaxFactor;
    world.y -= uCam.y * parallaxFactor;

    vec3 normal = normalize(R * vec3(0.0, 0.0, 1.0));
    vec3 keyDir = normalize(vec3(-0.34, 0.72, 0.60));
    vKeyLight = clamp(dot(normal, keyDir) * 0.5 + 0.5, 0.0, 1.0);

    gl_Position = uProj * vec4(world, 1.0);
  }
`;

const PRISM_FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 vLocal;
  varying float vKeyLight;

  uniform vec2 uSize;
  uniform float uBlur;
  uniform float uOpacity;
  uniform float uLightAngle;
  uniform float uArchOffset;
  uniform float uExposure;
  uniform float uPhase;
  uniform float uTime;
  uniform float uDark;

  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  float ign(vec2 p) {
    vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
    return fract(magic.z * fract(dot(p, magic.xy)));
  }

  void main() {
    float aspect = uSize.x / max(0.001, uSize.y);
    vec2 metricPos = vec2(vLocal.x * aspect, vLocal.y);
    vec2 metricBounds = vec2(aspect, 1.0);

    float dist = sdRoundBox(metricPos, metricBounds, 0.024);

    float feather = max(uBlur, 0.0055);
    float rawMask = 1.0 - smoothstep(-feather * 0.85, feather * 1.45, dist);
    float alphaMask = pow(clamp(rawMask, 0.0, 1.0), 1.18);

    if (alphaMask <= 0.001) discard;

    vec2 uv = clamp(vLocal * 0.5 + 0.5, 0.0, 1.0);

    float ca = cos(uLightAngle);
    float sa = sin(uLightAngle);
    vec2 ruv = mat2(ca, -sa, sa, ca) * (uv - 0.5) + 0.5;

    float lateral = (ruv.x - 0.5 - uArchOffset) * 1.32;
    float softboxCurve = 0.13 * (1.0 - clamp(lateral * lateral, 0.0, 1.25));
    float shimmer = sin(uTime * 0.42 + uPhase + ruv.x * 2.2) * 0.022;
    float tiltResponse = (vKeyLight - 0.5) * 0.09;

    float L = clamp(ruv.y * 0.95 + softboxCurve + uExposure + shimmer + tiltResponse, 0.0, 1.0);

    // DARK MODE RAMP: Deep Studio Obsidian Occlusion -> Electric Cobalt -> Mint-Cream
    vec3 dVoid        = vec3(0.004, 0.008, 0.026);
    vec3 dAbyss       = vec3(0.010, 0.032, 0.135);
    vec3 dUltramarine = vec3(0.022, 0.145, 0.680);
    vec3 dCobalt      = vec3(0.045, 0.365, 0.965);
    vec3 dAzure       = vec3(0.145, 0.685, 1.000);
    vec3 dAqua        = vec3(0.560, 0.945, 0.935);
    vec3 dMintCream   = vec3(0.950, 0.992, 0.845);

    vec3 darkCol = mix(dVoid,        dAbyss,       smoothstep(0.00, 0.27, L));
    darkCol      = mix(darkCol,      dUltramarine, smoothstep(0.23, 0.46, L));
    darkCol      = mix(darkCol,      dCobalt,      smoothstep(0.42, 0.66, L));
    darkCol      = mix(darkCol,      dAzure,       smoothstep(0.62, 0.80, L));
    darkCol      = mix(darkCol,      dAqua,        smoothstep(0.77, 0.91, L));
    darkCol      = mix(darkCol,      dMintCream,   smoothstep(0.87, 0.995, L));

    // LIGHT MODE RAMP: Rich Architectural Jewel Sapphire -> Cerulean -> Seafoam -> Sunlit Ivory
    vec3 lSapphire    = vec3(0.032, 0.125, 0.485);
    vec3 lRoyalDeep   = vec3(0.048, 0.245, 0.780);
    vec3 lCobalt      = vec3(0.078, 0.435, 0.965);
    vec3 lCerulean    = vec3(0.205, 0.705, 1.000);
    vec3 lSeafoam     = vec3(0.595, 0.952, 0.935);
    vec3 lAquaSilk    = vec3(0.835, 0.985, 0.930);
    vec3 lSunlitCream = vec3(0.972, 0.996, 0.895);

    vec3 lightCol = mix(lSapphire,   lRoyalDeep,   smoothstep(0.00, 0.24, L));
    lightCol      = mix(lightCol,    lCobalt,      smoothstep(0.20, 0.45, L));
    lightCol      = mix(lightCol,    lCerulean,    smoothstep(0.41, 0.65, L));
    lightCol      = mix(lightCol,    lSeafoam,     smoothstep(0.61, 0.80, L));
    lightCol      = mix(lightCol,    lAquaSilk,    smoothstep(0.76, 0.90, L));
    lightCol      = mix(lightCol,    lSunlitCream, smoothstep(0.86, 0.995, L));

    vec3 col = mix(lightCol, darkCol, uDark);

    // Subtle frosted-acrylic rim catch along sunlit focal edge
    float litEdgeGlow = smoothstep(-0.045, 0.0, dist) * smoothstep(0.012, -0.008, dist);
    float focalCrispness = smoothstep(0.04, 0.006, uBlur);
    vec3 rimTint = mix(vec3(1.0, 1.0, 0.98), vec3(0.97, 1.0, 0.92), uDark);
    col = mix(col, rimTint, litEdgeGlow * focalCrispness * smoothstep(0.66, 0.96, L) * 0.45);

    // Micro-dither for zero gradient banding
    float grain = (ign(gl_FragCoord.xy) - 0.5) * 0.012;
    col = clamp(col + grain, 0.0, 1.0);

    float modeOpacity = mix(uOpacity * 0.92, uOpacity, uDark);
    float finalAlpha = alphaMask * modeOpacity;
    gl_FragColor = vec4(col * finalAlpha, finalAlpha);
  }
`;

function buildPerspectiveMatrix(
  fovDeg: number,
  aspect: number,
  near: number,
  far: number
) {
  const f = 1.0 / Math.tan((fovDeg * Math.PI) / 360);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

interface StudioSlabCanvasProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  surgeRef: React.MutableRefObject<number>;
  interactiveLight: boolean;
  isDark: boolean;
}

const StudioSlabCanvas: React.FC<StudioSlabCanvasProps> = ({
  pointerRef,
  surgeRef,
  interactiveLight,
  isDark,
}) => {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const isDarkRef = React.useRef<boolean>(isDark);
  isDarkRef.current = isDark;

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const sortedPrisms = [...STUDIO_PRISMS].sort((a, b) => a.z - b.z);
    const cam = { x: 0, y: 0 };
    let surgeVel = 0;
    let surgeOffset = 0;
    let darkBlend = isDarkRef.current ? 1 : 0;
    let rafId = 0;
    const startTime = performance.now();

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    syncCanvasSize();
    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => syncCanvasSize())
        : null;
    resizeObserver?.observe(canvas);
    window.addEventListener("resize", syncCanvasSize);

    let gl: WebGLRenderingContext | null = null;
    try {
      gl =
        (canvas.getContext("webgl2", {
          alpha: true,
          antialias: true,
          premultipliedAlpha: true,
        }) as WebGLRenderingContext | null) ||
        canvas.getContext("webgl", {
          alpha: true,
          antialias: true,
          premultipliedAlpha: true,
        });
    } catch {
      gl = null;
    }

    if (gl) {
      const compile = (type: number, src: string) => {
        const shader = gl!.createShader(type);
        if (!shader) return null;
        gl!.shaderSource(shader, src);
        gl!.compileShader(shader);
        if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) {
          gl!.deleteShader(shader);
          return null;
        }
        return shader;
      };

      const vs = compile(gl.VERTEX_SHADER, PRISM_VERTEX_SHADER);
      const fs = compile(gl.FRAGMENT_SHADER, PRISM_FRAGMENT_SHADER);
      const prog = vs && fs ? gl.createProgram() : null;

      if (prog && vs && fs) {
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);

        if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          gl.useProgram(prog);

          const quadBuffer = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
            gl.STATIC_DRAW
          );

          const aPos = gl.getAttribLocation(prog, "aPos");
          gl.enableVertexAttribArray(aPos);
          gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

          const uProj = gl.getUniformLocation(prog, "uProj");
          const uPos = gl.getUniformLocation(prog, "uPos");
          const uRot = gl.getUniformLocation(prog, "uRot");
          const uSize = gl.getUniformLocation(prog, "uSize");
          const uCam = gl.getUniformLocation(prog, "uCam");
          const uBlur = gl.getUniformLocation(prog, "uBlur");
          const uOpacity = gl.getUniformLocation(prog, "uOpacity");
          const uLightAngle = gl.getUniformLocation(prog, "uLightAngle");
          const uArchOffset = gl.getUniformLocation(prog, "uArchOffset");
          const uExposure = gl.getUniformLocation(prog, "uExposure");
          const uPhase = gl.getUniformLocation(prog, "uPhase");
          const uTime = gl.getUniformLocation(prog, "uTime");
          const uDark = gl.getUniformLocation(prog, "uDark");

          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

          const renderWebGL = (now: number) => {
            syncCanvasSize();
            const t = reducedMotion ? 0 : (now - startTime) * 0.001;

            const targetDark = isDarkRef.current ? 1 : 0;
            darkBlend += (targetDark - darkBlend) * (reducedMotion ? 1 : 0.09);

            const targetX =
              interactiveLight && !reducedMotion ? pointerRef.current.x * 0.24 : 0;
            const targetY =
              interactiveLight && !reducedMotion ? pointerRef.current.y * 0.17 : 0;
            cam.x += (targetX - cam.x) * 0.03;
            cam.y += (targetY - cam.y) * 0.03;

            if (surgeRef.current > 0) {
              surgeVel += surgeRef.current * 0.042;
              surgeRef.current = 0;
            }
            surgeOffset += surgeVel;
            surgeVel *= 0.91;
            surgeOffset *= 0.94;

            gl!.viewport(0, 0, canvas.width, canvas.height);
            gl!.clearColor(0, 0, 0, 0);
            gl!.clear(gl!.COLOR_BUFFER_BIT);

            const aspect = canvas.width / Math.max(1, canvas.height);
            gl!.uniformMatrix4fv(
              uProj,
              false,
              buildPerspectiveMatrix(48, aspect, 0.1, 25)
            );
            gl!.uniform2f(uCam, cam.x, cam.y);
            gl!.uniform1f(uTime, t);
            gl!.uniform1f(uDark, darkBlend);

            for (const p of sortedPrisms) {
              const dx = Math.sin(t * p.speed + p.phase) * 0.11;
              const dy = Math.cos(t * (p.speed * 0.84) + p.phase * 1.25) * 0.085;
              const dz = Math.sin(t * 0.2 + p.phase) * 0.06 + surgeOffset;

              const rx = p.rx + Math.sin(t * 0.26 + p.phase) * 0.065;
              const ry = p.ry + Math.cos(t * 0.22 + p.phase * 1.1) * 0.075;
              const rz = p.rz + Math.sin(t * 0.18 + p.phase * 0.85) * 0.04;

              gl!.uniform3f(uPos, p.x + dx, p.y + dy, p.z + dz);
              gl!.uniform3f(uRot, rx, ry, rz);
              gl!.uniform2f(uSize, p.w * 0.5, p.h * 0.5);
              gl!.uniform1f(uBlur, p.blur);
              gl!.uniform1f(uOpacity, p.opacity);
              gl!.uniform1f(uLightAngle, p.lightAngle);
              gl!.uniform1f(uArchOffset, p.archOffset);
              gl!.uniform1f(uExposure, p.exposure);
              gl!.uniform1f(uPhase, p.phase);

              gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
            }

            rafId = requestAnimationFrame(renderWebGL);
          };

          rafId = requestAnimationFrame(renderWebGL);

          return () => {
            cancelAnimationFrame(rafId);
            resizeObserver?.disconnect();
            window.removeEventListener("resize", syncCanvasSize);
          };
        }
      }
    }

    // Dual-Theme Studio Canvas 2D Fallback
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return () => {
        resizeObserver?.disconnect();
        window.removeEventListener("resize", syncCanvasSize);
      };
    }

    const renderFallback = (now: number) => {
      syncCanvasSize();
      const t = reducedMotion ? 0 : (now - startTime) * 0.001;
      const w = canvas.width;
      const h = canvas.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const dark = isDarkRef.current;

      const tx = interactiveLight && !reducedMotion ? pointerRef.current.x * 26 : 0;
      const ty = interactiveLight && !reducedMotion ? pointerRef.current.y * 18 : 0;
      cam.x += (tx - cam.x) * 0.032;
      cam.y += (ty - cam.y) * 0.032;

      ctx.clearRect(0, 0, w, h);

      for (const p of sortedPrisms) {
        const persp = 1.75 / Math.max(0.85, -p.z);
        const cx =
          w * 0.5 +
          (p.x + Math.sin(t * p.speed + p.phase) * 0.1) * w * 0.34 * persp -
          cam.x * persp;
        const cy =
          h * 0.5 -
          (p.y + Math.cos(t * p.speed + p.phase) * 0.08) * h * 0.38 * persp +
          cam.y * persp;
        const rw = p.w * Math.min(w, h) * 0.38 * persp;
        const rh = p.h * Math.min(w, h) * 0.38 * persp;

        ctx.save();
        if (p.blur > 0.02) {
          ctx.filter = `blur(${Math.round(p.blur * 220 * dpr)}px)`;
        }
        ctx.translate(cx, cy);
        ctx.rotate(p.rz + Math.sin(t * 0.18 + p.phase) * 0.04);

        const gx = Math.cos(p.lightAngle + Math.PI * 0.5) * rw * 0.55;
        const gy = Math.sin(p.lightAngle + Math.PI * 0.5) * rh * 0.55;
        const grad = ctx.createLinearGradient(-gx, gy, gx, -gy);

        if (dark) {
          grad.addColorStop(0.0, "#010207");
          grad.addColorStop(0.28, "#030B2E");
          grad.addColorStop(0.48, "#072BC2");
          grad.addColorStop(0.68, "#1068FF");
          grad.addColorStop(0.82, "#38D2FF");
          grad.addColorStop(0.92, "#9EF8EA");
          grad.addColorStop(1.0, "#F2FCD8");
        } else {
          grad.addColorStop(0.0, "#08207C");
          grad.addColorStop(0.26, "#0C3EC8");
          grad.addColorStop(0.50, "#1470F8");
          grad.addColorStop(0.70, "#35B6FF");
          grad.addColorStop(0.85, "#99F4EE");
          grad.addColorStop(1.0, "#F7FEE6");
        }

        ctx.globalAlpha = dark ? p.opacity : p.opacity * 0.92;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(-rw * 0.5, -rh * 0.5, rw, rh, 6 * dpr);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(renderFallback);
    };

    rafId = requestAnimationFrame(renderFallback);
    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", syncCanvasSize);
    };
  }, [interactiveLight, pointerRef, surgeRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 block size-full"
    />
  );
};

/* -------------------------------------------------------------------------- */
/*  7. Main Component: VertexRefractiveLogin                                  */
/* -------------------------------------------------------------------------- */

const VertexRefractiveLogin = React.forwardRef<
  HTMLDivElement,
  VertexRefractiveLoginProps
>(
  (
    {
      className,
      style,
      asChild = false,
      themeMode = "auto",
      size = "default",
      brandName = "Vertex",
      title = "Welcome back",
      subtitle = "Enter your credentials to access your workspace.",
      defaultEmail = "domas@peakstudio.lt",
      defaultPassword = "peak2026!",
      trayPrompt = "Don't have a workspace?",
      trayActionLabel = "Create free account",
      redirectUrl = DEFAULT_REDIRECT_URL,
      forgotPasswordHref,
      createAccountHref,
      interactiveLight = true,
      onSignIn,
      ...props
    },
    forwardedRef
  ) => {
    const Comp = asChild ? Slot : "div";

    const stageInternalRef = React.useRef<HTMLDivElement | null>(null);
    const setStageRefs = React.useCallback(
      (node: HTMLDivElement | null) => {
        stageInternalRef.current = node;
        if (typeof forwardedRef === "function") {
          forwardedRef(node);
        } else if (forwardedRef) {
          (forwardedRef as React.MutableRefObject<HTMLDivElement | null>).current =
            node;
        }
      },
      [forwardedRef]
    );

    const isDark = useResolvedDarkMode(stageInternalRef, themeMode);

    const [email, setEmail] = React.useState(defaultEmail);
    const [password, setPassword] = React.useState(defaultPassword);
    const [showPassword, setShowPassword] = React.useState(false);
    const [passwordFocused, setPasswordFocused] = React.useState(false);
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const bezelRef = React.useRef<HTMLDivElement | null>(null);
    const pointerRef = React.useRef({ x: 0, y: 0 });
    const surgeRef = React.useRef(0);
    const [lightAngle, setLightAngle] = React.useState({ x: 22, y: 10 });

    const resolvedForgotHref = forgotPasswordHref ?? redirectUrl;
    const resolvedCreateHref = createAccountHref ?? redirectUrl;

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!interactiveLight) return;
      const stageRect = e.currentTarget.getBoundingClientRect();
      pointerRef.current.x =
        ((e.clientX - stageRect.left) / Math.max(1, stageRect.width) - 0.5) * 2;
      pointerRef.current.y =
        -((e.clientY - stageRect.top) / Math.max(1, stageRect.height) - 0.5) * 2;

      if (bezelRef.current) {
        const r = bezelRef.current.getBoundingClientRect();
        setLightAngle({
          x: Math.max(
            0,
            Math.min(100, ((e.clientX - r.left) / Math.max(1, r.width)) * 100)
          ),
          y: Math.max(
            0,
            Math.min(100, ((e.clientY - r.top) / Math.max(1, r.height)) * 100)
          ),
        });
      }
    };

    const handlePointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
      setLightAngle({ x: 22, y: 10 });
    };

    const navigateExternal = (url: string) => {
      const opened = window.open(url, "_blank", "noopener,noreferrer");
      if (!opened) {
        window.location.assign(url);
      }
    };

    const handleSignIn = async (e: React.FormEvent) => {
      e.preventDefault();
      surgeRef.current = 1;

      if (onSignIn) {
        setIsSubmitting(true);
        try {
          await onSignIn({ email: email.trim(), password });
        } finally {
          setIsSubmitting(false);
        }
        return;
      }

      navigateExternal(redirectUrl);
    };

    // Dual-Theme Outer Refractive Glass Bezel Surface
    const bezelSurfaceStyle: React.CSSProperties = isDark
      ? {
          background:
            "linear-gradient(165deg, rgba(20, 34, 66, 0.42) 0%, rgba(8, 15, 34, 0.34) 55%, rgba(14, 28, 58, 0.42) 100%)",
        }
      : {
          background:
            "linear-gradient(165deg, rgba(255, 255, 255, 0.72) 0%, rgba(240, 246, 255, 0.62) 55%, rgba(230, 240, 254, 0.70) 100%)",
        };

    // Crisp 1px physical crystal rim (specular refraction, zero blurry shadow/glow)
    const bezelRimMaskStyle: React.CSSProperties = {
      padding: "1px",
      background: isDark
        ? `radial-gradient(280px circle at ${lightAngle.x}% ${lightAngle.y}%, rgba(255,255,255,0.52), rgba(186,238,255,0.20) 44%, rgba(255,255,255,0.09) 100%)`
        : `radial-gradient(280px circle at ${lightAngle.x}% ${lightAngle.y}%, rgba(255,255,255,1.0), rgba(255,255,255,0.78) 44%, rgba(15,23,42,0.14) 100%)`,
      WebkitMask:
        "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
      WebkitMaskComposite: "xor",
      maskComposite: "exclude",
    };

    // Inner Chamber Surface (Smoked Obsidian in Dark Mode | Gile Porcelain Frost in Light Mode)
    const innerChamberStyle: React.CSSProperties = isDark
      ? {
          backgroundColor: "rgba(6, 9, 19, 0.86)",
          backgroundImage:
            "linear-gradient(175deg, rgba(255, 255, 255, 0.065) 0%, rgba(255, 255, 255, 0.01) 40%, rgba(0, 0, 0, 0.16) 100%)",
          boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.14)",
        }
      : {
          backgroundColor: "rgba(244, 246, 250, 0.92)",
          backgroundImage:
            "linear-gradient(175deg, rgba(255, 255, 255, 0.92) 0%, rgba(245, 247, 252, 0.86) 52%, rgba(236, 241, 249, 0.90) 100%)",
          boxShadow:
            "inset 0 1px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(15, 23, 42, 0.04)",
        };

    // Tactile recessed white Gile input pill bevel
    const whitePillStyle: React.CSSProperties = {
      backgroundColor: "#FFFFFF",
      boxShadow: isDark
        ? "inset 0 1px 0 #FFFFFF, inset 0 -1px 0 rgba(15, 23, 42, 0.08)"
        : "inset 0 1px 0 #FFFFFF, inset 0 -1px 0 rgba(15, 23, 42, 0.05)",
    };

    // Overhead-lit royal blue button bevel (crisp directional light, zero neon shadow)
    const primaryButtonLightStyle: React.CSSProperties = {
      backgroundImage: "linear-gradient(180deg, #257BFF 0%, #0D63F3 100%)",
      boxShadow:
        "inset 0 1px 0 rgba(255, 255, 255, 0.38), inset 0 -1px 0 rgba(4, 24, 82, 0.35)",
    };

    const pillClassName = cn(
      "group relative flex h-[42px] w-full cursor-text items-center rounded-[10px] border px-3.5 transition-colors duration-150",
      isDark
        ? "border-white/90 focus-within:border-sky-400"
        : "border-slate-200/95 focus-within:border-[#146EF5]"
    );

    return (
      <Comp
        ref={setStageRefs}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ ...COMPONENT_THEME, ...style }}
        className={cn(stageVariants({ themeMode }), className)}
        {...props}
      >
        {/* Adaptive Studio Backdrop: Deep Obsidian in Dark Mode | Cool Studio Cyclorama in Light Mode */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            background: isDark
              ? "radial-gradient(95% 85% at 52% 48%, #040B1E 0%, #01030A 58%, #000104 100%)"
              : "radial-gradient(95% 85% at 52% 48%, #F6F8FC 0%, #E9EFF8 58%, #DCE5F3 100%)",
          }}
        />

        {/* 60fps Dual-Theme 3D SDF Studio Prism Field */}
        <StudioSlabCanvas
          pointerRef={pointerRef}
          surgeRef={surgeRef}
          interactiveLight={interactiveLight}
          isDark={isDark}
        />

        {/* Subtle Optical Edge Framing */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: isDark
              ? "radial-gradient(125% 105% at 50% 50%, transparent 56%, rgba(0, 1, 5, 0.56) 100%)"
              : "radial-gradient(125% 105% at 50% 50%, transparent 60%, rgba(191, 206, 228, 0.38) 100%)",
          }}
        />

        {/* Two-Tier Double-Bezel Refractive Glass Housing */}
        <div
          ref={bezelRef}
          className={cn(
            bezelVariants({ size }),
            !isDark && "backdrop-brightness-105"
          )}
          style={bezelSurfaceStyle}
        >
          {/* Razor-Crisp 1px Specular Glass Rim */}
          <div
            aria-hidden="true"
            style={bezelRimMaskStyle}
            className="pointer-events-none absolute inset-0 rounded-[28px]"
          />

          {/* Top Inner Chamber */}
          <div
            className={cn(
              "relative rounded-[22px] border px-7 pb-6 pt-7 backdrop-blur-xl transition-colors duration-300",
              isDark
                ? "border-white/[0.09] text-slate-50"
                : "border-slate-900/[0.07] text-slate-900"
            )}
            style={innerChamberStyle}
          >
            {/* Card Header: Left Welcome Back + Subtext | Right-Aligned Brand Name (No Logo) */}
            <div className="mb-6 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h1
                  className={cn(
                    "text-[22px] font-semibold leading-[1.18] tracking-[-0.03em]",
                    isDark ? "text-slate-50" : "text-slate-900"
                  )}
                >
                  {title}
                </h1>
                <p
                  className={cn(
                    "mt-1.5 text-[13px] leading-[1.45]",
                    isDark ? "text-slate-400" : "text-slate-500"
                  )}
                >
                  {subtitle}
                </p>
              </div>

              {brandName ? (
                <span
                  className={cn(
                    "shrink-0 pt-0.5 text-right text-[14px] font-semibold tracking-[-0.03em] select-none",
                    isDark ? "text-slate-100/85" : "text-slate-900/85"
                  )}
                >
                  {brandName}
                </span>
              ) : null}
            </div>

            {/* Single-State Sign-In Form */}
            <form onSubmit={handleSignIn} noValidate>
              <div className="space-y-[6px]">
                <label style={whitePillStyle} className={pillClassName}>
                  <span className="w-[80px] shrink-0 text-[13px] font-normal text-[#94A3B8] select-none">
                    Email
                  </span>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@studio.com"
                    className="min-w-0 flex-1 bg-transparent text-[13.5px] font-medium text-[#0F172A] caret-[#0F172A] placeholder:text-[#94A3B8]/70 focus:outline-none"
                  />
                </label>

                <label style={whitePillStyle} className={pillClassName}>
                  <span className="w-[80px] shrink-0 text-[13px] font-normal text-[#94A3B8] select-none">
                    Password
                  </span>

                  <div className="relative flex min-w-0 flex-1 items-center">
                    {!showPassword && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 flex items-center gap-[4px] overflow-hidden"
                      >
                        {password.length > 0 ? (
                          <>
                            {Array.from({
                              length: Math.min(password.length, 20),
                            }).map((_, idx) => (
                              <GileAsteriskGlyph key={idx} />
                            ))}
                            {passwordFocused && (
                              <span className="ml-[1px] h-[15px] w-[1.5px] animate-pulse bg-[#0F172A]" />
                            )}
                          </>
                        ) : (
                          <span className="text-[13px] font-normal text-[#94A3B8]/70">
                            Enter password
                          </span>
                        )}
                      </div>
                    )}

                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      autoComplete="current-password"
                      value={password}
                      onFocus={() => setPasswordFocused(true)}
                      onBlur={() => setPasswordFocused(false)}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={showPassword ? "Enter password" : ""}
                      className={cn(
                        "h-full w-full bg-transparent text-[13.5px] font-medium focus:outline-none",
                        showPassword
                          ? "text-[#0F172A] caret-[#0F172A] placeholder:text-[#94A3B8]/70"
                          : "text-transparent caret-transparent selection:bg-sky-500/20 selection:text-transparent"
                      )}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setShowPassword((prev) => !prev);
                    }}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="ml-2 inline-flex size-6 shrink-0 items-center justify-center rounded-md opacity-90 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <GileAlmondEye revealed={showPassword} />
                  </button>
                </label>
              </div>

              <div className="mt-5 flex items-center justify-between">
                <a
                  href={resolvedForgotHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "text-[12.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:rounded-sm",
                    isDark
                      ? "text-[#3B82F6] hover:text-[#60A5FA]"
                      : "text-[#146EF5] hover:text-[#0B53C6]"
                  )}
                >
                  Forgot password?
                </a>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={primaryButtonLightStyle}
                  className="inline-flex h-[36px] min-w-[88px] items-center justify-center rounded-[9px] bg-[#146EF5] px-[22px] text-[13px] font-semibold text-white transition-[filter,transform] duration-150 hover:brightness-110 active:translate-y-[0.5px] disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {isSubmitting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    "Login"
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Translucent Frosted Bottom Tray (Refracts Prisms Behind It, No Arrow Icon) */}
          <div className="flex items-center justify-center gap-1.5 px-4 pb-2.5 pt-3 text-[13px]">
            <span
              className={cn(
                "transition-colors duration-300",
                isDark ? "text-[#CBD5E1]/75" : "text-slate-600"
              )}
            >
              {trayPrompt}
            </span>
            <a
              href={resolvedCreateHref}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "font-semibold transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:rounded-sm",
                isDark ? "text-white" : "text-slate-950"
              )}
            >
              {trayActionLabel}
            </a>
          </div>
        </div>
      </Comp>
    );
  }
);

VertexRefractiveLogin.displayName = "VertexRefractiveLogin";

export { VertexRefractiveLogin, stageVariants, bezelVariants };