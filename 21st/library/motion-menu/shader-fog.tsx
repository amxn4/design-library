// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// shader fog — Motion Menu
// Calls the Motion Menu shared runtime (webglDemo / canvas2dDemo / art helpers).
// Install `motion-menu-runtime` and mount it once at the app root, or the effect
// below throws ReferenceError on first paint.
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">40</span><h3>Shader fog</h3><div class=\"tags\"><i>GLSL</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"shader-fog\" href=\"/r/shader-fog.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><canvas class=\"gl\" id=\"gl-fog\"></canvas></div>\n        <p class=\"order\">Say: <b>\"atmosphere behind hero = 40\"</b> \u2014 slow procedural smoke. Deeper than 06, cheaper than 27.</p>\n      </article>";

export function ShaderFog() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const $ = (s: string) => host.querySelector(s) as HTMLElement | null;
    let disposed = false;
    const cleanup: Array<() => void> = [];

    (async () => {
      if (disposed) return;
      try {
        /* ---- 40 · shader fog ---- */
        webglDemo('gl-fog', ({ scene, camera }) => {
          camera.position.z = 9.6;
          const mat = new THREE.ShaderMaterial({
            uniforms: { uTime: { value: 0 } },
            vertexShader: QUAD_VERT,
            fragmentShader: `
              precision mediump float;
              uniform float uTime; varying vec2 vUv;
              float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
              float noise(vec2 p){
                vec2 i = floor(p); vec2 f = fract(p);
                f = f * f * (3.0 - 2.0 * f);
                return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
                           mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
              }
              float fbm(vec2 p){
                float v = 0.0; float a = 0.5;
                for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
                return v;
              }
              void main() {
                vec2 uv = vUv * vec2(3.2, 1.6);
                float f = fbm(uv + vec2(uTime * 0.06, uTime * 0.02) + fbm(uv + uTime * 0.04) * 1.4);
                vec3 deep = vec3(0.03, 0.03, 0.07);
                vec3 violet = vec3(0.30, 0.22, 0.62);
                vec3 teal = vec3(0.05, 0.45, 0.50);
                vec3 col = mix(deep, violet, smoothstep(0.25, 0.75, f));
                col = mix(col, teal, smoothstep(0.65, 0.95, f) * 0.5);
                gl_FragColor = vec4(col, 1.0);
              }`,
          });
          scene.add(new THREE.Mesh(FS_QUAD, mat));
          return { update(t) { mat.uniforms.uTime.value = t; } };
        });

        /* -- shared 2D-canvas runtime (same visibility discipline as WebGL) -- */
        const canvas2dDemos = new Map();
        const io2d = new IntersectionObserver((entries) => {
          entries.forEach((e) => { const d = canvas2dDemos.get(e.target.id); if (d) d.active = e.isIntersecting; });
        }, { rootMargin: '120px' });
        function canvas2dDemo(id, setup) {
          const canvas = document.getElementById(id);
          const ctx = canvas.getContext('2d');
          const d = { id, canvas, ctx, active: false, w: 0, h: 0, update: null };
          d.update = setup(d);
          canvas2dDemos.set(id, d);
          io2d.observe(canvas);
        }
        gsap.ticker.add((time, deltaMS) => {
          const delta = Math.min(deltaMS / 1000, 0.05);
          canvas2dDemos.forEach((d) => {
            if (!d.active) return;
            const dpr = Math.min(devicePixelRatio, 2);
            const w = d.canvas.clientWidth, h = d.canvas.clientHeight;
            if (w !== d.w || h !== d.h) {
              d.w = w; d.h = h;
              d.canvas.width = w * dpr; d.canvas.height = h * dpr;
              d.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            }
            d.update(time, delta);
          });
        });
      } catch (err: any) {
        console.warn("[motion-menu] shader-fog failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ShaderFog;
