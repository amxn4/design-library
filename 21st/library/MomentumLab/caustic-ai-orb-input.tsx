"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";

export interface CausticAiOrbPromptProps {
  /** Input placeholder text. */
  placeholder?: string;
  /** Optional quick prompt suggestion pills displayed below the prompt bar. */
  suggestions?: string[];
  /** Show the Reasoning pill toggle inside the prompt bar. */
  showReasoningToggle?: boolean;
  /** Initial Reasoning toggle state. */
  defaultReasoning?: boolean;
  /** Theme mode: "auto" tracks `.dark` root class and system preference. */
  theme?: "auto" | "light" | "dark";
  /** Optional eyebrow caption in upper-left. */
  eyebrow?: string;
  /** Optional status message rendered cleanly below the prompt bar. */
  statusMessage?: string | null;
  /** Callback fired when a prompt is submitted or suggestion clicked. */
  onSubmit?: (payload: { prompt: string; reasoning: boolean }) => void;
  /** Optional container classes. */
  className?: string;
}

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

varying vec2 vUv;

uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform float uEnergy;
uniform float uReasoning;
uniform float uDark;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.52;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.05;
    a *= 0.5;
  }
  return v;
}

void main() {
  float aspect = uRes.x / max(1.0, uRes.y);
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);

  vec3 bgLight = mix(vec3(0.976, 0.972, 0.958), vec3(0.942, 0.935, 0.918), length(p) * 0.82);
  vec3 bgDark = mix(vec3(0.068, 0.075, 0.105), vec3(0.032, 0.036, 0.052), length(p) * 0.95);
  vec3 bg = mix(bgLight, bgDark, uDark);

  // Elliptical luminous rainbow caustic pool cast beneath prompt bar at y ≈ 0.34
  vec2 floorCenter = vec2((uPointer.x - 0.5) * 0.08, 0.34);
  vec2 fp = (p - floorCenter) * vec2(1.0, 4.1);
  float rFloor = length(fp);
  if (rFloor < 0.78) {
    float causticBase = exp(-pow(rFloor * 2.25, 2.0));
    float swirl = fbm(fp * 4.2 + vec2(uTime * 0.32, -uTime * 0.25));
    float ribs = pow(0.5 + 0.5 * sin(fp.x * 16.0 + swirl * 5.2 + uTime * 0.9), 1.8);
    vec3 warmGold = vec3(1.0, 0.72, 0.24);
    vec3 cobalt = vec3(0.26, 0.64, 1.0);
    vec3 magenta = vec3(0.95, 0.48, 0.78);
    float hueWave = sin(fp.x * 4.8 + swirl * 3.8 + uTime * 0.5);
    vec3 poolTint = mix(cobalt, warmGold, 0.5 + 0.5 * hueWave);
    poolTint = mix(poolTint, magenta, 0.32 * (0.5 + 0.5 * cos(fp.x * 6.5 - swirl * 4.0)));
    float strength = causticBase * (0.36 + 0.48 * ribs) * (1.0 + uEnergy * 0.35);

    vec3 lightPool = mix(bg, bg * 0.82 + poolTint * 0.74, clamp(strength, 0.0, 0.78));
    vec3 darkPool = bg + poolTint * strength * 0.46;
    bg = mix(lightPool, darkPool, uDark);
  }

  vec2 orbCenter = vec2(0.0, -0.065);
  float R = 0.255;
  vec2 q = p - orbCenter;
  float rDist = length(q);

  vec3 col = bg;

  if (rDist < R + 0.04 && uDark < 0.5) {
    float occ = exp(-pow(length((p - vec2(0.0, 0.175)) * vec2(1.4, 5.0)) * 3.2, 2.0)) * 0.095;
    col *= (1.0 - occ * step(R * 0.95, rDist));
  }

  if (rDist < R) {
    float rNorm = clamp(rDist / R, 0.0, 1.0);
    float nz = sqrt(max(0.001, 1.0 - rNorm * rNorm));
    vec2 dir = q / R;
    vec3 N = normalize(vec3(dir.x, dir.y, nz));

    float speed = 0.28 + uEnergy * 0.55 + uReasoning * 0.25;
    float t = uTime * speed;
    vec2 pBias = (uPointer - 0.5) * vec2(0.32, 0.24);
    vec2 sp = dir * (1.25 - 0.45 * nz) + pBias;
    float ang = atan(sp.y, sp.x);
    float rad = length(sp);

    float waveA = sin(sp.x * 3.2 - sp.y * 2.4 + cos(sp.y * 2.8 + t * 0.65) * 1.45 + t * 0.35);
    float waveB = cos(sp.y * 3.6 + sp.x * 2.1 + sin(sp.x * 3.1 - t * 0.55) * 1.35 - t * 0.28);
    float ribbonBand = exp(-pow((waveA + 0.35 * waveB) * 2.4, 2.0));
    float sweepFold = smoothstep(-0.6, 0.85, waveA * 0.65 + waveB * 0.45);
    float microSilk = 0.5 + 0.5 * sin(rad * 11.0 + ang * 2.0 + waveA * 3.2 - t * 0.8);

    vec3 baseCrystal = mix(vec3(0.955, 0.958, 0.975), vec3(0.11, 0.14, 0.22), uDark);
    vec3 cobalt = vec3(0.22, 0.46, 0.96);
    vec3 amber = vec3(0.99, 0.68, 0.26);
    vec3 violet = vec3(0.68, 0.52, 0.96);

    vec3 swirlCol = mix(baseCrystal, cobalt, smoothstep(0.15, 0.88, sweepFold) * (0.68 + 0.2 * microSilk));
    swirlCol = mix(swirlCol, amber, exp(-pow((waveB - 0.25) * 2.6, 2.0)) * (0.78 - 0.2 * uReasoning));
    swirlCol = mix(swirlCol, violet, exp(-pow((waveA + 0.55) * 3.0, 2.0)) * 0.55);

    vec3 silkSpec = mix(vec3(1.0), vec3(0.88, 0.93, 1.0), uDark * 0.4);
    swirlCol = mix(swirlCol, silkSpec, clamp(ribbonBand * 0.72 + exp(-pow((microSilk - 0.88) * 6.0, 2.0)) * 0.45, 0.0, 0.9));

    float fresnel = pow(1.0 - nz, 2.3);
    vec3 rimPrism = vec3(
      0.55 + 0.45 * sin(ang * 3.0 + t + 0.0),
      0.55 + 0.45 * sin(ang * 3.0 + t + 2.1),
      0.55 + 0.45 * sin(ang * 3.0 + t + 4.2)
    );

    vec3 shellTint = mix(vec3(0.975, 0.98, 0.995), vec3(0.55, 0.72, 1.0), uDark * 0.55);
    vec3 glassCol = mix(swirlCol, shellTint, 0.14 + 0.42 * fresnel);
    glassCol += rimPrism * fresnel * (0.28 + 0.18 * uDark);

    vec3 V = vec3(0.0, 0.0, 1.0);
    vec3 L1 = normalize(vec3(-0.34, -0.58, 0.74));
    vec3 L2 = normalize(vec3(0.48, 0.34, 0.80));
    float spec1 = pow(max(dot(N, normalize(L1 + V)), 0.0), 92.0) * 0.88;
    float spec2 = pow(max(dot(N, normalize(L2 + V)), 0.0), 42.0) * 0.32;
    float rimSoft = smoothstep(0.86, 0.995, rNorm) * (0.16 * (1.0 - uDark * 0.6));

    glassCol = glassCol * (1.0 - rimSoft) + vec3(1.0) * (spec1 + spec2);

    float aa = smoothstep(R, R - 0.004, rDist);
    col = mix(col, glassCol, aa);
  }

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function detectDark(): boolean {
  if (typeof document === "undefined") return false;
  if (document.documentElement.classList.contains("dark")) return true;
  if (document.documentElement.classList.contains("light")) return false;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

export function CausticAiOrbPrompt({
  placeholder = "Ask anything or describe a scene...",
  suggestions = [],
  showReasoningToggle = true,
  defaultReasoning = true,
  theme = "auto",
  eyebrow,
  statusMessage,
  onSubmit,
  className = "",
}: CausticAiOrbPromptProps): React.ReactElement {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [prompt, setPrompt] = useState<string>("");
  const [reasoning, setReasoning] = useState<boolean>(defaultReasoning);

  const stateRef = useRef({
    pointerX: 0.5,
    pointerY: 0.5,
    pointerTargetX: 0.5,
    pointerTargetY: 0.5,
    energy: 0.12,
    reasoning: defaultReasoning ? 1.0 : 0.0,
    isDark: theme === "dark" ? true : theme === "light" ? false : detectDark(),
  });
  stateRef.current.reasoning = reasoning ? 1.0 : 0.0;

  useEffect(() => {
    const resolveTheme = () => {
      stateRef.current.isDark =
        theme === "dark" ? true : theme === "light" ? false : detectDark();
    };
    resolveTheme();
    if (theme !== "auto") return;

    const mo = new MutationObserver(resolveTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener?.("change", resolveTheme);
    return () => {
      mo.disconnect();
      mq.removeEventListener?.("change", resolveTheme);
    };
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, Math.round(rect.width * dpr));
      const h = Math.max(240, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    syncSize();

    const gl =
      (canvas.getContext("webgl2", { antialias: true, preserveDrawingBuffer: true }) as WebGLRenderingContext | null) ??
      (canvas.getContext("webgl", { antialias: true, preserveDrawingBuffer: true }) as WebGLRenderingContext | null);
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uPointer = gl.getUniformLocation(prog, "uPointer");
    const uEnergy = gl.getUniformLocation(prog, "uEnergy");
    const uReasoning = gl.getUniformLocation(prog, "uReasoning");
    const uDark = gl.getUniformLocation(prog, "uDark");

    const ro = new ResizeObserver(syncSize);
    ro.observe(container);

    let raf = 0;
    const reducedMotion =
      typeof window !== "undefined" &&
      (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
    const t0 = performance.now();
    let prev = t0;

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      const elapsed = reducedMotion ? 2.4 : (now - t0) / 1000;
      const st = stateRef.current;

      st.pointerX += (st.pointerTargetX - st.pointerX) * Math.min(1, dt * 8);
      st.pointerY += (st.pointerTargetY - st.pointerY) * Math.min(1, dt * 8);
      st.energy += (0.12 - st.energy) * Math.min(1, dt * 2.2);

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(prog);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uPointer, st.pointerX, st.pointerY);
      gl.uniform1f(uEnergy, st.energy);
      gl.uniform1f(uReasoning, st.reasoning);
      gl.uniform1f(uDark, st.isDark ? 1.0 : 0.0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  const triggerSubmit = (text?: string) => {
    const value = (text ?? prompt).trim();
    if (!value && suggestions.length === 0) return;
    const finalPrompt = value || suggestions[0];
    stateRef.current.energy = 1.6;
    onSubmit?.({ prompt: finalPrompt, reasoning });
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        stateRef.current.pointerTargetX = (e.clientX - rect.left) / rect.width;
        stateRef.current.pointerTargetY = (e.clientY - rect.top) / rect.height;
      }}
      className={`relative flex min-h-[600px] w-full flex-col justify-end overflow-hidden rounded-2xl border border-border bg-background text-foreground select-none ${className}`}
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 block h-full w-full" />

      {eyebrow && (
        <div className="pointer-events-none absolute top-5 left-7 font-mono text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          {eyebrow}
        </div>
      )}

      {/* Floating translucent frosted-acrylic prompt bar */}
      <div className="relative z-20 flex flex-col items-center px-4 pb-7 sm:px-6">
        <form
          aria-label="AI prompt"
          onSubmit={(e) => {
            e.preventDefault();
            triggerSubmit();
          }}
          className="flex w-full max-w-[660px] items-center gap-3 rounded-full border border-border bg-card/80 py-2.5 pr-2.5 pl-6 text-card-foreground shadow-xl backdrop-blur-2xl"
        >
          <input
            type="text"
            aria-label="Prompt input"
            value={prompt}
            onChange={(e) => {
              setPrompt(e.target.value);
              stateRef.current.energy = Math.min(1.5, stateRef.current.energy + 0.35);
            }}
            placeholder={placeholder}
            className="min-w-0 flex-1 bg-transparent text-[14px] font-medium text-foreground placeholder:text-muted-foreground focus:outline-none"
          />

          {showReasoningToggle && (
            <button
              type="button"
              aria-pressed={reasoning}
              onClick={() => {
                setReasoning((v) => !v);
                stateRef.current.energy = 1.1;
              }}
              className={`cursor-pointer rounded-full border px-3 py-1 font-sans text-[10px] font-bold tracking-[0.08em] uppercase transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                reasoning
                  ? "border-primary/20 bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              REASONING
            </button>
          )}

          <button
            type="submit"
            aria-label="Send prompt"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition hover:scale-105 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {(statusMessage || suggestions.length > 0) && (
          <div className="mt-3 flex max-w-[700px] flex-wrap items-center justify-center gap-2">
            {statusMessage ? (
              <div
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card/85 px-4 py-1 text-[11px] font-medium text-card-foreground shadow-sm backdrop-blur-md"
              >
                <Sparkles className="h-3 w-3 text-amber-500" />
                <span>{statusMessage}</span>
              </div>
            ) : (
              suggestions.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => {
                    setPrompt(sp);
                    triggerSubmit(sp);
                  }}
                  className="cursor-pointer rounded-full border border-border bg-secondary/75 px-3.5 py-1 text-[11px] font-medium text-secondary-foreground backdrop-blur-md transition hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {sp}
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default CausticAiOrbPrompt;