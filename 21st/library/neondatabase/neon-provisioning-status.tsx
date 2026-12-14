"use client"

import { useEffect, useRef, useState, type CSSProperties, type ComponentProps, type ComponentProps as ComponentPropsAnimatedWash, type ComponentProps as ComponentPropsNeonLoader, type ReactNode } from "react"
import { cn, cn as cnAnimatedWash, cn as cnButton, cn as cnNeonLoader } from "@/lib/utils"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

// ---- inlined from src/components/animated-wash/animated-wash-shader.ts ----
/*
 * Adapted from paper-design/shaders (GrainGradient concept)
 * https://github.com/paper-design/shaders — Apache-2.0.
 *
 * The visual shader for AnimatedWash, kept separate from the React mount.
 *
 * Fragment shader uniforms:
 * - u_resolution (vec2): canvas resolution in pixels
 * - u_time (float): animation time in seconds (pre-multiplied by speed)
 * - u_intensity (float): 0-1 strength of the smooth gradient under the grain
 * - u_noise (float): 0-1 grain strength over the gradient
 * - u_grain (float): grain cell size in device pixels
 * - u_lift (float): 0-1 hover lift; raises the field and brightens it
 * - u_color (vec3): wash color, sampled from currentColor at mount
 */

export const WASH_VERTEX = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const WASH_FRAGMENT = `
precision mediump float;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_intensity;
uniform float u_noise;
uniform float u_grain;
uniform float u_lift;
uniform vec3 u_color;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  // Dense at the bottom, dissolving upward; hover lifts the field.
  float grad = pow(clamp(1.0 - uv.y + u_lift * 0.18, 0.0, 1.0), 3.2);

  // Chunky grain cells. Each cell crossfades between its current and
  // next roll, so the field breathes instead of strobing; a per-cell
  // phase offset desynchronizes neighbours.
  vec2 cell = floor(gl_FragCoord.xy / max(u_grain, 1.0));
  float phase = hash(cell) * 6.2831;
  float t = u_time * 1.4 + phase;
  float tick = floor(t);
  float f = smoothstep(0.0, 1.0, fract(t));
  float g1 = hash(cell + vec2(tick * 0.37, tick * 0.11));
  float g2 = hash(cell + vec2((tick + 1.0) * 0.37, (tick + 1.0) * 0.11));
  float g = mix(g1, g2, f);

  // Grain survives where its roll beats the local density threshold —
  // a soft threshold, so specks fade in and out instead of popping.
  float grain = smoothstep(1.0 - grad * 0.85 - 0.12, 1.0 - grad * 0.85, g) *
    (0.35 + 0.65 * g);
  // Kept quiet: the wash is atmosphere, never a surface. Hover warms it.
  float alpha = (grad * u_intensity + grain * grad * u_noise) *
    (0.22 + u_lift * 0.14);

  gl_FragColor = vec4(u_color * alpha, alpha);
}
`;

// ---- inlined from src/components/animated-wash/animated-wash.tsx ----
/*
 * Adapted from paper-design/shaders (GrainGradient concept)
 * https://github.com/paper-design/shaders — Apache-2.0.
 *
 * Neon UI fork: a single-purpose WebGL wash — a color gradient rising from
 * the bottom edge, dithered with animated grain. Color comes from
 * currentColor at mount (same contract as NeonLoader), so the status hue
 * or theme drives it with zero props. Hovering the nearest interactive
 * ancestor lifts and warms the field. Static under reduced motion.
 * The GLSL lives in animated-wash-shader.ts.
 */



export type AnimatedWashProps = Omit<ComponentPropsAnimatedWash<"canvas">, "children"> & {
  /** Grain refresh speed multiplier; 0 freezes the field. */
  speed?: number;
  /** 0-1 strength of the smooth gradient under the grain. */
  intensity?: number;
  /** 0-1 grain strength over the gradient. */
  noise?: number;
  /** Grain cell size in device pixels; bigger reads chunkier. */
  grainSize?: number;
};

/** How fast the hover lift eases toward its target each frame. */
const LIFT_EASE = 0.08;

/**
 * Seconds for a dial change to close ~63% of its gap — uniforms ease
 * toward their targets each frame, so a dragged slider glides
 * instead of snapping.
 */
const SMOOTH_TAU = 0.12;

const parseColor = (css: string): [number, number, number] => {
  const probe = document.createElement("canvas");
  probe.width = 1;
  probe.height = 1;
  const context = probe.getContext("2d");

  if (!context) {
    return [0, 0.9, 0.6];
  }

  context.fillStyle = css;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return [(r ?? 0) / 255, (g ?? 0) / 255, (b ?? 0) / 255];
};

const warnDev = (message: string) => {
  if (typeof process !== "undefined" && process.env.NODE_ENV !== "production") {
    console.warn(message);
  }
};

const compile = (
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null => {
  const shader = gl.createShader(type);

  if (!shader) {
    return null;
  }

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    warnDev(
      `neon-ui: shader compile failed: ${gl.getShaderInfoLog(shader) ?? "unknown"}`
    );
    gl.deleteShader(shader);
    return null;
  }

  return shader;
};

export const AnimatedWash = ({
  className,
  grainSize = 3,
  intensity = 0.2,
  noise = 0.35,
  speed = 1,
  ...props
}: AnimatedWashProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Shader time, accumulated frame by frame so a speed change scales
  // the flow from here instead of teleporting the whole field.
  const phaseRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  // Smoothed dial values, persisting across prop-driven re-inits.
  const smoothedRef = useRef<Record<string, number> | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
    });

    if (!gl) {
      return;
    }

    const vertex = compile(gl, gl.VERTEX_SHADER, WASH_VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, WASH_FRAGMENT);
    const program = gl.createProgram();

    if (!(vertex && fragment && program)) {
      if (vertex) {
        gl.deleteShader(vertex);
      }
      if (fragment) {
        gl.deleteShader(fragment);
      }
      return;
    }

    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      warnDev(
        `neon-ui: program link failed: ${gl.getProgramInfoLog(program) ?? "unknown"}`
      );
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      return;
    }

    // oxlint-disable-next-line react/react-compiler -- WebGL method, not a React hook
    gl.useProgram(program);

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, "u_resolution");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uIntensity = gl.getUniformLocation(program, "u_intensity");
    const uNoise = gl.getUniformLocation(program, "u_noise");
    const uGrain = gl.getUniformLocation(program, "u_grain");
    const uLift = gl.getUniformLocation(program, "u_lift");
    const uColor = gl.getUniformLocation(program, "u_color");

    const color = parseColor(getComputedStyle(canvas).color);
    gl.uniform3f(uColor, color[0], color[1], color[2]);
    const targets: Record<string, number> = {
      grainSize,
      intensity,
      noise,
      speed,
    };

    smoothedRef.current ??= { ...targets };
    const smoothed = smoothedRef.current;

    /** Ease every dial toward its target and upload; k=1 snaps. */
    const applyUniforms = (k: number) => {
      for (const key of Object.keys(targets)) {
        const current = smoothed[key] ?? targets[key] ?? 0;
        smoothed[key] = current + ((targets[key] ?? 0) - current) * k;
      }

      gl.uniform1f(uIntensity, smoothed.intensity ?? intensity);
      gl.uniform1f(uNoise, smoothed.noise ?? noise);
      gl.uniform1f(uGrain, smoothed.grainSize ?? grainSize);
    };
    gl.uniform1f(uLift, 0);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let frame = 0;
    let lift = 0;
    let liftTarget = 0;
    let staticFrame = false;

    const renderStatic = () => {
      applyUniforms(1);
      gl.uniform1f(uTime, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const resize = () => {
      const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.round(canvas.clientHeight * dpr));

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }

      gl.uniform2f(uResolution, canvas.width, canvas.height);
    };

    const observer = new ResizeObserver(() => {
      resize();

      if (staticFrame) {
        renderStatic();
      }
    });
    observer.observe(canvas);
    resize();

    const dispose = () => {
      observer.disconnect();
      gl.deleteBuffer(quad);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };

    // React to hover on the nearest interactive ancestor (the card link),
    // falling back to the direct parent.
    const hoverHost =
      canvas.closest("a, button, [data-wash-hover]") ?? canvas.parentElement;
    const raiseLift = () => {
      liftTarget = 1;
    };
    const dropLift = () => {
      liftTarget = 0;
    };
    hoverHost?.addEventListener("pointerenter", raiseLift);
    hoverHost?.addEventListener("pointerleave", dropLift);

    const draw = (now: number) => {
      const last = lastFrameRef.current ?? now;
      lastFrameRef.current = now;
      // Skip GL work while hidden — keep the loop alive, drop the cost.
      if (!(canvas.checkVisibility?.() ?? true)) {
        frame = requestAnimationFrame(draw);
        return;
      }

      lift += (liftTarget - lift) * LIFT_EASE;
      gl.uniform1f(uLift, lift);
      const dt = (now - last) / 1000;
      applyUniforms(1 - Math.exp(-dt / SMOOTH_TAU));
      phaseRef.current += dt * (smoothed.speed ?? speed);
      gl.uniform1f(uTime, phaseRef.current);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frame = requestAnimationFrame(draw);
    };

    const cleanupHover = () => {
      hoverHost?.removeEventListener("pointerenter", raiseLift);
      hoverHost?.removeEventListener("pointerleave", dropLift);
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (reduced.matches || speed === 0) {
      staticFrame = true;
      resize();
      renderStatic();
      return () => {
        cleanupHover();
        dispose();
      };
    }

    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      cleanupHover();
      dispose();
    };
  }, [grainSize, intensity, noise, speed]);

  return (
    <canvas
      aria-hidden="true"
      className={cnAnimatedWash("size-full", className)}
      data-slot="animated-wash"
      ref={canvasRef}
      {...props}
    />
  );
};

// ---- inlined from src/components/neon-loader/neon-loader.tsx ----
export type NeonLoaderSize = "sm" | "md" | "lg";

export interface LoaderMark {
  /** SVG path data for the mark, in the mark's own coordinate space. */
  path: string;
  /** ViewBox width of the path. */
  width: number;
  /** ViewBox height of the path. */
  height: number;
}

export type NeonLoaderProps = Omit<ComponentPropsNeonLoader<"div">, "children"> & {
  /** Accessible status text and, by default, the visible label. */
  label?: string;
  /** Preset or exact pixel size of the Neon mark. */
  size?: NeonLoaderSize | number;
  /** Hide the visible label while retaining it for assistive technology. */
  showLabel?: boolean;
  /** Remove status semantics when the loader is purely decorative. */
  decorative?: boolean;
  /** Duration of one noise-resolve loop in milliseconds. */
  duration?: number;
  /** Swap the Neon mark for your own logo path. */
  mark?: LoaderMark;
};

/* ─────────────────────────────────────────────────────────
 * ANIMATION STORYBOARD (one loop, canvas-rendered)
 *
 *   0%   pure grain, logo fully hidden
 *  20%   grain starts collapsing into the mark
 *  45%   mark fully resolved, grain gone
 *  78%   mark holds solid
 * 100%   mark dissolved back into grain; loop restarts
 * ───────────────────────────────────────────────────────── */
const LOADER_TIMING = {
  /** One full noise → logo → noise loop. */
  durationMs: 4000,
  /** Mark begins dissolving. */
  holdEnd: 0.78,
  /** Mark fully resolved. */
  holdStart: 0.45,
  /** Grain refresh rate in frames per second. */
  noiseFps: 20,
  /** Grain begins collapsing into the mark. */
  resolveStart: 0.2,
};

const LOADER_SIZE: Record<NeonLoaderSize, number> = {
  lg: 48,
  md: 32,
  sm: 24,
};

/** Official Neon mark, from the published brand SVG (viewBox 0 0 31.3 31.6). */
const NEON_MARK_PATH =
  "M31.3,0v31.6l-12.2-10.6v10.6H0V0h31.3ZM3.8,27.7h11.4v-15.2l12.2,10.8V3.8H3.8s0,23.9,0,23.9Z";

const MARK_WIDTH = 31.3;
const MARK_HEIGHT = 31.6;

/** Default mark: the official Neon logo. */
const NEON_MARK: LoaderMark = {
  height: MARK_HEIGHT,
  path: NEON_MARK_PATH,
  width: MARK_WIDTH,
};

/** Encode any mark as an SVG data URI for use as a CSS mask. */
const markUri = (mark: LoaderMark) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${mark.width} ${mark.height}"><path d="${mark.path}"/></svg>`
  )}`;
/** Mask cells per row: fine enough to read as grain over the crisp mark. */
const GRID = 40;

/** Deterministic pseudo-random noise, stable for a given cell and tick. */
const hashNoise = (cell: number, tick: number) => {
  const raw = Math.sin(cell * 127.1 + tick * 311.7) * 43_758.5453;
  return raw - Math.floor(raw);
};

/** Smoothstep ease-in-out: slow start, fast middle, slow settle. */
const easeInOut = (x: number) => x * x * (3 - 2 * x);

/** 0 → all grain, 1 → fully resolved mark. */
const resolveProgress = (t: number) => {
  const { holdEnd, holdStart, resolveStart } = LOADER_TIMING;

  if (t < resolveStart) {
    return 0;
  }
  if (t < holdStart) {
    return easeInOut((t - resolveStart) / (holdStart - resolveStart));
  }
  if (t < holdEnd) {
    return 1;
  }

  return 1 - easeInOut((t - holdEnd) / (1 - holdEnd));
};

export const NeonLoader = ({
  className,
  decorative = false,
  duration = LOADER_TIMING.durationMs,
  label = "Loading",
  mark = NEON_MARK,
  showLabel = false,
  size = "md",
  ...props
}: NeonLoaderProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const resolvedSize = typeof size === "number" ? size : LOADER_SIZE[size];

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");

    if (!context) {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelSize = resolvedSize * dpr;
    canvas.width = pixelSize;
    canvas.height = pixelSize;

    const cellSize = pixelSize / GRID;
    const scale = pixelSize / Math.max(mark.width, mark.height);
    const markShape = new Path2D(mark.path);

    const styles = getComputedStyle(canvas);
    const primary = styles.color;
    const mono =
      styles.getPropertyValue("--muted-foreground").trim() || "#9ca3af";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const drawResolvedMark = () => {
      context.clearRect(0, 0, pixelSize, pixelSize);
      context.save();
      context.fillStyle = primary;
      context.scale(scale, scale);
      // oxlint-disable-next-line unicorn/no-array-fill-with-reference-type -- canvas path fill, not Array#fill
      context.fill(markShape, "nonzero");
      context.restore();
    };

    const draw = (now: number) => {
      // Skip canvas work while hidden — keep the loop alive, drop the cost.
      if (!(canvas.checkVisibility?.() ?? true)) {
        frame = requestAnimationFrame(draw);
        return;
      }

      const t = (now % duration) / duration;
      const progress = resolveProgress(t);
      const tick = Math.floor((now / 1000) * LOADER_TIMING.noiseFps);

      context.clearRect(0, 0, pixelSize, pixelSize);

      // 1. Draw the crisp vector mark: monochrome while grainy, easing
      // into the neon primary as it resolves. Never redrawn as blocks.
      context.save();
      context.scale(scale, scale);
      context.fillStyle = mono;
      // oxlint-disable-next-line unicorn/no-array-fill-with-reference-type -- canvas path fill, not Array#fill
      context.fill(markShape, "nonzero");

      if (progress > 0) {
        context.globalAlpha = progress ** 1.5;
        context.fillStyle = primary;
        // oxlint-disable-next-line unicorn/no-array-fill-with-reference-type -- canvas path fill, not Array#fill
        context.fill(markShape, "nonzero");
        context.globalAlpha = 1;
      }

      context.restore();

      // 2. Erode it with grain: cells whose noise exceeds the resolve
      // progress are punched out, so low progress = mostly static.
      context.globalCompositeOperation = "destination-out";

      for (let cell = 0; cell < GRID * GRID; cell += 1) {
        const noise = hashNoise(cell, tick);

        if (noise < progress) {
          continue;
        }

        const x = (cell % GRID) * cellSize;
        const y = Math.floor(cell / GRID) * cellSize;

        context.globalAlpha = 0.55 + noise * 0.45;
        context.fillRect(x, y, cellSize + 0.5, cellSize + 0.5);
      }

      context.globalCompositeOperation = "source-over";
      context.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };

    if (reduced.matches) {
      drawResolvedMark();
      return;
    }

    frame = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(frame);
  }, [duration, resolvedSize, mark]);

  return (
    <div
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : label}
      aria-live={decorative ? undefined : "polite"}
      className={cnNeonLoader("inline-flex items-center gap-3", className)}
      data-slot="neon-loader"
      role={decorative ? undefined : "status"}
      {...props}
    >
      <canvas
        aria-hidden="true"
        className="shrink-0 text-primary"
        ref={canvasRef}
        style={{ height: resolvedSize, width: resolvedSize }}
      />
      {showLabel ? (
        <span className="font-mono text-[10px] text-muted-foreground">
          {label}
        </span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </div>
  );
};

export type NeonMarkShimmerProps = Omit<ComponentPropsNeonLoader<"span">, "children"> & {
  /** Pixel height of the mark; width follows the mark's aspect ratio. */
  size?: number;
  /** Swap the Neon mark for your own logo path. */
  mark?: LoaderMark;
};

/**
 * The Neon mark painted with the shadcn `shimmer` gradient. Mount it next to
 * a `shimmer` text element and both sweep on the same clock; tune both at
 * once with `shimmer-duration-*` / `shimmer-color-*` on a shared parent.
 */
export const NeonMarkShimmer = ({
  className,
  mark = NEON_MARK,
  size = 16,
  style,
  ...props
}: NeonMarkShimmerProps) => (
  <span
    aria-hidden="true"
    className={cnNeonLoader("neon-mark-shimmer shrink-0", className)}
    data-slot="neon-mark-shimmer"
    style={
      {
        "--neon-mark-uri": `url("${markUri(mark)}")`,
        height: size,
        width: (size * mark.width) / mark.height,
        ...style,
      } as CSSProperties
    }
    {...props}
  />
);

// ---- inlined from src/components/ui/button.tsx ----
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cnButton(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants };

export type ProvisioningState = "provisioning" | "waking" | "error";

export type ProvisioningStatusProps = Omit<
  ComponentProps<"div">,
  "title" | "children"
> & {
  /** Lifecycle state the panel narrates. */
  state?: ProvisioningState;
  /** Override the state's default headline. */
  title?: string;
  /**
   * The status detail line, e.g. "Creating Neon project…". Swapping it
   * crossfades in place — feed it live progress from your API.
   */
  detail?: string;
  /** Renders the retry action in the error state. */
  onRetry?: () => void;
  /** Label for the retry action. */
  retryLabel?: string;
  /**
   * "panel" draws the house surface; "bare" renders naked for
   * embedding inside an already-bordered pane.
   */
  variant?: "panel" | "bare";
  /** Vertical breathing room. */
  size?: "sm" | "md" | "lg";
  /** Extra content under the detail line, e.g. a cancel link. */
  footer?: ReactNode;
};

/* ─────────────────────────────────────────────────────────
 * PANEL STORYBOARD
 *
 * One quiet stage, three acts. The frame and rhythm never
 * change between states — only the voice does.
 *
 *  provisioning  the NeonLoader resolves out of grain, the
 *                headline holds foreground, and the detail
 *                line shimmers; swap `detail` as your API
 *                reports progress and the old step rolls
 *                out the top as the new one rises in
 *                (300ms, same row, zero shift)
 *  waking        identical staging, wake copy — the
 *                sandbox exists, it's just cold
 *  ambience      the AnimatedWash breathes under
 *                everything at low intensity — primary
 *                green while working, destructive and
 *                dimmer for the error act (the panel
 *                cools, it doesn't shout); always well
 *                below the loader's grain
 *  error         the loader yields to the mono error tag +
 *                foreground sentence, the detail cools to
 *                muted, and a retry action appears where
 *                the shimmer was
 * ───────────────────────────────────────────────────────── */
const COPY: Record<ProvisioningState, { title: string; detail: string }> = {
  error: {
    detail: "The last attempt didn't complete.",
    title: "Something went wrong",
  },
  provisioning: {
    detail: "Creating Neon project…",
    title: "Provisioning your app",
  },
  waking: {
    detail: "Restoring compute…",
    title: "Waking sandbox",
  },
};

const SIZE_PADDING: Record<
  NonNullable<ProvisioningStatusProps["size"]>,
  string
> = {
  lg: "px-8 py-20",
  md: "px-6 py-14",
  sm: "px-4 py-8",
};

export const ProvisioningStatus = ({
  className,
  detail,
  footer,
  onRetry,
  retryLabel = "Try again",
  size = "md",
  state = "provisioning",
  title,
  variant = "panel",
  ...props
}: ProvisioningStatusProps) => {
  const copy = COPY[state];
  const heading = title ?? copy.title;
  const line = detail ?? copy.detail;
  const failed = state === "error";
  // Remember the outgoing line so it can roll out while the new one
  // rolls in.
  const [roll, setRoll] = useState<{
    current: string;
    previous: string | null;
  }>({ current: line, previous: null });

  if (roll.current !== line) {
    setRoll({ current: line, previous: roll.current });
  }

  const { previous } = roll;

  return (
    <div
      className={cn(
        "relative isolate flex flex-col items-center justify-center gap-4 overflow-hidden text-center",
        variant === "panel" && "rounded-lg border border-border/60 bg-card",
        SIZE_PADDING[size],
        className
      )}
      data-slot="provisioning-status"
      data-state={state}
      {...props}
    >
      {/* Same wash grammar as AppCard's shader slot: default shader at
          native intensity, status tint, bottom band. Only the error act
          dims it — the panel cools, it doesn't shout. */}
      <AnimatedWash
        aria-hidden="true"
        className={cn(
          "-z-10 pointer-events-none absolute inset-x-0 bottom-0 h-32",
          failed ? "text-destructive opacity-50" : "text-primary"
        )}
        data-slot="provisioning-status-wash"
        key={state}
      />
      {failed ? (
        <p
          className="fade-in-0 flex animate-in items-baseline gap-2 text-sm duration-300 motion-reduce:animate-none"
          role="alert"
        >
          <span className="font-mono text-destructive text-xs">error</span>
          <span className="font-medium text-foreground">{heading}</span>
        </p>
      ) : (
        <>
          <NeonLoader decorative size="md" />
          <p
            className="fade-in-0 animate-in font-medium text-foreground text-sm duration-300 motion-reduce:animate-none"
            key={heading}
          >
            {heading}
          </p>
        </>
      )}
      {/* The detail roll: old step exits up, new step rises in —
          both live in one grid cell so the row never moves. */}
      <p
        aria-live="polite"
        className="grid text-muted-foreground"
        data-slot="provisioning-status-detail"
      >
        {previous ? (
          <span
            aria-hidden="true"
            className="fade-out-0 slide-out-to-top-3 col-start-1 row-start-1 animate-out fill-mode-forwards text-xs duration-200 ease-in motion-reduce:animate-none"
            key={`out-${previous}`}
          >
            {previous}
          </span>
        ) : null}
        <span
          className="fade-in-0 slide-in-from-bottom-3 col-start-1 row-start-1 animate-in text-xs duration-300 motion-reduce:animate-none"
          key={line}
        >
          <span
            className={cn("block", !failed && "shimmer shimmer-duration-2400")}
          >
            {line}
          </span>
        </span>
      </p>
      {failed && onRetry ? (
        <Button
          className="mt-1 active:scale-[0.98]"
          onClick={onRetry}
          size="sm"
          variant="outline"
        >
          {retryLabel}
        </Button>
      ) : null}
      {footer}
    </div>
  );
};

export default ProvisioningStatus
