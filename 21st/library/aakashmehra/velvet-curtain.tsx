// @ts-nocheck: the WebGL engine at the bottom is plain JavaScript
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export interface VelvetCurtainOptions {
  /** Velvet colour (hex). Default #1b2a78. */
  color?: string;
  /** Milliseconds to fully close or open. Default 750. */
  duration?: number;
  /** Folds across each half. Default 6. */
  folds?: number;
  /** How far the hem swings while moving (screen heights). Default 0.25. */
  trail?: number;
  /** How dark the page gets as the curtains close, 0 to 1. Default 0.55. */
  dim?: number;
  zIndex?: number;
}
type Curtain = { close(): Promise<void>; open(to?: number): Promise<void>; set(p: number): void; dispose(): void };

/**
 * In-page transition (tabs, steps, any state change, no router): run(change) closes the curtains,
 * calls change(), and opens them once React has rendered. Pass a container ref to cover only that box
 * (give it position: relative); without one the curtains cover the whole page.
 */
export function useCurtainTransition(
  { color = "#1b2a78", duration, folds, trail, dim, zIndex, rest = 0 }: VelvetCurtainOptions & {
    /** 0 to 0.4: how far the curtains stay drawn in at rest, framing the content like a stage. Default 0 (hidden). */
    rest?: number;
  } = {},
  container?: RefObject<HTMLElement | null>,
) {
  const curtain = useRef(null as Curtain | null);
  useEffect(() => {
    const parent = container?.current ?? undefined;
    const c = VelvetCurtain.createVelvetCurtain({ color, duration, folds, trail, dim, zIndex, parent });
    curtain.current = c;
    if (rest > 0) c.set(rest);
    return () => {
      c.dispose();
      curtain.current = null;
    };
  }, [color, duration, folds, trail, dim, zIndex, container, rest]);

  return useCallback(async (change: () => void) => {
    const c = curtain.current;
    if (!c || matchMedia("(prefers-reduced-motion: reduce)").matches) return change();
    await c.close();
    change();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await c.open(rest);
  }, [rest]);
}

type CurtainContext = { navigate: (href: string) => Promise<void> };
const Ctx = createContext<CurtainContext | null>(null);

export interface VelvetCurtainProviderProps extends VelvetCurtainOptions {
  children: ReactNode;
}

/**
 * Put this in your root layout. Links rendered with <CurtainLink> (or calls to
 * useVelvetCurtain().navigate) close the velvet curtains, change route, and open
 * them again once the new page has rendered.
 */
export function VelvetCurtainProvider({ children, color = "#1b2a78", duration, folds, trail, dim, zIndex }: VelvetCurtainProviderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const curtain = useRef(null as Curtain | null);
  const waiting = useRef(false);

  useEffect(() => {
    const c = VelvetCurtain.createVelvetCurtain({ color, duration, folds, trail, dim, zIndex });
    curtain.current = c;
    return () => {
      c.dispose();
      curtain.current = null;
    };
  }, [color, duration, folds, trail, dim, zIndex]);

  // The new route has rendered: part the curtains.
  useEffect(() => {
    if (!waiting.current) return;
    waiting.current = false;
    const id = requestAnimationFrame(() => curtain.current?.open());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  const navigate = useCallback(
    async (href: string) => {
      const c = curtain.current;
      const target = new URL(href, location.href);
      const samePage = target.pathname === location.pathname;
      if (!c || samePage || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        router.push(href);
        return;
      }
      router.prefetch(href);
      waiting.current = true;
      await c.close();
      router.push(href);
    },
    [router],
  );

  const value = useMemo(() => ({ navigate }), [navigate]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useVelvetCurtain() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useVelvetCurtain must be used inside <VelvetCurtainProvider>");
  return ctx;
}

/** A next/link that closes the curtains before navigating. Modifier clicks and new tabs behave normally. */
export function CurtainLink({ href, onClick, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const { navigate } = useVelvetCurtain();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (rest.target && rest.target !== "_self") return;
    e.preventDefault();
    navigate(href);
  };
  return <Link href={href} onClick={handle} {...rest} />;
}

/* ---- Engine: velvet curtains drawn with a WebGL2 shader ---- */
const VelvetCurtain = (function () {
  const VERT = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

  const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uProgress;   // 0 open, 1 closed
uniform float uDir;        // +1 closing, -1 opening
uniform float uTime;
uniform vec3 uColor;       // linear RGB
uniform float uFolds;
uniform float uTrail;
uniform float uDim;
out vec4 outColor;

const float PI = 3.14159265;

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;          // y: 0 bottom, 1 top
  float p = uProgress;
  float right = step(0.5, uv.x);
  float d = mix(uv.x, 1.0 - uv.x, right);    // distance from the side this half hangs from
  float drop = 1.0 - uv.y;                   // 0 at the rail, 1 at the floor

  // Leading edge. The rail leads; the hem swings behind it while moving.
  float swing = uTrail * sin(PI * p) * pow(drop, 1.7) * uDir;
  float w = clamp(0.5 * p - swing, 0.0, 0.5);
  w += smoothstep(0.97, 1.0, p) * 0.02;      // overlap a touch when shut so no seam shows
  float aa = 1.5 / uRes.x;
  float inside = 1.0 - smoothstep(w - aa, w + aa, d);

  // Folds: a fixed count across each half, so they bunch up as the half narrows.
  // A second, slower wave makes them uneven like real cloth.
  float u = d / max(w, 1e-3);
  float sway = 0.28 * sin(uTime * 1.2 + uv.y * 3.5 + right * 2.1) * (0.4 + 0.6 * drop);
  float wobble = 0.22 * sin(u * uFolds * 2.3 + 1.7 + right * 4.0) + 0.12 * sin(u * uFolds * 5.1 + uv.y * 2.0);
  float phase = (u * uFolds + sway + wobble) * 2.0 * PI;
  // Where folds get thinner than a few pixels, fade their contrast instead of aliasing.
  float foldPx = w * uRes.x / uFolds;
  float contrast = smoothstep(4.0, 18.0, foldPx);
  float height = sin(phase) * contrast;
  float slope = cos(phase) * contrast * mix(1.0, -1.0, right); // mirror the light on the right half

  // Velvet: deep valleys, soft lit ridges, a soft sheen on the steep sides.
  float shade = 0.42 + 0.58 * (0.5 + 0.5 * height);
  shade *= 0.85 + 0.15 * slope;
  float sheen = pow(abs(cos(phase)) * contrast, 3.0) * 0.18 * (0.6 + 0.4 * slope);
  shade *= mix(0.55, 1.0, smoothstep(0.0, 0.14, drop));        // gathered shadow under the rail
  shade *= mix(0.62, 1.0, smoothstep(0.0, 0.035, w - d));       // darker along the leading edge
  shade *= mix(1.0, 0.85, smoothstep(0.9, 1.0, drop));          // weight at the hem
  vec3 cloth = uColor * shade + mix(uColor, vec3(1.0), 0.4) * sheen;

  // Outside the cloth: the page dims and the curtain casts a soft shadow.
  float gap = max(d - w, 0.0);
  float shadow = exp(-gap / 0.03) * 0.5 * smoothstep(0.0, 0.05, p);
  float dim = uDim * p;
  float a = inside + (1.0 - inside) * max(dim, shadow);
  vec3 rgb = inside * pow(cloth, vec3(1.0 / 2.2));
  outColor = vec4(rgb, a);                                      // premultiplied
}`;

  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const toLinear = hex => {
    let h = String(hex).trim().replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    const rgb = /^[0-9a-f]{6}$/i.test(h) ? h.match(/../g).map(c => parseInt(c, 16) / 255) : [0.1, 0.16, 0.47];
    return rgb.map(c => Math.pow(c, 2.2));
  };

  function createVelvetCurtain(opts = {}) {
    const {
      color = '#1b2a78',
      duration = 750,
      folds = 6,
      trail = 0.25,
      dim = 0.55,
      zIndex = 2147483000,
      parent = document.body || document.documentElement,
    } = opts;

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    // Whole page by default; given another parent, it covers just that box (the parent needs position:relative).
    const whole = parent === document.body || parent === document.documentElement;
    canvas.style.cssText = `position:${whole ? 'fixed' : 'absolute'};inset:0;width:100%;height:100%;z-index:${zIndex};pointer-events:none;display:none;`;
    parent.appendChild(canvas);

    let gl = null, uniforms = null, program = null, buffer = null;
    try {
      gl = canvas.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false });
      if (gl) {
        const sh = (type, src) => {
          const s = gl.createShader(type);
          gl.shaderSource(s, src); gl.compileShader(s);
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
          return s;
        };
        program = gl.createProgram();
        gl.attachShader(program, sh(gl.VERTEX_SHADER, VERT));
        gl.attachShader(program, sh(gl.FRAGMENT_SHADER, FRAG));
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
        gl.useProgram(program);
        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // one big triangle
        const loc = gl.getAttribLocation(program, 'corner');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        const at = n => gl.getUniformLocation(program, n);
        uniforms = { res: at('uRes'), progress: at('uProgress'), dir: at('uDir'), time: at('uTime') };
        gl.uniform3fv(at('uColor'), toLinear(color));
        gl.uniform1f(at('uFolds'), folds);
        gl.uniform1f(at('uTrail'), trail);
        gl.uniform1f(at('uDim'), dim);
      }
    } catch (err) {
      console.warn('Velvet curtain: WebGL2 unavailable, using a plain fade.', err);
      gl = null;
    }

    let progress = 0, dir = 1, frame = 0;
    const t0 = performance.now();

    function draw() {
      if (!gl) {
        canvas.style.background = color;
        canvas.style.opacity = String(progress);
        return;
      }
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = Math.round((whole ? innerWidth : parent.clientWidth) * dpr), h = Math.round((whole ? innerHeight : parent.clientHeight) * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(uniforms.res, w, h);
      gl.uniform1f(uniforms.progress, progress);
      gl.uniform1f(uniforms.dir, dir);
      gl.uniform1f(uniforms.time, (performance.now() - t0) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function set(value) {
      cancelAnimationFrame(frame);
      progress = value;
      canvas.style.display = progress > 0 ? 'block' : 'none';
      canvas.style.pointerEvents = progress >= 1 ? 'auto' : 'none'; // partly drawn at rest: clicks go through
      if (progress > 0) draw();
    }

    function tween(to) {
      cancelAnimationFrame(frame);
      const from = progress;
      dir = to > from ? 1 : -1;
      const span = duration * Math.abs(to - from);
      canvas.style.display = 'block';
      canvas.style.pointerEvents = 'auto'; // block clicks mid-transition
      return new Promise(resolve => {
        if (!span) { set(to); return resolve(); }
        const start = performance.now();
        const tick = now => {
          const t = Math.min(1, (now - start) / span);
          progress = from + (to - from) * ease(t);
          draw();
          if (t < 1) frame = requestAnimationFrame(tick);
          else { set(to); resolve(); }
        };
        frame = requestAnimationFrame(tick);
      });
    }

    // Keep the folds swaying while fully closed (e.g. waiting on a slow page).
    let idle = 0;
    const idleLoop = () => { if (progress >= 1) { draw(); idle = requestAnimationFrame(idleLoop); } };

    return {
      canvas,
      get progress() { return progress; },
      close: () => tween(1).then(() => { cancelAnimationFrame(idle); idle = requestAnimationFrame(idleLoop); }),
      open: (to = 0) => { cancelAnimationFrame(idle); return tween(to); }, // to > 0: stay partly drawn, framing the page
      set,
      dispose() {
        cancelAnimationFrame(frame); cancelAnimationFrame(idle);
        if (gl) { gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.getExtension('WEBGL_lose_context')?.loseContext(); }
        canvas.remove();
      },
    };
  }

  /* ---------- Multi-page sites: close on link click, open on arrival ---------- */
  const FLAG = 'velvet-curtain';
  const markLeaving = () => {
    try { sessionStorage.setItem(FLAG, String(Date.now())); } catch { /* storage blocked */ }
    try { window.name = `${FLAG}:${Date.now()}`; } catch { /* ignore */ } // also works for file:// pages
  };
  const arrivedViaCurtain = () => {
    let at = 0;
    try { at = Number(sessionStorage.getItem(FLAG)) || 0; sessionStorage.removeItem(FLAG); } catch { /* ignore */ }
    try {
      if (window.name.startsWith(`${FLAG}:`)) { at = Math.max(at, Number(window.name.split(':')[1]) || 0); window.name = ''; }
    } catch { /* ignore */ }
    return at > 0 && Date.now() - at < 10000;
  };

  function installPageCurtain(opts = {}) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const start = () => {
      const curtain = createVelvetCurtain(opts);
      if (arrivedViaCurtain() && !reduced.matches) {
        curtain.set(1);
        const reveal = () => requestAnimationFrame(() => curtain.open());
        if (document.readyState === 'complete') reveal(); else addEventListener('load', reveal, { once: true });
      }
      document.addEventListener('click', e => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || reduced.matches) return;
        const link = e.target instanceof Element && e.target.closest('a[href]');
        if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download') || link.closest('[data-no-curtain]')) return;
        const url = new URL(link.href, location.href);
        if (url.origin !== location.origin) return;
        if (url.pathname === location.pathname && url.search === location.search) return; // same page (hash links etc.)
        e.preventDefault();
        markLeaving();
        curtain.close().then(() => location.assign(url.href));
      });
      // Back/forward cache restores the page as it was (curtain shut): open it.
      addEventListener('pageshow', e => { if (e.persisted) curtain.set(0); });
      return curtain;
    };
    // Can run from <head>: draw on <html> right away so the arriving page never flashes.
    return start();
  }

  return { createVelvetCurtain, installPageCurtain };
})();
