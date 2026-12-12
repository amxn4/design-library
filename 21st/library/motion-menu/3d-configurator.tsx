// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// 3D configurator — Motion Menu
// Calls the Motion Menu shared runtime (webglDemo / canvas2dDemo / art helpers).
// Install `motion-menu-runtime` and mount it once at the app root, or the effect
// below throws ReferenceError on first paint.
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">101</span><h3>3D configurator</h3><div class=\"tags\"><i>Three.js</i><i>real</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"3d-configurator\" href=\"/r/3d-configurator.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <canvas class=\"gl\" id=\"gl-config\"></canvas>\n          <div class=\"cfg-price\" id=\"cfg-price\">$249</div>\n          <div class=\"cfg-ui\" id=\"cfg-ui\"></div>\n        </div>\n        <p class=\"order\">Say: <b>\"product page runs 101\"</b> \u2014 live material and finish switching with the price following. This one is fully working.</p>\n      </article>";

export function 3dConfigurator() {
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
        /* ---- 101 · 3D configurator ---- */
        {
          const COLORS = [
            ['porcelain', 0xe8e6e0, 0], ['brass', 0xd4af6a, 40], ['graphite', 0x2e2e34, 25],
          ];
          const FINISHES = [['polished', 0.10, 1.0, 60], ['matte', 0.55, 0.65, 0]];
          const state = { color: 0, finish: 0 };
          let matRef = null;
          webglDemo('gl-config', ({ scene, camera }) => {
            camera.position.z = 5.8;
            const mat = new THREE.MeshPhysicalMaterial({
              color: COLORS[state.color][1], metalness: FINISHES[state.finish][2],
              roughness: FINISHES[state.finish][1], envMapIntensity: 1.3,
            });
            matRef = mat;
            mat.side = THREE.DoubleSide;
            // the product: a pendant lamp — lathe-profiled shade, warm bulb, cord.
            // The configurator's material switching reads on a real object a client
            // would actually sell, not a maths shape.
            const lamp = new THREE.Group();
            const pts = [];
            for (let i = 0; i <= 24; i++) {
              const t = i / 24;
              pts.push(new THREE.Vector2(Math.sin(t * Math.PI * 0.62) * 1.45, 1.05 - t * 1.35));
            }
            const shade = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), mat);
            lamp.add(shade);
            const bulb = new THREE.Mesh(
              new THREE.SphereGeometry(0.17, 24, 16),
              new THREE.MeshBasicMaterial({ color: 0xffd9a0 }),
            );
            bulb.position.y = -0.05;
            lamp.add(bulb);
            const glow = new THREE.PointLight(0xffc78a, 14, 7);
            glow.position.y = -0.15;
            lamp.add(glow);
            const cord = new THREE.Mesh(
              new THREE.CylinderGeometry(0.02, 0.02, 1.6, 10),
              new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.7 }),
            );
            cord.position.y = 1.85;
            lamp.add(cord);
            lamp.position.y = -0.15;
            scene.add(lamp);
            const key = new THREE.DirectionalLight(0xffffff, 0.9);
            key.position.set(4, 6, 4);
            scene.add(key);
            return { update(t, delta) {
              lamp.rotation.y += delta * 0.35;
              lamp.rotation.z = Math.sin(t * 0.8) * 0.05;
            } };
          });
          const ui = document.getElementById('cfg-ui');
          const priceEl = document.getElementById('cfg-price');
          const priceObj = { v: 249 };
          function apply() {
            if (matRef) {
              matRef.color.setHex(COLORS[state.color][1]);
              matRef.roughness = FINISHES[state.finish][1];
              matRef.metalness = FINISHES[state.finish][2];
            }
            const price = 199 + COLORS[state.color][2] + FINISHES[state.finish][3];
            gsap.to(priceObj, { v: price, duration: 0.5, onUpdate: () => (priceEl.textContent = '$' + Math.round(priceObj.v)) });
            ui.querySelectorAll('.cfg-swatch').forEach((b, i) => b.classList.toggle('on', i === state.color));
            ui.querySelectorAll('.cfg-finish').forEach((b, i) => b.classList.toggle('on', i === state.finish));
          }
          COLORS.forEach(([name, hex], i) => {
            const b = document.createElement('button');
            b.className = 'cfg-swatch' + (i === 0 ? ' on' : '');
            b.style.background = '#' + hex.toString(16).padStart(6, '0');
            b.title = name;
            b.addEventListener('click', () => { state.color = i; apply(); });
            ui.appendChild(b);
          });
          FINISHES.forEach(([name], i) => {
            const b = document.createElement('button');
            b.className = 'cfg-finish' + (i === 0 ? ' on' : '');
            b.textContent = name;
            b.addEventListener('click', () => { state.finish = i; apply(); });
            ui.appendChild(b);
          });
          apply();
        }
      } catch (err: any) {
        console.warn("[motion-menu] 3d-configurator failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default 3dConfigurator;
