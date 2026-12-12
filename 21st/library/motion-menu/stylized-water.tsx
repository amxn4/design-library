// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// stylized water — Motion Menu
// Calls the Motion Menu shared runtime (webglDemo / canvas2dDemo / art helpers).
// Install `motion-menu-runtime` and mount it once at the app root, or the effect
// below throws ReferenceError on first paint.
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"A\">\n        <header><span class=\"num\">110</span><h3>Stylized water</h3><div class=\"tags\"><i>Three.js</i><i>GLSL</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"stylized-water\" href=\"/r/stylized-water.json?framework=react\" title=\"Open the React registry output\">React \u2197</a><a class=\"see-code\" href=\"/patterns/stylized-water\">See the code \u2192</a></header>\n        <div class=\"demo\"><canvas class=\"gl\" id=\"gl-water\"></canvas></div>\n        <p class=\"order\">Say: <b>\"product floats on 110\"</b> \u2014 a living water surface with sun glint and moving light. Campaign-hero material.</p>\n      </article>";

export function StylizedWater() {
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
        /* ---- 110 · stylized water ---- */
        webglDemo('gl-water', ({ scene, camera }) => {
          camera.position.set(0, 2.6, 5.4);
          camera.lookAt(0, 0, -2);
          const mat = new THREE.ShaderMaterial({
            uniforms: {
              uTime: { value: 0 },
              uDeep: { value: new THREE.Color(0x06283a) },
              uShallow: { value: new THREE.Color(0x0ea5b7) },
              uSky: { value: new THREE.Color(0xb7ff2e) },
            },
            vertexShader: `
              uniform float uTime;
              varying vec3 vNormal;
              varying vec3 vView;
              varying float vHeight;
              float waveH(vec2 p) {
                float h = 0.0;
                h += 0.16 * sin(dot(p, vec2(0.9, 0.4)) * 1.4 + uTime * 1.1);
                h += 0.10 * sin(dot(p, vec2(-0.6, 1.0)) * 2.2 + uTime * 1.7);
                h += 0.05 * sin(dot(p, vec2(0.3, -0.8)) * 4.6 + uTime * 2.6);
                return h;
              }
              void main() {
                vec3 pos = position;
                float h = waveH(pos.xy);
                pos.z += h;
                float e = 0.12;
                float hx = waveH(pos.xy + vec2(e, 0.0)) - h;
                float hy = waveH(pos.xy + vec2(0.0, e)) - h;
                vNormal = normalize(vec3(-hx / e, -hy / e, 1.0));
                vHeight = h;
                vec4 mv = modelViewMatrix * vec4(pos, 1.0);
                vView = -mv.xyz;
                gl_Position = projectionMatrix * mv;
              }`,
            fragmentShader: `
              precision highp float;
              uniform float uTime;
              uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uSky;
              varying vec3 vNormal;
              varying vec3 vView;
              varying float vHeight;
              void main() {
                vec3 N = normalize(vNormal);
                vec3 V = normalize(vView);
                float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
                vec3 col = mix(uDeep, uShallow, smoothstep(-0.2, 0.28, vHeight));
                // sun glint
                vec3 L = normalize(vec3(0.5, 0.7, 0.6));
                float spec = pow(max(dot(reflect(-L, N), V), 0.0), 90.0);
                // caustic-ish shimmer
                float shim = 0.5 + 0.5 * sin(vHeight * 30.0 + uTime * 2.0);
                col += uSky * fresnel * 0.25;
                col += vec3(1.0, 1.0, 0.92) * spec * 0.9;
                col += uShallow * shim * 0.06;
                gl_FragColor = vec4(col, 1.0);
              }`,
          });
          const water = new THREE.Mesh(new THREE.PlaneGeometry(16, 10, 120, 80), mat);
          water.rotation.x = -Math.PI / 2 + 0.08;
          water.position.y = -0.4;
          scene.add(water);
          return { update(t) { mat.uniforms.uTime.value = t; } };
        });
      } catch (err: any) {
        console.warn("[motion-menu] stylized-water failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default StylizedWater;
