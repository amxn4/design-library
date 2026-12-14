"use client";

/**
 * Liquid Chrome Architectural Hero — 60fps WebGL1 GLSL Domain-Warped Molten Mercury + Magnetic CTA
 * Crafted by Momentum Lab · https://momentumlabdev.gumroad.com/l/jewpey?via=21st
 */

import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowRight, Command } from "lucide-react";

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_res;
uniform vec2 u_mouse;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.52;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

float heightField(vec2 p, float t, vec2 m) {
  float d = length(p - m);
  vec2 ripple = (p - m) * exp(-d * 1.9) * sin(d * 8.0 - t * 3.2) * 0.24;
  vec2 q = vec2(
    fbm(p * 1.45 + vec2(t * 0.14, -t * 0.09)),
    fbm(p * 1.45 + vec2(5.2 - t * 0.11, 1.3 + t * 0.12))
  );
  vec2 r = vec2(
    fbm(p * 1.6 + 2.4 * q + ripple + vec2(1.7, 9.2) + t * 0.08),
    fbm(p * 1.6 + 2.4 * q - ripple + vec2(8.3, 2.8) - t * 0.07)
  );
  return fbm(p * 1.25 + 2.2 * r);
}

void main() {
  vec2 aspect = vec2(u_res.x / max(u_res.y, 1.0), 1.0);
  vec2 p = (v_uv - 0.5) * aspect * 1.9;
  vec2 m = (u_mouse - 0.5) * aspect * 1.9;

  float h = heightField(p, u_time, m);
  float eps = 0.012;
  float hx = heightField(p + vec2(eps, 0.0), u_time, m);
  float hy = heightField(p + vec2(0.0, eps), u_time, m);

  vec3 n = normalize(vec3((h - hx) * 7.5, (h - hy) * 7.5, 0.38));
  vec3 viewDir = normalize(vec3(0.0, 0.0, 1.0));
  vec3 refl = reflect(-viewDir, n);

  // Studio softbox reflections on molten chrome
  vec3 l1 = normalize(vec3(0.55, 0.72, 0.6));
  vec3 l2 = normalize(vec3(-0.75, -0.35, 0.55));
  float spec1 = pow(max(dot(refl, l1), 0.0), 14.0);
  float spec2 = pow(max(dot(refl, l2), 0.0), 8.0);
  float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 2.8);

  // Chromatic studio reflection band
  float envBand = smoothstep(0.15, 0.85, 0.5 + 0.5 * sin(refl.x * 3.8 + refl.y * 2.6 + h * 4.5));
  vec3 chromeDark = vec3(0.032, 0.034, 0.042);
  vec3 chromeMid = vec3(0.32, 0.34, 0.40);
  vec3 chromeIce = vec3(0.86, 0.90, 0.96);

  vec3 col = mix(chromeDark, chromeMid, smoothstep(0.28, 0.78, envBand));
  col = mix(col, chromeIce, spec1 * 0.92 + fresnel * 0.42);
  col += vec3(0.58, 0.62, 0.72) * spec2 * 0.35;

  // Center framing vignette so crisp white typography stays effortlessly legible
  float centerMask = smoothstep(0.08, 0.78, length((v_uv - vec2(0.5, 0.48)) * vec2(1.1, 1.45)));
  col *= mix(0.34, 1.0, centerMask);

  // Soft outer vignette fade into #08080A
  float edgeFade = smoothstep(1.05, 0.25, length((v_uv - 0.5) * vec2(1.15, 1.25)));
  col = mix(vec3(0.031, 0.031, 0.039), col, edgeFade);

  gl_FragColor = vec4(col, 1.0);
}
`;

export function LiquidChromeHero(): React.ReactElement {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseTarget = useRef({ x: 0.65, y: 0.45 });
  const mouseSmooth = useRef({ x: 0.65, y: 0.45 });

  // Magnetic primary button spring
  const btnX = useMotionValue(0);
  const btnY = useMotionValue(0);
  const springX = useSpring(btnX, { stiffness: 260, damping: 18 });
  const springY = useSpring(btnY, { stiffness: 260, damping: 18 });
  const [hoveredChip, setHoveredChip] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = (canvas.getContext("webgl", { antialias: true, powerPreference: "high-performance" }) ||
      canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;

    let raf = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    window.addEventListener("resize", resize);

    if (!gl) {
      // Crisp 2D liquid chrome fallback
      const ctx2d = canvas.getContext("2d");
      const start = performance.now();
      const draw2d = (now: number) => {
        if (ctx2d) {
          const t = (now - start) * 0.001;
          const w = canvas.width;
          const h = canvas.height;
          ctx2d.fillStyle = "#08080A";
          ctx2d.fillRect(0, 0, w, h);
          const g = ctx2d.createRadialGradient(
            w * (0.55 + Math.sin(t * 0.6) * 0.12),
            h * (0.48 + Math.cos(t * 0.5) * 0.08),
            w * 0.05,
            w * 0.5,
            h * 0.5,
            w * 0.55
          );
          g.addColorStop(0, "rgba(220,226,238,0.28)");
          g.addColorStop(0.5, "rgba(82,88,104,0.16)");
          g.addColorStop(1, "rgba(8,8,10,0)");
          ctx2d.fillStyle = g;
          ctx2d.fillRect(0, 0, w, h);
        }
        raf = requestAnimationFrame(draw2d);
      };
      raf = requestAnimationFrame(draw2d);
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", resize);
      };
    }

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const locPos = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, "u_time");
    const uRes = gl.getUniformLocation(prog, "u_res");
    const uMouse = gl.getUniformLocation(prog, "u_mouse");

    const start = performance.now();
    const loop = (now: number) => {
      mouseSmooth.current.x += (mouseTarget.current.x - mouseSmooth.current.x) * 0.06;
      mouseSmooth.current.y += (mouseTarget.current.y - mouseSmooth.current.y) * 0.06;

      gl.uniform1f(uTime, (now - start) * 0.001);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uMouse, mouseSmooth.current.x, mouseSmooth.current.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <section
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        mouseTarget.current = {
          x: (e.clientX - rect.left) / rect.width,
          y: 1 - (e.clientY - rect.top) / rect.height,
        };
      }}
      className="relative flex min-h-[580px] w-full flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#08080A] text-zinc-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
    >
      {/* Live 60fps WebGL Liquid Mercury Surface */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      {/* Minimal Monochrome Navbar */}
      <header className="relative z-10 flex items-center justify-between px-7 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-white/[0.08] backdrop-blur-md font-mono text-xs font-bold text-white">
            M
          </div>
          <span className="text-sm font-semibold tracking-tight text-white">Momentum</span>
        </div>

        <nav className="hidden sm:flex items-center gap-7 text-xs font-medium text-zinc-300/90">
          {["Docs", "Pricing", "Changelog"].map((item) => (
            <button key={item} type="button" className="transition-colors hover:text-white">
              {item}
            </button>
          ))}
        </nav>

        <button
          type="button"
          className="rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-950 shadow-sm transition-transform hover:bg-zinc-200 active:scale-[0.98]"
        >
          Sign in
        </button>
      </header>

      {/* Center Display Hero */}
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-6 py-14 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="text-5xl font-semibold tracking-[-0.04em] text-white sm:text-6xl leading-[1.03] drop-shadow-[0_12px_36px_rgba(0,0,0,0.8)]"
        >
          Build interfaces
          <br />
          that feel physical
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.14 }}
          className="mt-5 max-w-md text-sm leading-relaxed text-zinc-300/90"
        >
          A modern platform for crafting tactile, high-performance interfaces — from idea to
          production.
        </motion.p>

        {/* Magnetic CTA + Frosted ⌘K Docs Button */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.24 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
        >
          <motion.button
            type="button"
            style={{ x: springX, y: springY }}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              btnX.set((e.clientX - (r.left + r.width / 2)) * 0.24);
              btnY.set((e.clientY - (r.top + r.height / 2)) * 0.24);
            }}
            onPointerLeave={() => {
              btnX.set(0);
              btnY.set(0);
            }}
            whileTap={{ scale: 0.96 }}
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-zinc-950 shadow-[0_12px_32px_rgba(255,255,255,0.22)] transition-colors hover:bg-zinc-100"
          >
            <span>Get started</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </motion.button>

          <button
            type="button"
            onMouseEnter={() => setHoveredChip(true)}
            onMouseLeave={() => setHoveredChip(false)}
            className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-black/55 px-4 py-2.5 text-xs font-medium text-zinc-200 backdrop-blur-xl transition-colors hover:border-white/35 hover:text-white"
          >
            <span>View docs</span>
            <kbd
              className={`inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 font-mono text-[10px] transition-colors ${
                hoveredChip
                  ? "border-white/35 bg-white/15 text-white"
                  : "border-white/15 bg-white/[0.06] text-zinc-400"
              }`}
            >
              <Command className="h-2.5 w-2.5" />K
            </kbd>
          </button>
        </motion.div>
      </div>

      {/* Subtle Bottom Specular Readout */}
      <div className="relative z-10 flex items-center justify-center pb-5 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
        WebGL2 · GLSL Domain-Warped Mercury Shader · Move cursor to sculpt
      </div>
    </section>
  );
}

export default LiquidChromeHero;