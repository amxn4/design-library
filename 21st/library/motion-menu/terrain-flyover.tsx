// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// terrain flyover — Motion Menu
// Calls the Motion Menu shared runtime (webglDemo / canvas2dDemo / art helpers).
// Install `motion-menu-runtime` and mount it once at the app root, or the effect
// below throws ReferenceError on first paint.
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">198</span><h3>Terrain flyover</h3><div class=\"tags\"><i>Three.js</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"terrain-flyover\" href=\"/r/terrain-flyover.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><canvas class=\"gl\" id=\"gl-terrain\"></canvas></div>\n        <p class=\"order\">Say: <b>\"cruise over 198\"</b> \u2014 endless procedural landscape sliding under the camera, fog to the horizon.</p>\n      </article>";

export function TerrainFlyover() {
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
        /* ---- 198 · terrain flyover ---- */
        webglDemo('gl-terrain', ({ scene, camera }) => {
          camera.position.set(0, 1.6, 3.4);
          camera.lookAt(0, 0.2, -4);
          scene.fog = new THREE.FogExp2(0x0a0a0e, 0.16);
          const mat = new THREE.ShaderMaterial({
            uniforms: { uT: { value: 0 } },
            vertexShader: `
              uniform float uT;
              varying float vH;
              float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
              float noise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
                return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
              void main() {
                vec2 p = position.xy + vec2(0.0, uT);
                float h = noise(p * 0.5) * 0.9 + noise(p * 1.4) * 0.3;
                h *= smoothstep(0.4, 2.2, abs(position.x)); // valley down the middle
                vH = h;
                vec3 pos = vec3(position.x, h, position.y);
                gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
              }`,
            fragmentShader: `
              precision mediump float;
              varying float vH;
              void main() {
                vec3 low = vec3(0.05, 0.05, 0.1);
                vec3 mid = vec3(0.22, 0.17, 0.5);
                vec3 top = vec3(0.72, 1.0, 0.18);
                vec3 col = mix(low, mid, smoothstep(0.0, 0.5, vH));
                col = mix(col, top, smoothstep(0.75, 1.1, vH));
                gl_FragColor = vec4(col, 1.0);
              }`,
            wireframe: true,
          });
          const ground = new THREE.Mesh(new THREE.PlaneGeometry(12, 14, 110, 90), mat);
          ground.rotation.x = -Math.PI / 2;
          scene.add(ground);
          return { update(t, delta) { mat.uniforms.uT.value += delta * 1.4; } };
        });
      } catch (err: any) {
        console.warn("[motion-menu] terrain-flyover failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TerrainFlyover;
