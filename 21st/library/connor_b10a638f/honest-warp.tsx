"use client";

import React, { useSyncExternalStore, useEffect, useRef, useMemo } from "react";

import { Mesh, Program, Renderer, Triangle } from "ogl";

// --- use-prefers-reduced-motion (Honest UI, use-prefers-reduced-motion.ts) ---
const query = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mediaQuery = window.matchMedia(query);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

// --- use-fullscreen-shader (Honest UI, use-fullscreen-shader.ts) ---
/**
 * Shared runtime for full-surface fragment shaders.
 *
 * It builds one WebGL2 context per mount and keeps it alive while props
 * change: new uniform values are written in place and, when the effect is
 * paused, one fresh frame is drawn so the still image follows the props.
 * Animation stops while the element is offscreen or the tab is hidden, and
 * time resumes where it stopped instead of jumping.
 */

export type ShaderUniformValue = number | readonly number[] | readonly (readonly number[])[];
export type ShaderUniformValues = Record<string, ShaderUniformValue>;

export const FULLSCREEN_VERTEX = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

/**
 * Gradient noise, a sine-free hash, fbm, and helpers shared by the shaders.
 * Noise output is roughly in [-0.7, 0.7].
 */
export const GLSL_NOISE = `
vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy) * 2.0 - 1.0;
}
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash22(i), f);
  float b = dot(hash22(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash22(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hash22(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
mat2 rot2(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}
vec3 toLinear(vec3 c) { return pow(max(c, 0.0), vec3(2.2)); }
vec3 toGamma(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }
`;

/** Parses #rgb, #rrggbb, or #rrggbbaa into 0–1 channels. Unknown input is white. */
export function parseHexColor(hex: string): [number, number, number, number] {
  const value = hex.trim().replace(/^#/, "");
  const full =
    value.length === 3 || value.length === 4
      ? value
          .split("")
          .map((char) => char + char)
          .join("")
      : value;
  if (!/^[\da-f]{6}([\da-f]{2})?$/i.test(full)) return [1, 1, 1, 1];
  const channel = (index: number) => parseInt(full.slice(index, index + 2), 16) / 255;
  return [channel(0), channel(2), channel(4), full.length === 8 ? channel(6) : 1];
}

/**
 * Pads a color list to a fixed-size uniform array and reports how many
 * entries are real. The shader reads only the first `count` entries.
 */
export function prepareColorList(
  colors: readonly string[],
  maxColors: number,
  fallback: readonly string[],
): { list: [number, number, number][]; count: number } {
  const source = (colors.length ? colors : fallback).slice(0, maxColors);
  const list = source.map((color) => parseHexColor(color).slice(0, 3) as [number, number, number]);
  const count = list.length;
  while (list.length < maxColors) list.push(list[list.length - 1] ?? [1, 1, 1]);
  return { list, count };
}

interface UseFullscreenShaderOptions {
  fragment: string;
  /** Current uniform values. Pass a memoized object so unchanged props skip work. */
  uniforms: ShaderUniformValues;
  paused: boolean;
  /** Seconds of shader time to start from, so the first still frame is not t = 0. */
  startTime?: number;
}

type ShaderControl = {
  setUniforms: (values: ShaderUniformValues) => void;
  setPaused: (paused: boolean) => void;
};

function toUniformValue(value: ShaderUniformValue) {
  // ogl flattens arrays of vectors itself; copy so later prop mutations do not leak in.
  return typeof value === "number" ? value : value.map((item) => (typeof item === "number" ? item : [...item]));
}

export function useFullscreenShader({ fragment, uniforms, paused, startTime = 0 }: UseFullscreenShaderOptions) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controlRef = useRef<ShaderControl | null>(null);
  const latestRef = useRef({ uniforms, paused, startTime });

  // Runs after every render, before the effects below, so the context is
  // always built from current values.
  useEffect(() => {
    latestRef.current = { uniforms, paused, startTime };
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: Renderer;
    try {
      renderer = new Renderer({
        webgl: 2,
        alpha: true,
        antialias: false,
        premultipliedAlpha: false,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
      });
    } catch {
      return;
    }
    // The shaders are GLSL ES 3.0; without WebGL2 the container keeps its CSS background.
    if (!renderer.isWebgl2) return;

    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.appendChild(canvas);

    const initial = latestRef.current;
    const programUniforms: Record<string, { value: unknown }> = {
      iTime: { value: initial.startTime },
      iResolution: { value: [1, 1] },
    };
    for (const [name, value] of Object.entries(initial.uniforms)) {
      programUniforms[name] = { value: toUniformValue(value) };
    }

    let program: Program;
    try {
      program = new Program(gl, {
        vertex: FULLSCREEN_VERTEX,
        fragment,
        uniforms: programUniforms,
        // No blending: the shader writes straight (unpremultiplied) alpha into
        // a cleared buffer, which matches premultipliedAlpha: false above.
        transparent: false,
        depthTest: false,
      });
    } catch {
      try {
        container.removeChild(canvas);
      } catch {
        /* ignore */
      }
      return;
    }
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

    let time = initial.startTime;
    let raf = 0;
    let lastFrame = 0;
    let isPaused = initial.paused;
    let isVisible = true;
    let isPageVisible = !document.hidden;

    const draw = () => {
      programUniforms.iTime.value = time;
      renderer.render({ scene: mesh });
    };

    const frame = (now: number) => {
      // Clamp the step so a long frame (tab switch, debugger) does not jump.
      const delta = lastFrame ? Math.min((now - lastFrame) / 1000, 0.1) : 0;
      lastFrame = now;
      time += delta;
      draw();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (isPaused || !isVisible || !isPageVisible || raf !== 0) return;
      lastFrame = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      if (raf !== 0) cancelAnimationFrame(raf);
      raf = 0;
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      renderer.setSize(Math.max(1, Math.floor(rect.width)), Math.max(1, Math.floor(rect.height)));
      programUniforms.iResolution.value = [gl.drawingBufferWidth, gl.drawingBufferHeight];
      draw();
    };

    controlRef.current = {
      setUniforms: (values) => {
        for (const [name, value] of Object.entries(values)) {
          if (programUniforms[name]) programUniforms[name].value = toUniformValue(value);
        }
        if (raf === 0) draw();
      },
      setPaused: (next) => {
        isPaused = next;
        if (next) {
          stop();
          draw();
        } else {
          start();
        }
      },
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) start();
        else stop();
      },
      { threshold: 0 },
    );
    intersectionObserver.observe(container);

    const onVisibility = () => {
      isPageVisible = !document.hidden;
      if (isPageVisible) start();
      else stop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    start();

    return () => {
      stop();
      controlRef.current = null;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      program.remove();
      try {
        container.removeChild(canvas);
      } catch {
        /* ignore */
      }
      // Release the context now rather than waiting for garbage collection;
      // browsers cap the number of live WebGL contexts per page.
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [fragment]);

  useEffect(() => {
    controlRef.current?.setUniforms(uniforms);
  }, [uniforms]);

  useEffect(() => {
    controlRef.current?.setPaused(paused);
  }, [paused]);

  return containerRef;
}

// --- shader-container (Honest UI, shader-container.tsx) ---
// Default position and size for a shader's container. The rules sit in a
// cascade layer, so any class the caller passes (`h-80`, `absolute`, `sm:h-96`)
// wins over them. They ship with the component because the package has no
// stylesheet and the host app may not generate these utilities itself.
const CSS = `@layer base{.hui-shader{position:relative}.hui-shader-fill{width:100%;height:100%}}`;

/** Container classes. `fill` also makes the container fill its parent. */
export function shaderClass(className?: string, fill = true) {
  return ["hui-shader", fill ? "hui-shader-fill" : "", className].filter(Boolean).join(" ");
}

/** React hoists this into <head> once, keyed by href. */
export function ShaderContainerStyle() {
  return (
    <style href="hui-shader" precedence="default">
      {CSS}
    </style>
  );
}

// --- warp (Honest UI, warp.tsx) ---
export type WarpPattern = "fbm" | "ridged" | "marble";

export interface WarpProps {
  /** Two to six colors, mapped from the lowest to the highest noise value. */
  colors?: string[];
  /** Shape of the noise: soft clouds, sharp ridges, or veined marble. */
  pattern?: WarpPattern;
  /** Size of the features. Higher values zoom out and show more detail. */
  scale?: number;
  /** Layers of noise detail, from 1 (smooth) to 8 (fine). */
  octaves?: number;
  /** How strongly the noise folds back on itself, from 0 (plain noise) to 2. */
  warp?: number;
  /** Rotation applied between warp passes, from 0 to 1. Adds curling eddies. */
  swirl?: number;
  /** Separation between the darkest and lightest colors, from 0.5 to 3. */
  contrast?: number;
  /** Animation speed. */
  speed?: number;
  /** Renders a still frame instead of animating. */
  paused?: boolean;
  className?: string;
}

const MAX_COLORS = 6;
const DEFAULT_COLORS = ["#14161f", "#2c3552", "#6f7fa8", "#d9c8b4", "#f6efe6"];
const PATTERNS: Record<WarpPattern, number> = { fbm: 0, ridged: 1, marble: 2 };

const fragment = `#version 300 es
precision highp float;
uniform vec2 iResolution;
uniform float iTime;
uniform vec3 uColors[${MAX_COLORS}];
uniform int uCount;
uniform int uPattern;
uniform int uOctaves;
uniform float uScale;
uniform float uWarp;
uniform float uSwirl;
uniform float uContrast;
uniform float uSpeed;
out vec4 fragColor;
${GLSL_NOISE}

vec3 palette(float x) {
  float scaled = clamp(x, 0.0, 1.0) * float(uCount - 1);
  int index = int(floor(scaled));
  vec3 a = uColors[0];
  vec3 b = uColors[0];
  for (int i = 0; i < ${MAX_COLORS}; i++) {
    if (i == index) a = uColors[i];
    if (i == min(index + 1, uCount - 1)) b = uColors[i];
  }
  return mix(toLinear(a), toLinear(b), smoothstep(0.0, 1.0, fract(scaled)));
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  float norm = 0.0;
  mat2 turn = rot2(0.6);
  for (int i = 0; i < 8; i++) {
    if (i >= uOctaves) break;
    float n = gnoise(p);
    // Ridged noise folds each octave at zero and squares it, leaving
    // sharp bright creases on a dark field (roughly 0 to 1).
    if (uPattern == 1) {
      n = 1.0 - abs(n) * 1.7;
      n = n * n;
    }
    sum += amp * n;
    norm += amp;
    p = turn * p * 2.02 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return sum / max(norm, 1e-4);
}

void main() {
  vec2 uv = gl_FragCoord.xy / iResolution.xy;
  float aspect = iResolution.x / iResolution.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * uScale * 1.5;
  float t = iTime * uSpeed;
  // Ridges pack detail into every octave, so they read best larger and
  // folded less.
  float warpAmount = uWarp;
  if (uPattern == 1) {
    p *= 0.6;
    warpAmount *= 0.55;
  }

  // Two passes of domain warping: noise displaces the input of more noise.
  vec2 q = vec2(
    fbm(p + vec2(0.0, 0.0) + t * 0.07),
    fbm(p + vec2(5.2, 1.3) - t * 0.06)
  );
  q = rot2(uSwirl * 3.1416 * (0.5 + q.x)) * q;
  vec2 r = vec2(
    fbm(p + 2.6 * warpAmount * q + vec2(1.7, 9.2) + t * 0.09),
    fbm(p + 2.6 * warpAmount * q + vec2(8.3, 2.8) - t * 0.05)
  );
  float v = fbm(p + 2.6 * warpAmount * r);

  float value;
  if (uPattern == 2) {
    // Marble: pale stone crossed by thin veins that follow the warped field.
    float bands = sin((p.x * 0.7 + p.y) * 2.6 + v * 7.0 + t * 0.15);
    value = 1.0 - pow(1.0 - abs(bands), 5.0) * 0.9;
    value = mix(value, value * (0.85 + 0.3 * (v + 0.5)), 0.5);
  } else if (uPattern == 1) {
    value = v * 1.5 - 0.35;
  } else {
    value = v * 1.25 + 0.5;
  }
  value = clamp((value - 0.5) * uContrast + 0.5, 0.0, 1.0);

  vec3 color = palette(value);
  // A faint lift where the first warp pass is strong gives the folds depth.
  color *= 0.9 + 0.25 * clamp(length(q) * 1.6, 0.0, 1.0);
  fragColor = vec4(clamp(toGamma(color), 0.0, 1.0), 1.0);
}
`;

const Warp: React.FC<WarpProps> = ({
  colors = DEFAULT_COLORS,
  pattern = "fbm",
  scale = 1,
  octaves = 5,
  warp = 1,
  swirl = 0.3,
  contrast = 1.1,
  speed = 0.4,
  paused = false,
  className = "",
}) => {
  const shouldReduceMotion = usePrefersReducedMotion();
  const colorsKey = colors.join(",");

  const uniforms = useMemo(() => {
    const { list, count } = prepareColorList(colorsKey ? colorsKey.split(",") : [], MAX_COLORS, DEFAULT_COLORS);
    return {
      uColors: list,
      uCount: Math.max(2, count),
      uPattern: PATTERNS[pattern] ?? 0,
      uOctaves: Math.round(Math.min(8, Math.max(1, octaves))),
      uScale: Math.max(0.05, scale),
      uWarp: warp,
      uSwirl: swirl,
      uContrast: contrast,
      uSpeed: speed,
    };
  }, [colorsKey, pattern, octaves, scale, warp, swirl, contrast, speed]);

  const containerRef = useFullscreenShader({
    fragment,
    uniforms,
    paused: paused || shouldReduceMotion,
    startTime: 20,
  });

  return (
    <>
      <ShaderContainerStyle />
      <div
        aria-hidden="true"
        ref={containerRef}
        className={shaderClass(className)}
        style={{ overflow: "hidden" }}
      />
    </>
  );
};

export default Warp;
