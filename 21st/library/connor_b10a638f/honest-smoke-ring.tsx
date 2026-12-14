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

// --- smoke-ring (Honest UI, smoke-ring.tsx) ---
export interface SmokeRingProps {
  /** One to five colors, from the dense core of the smoke to its thin edges. */
  colors?: string[];
  /** Background color. Leave unset for a transparent background. */
  colorBack?: string;
  /** Ring radius as a fraction of the shorter side, from 0.1 to 0.45. */
  radius?: number;
  /** Width of the ring, from 0 (thin) to 1 (thick). */
  thickness?: number;
  /** Size of the smoke detail. Higher values give finer wisps. */
  noiseScale?: number;
  /** How far the smoke drifts away from the ring, from 0 to 1. */
  turbulence?: number;
  /** Soft light filling the inside of the ring, from 0 to 1. */
  innerGlow?: number;
  /** Animation speed. */
  speed?: number;
  /** Renders a still frame instead of animating. */
  paused?: boolean;
  className?: string;
}

const MAX_COLORS = 5;
const DEFAULT_COLORS = ["#ffffff", "#b4bcfa", "#5560cf"];

const fragment = `#version 300 es
precision highp float;
uniform vec2 iResolution;
uniform float iTime;
uniform vec3 uColors[${MAX_COLORS}];
uniform int uCount;
uniform vec4 uBack;
uniform float uRadius;
uniform float uThickness;
uniform float uNoiseScale;
uniform float uTurbulence;
uniform float uInnerGlow;
uniform float uSpeed;
out vec4 fragColor;
${GLSL_NOISE}

vec3 ramp(float x) {
  // x = 1 is the dense core (first color), x = 0 the thin edge (last color).
  float scaled = clamp(1.0 - x, 0.0, 1.0) * float(uCount - 1);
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
  for (int i = 0; i < 5; i++) {
    sum += amp * gnoise(p);
    p = rot2(0.7) * p * 2.07 + vec2(2.3, 7.1);
    amp *= 0.5;
  }
  return sum;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float t = iTime * uSpeed;
  float r = length(p);
  vec2 dir = p / max(r, 1e-4);

  // Noise sampled on the circle's direction (not its angle) has no seam.
  float shape = fbm(dir * uNoiseScale * 0.9 + vec2(t * 0.15, -t * 0.11));
  // Wisps live in a slowly turning frame, so they curl instead of streaking
  // out from the center.
  vec2 swirled = rot2(t * 0.07 + r * 1.5) * p;
  float wisps = fbm(swirled * uNoiseScale * 1.7 + vec2(t * 0.12, -t * 0.09));
  float w = clamp(wisps * 1.3 + 0.5, 0.0, 1.0);

  float ringRadius = uRadius * (1.0 + 0.28 * shape * uTurbulence);
  float width = mix(0.02, 0.13, clamp(uThickness, 0.0, 1.0)) * (1.0 + 0.5 * (w - 0.5) * uTurbulence);
  float d = (r - ringRadius) / max(width, 1e-3);

  // Dense along the ring, breaking into wisps on both sides.
  float core = exp(-d * d * 1.1) * (0.45 + 0.75 * w);
  float drift = exp(-abs(d) * 0.7) * smoothstep(0.45, 0.9, w) * uTurbulence * 0.55;
  float density = clamp((core + drift) * 0.9, 0.0, 1.0);

  float glow = uInnerGlow * 0.4 * smoothstep(ringRadius, ringRadius * 0.15, r) * (0.75 + 0.25 * w);

  // Color follows density: thin smoke takes the last color, the densest the first.
  vec3 smoke = ramp(pow(density, 1.8));
  vec3 glowColor = ramp(0.3);
  vec3 lit = smoke * density + glowColor * glow;
  float alpha = clamp(density + glow, 0.0, 1.0);

  vec3 back = toLinear(uBack.rgb);
  vec3 color = lit + back * (1.0 - alpha) * uBack.a;
  float outAlpha = mix(alpha, 1.0, uBack.a);
  // Straight alpha: undo the coverage weighting for the transparent case.
  vec3 straight = outAlpha > 0.0 ? color / outAlpha : vec3(0.0);
  fragColor = vec4(clamp(toGamma(straight), 0.0, 1.0), clamp(outAlpha, 0.0, 1.0));
}
`;

const SmokeRing: React.FC<SmokeRingProps> = ({
  colors = DEFAULT_COLORS,
  colorBack,
  radius = 0.26,
  thickness = 0.45,
  noiseScale = 3,
  turbulence = 0.6,
  innerGlow = 0.35,
  speed = 0.6,
  paused = false,
  className = "",
}) => {
  const shouldReduceMotion = usePrefersReducedMotion();
  const colorsKey = colors.join(",");

  const uniforms = useMemo(() => {
    const { list, count } = prepareColorList(colorsKey ? colorsKey.split(",") : [], MAX_COLORS, DEFAULT_COLORS);
    return {
      uColors: list,
      uCount: Math.max(1, count),
      uBack: colorBack ? parseHexColor(colorBack) : [0, 0, 0, 0],
      uRadius: Math.min(0.45, Math.max(0.1, radius)),
      uThickness: thickness,
      uNoiseScale: Math.max(0.1, noiseScale),
      uTurbulence: turbulence,
      uInnerGlow: innerGlow,
      uSpeed: speed,
    };
  }, [colorsKey, colorBack, radius, thickness, noiseScale, turbulence, innerGlow, speed]);

  const containerRef = useFullscreenShader({
    fragment,
    uniforms,
    paused: paused || shouldReduceMotion,
    startTime: 6,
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

export default SmokeRing;
