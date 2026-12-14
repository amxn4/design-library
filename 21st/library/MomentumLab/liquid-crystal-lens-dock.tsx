"use client";

import React, { useEffect, useRef, useState } from "react";
import { Home, Search, Layers, Sparkles, Compass, Settings } from "lucide-react";

const CANVAS_W = 1280;
const CANVAS_H = 720;

interface DockItem {
  id: string;
  label: string;
  xNorm: number; // 0..1 across canvas
}

const DOCK_ITEMS: DockItem[] = [
  { id: "home", label: "Home", xNorm: 0.258 },
  { id: "search", label: "Search", xNorm: 0.355 },
  { id: "layers", label: "Layers", xNorm: 0.452 },
  { id: "sparkle", label: "Sparkle", xNorm: 0.548 },
  { id: "compass", label: "Compass", xNorm: 0.645 },
  { id: "settings", label: "Settings", xNorm: 0.742 },
];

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
uniform float uLensX; // [0..1] horizontal position
uniform float uLensPress;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec3 sampleTex(vec2 uv) {
  return texture2D(uBackdrop, clamp(uv, vec2(0.002), vec2(0.998))).rgb;
}

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
  vec2 dockCenter = vec2(0.0, 0.02);
  vec2 dockHalf = vec2(0.61, 0.145);

  vec3 bg = sampleTex(vUv);

  // Subtle ambient shadow + shimmering floor caustics underneath glass capsule & lens
  float dDockShadow = sdRoundBox(p - (dockCenter + vec2(0.0, 0.045)), dockHalf * vec2(0.98, 0.94), 0.135);
  float dockShadow = smoothstep(0.11, -0.02, dDockShadow) * 0.11;
  bg *= (1.0 - dockShadow);

  // Colored caustic puddle projected below the active convex lens
  float lensWorldX = (uLensX - 0.5) * aspect;
  float dxCaustic = p.x - lensWorldX;
  float dyCaustic = p.y - 0.21;
  if (dyCaustic > -0.09 && dyCaustic < 0.22) {
    float band = exp(-pow(dyCaustic * 13.0, 2.0)) * exp(-pow(dxCaustic * 4.2, 2.0));
    float bandWide = exp(-pow((p.y - 0.19) * 14.0, 2.0)) * exp(-pow(p.x * 2.2, 2.0));
    vec3 prism = vec3(
      0.98 * (0.55 + 0.45 * sin(dxCaustic * 18.0 + uTime * 0.8)),
      0.85 * (0.55 + 0.45 * sin(dxCaustic * 18.0 + 2.0 + uTime * 0.8)),
      1.00 * (0.55 + 0.45 * sin(dxCaustic * 18.0 + 4.0 + uTime * 0.8))
    );
    bg += prism * (band * 0.22 + bandWide * 0.09);
  }

  vec3 col = bg;

  // 1. Outer Crystal Capsule Dock
  float dDock = sdRoundBox(p - dockCenter, dockHalf, 0.144);
  if (dDock < 0.015) {
    float inside = smoothstep(0.005, -0.005, dDock);
    float edgeBand = clamp((-dDock) / 0.048, 0.0, 1.0);
    float bevel = 1.0 - edgeBand;

    // Gentle vertical optical wall refraction inside the thick glass pill
    vec2 nDock = normalize(vec2(
      p.x / max(0.05, dockHalf.x),
      (p.y - dockCenter.y) / max(0.05, dockHalf.y)
    ));
    vec2 uvDock = vUv - vec2(0.0, (p.y - dockCenter.y) * 0.09 * (0.4 + 0.6 * bevel));
    float dChroma = 0.0045 * bevel;
    vec3 dockRefr = vec3(
      sampleTex(uvDock + vec2(dChroma, -dChroma)).r,
      sampleTex(uvDock).g,
      sampleTex(uvDock - vec2(dChroma, dChroma)).b
    );

    // Subtle crystal clarity inside capsule + sharp iridescent bevel dispersion
    dockRefr = mix(dockRefr, vec3(0.975, 0.982, 0.995), 0.06 + 0.10 * bevel);
    vec3 bevelRainbow = vec3(
      0.5 + 0.5 * sin(p.x * 8.0 + p.y * 16.0 + 0.2),
      0.5 + 0.5 * sin(p.x * 8.0 + p.y * 16.0 + 2.3),
      0.5 + 0.5 * sin(p.x * 8.0 + p.y * 16.0 + 4.4)
    );
    dockRefr += bevelRainbow * bevel * 0.22;

    // Soft studio overhead highlight strip + crisp glass outer rim
    float topGlint = exp(-pow(((p.y - dockCenter.y) + 0.115) * 38.0, 2.0)) * 0.58;
    float rimBorder = smoothstep(0.014, 0.0, abs(dDock)) * 0.24;
    dockRefr = dockRefr * (1.0 - rimBorder) + vec3(1.0) * topGlint;

    col = mix(col, dockRefr, inside);
  }

  // 2. Raised Convex Liquid-Crystal Magnifying Lens Pill
  vec2 lensCenter = vec2(lensWorldX, dockCenter.y);
  float lensR = 0.168 - uLensPress * 0.006;
  vec2 q = p - lensCenter;
  // Slightly superelliptical convex jewel pill
  float dLens = length(q * vec2(0.96, 1.0)) - lensR;

  if (dLens < 0.03) {
    // Contact halo shadow on underlying dock
    float lensShadow = smoothstep(0.035, -0.01, length((q - vec2(0.0, 0.02)) * vec2(0.95, 1.0)) - lensR) * 0.16;
    col *= (1.0 - lensShadow * step(0.0, dLens));

    if (dLens < 0.004) {
      float rNorm = clamp(length(q * vec2(0.96, 1.0)) / lensR, 0.0, 1.0);
      float nz = sqrt(max(0.001, 1.0 - rNorm * rNorm));
      vec2 dir = q / lensR;

      // Real optical magnification inside core + curved radial edge warping
      float magFactor = 0.34 * (1.0 - 0.32 * rNorm * rNorm);
      vec2 magOffset = -q * magFactor;
      vec2 baseUv = vUv + vec2(magOffset.x / aspect, magOffset.y);

      // Strong chromatic dispersion near thick beveled crystal rim
      float dispAmt = 0.011 * pow(rNorm, 1.35);
      vec3 lensRefr = vec3(
        sampleTex(baseUv + vec2(dir.x * dispAmt / aspect, dir.y * dispAmt)).r,
        sampleTex(baseUv).g,
        sampleTex(baseUv - vec2(dir.x * dispAmt / aspect, dir.y * dispAmt)).b
      );

      // Glass interior specular sheen + luminous rainbow rim ring
      float rimPrism = smoothstep(0.68, 0.99, rNorm);
      vec3 lensRainbow = vec3(
        0.55 + 0.45 * sin(atan(dir.y, dir.x) * 2.0 + uTime * 0.5 + 0.0),
        0.55 + 0.45 * sin(atan(dir.y, dir.x) * 2.0 + uTime * 0.5 + 2.1),
        0.55 + 0.45 * sin(atan(dir.y, dir.x) * 2.0 + uTime * 0.5 + 4.2)
      );
      lensRefr = mix(lensRefr, vec3(0.98, 0.99, 1.0), 0.08);
      lensRefr += lensRainbow * rimPrism * 0.29;

      // Overhead dome studio softbox highlight
      float domeGlint = exp(-pow(length((dir - vec2(-0.18, -0.55)) * vec2(0.8, 1.7)) * 2.6, 2.0)) * 0.62;
      float outerRing = smoothstep(0.93, 0.998, rNorm) * 0.22;
      lensRefr = lensRefr * (1.0 - outerRing) + vec3(1.0) * domeGlint;

      float lensAA = smoothstep(0.003, -0.003, dLens);
      col = mix(col, lensRefr, lensAA);
    }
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

function drawVectorIcon(ctx: CanvasRenderingContext2D, id: string, cx: number, cy: number, s: number, active: boolean) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = active ? "#111318" : "#272A32";
  ctx.lineWidth = active ? 3.2 : 2.6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (id === "home") {
    ctx.beginPath();
    ctx.moveTo(-s * 0.48, -s * 0.06);
    ctx.lineTo(0, -s * 0.48);
    ctx.lineTo(s * 0.48, -s * 0.06);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.35, -s * 0.14);
    ctx.lineTo(-s * 0.35, s * 0.44);
    ctx.lineTo(s * 0.35, s * 0.44);
    ctx.lineTo(s * 0.35, -s * 0.14);
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(-s * 0.11, s * 0.12, s * 0.22, s * 0.32);
    ctx.stroke();
  } else if (id === "search") {
    ctx.beginPath();
    ctx.arc(-s * 0.08, -s * 0.08, s * 0.34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.16, s * 0.16);
    ctx.lineTo(s * 0.44, s * 0.44);
    ctx.stroke();
  } else if (id === "layers") {
    for (let k = -1; k <= 1; k++) {
      const y = k * s * 0.22;
      if (k === -1) {
        ctx.beginPath();
        ctx.moveTo(0, y - s * 0.24);
        ctx.lineTo(s * 0.46, y);
        ctx.lineTo(0, y + s * 0.24);
        ctx.lineTo(-s * 0.46, y);
        ctx.closePath();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(-s * 0.46, y);
        ctx.lineTo(0, y + s * 0.24);
        ctx.lineTo(s * 0.46, y);
        ctx.stroke();
      }
    }
  } else if (id === "sparkle") {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.48);
    ctx.quadraticCurveTo(s * 0.08, -s * 0.08, s * 0.48, 0);
    ctx.quadraticCurveTo(s * 0.08, s * 0.08, 0, s * 0.48);
    ctx.quadraticCurveTo(-s * 0.08, s * 0.08, -s * 0.48, 0);
    ctx.quadraticCurveTo(-s * 0.08, -s * 0.08, 0, -s * 0.48);
    ctx.closePath();
    ctx.stroke();
  } else if (id === "compass") {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.22, -s * 0.22);
    ctx.lineTo(s * 0.06, s * 0.08);
    ctx.lineTo(-s * 0.22, s * 0.22);
    ctx.lineTo(-s * 0.06, -s * 0.08);
    ctx.closePath();
    ctx.stroke();
  } else if (id === "settings") {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.16, 0, Math.PI * 2);
    ctx.stroke();
    const teeth = 8;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const r = i % 2 === 0 ? s * 0.45 : s * 0.34;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

export function LiquidGlassLensDock(): React.ReactElement {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const backdropRef = useRef<HTMLCanvasElement | null>(null);
  const [activeIdx, setActiveIdx] = useState<number>(2); // 03 Layers default matching mockup
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const stateRef = useRef({
    activeIdx: 2,
    lensXCur: DOCK_ITEMS[2].xNorm,
    lensXVel: 0,
    lensXTarget: DOCK_ITEMS[2].xNorm,
    dragging: false,
    pressCur: 0,
    dirty: true,
  });

  useEffect(() => {
    stateRef.current.activeIdx = activeIdx;
    if (!stateRef.current.dragging) {
      stateRef.current.lensXTarget = DOCK_ITEMS[activeIdx].xNorm;
    }
    stateRef.current.dirty = true;
  }, [activeIdx]);

  const drawBackdrop = (c: HTMLCanvasElement, selIdx: number) => {
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const w = c.width;
    const h = c.height;

    ctx.fillStyle = "#F5F4F0";
    ctx.fillRect(0, 0, w, h);

    // Fine Swiss architectural blueprint grid
    ctx.strokeStyle = "rgba(30, 35, 45, 0.065)";
    ctx.lineWidth = 1;
    const step = 48;
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Subtle architectural elevation wireframe accents in corners
    ctx.strokeStyle = "rgba(30, 35, 45, 0.14)";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(42, 42, 118, 92);
    ctx.beginPath();
    ctx.moveTo(42, 88);
    ctx.lineTo(160, 88);
    ctx.moveTo(98, 42);
    ctx.lineTo(98, 134);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(44, h - 68);
    ctx.lineTo(188, h - 68);
    ctx.lineTo(188, h - 122);
    ctx.lineTo(96, h - 146);
    ctx.lineTo(44, h - 122);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(w - 110, h - 92, 64, Math.PI, Math.PI * 1.5);
    ctx.stroke();
    ctx.strokeRect(w - 190, 44, 146, 86);

    // Oversized light architectural background word "STUDIO"
    ctx.fillStyle = "rgba(25, 28, 34, 0.085)";
    ctx.font = "800 220px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("STUDIO", w * 0.5, h * 0.255);

    // Header bar
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "rgba(20, 22, 28, 0.72)";
    ctx.font = "600 12.5px 'JetBrains Mono', monospace";
    ctx.fillText("MOMENTUM // LIQUID LENS DOCK", w * 0.5, 48);
    ctx.strokeStyle = "rgba(20, 22, 28, 0.18)";
    ctx.beginPath();
    ctx.moveTo(w * 0.25, 44);
    ctx.lineTo(w * 0.36, 44);
    ctx.moveTo(w * 0.64, 44);
    ctx.lineTo(w * 0.75, 44);
    ctx.stroke();

    // 6 clean monochrome vector icons along dock center
    const cy = h * 0.52;
    DOCK_ITEMS.forEach((item, idx) => {
      drawVectorIcon(ctx, item.id, item.xNorm * w, cy, 42, idx === selIdx);
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;

    const backdrop = document.createElement("canvas");
    backdrop.width = CANVAS_W;
    backdrop.height = CANVAS_H;
    backdropRef.current = backdrop;
    drawBackdrop(backdrop, stateRef.current.activeIdx);
    stateRef.current.dirty = false;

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
    const uLensX = gl.getUniformLocation(prog, "uLensX");
    const uLensPress = gl.getUniformLocation(prog, "uLensPress");

    let raf = 0;
    const t0 = performance.now();
    let prev = t0;

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      const elapsed = (now - t0) / 1000;
      const st = stateRef.current;

      // Damped spring physics for liquid crystal magnifying lens glide
      const stiffness = st.dragging ? 260 : 190;
      const damping = st.dragging ? 26 : 20;
      const force = (st.lensXTarget - st.lensXCur) * stiffness - st.lensXVel * damping;
      st.lensXVel += force * dt;
      st.lensXCur += st.lensXVel * dt;

      const targetPress = st.dragging ? 1.0 : 0.0;
      st.pressCur += (targetPress - st.pressCur) * Math.min(1, dt * 14);

      if (st.dirty && backdropRef.current) {
        drawBackdrop(backdropRef.current, st.activeIdx);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, backdropRef.current);
        st.dirty = false;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(uBackdrop, 0);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uLensX, st.lensXCur);
      gl.uniform1f(uLensPress, st.pressCur);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  const nearestIdx = (xNorm: number) => {
    let best = 0;
    let bestDist = Infinity;
    DOCK_ITEMS.forEach((it, idx) => {
      const d = Math.abs(it.xNorm - xNorm);
      if (d < bestDist) {
        bestDist = d;
        best = idx;
      }
    });
    return best;
  };

  const updatePointerX = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xNorm = Math.max(0.24, Math.min(0.76, (e.clientX - rect.left) / rect.width));
    stateRef.current.lensXTarget = xNorm;
    const idx = nearestIdx(xNorm);
    if (idx !== stateRef.current.activeIdx) {
      setActiveIdx(idx);
    }
  };

  const icons = [Home, Search, Layers, Sparkles, Compass, Settings];

  return (
    <div className="relative overflow-hidden rounded-3xl border border-black/10 bg-[#F5F4F0] shadow-2xl select-none">
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          stateRef.current.dragging = true;
          setIsDragging(true);
          updatePointerX(e);
        }}
        onPointerMove={(e) => {
          if (stateRef.current.dragging) {
            updatePointerX(e);
          }
        }}
        onPointerUp={() => {
          stateRef.current.dragging = false;
          setIsDragging(false);
          stateRef.current.lensXTarget = DOCK_ITEMS[stateRef.current.activeIdx].xNorm;
        }}
        onPointerCancel={() => {
          stateRef.current.dragging = false;
          setIsDragging(false);
          stateRef.current.lensXTarget = DOCK_ITEMS[stateRef.current.activeIdx].xNorm;
        }}
        className={`block aspect-[16/9] w-full ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
      />

      {/* Accessible hitboxes / quick-select pill bar below dock */}
      <div className="pointer-events-auto absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-black/10 bg-white/80 px-3 py-1.5 shadow-sm backdrop-blur-md">
        {DOCK_ITEMS.map((item, idx) => {
          const Icon = icons[idx];
          const active = idx === activeIdx;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition ${
                active ? "bg-zinc-900 text-white shadow-sm" : "text-zinc-600 hover:bg-black/5"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default LiquidGlassLensDock;