"use client";

/**
 * Halo Arch Volumetric Eclipse Shader — 60fps WebGL1 GLSL Golden-Silver Corona + Waitlist
 * Crafted by Momentum Lab · https://momentumlabdev.gumroad.com/l/jewpey?via=21st
 */

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Mail } from "lucide-react";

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
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.05;
    a *= 0.5;
  }
  return v;
}

void main() {
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 p = (v_uv - vec2(0.5, 0.24)) * vec2(aspect, 1.0);
  vec2 mShift = (u_mouse - 0.5) * 0.04;
  p -= mShift;

  float R = 0.66;
  float r = length(p);
  float ang = atan(p.y, p.x);

  // Domain-warped corona plasma distortion along ring
  float warp = fbm(vec2(ang * 3.5 + u_time * 0.22, r * 6.0 - u_time * 0.18)) - 0.5;
  float dist = abs(r - R + warp * 0.018);

  // Only show upper eclipse arc smoothly fading toward bottom horizon
  float horizonMask = smoothstep(-0.08, 0.28, p.y);

  // Razor core + volumetric atmospheric glow
  float core = exp(-dist * 115.0) * 1.45;
  float halo = exp(-dist * 14.0) * 0.55;
  float flare = exp(-abs(p.y - R * 0.96) * 28.0) * exp(-abs(p.x) * 3.2) * 0.22;

  // Color transition from warm molten amber left/top to smoked silver-ivory right
  float goldMix = smoothstep(0.45, -0.45, p.x + warp * 0.25);
  vec3 goldCol = vec3(0.98, 0.63, 0.18);
  vec3 ivoryCol = vec3(0.99, 0.95, 0.86);
  vec3 silverCol = vec3(0.82, 0.85, 0.92);

  vec3 arcTone = mix(silverCol, goldCol, goldMix);
  arcTone = mix(arcTone, ivoryCol, clamp(core * 0.75, 0.0, 1.0));

  vec3 bg = vec3(0.027, 0.027, 0.035);
  // Warm interior dome atmosphere
  float insideGlow = smoothstep(R + 0.04, R - 0.48, r) * horizonMask;
  vec3 domeTint = vec3(0.18, 0.11, 0.05) * insideGlow * (0.45 + 0.55 * goldMix);

  vec3 col = bg + domeTint + arcTone * (core + halo) * horizonMask + ivoryCol * flare;

  // Fine photographic film grain
  col += (hash(v_uv * u_res + u_time) - 0.5) * 0.015;

  gl_FragColor = vec4(col, 1.0);
}
`;

const AVATARS = [
  { initials: "EL", bg: "from-amber-200 to-orange-400 text-zinc-950" },
  { initials: "MK", bg: "from-zinc-200 to-zinc-400 text-zinc-950" },
  { initials: "AR", bg: "from-indigo-200 to-slate-400 text-zinc-950" },
];

const LOGOS = ["Linear", "Vercel", "Raycast", "Apple"];

export function HaloArchWaitlist(): React.ReactElement {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseTarget = useRef({ x: 0.5, y: 0.5 });
  const mouseSmooth = useRef({ x: 0.5, y: 0.5 });
  const [email, setEmail] = useState("");
  const [joinedCount, setJoinedCount] = useState(2480);
  const [submitted, setSubmitted] = useState(false);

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
      const ctx2d = canvas.getContext("2d");
      const start = performance.now();
      const draw2d = (now: number) => {
        if (ctx2d) {
          const t = (now - start) * 0.001;
          const w = canvas.width;
          const h = canvas.height;
          ctx2d.fillStyle = "#070709";
          ctx2d.fillRect(0, 0, w, h);
          const cx = w * 0.5;
          const cy = h * 0.74;
          const r = Math.min(w * 0.42, 410);
          ctx2d.beginPath();
          ctx2d.arc(cx, cy, r, Math.PI * 1.05, Math.PI * 1.95);
          ctx2d.strokeStyle = `rgba(245, 166, 35, ${0.7 + Math.sin(t) * 0.15})`;
          ctx2d.lineWidth = 8;
          ctx2d.stroke();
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
    const render = (now: number) => {
      mouseSmooth.current.x += (mouseTarget.current.x - mouseSmooth.current.x) * 0.06;
      mouseSmooth.current.y += (mouseTarget.current.y - mouseSmooth.current.y) * 0.06;

      gl.uniform1f(uTime, (now - start) * 0.001);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uMouse, mouseSmooth.current.x, mouseSmooth.current.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || submitted) return;
    setSubmitted(true);
    setJoinedCount((c) => c + 1);
  };

  return (
    <section
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        mouseTarget.current = {
          x: (e.clientX - rect.left) / rect.width,
          y: 1 - (e.clientY - rect.top) / rect.height,
        };
      }}
      className="relative flex min-h-[560px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/[0.08] bg-[#070709] px-6 py-16 text-center text-zinc-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      <div className="relative z-10 flex max-w-2xl flex-col items-center">
        <motion.h1
          initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.65 }}
          className="text-4xl font-semibold tracking-[-0.035em] text-white sm:text-5xl leading-[1.08] drop-shadow-[0_8px_28px_rgba(0,0,0,0.75)]"
        >
          The new standard for
          <br />
          design engineers
        </motion.h1>

        <div className="mt-8 w-full max-w-md">
          <AnimatePresence mode="wait">
            {!submitted ? (
              <motion.form
                key="form"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                onSubmit={handleSubmit}
                className="flex items-center gap-2 rounded-full border border-white/[0.15] bg-black/55 p-1.5 backdrop-blur-xl shadow-[0_14px_40px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.1)]"
              >
                <div className="flex flex-1 items-center gap-2.5 pl-3.5">
                  <Mail className="h-4 w-4 shrink-0 text-zinc-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full bg-transparent text-xs text-white placeholder:text-zinc-500 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition-transform hover:bg-zinc-200 active:scale-[0.98]"
                >
                  Join Waitlist
                </button>
              </motion.form>
            ) : (
              <motion.div
                key="confirmed"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center justify-center gap-2.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-5 py-3 text-xs font-medium text-emerald-200 backdrop-blur-xl"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span>Spot reserved · #{joinedCount.toLocaleString()} ({email})</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="mt-6 flex items-center gap-3"
        >
          <div className="flex -space-x-2">
            {AVATARS.map((a) => (
              <div
                key={a.initials}
                className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#070709] bg-gradient-to-br text-[10px] font-bold ${a.bg}`}
              >
                {a.initials}
              </div>
            ))}
          </div>
          <span className="text-xs font-medium text-zinc-300">
            {joinedCount.toLocaleString()} engineers joined
          </span>
        </motion.div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-8 text-xs font-medium tracking-tight text-zinc-400">
          {LOGOS.map((logo) => (
            <span key={logo} className="inline-flex items-center gap-1.5 opacity-80 hover:opacity-100 transition-opacity">
              <span className="h-1.5 w-1.5 rounded-full bg-zinc-500" />
              {logo}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HaloArchWaitlist;