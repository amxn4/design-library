"use client";

import React, { useEffect, useRef } from "react";

const MAX_RIPPLES = 14;

export interface WaterRippleTypographyProps {
  /** Display typography lines submerged beneath the water plane. */
  lines?: string[];
  /** Optional small monospaced eyebrow rendered cleanly above the water ripples. */
  eyebrow?: string;
  /** Optional subtle footer note rendered at bottom-right. */
  footnote?: string;
  /** Chromatic Snell dispersion & caustic intensity (0.2 to 1.8). */
  dispersion?: number;
  /** Spawn gentle ambient ripples automatically when pointer is idle. */
  ambientRipples?: boolean;
  /** Theme mode: "auto" tracks `.dark` root class and system preference. */
  theme?: "auto" | "light" | "dark";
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

uniform sampler2D uBackdrop;
uniform vec2 uRes;
uniform float uTime;
uniform float uDispersion;
uniform float uDark;
uniform vec4 uRipples[${MAX_RIPPLES}]; // xy = uv center, z = birthTime, w = amplitude

float waveField(vec2 p, float aspect) {
  float h = 0.0;
  h += sin(p.x * 9.5 + uTime * 0.65) * cos(p.y * 7.2 - uTime * 0.5) * 0.0014;

  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    vec4 rp = uRipples[i];
    if (rp.w > 0.0001) {
      float age = uTime - rp.z;
      if (age >= 0.0 && age < 9.5) {
        vec2 c = vec2(rp.x * aspect, rp.y);
        float d = length(p - c);
        float speed = 0.25;
        float front = age * speed;
        float env = exp(-pow((d - front) * 5.2, 2.0)) * exp(-age * 0.34) * exp(-d * 1.15);
        float trail = smoothstep(front + 0.08, front - 0.14, d) * exp(-d * 2.2) * exp(-age * 0.42);
        float ring = sin((d - front) * 44.0 - age * 2.2) * (0.72 * env + 0.36 * trail);
        float secondary = sin((d - front * 0.82) * 68.0) * 0.28 * env;
        h += (ring + secondary) * rp.w;
      }
    }
  }
  return h;
}

vec3 sampleTex(vec2 uv) {
  return texture2D(uBackdrop, clamp(uv, vec2(0.002), vec2(0.998))).rgb;
}

void main() {
  float aspect = uRes.x / max(1.0, uRes.y);
  vec2 p = vec2(vUv.x * aspect, vUv.y);

  float eps = 0.0028;
  float hC = waveField(p, aspect);
  float hX = waveField(p + vec2(eps, 0.0), aspect);
  float hY = waveField(p + vec2(0.0, eps), aspect);

  vec2 grad = vec2(hX - hC, hY - hC) / eps;
  float slope = length(grad);
  vec3 N = normalize(vec3(-grad.x * 1.85, -grad.y * 1.85, 1.0));

  float refractAmt = 0.028;
  float disp = 0.0042 * uDispersion * clamp(slope * 3.0, 0.0, 2.0);

  vec2 uvBase = vUv - grad * refractAmt;
  vec2 dispDir = normalize(grad + vec2(1e-5, 1e-5));

  float r = sampleTex(uvBase + dispDir * disp).r;
  float g = sampleTex(uvBase).g;
  float b = sampleTex(uvBase - dispDir * disp).b;
  vec3 refracted = vec3(r, g, b);

  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 L1 = normalize(vec3(0.32, -0.45, 0.84));
  vec3 H1 = normalize(L1 + V);
  float spec1 = pow(max(dot(N, H1), 0.0), 86.0) * 1.02;

  vec3 L2 = normalize(vec3(-0.48, -0.22, 0.85));
  vec3 H2 = normalize(L2 + V);
  float spec2 = pow(max(dot(N, H2), 0.0), 34.0) * 0.36;

  float curvature = (hX + hY - 2.0 * hC) / (eps * eps);
  float focus = pow(clamp(-curvature * 0.035, 0.0, 1.0), 1.35);
  float troughShade = clamp(curvature * 0.025, 0.0, 1.0);
  float edgeEnergy = clamp(slope * 2.8, 0.0, 1.2);

  float phase = grad.x * 12.0 - grad.y * 8.0 + uTime * 0.75;
  vec3 warmAmber = vec3(0.98, 0.56, 0.14);
  vec3 icyCyan = vec3(0.14, 0.74, 0.98);
  vec3 causticColor = mix(icyCyan, warmAmber, 0.5 + 0.5 * sin(phase));

  vec3 col = refracted;

  if (uDark < 0.5) {
    // Light mode: warm alabaster ceramic with crisp shadow troughs & cyan-amber caustics
    float luma = dot(refracted, vec3(0.299, 0.587, 0.114));
    float lightFloorMask = smoothstep(0.22, 0.88, luma);
    col -= vec3(0.11, 0.105, 0.095) * (troughShade * 0.8 + edgeEnergy * 0.11) * lightFloorMask;
    vec3 causticTint = mix(vec3(1.0), causticColor, 0.85);
    col = mix(col, col * vec3(0.86, 0.90, 0.96) + causticTint * 0.33, clamp((focus * 0.66 + edgeEnergy * 0.16) * uDispersion * lightFloorMask, 0.0, 0.78));
    col += causticColor * (focus * 0.24) * uDispersion * (1.0 - lightFloorMask);
    col += vec3(1.0, 0.995, 0.98) * (spec1 * 0.85 + spec2 * 0.35);
  } else {
    // Dark mode: deep obsidian water bed with sapphire/amber luminous wave crests
    col += vec3(0.06, 0.09, 0.15) * (troughShade * 0.45);
    col += causticColor * (focus * 0.48 + edgeEnergy * 0.22) * uDispersion;
    col += vec3(0.88, 0.94, 1.0) * (spec1 * 0.72 + spec2 * 0.32);
  }

  float vig = smoothstep(1.18, 0.35, length(vUv - 0.5));
  col *= mix(0.94, 1.0, vig);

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

export function WaterRippleTypography({
  lines = ["STILL", "WATER"],
  eyebrow,
  footnote,
  dispersion = 1.0,
  ambientRipples = true,
  theme = "auto",
  className = "",
}: WaterRippleTypographyProps): React.ReactElement {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const backdropRef = useRef<HTMLCanvasElement | null>(null);
  const dirtyRef = useRef<boolean>(true);

  const rippleListRef = useRef<Array<{ x: number; y: number; birth: number; amp: number }>>([]);
  const simTimeRef = useRef<number>(1.65);
  const lastMoveRef = useRef<number>(0);
  const nextAutoRef = useRef<number>(4.2);

  const linesKey = lines.join("\n");

  const stateRef = useRef({
    lines,
    dispersion,
    ambientRipples,
    isDark: theme === "dark" ? true : theme === "light" ? false : detectDark(),
  });
  stateRef.current.lines = lines;
  stateRef.current.dispersion = dispersion;
  stateRef.current.ambientRipples = ambientRipples;

  useEffect(() => {
    const resolveTheme = () => {
      stateRef.current.isDark =
        theme === "dark" ? true : theme === "light" ? false : detectDark();
      dirtyRef.current = true;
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
    dirtyRef.current = true;
  }, [linesKey]);

  const drawBackdrop = (c: HTMLCanvasElement, textLines: string[], isDark: boolean) => {
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const w = c.width;
    const h = c.height;

    const grad = ctx.createRadialGradient(w * 0.56, h * 0.42, w * 0.04, w * 0.5, h * 0.5, w * 0.72);
    if (isDark) {
      grad.addColorStop(0, "#151923");
      grad.addColorStop(0.6, "#0E1118");
      grad.addColorStop(1, "#080A0F");
    } else {
      grad.addColorStop(0, "#F3F1EC");
      grad.addColorStop(0.6, "#ECEAE4");
      grad.addColorStop(1, "#E2DFD7");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const safeLines = textLines.length > 0 ? textLines : ["STILL", "WATER"];
    const count = safeLines.length;
    const maxLen = Math.max(...safeLines.map((l) => l.length), 4);
    const widthFit = (w * 0.76) / (maxLen * 0.62);
    const heightFit = (h * 0.68) / Math.max(1, count * 1.05);
    const fontSize = Math.max(36, Math.min(widthFit, heightFit));

    ctx.fillStyle = isDark ? "#F4F6FA" : "#0C0D10";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `900 ${Math.round(fontSize)}px Inter, ui-sans-serif, system-ui, -apple-system, sans-serif`;

    const lineStep = fontSize * 0.96;
    const totalH = (count - 1) * lineStep;
    const centerY = h * 0.5;
    safeLines.forEach((line, idx) => {
      ctx.fillText(line, w * 0.5, centerY - totalH * 0.5 + idx * lineStep);
    });
  };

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
      if (backdropRef.current && (backdropRef.current.width !== w || backdropRef.current.height !== h)) {
        backdropRef.current.width = w;
        backdropRef.current.height = h;
        dirtyRef.current = true;
      }
    };

    const backdrop = document.createElement("canvas");
    backdropRef.current = backdrop;
    syncSize();

    simTimeRef.current = 1.65;
    rippleListRef.current = [
      { x: 0.63, y: 0.41, birth: 0.1, amp: 0.032 },
      { x: 0.6, y: 0.39, birth: 0.68, amp: 0.026 },
      { x: 0.34, y: 0.54, birth: 0.45, amp: 0.022 },
    ];

    drawBackdrop(backdrop, stateRef.current.lines, stateRef.current.isDark);
    dirtyRef.current = false;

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

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, backdrop);

    const uBackdrop = gl.getUniformLocation(prog, "uBackdrop");
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uDisp = gl.getUniformLocation(prog, "uDispersion");
    const uDark = gl.getUniformLocation(prog, "uDark");
    const uRipplesLoc = gl.getUniformLocation(prog, "uRipples");

    const ro = new ResizeObserver(syncSize);
    ro.observe(container);

    let disposed = false;
    document.fonts?.ready?.then(() => {
      if (!disposed) dirtyRef.current = true;
    });

    let raf = 0;
    let prev = performance.now();
    const flatRipples = new Float32Array(MAX_RIPPLES * 4);

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      simTimeRef.current += dt;
      const t = simTimeRef.current;
      const st = stateRef.current;

      if (st.ambientRipples && t >= nextAutoRef.current) {
        nextAutoRef.current = t + 2.4;
        const arr = rippleListRef.current;
        arr.push({
          x: 0.36 + (Math.sin(t * 1.7) * 0.5 + 0.5) * 0.34,
          y: 0.32 + (Math.cos(t * 1.3) * 0.5 + 0.5) * 0.36,
          birth: t,
          amp: 0.02,
        });
        if (arr.length > MAX_RIPPLES) arr.shift();
      }

      if (dirtyRef.current && backdropRef.current) {
        drawBackdrop(backdropRef.current, st.lines, st.isDark);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, backdropRef.current);
        dirtyRef.current = false;
      }

      flatRipples.fill(0);
      const active = rippleListRef.current;
      for (let i = 0; i < active.length && i < MAX_RIPPLES; i++) {
        flatRipples[i * 4 + 0] = active[i].x;
        flatRipples[i * 4 + 1] = active[i].y;
        flatRipples[i * 4 + 2] = active[i].birth;
        flatRipples[i * 4 + 3] = active[i].amp;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(uBackdrop, 0);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      gl.uniform1f(uDisp, st.dispersion);
      gl.uniform1f(uDark, st.isDark ? 1.0 : 0.0);
      if (uRipplesLoc) gl.uniform4fv(uRipplesLoc, flatRipples);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      disposed = true;
      ro.disconnect();
      cancelAnimationFrame(raf);
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  const spawnRipple = (nx: number, ny: number, amp: number) => {
    const arr = rippleListRef.current;
    arr.push({ x: nx, y: ny, birth: simTimeRef.current, amp });
    if (arr.length > MAX_RIPPLES) arr.shift();
  };

  const toUv = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0.04, Math.min(0.96, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / rect.height)),
    };
  };

  return (
    <div
      ref={containerRef}
      className={`relative aspect-[16/9] min-h-[420px] w-full overflow-hidden rounded-3xl border border-black/10 bg-[#F3F1EC] text-zinc-950 shadow-2xl select-none dark:border-white/10 dark:bg-[#0B0D14] dark:text-zinc-50 ${className}`}
    >
      <canvas
        ref={canvasRef}
        onPointerMove={(e) => {
          const now = performance.now();
          if (now - lastMoveRef.current > 120) {
            lastMoveRef.current = now;
            const uv = toUv(e);
            spawnRipple(uv.x, uv.y, 0.015);
            nextAutoRef.current = simTimeRef.current + 3.2;
          }
        }}
        onPointerDown={(e) => {
          const uv = toUv(e);
          spawnRipple(uv.x, uv.y, 0.028);
          nextAutoRef.current = simTimeRef.current + 3.4;
        }}
        className="block h-full w-full cursor-crosshair"
      />

      {eyebrow && (
        <div className="pointer-events-none absolute top-6 left-7 font-mono text-[11px] font-semibold tracking-[0.14em] text-zinc-700/80 uppercase dark:text-zinc-300/80">
          {eyebrow}
        </div>
      )}

      {footnote && (
        <div className="pointer-events-none absolute right-7 bottom-5 font-mono text-[10.5px] font-medium tracking-[0.12em] text-zinc-600/75 uppercase dark:text-zinc-400/80">
          {footnote}
        </div>
      )}
    </div>
  );
}

export default WaterRippleTypography;