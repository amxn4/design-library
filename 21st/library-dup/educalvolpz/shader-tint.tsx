"use client";

import { useReducedMotion } from "framer-motion";
import {
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

type Rgb = [number, number, number];

/** Three hexadecimal stops for the shader light. */
type Palette = readonly [string, string, string];

const HEX = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i;

/** `#rrggbb` to the 0..1 channels a shader uniform takes. */
function hexToRgb(hex: string): Rgb {
  const match = HEX.exec(hex);
  if (!match) {
    return [0, 0, 0];
  }
  return [1, 2, 3].map(
    (index) => Number.parseInt(match[index] ?? "0", 16) / 255
  ) as Rgb;
}

/**
 * Moves `current` toward `target` at a rate that does not depend on the
 * frame rate, so the light glides the same at 60 and 120 Hz.
 */
function approach(
  current: number,
  target: number,
  deltaSeconds: number,
  rate: number
): number {
  return target + (current - target) * Math.exp(-rate * deltaSeconds);
}

/** Eases each color in `current` toward `target`, in place. */
function easeColors(
  current: Rgb[],
  target: readonly Rgb[],
  deltaSeconds: number,
  rate: number
): void {
  for (const [stop, color] of current.entries()) {
    const goal = target[stop];
    if (!goal) {
      continue;
    }
    for (let channel = 0; channel < 3; channel += 1) {
      color[channel] = approach(
        color[channel] ?? 0,
        goal[channel] ?? 0,
        deltaSeconds,
        rate
      );
    }
  }
}

/** The next tile for an arrow key, wrapping at both ends. */
function stepIndex(index: number, by: number, count: number): number {
  if (count <= 0) {
    return 0;
  }
  return (((index + by) % count) + count) % count;
}

const VERTEX = `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

/**
 * A soft light whose three colors swirl slowly around its center. It draws
 * two layers:
 * - blend (uGlow 0): on top of everything, with lighten or darken. Away from
 *   the light it is the neutral color of that mode (black or white), so only
 *   the dark marks and names take the color.
 * - glow (uGlow 1): under the tiles with normal blending, so the light also
 *   shows on the dock around the opaque tiles.
 */
const FRAGMENT = `
precision mediump float;

uniform vec2 uSize;
uniform vec2 uCenter;
uniform float uRadius;
uniform float uTime;
uniform float uDark;
uniform float uGlow;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;

const float TAU = 6.2831853;

vec3 swirl(float k) {
  k = fract(k) * 3.0;
  return k < 1.0 ? mix(uA, uB, k) : k < 2.0 ? mix(uB, uC, k - 1.0) : mix(uC, uA, k - 2.0);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  vec2 d = (px - uCenter) / uRadius;
  d.y *= 1.25;
  float r = length(d);
  float angle = atan(d.y, d.x) / TAU;
  float wobble = 0.06 * sin(angle * TAU * 3.0 + uTime * 1.3);
  float mask = exp(-pow(r * (1.0 + wobble), 2.0) * 1.6);
  vec3 color = swirl(angle + uTime * 0.12 + r * 0.35);

  if (uGlow > 0.5) {
    float alpha = min(1.0, mask * 1.2);
    gl_FragColor = vec4(color * alpha, alpha);
    return;
  }
  vec3 onLight = color * mask;
  vec3 onDark = mix(vec3(1.0), color, mask);
  gl_FragColor = vec4(mix(onLight, onDark, uDark), 1.0);
}
`;

const MAX_DPR = 2;
/** Higher is snappier; the light glides between tiles in about 0.35 s. */
const GLIDE_RATE = 11;
const COLOR_RATE = 7;

interface LightTarget {
  dark: boolean;
  palette: Palette;
  /** The press makes the light swell a little. */
  pressed: boolean;
  /** Light radius in CSS pixels. */
  radius: number;
  reducedMotion: boolean;
  /** Light center in CSS pixels, relative to the canvas parent. */
  x: number;
  y: number;
}

interface Frame {
  colors: Rgb[];
  dark: boolean;
  radius: number;
  time: number;
  x: number;
  y: number;
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) {
    return null;
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

/** One canvas, one program: `glow` picks which of the two layers it draws. */
function createLayer(canvas: HTMLCanvasElement, glow: boolean) {
  const gl = canvas.getContext("webgl", {
    alpha: glow,
    antialias: false,
    premultipliedAlpha: true,
  });
  if (!gl) {
    return null;
  }
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!(vertex && fragment && program)) {
    return null;
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  const activate = gl.useProgram.bind(gl);
  activate(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  );
  const position = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    a: at("uA"),
    b: at("uB"),
    c: at("uC"),
    center: at("uCenter"),
    dark: at("uDark"),
    glow: at("uGlow"),
    radius: at("uRadius"),
    size: at("uSize"),
    time: at("uTime"),
  };

  return {
    dispose() {
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.deleteBuffer(buffer);
    },
    draw(frame: Frame, dpr: number) {
      const [a, b, c] = frame.colors;
      gl.uniform2f(u.size, canvas.width, canvas.height);
      gl.uniform2f(u.center, frame.x * dpr, frame.y * dpr);
      gl.uniform1f(u.radius, frame.radius * dpr);
      gl.uniform1f(u.time, frame.time);
      gl.uniform1f(u.dark, frame.dark ? 1 : 0);
      gl.uniform1f(u.glow, glow ? 1 : 0);
      gl.uniform3fv(u.a, a ?? [0, 0, 0]);
      gl.uniform3fv(u.b, b ?? [0, 0, 0]);
      gl.uniform3fv(u.c, c ?? [0, 0, 0]);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    resize(width: number, height: number) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    },
  };
}

/**
 * Draws a light that glides to `target` on two canvases covering their
 * parent: `glowRef` under the tiles and `blendRef` on top. It runs while the
 * dock is on screen and stops when it scrolls away.
 */
function useLightCanvas(
  refs: {
    blendRef: RefObject<HTMLCanvasElement | null>;
    glowRef: RefObject<HTMLCanvasElement | null>;
  },
  target: LightTarget | null
) {
  const { blendRef, glowRef } = refs;
  const live = useRef(target);

  useEffect(() => {
    live.current = target;
  });

  useEffect(() => {
    const blendCanvas = blendRef.current;
    const glowCanvas = glowRef.current;
    const host = blendCanvas?.parentElement;
    if (!(blendCanvas && glowCanvas && host)) {
      return;
    }
    const blend = createLayer(blendCanvas, false);
    const glow = createLayer(glowCanvas, true);
    if (!(blend && glow)) {
      return;
    }

    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const width = Math.max(1, Math.round(host.clientWidth * dpr));
      const height = Math.max(1, Math.round(host.clientHeight * dpr));
      glow.resize(width, height);
      blend.resize(width, height);
    };
    resize();
    const resizer = new ResizeObserver(resize);
    resizer.observe(host);

    let visible = true;
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
    });
    watcher.observe(host);

    // Created on the first frame with a target, already in place.
    let state: Frame | null = null;

    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const delta = Math.min(0.05, (now - last) / 1000);
      last = now;
      const goal = live.current;
      if (!(visible && goal)) {
        return;
      }
      state ??= {
        colors: goal.palette.map(hexToRgb),
        dark: goal.dark,
        radius: goal.radius,
        time: 0,
        x: goal.x,
        y: goal.y,
      };
      // Reduced motion: the light jumps to each tile and stops swirling.
      const step = goal.reducedMotion ? 1 : delta;
      const radius = goal.radius * (goal.pressed ? 1.18 : 1);
      state.x = approach(state.x, goal.x, step, GLIDE_RATE);
      state.y = approach(state.y, goal.y, step, GLIDE_RATE);
      state.radius = approach(state.radius, radius, step, GLIDE_RATE);
      easeColors(state.colors, goal.palette.map(hexToRgb), step, COLOR_RATE);
      state.dark = goal.dark;
      if (!goal.reducedMotion) {
        state.time += delta;
      }
      glow.draw(state, dpr);
      blend.draw(state, dpr);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      resizer.disconnect();
      watcher.disconnect();
      glow.dispose();
      blend.dispose();
    };
  }, [blendRef, glowRef]);
}

export interface ShaderTintItem {
  id: string;
  label: string;
  mark: ReactNode;
  palette: Palette;
}

export interface ShaderTintProps {
  activeId?: string;
  blend?: boolean;
  className?: string;
  dark?: boolean;
  items: readonly ShaderTintItem[];
  label?: string;
  onActiveChange?: (id: string) => void;
  radius?: number;
}

export default function ShaderTint({
  activeId,
  blend = true,
  className,
  dark = false,
  items,
  label = "Shader tint",
  onActiveChange,
  radius = 1.3,
}: ShaderTintProps) {
  const [internal, setInternal] = useState(items[0]?.id);
  const [pressed, setPressed] = useState(false);
  const dock = useRef<HTMLDivElement>(null);
  const tiles = useRef(new Map<string, HTMLButtonElement>());
  const glowRef = useRef<HTMLCanvasElement>(null);
  const blendRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = Boolean(useReducedMotion());

  const item =
    items.find(({ id }) => id === (activeId ?? internal)) ?? items[0];
  const [spot, setSpot] = useState<{ width: number; x: number; y: number }>();
  const currentId = item?.id;

  useLayoutEffect(() => {
    const host = dock.current;
    const tile = currentId ? tiles.current.get(currentId) : undefined;
    if (!(tile && host)) {
      return;
    }
    const measure = () =>
      setSpot({
        width: tile.offsetWidth,
        x: tile.offsetLeft + tile.offsetWidth / 2,
        y: tile.offsetTop + tile.offsetHeight / 2,
      });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    observer.observe(tile);
    for (const { id } of items) {
      const sibling = tiles.current.get(id);
      if (sibling && sibling !== tile) {
        observer.observe(sibling);
      }
    }
    return () => observer.disconnect();
  }, [currentId, items]);

  useLightCanvas(
    { blendRef, glowRef },
    item && spot
      ? {
          dark,
          palette: item.palette,
          pressed,
          radius: spot.width * 1.15 * radius,
          reducedMotion,
          x: spot.x,
          y: spot.y,
        }
      : null
  );

  const select = (id: string) => {
    if (currentId !== id) {
      setInternal(id);
      onActiveChange?.(id);
    }
  };

  const handleArrow = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
      return;
    }
    event.preventDefault();
    const next =
      items[stepIndex(index, event.key === "ArrowLeft" ? -1 : 1, items.length)];
    if (next) {
      tiles.current.get(next.id)?.focus();
    }
  };

  const blendMode = dark ? "darken" : "lighten";

  return (
    <fieldset className={className}>
      <legend className="sr-only">{label}</legend>
      <div
        className="relative isolate flex flex-wrap justify-center gap-3 overflow-hidden rounded-3xl bg-smooth-200 p-3 ring-1 ring-foreground/8 sm:gap-6 sm:p-6"
        ref={dock}
      >
        <canvas
          className="pointer-events-none absolute inset-0 size-full"
          inert
          ref={glowRef}
        />
        {items.map(({ id, label: name, mark }, index) => (
          <button
            aria-label={name}
            aria-pressed={id === currentId}
            className="focus-ring relative grid size-12 shrink-0 touch-manipulation select-none place-items-center rounded-full bg-background outline-none ring-1 ring-foreground/8 transition-transform active:scale-[0.97] motion-reduce:transform-none motion-reduce:transition-none sm:size-14"
            key={id}
            onClick={() => select(id)}
            onFocus={() => select(id)}
            onKeyDown={(event) => handleArrow(event, index)}
            onPointerCancel={() => setPressed(false)}
            onPointerDown={() => setPressed(true)}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") {
                select(id);
              }
            }}
            onPointerLeave={() => setPressed(false)}
            onPointerUp={() => setPressed(false)}
            ref={(node) => {
              if (node) {
                tiles.current.set(id, node);
              } else {
                tiles.current.delete(id);
              }
            }}
            type="button"
          >
            <span className="grid size-8 place-items-center [&>svg]:size-full">
              {mark}
            </span>
          </button>
        ))}
        <canvas
          className="pointer-events-none absolute inset-0 size-full"
          inert
          ref={blendRef}
          style={{ mixBlendMode: blend ? blendMode : "normal" }}
        />
      </div>
    </fieldset>
  );
}
