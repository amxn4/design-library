// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// upholstery touch — Motion Menu
// Calls the Motion Menu shared runtime (webglDemo / canvas2dDemo / art helpers).
// Install `motion-menu-runtime` and mount it once at the app root, or the effect
// below throws ReferenceError on first paint.
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"A\">\n        <header><span class=\"num\">239</span><h3>Upholstery touch</h3><div class=\"tags\"><i>Three.js</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"upholstery-touch\" href=\"/r/upholstery-touch.json?framework=react\" title=\"Open the React registry output\">React \u2197</a><a class=\"see-code\" href=\"/patterns/upholstery-touch\">See the code \u2192</a></header>\n        <div class=\"demo\">\n          <canvas class=\"gl\" id=\"gl-uph\"></canvas>\n          <p class=\"demo-hint\">run your cursor over the fabric \u2014 it gives, then recovers</p>\n        </div>\n        <p class=\"order\">Say: <b>\"let them touch the fabric \u2014 239\"</b> \u2014 a velvet swatch that dents under the pointer and springs back. Sheen, nap, give: tactility on a screen.</p>\n      </article>";

export function UpholsteryTouch() {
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
        /* ---- 239 · upholstery touch ---- */
        webglDemo('gl-uph', ({ scene, camera, canvas }) => {
          camera.position.set(0, 1.15, 3.2);
          camera.lookAt(0, 0, 0);
          const geo = new THREE.PlaneGeometry(3.4, 2.4, 56, 40);
          const mat = new THREE.MeshPhysicalMaterial({
            color: 0x24382c, roughness: 0.88, envMapIntensity: 0.35,
            sheen: 0.7, sheenColor: new THREE.Color(0x6fae7e), sheenRoughness: 0.5,
          });
          const mesh = new THREE.Mesh(geo, mat);
          mesh.rotation.x = -0.55;
          scene.add(mesh);
          const key = new THREE.DirectionalLight(0xfff2dd, 1.8);
          key.position.set(2.5, 4, 3);
          scene.add(key);
          const pos = geo.attributes.position;
          const count = pos.count;
          const cur = new Float32Array(count);
          const ray = new THREE.Raycaster();
          const ndc = new THREE.Vector2();
          let hit = null;
          const local = new THREE.Vector3();
          canvas.addEventListener('pointermove', (e) => {
            const r = canvas.getBoundingClientRect();
            ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
            ndc.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
            ray.setFromCamera(ndc, camera);
            const h = ray.intersectObject(mesh)[0];
            hit = h ? mesh.worldToLocal(local.copy(h.point)) : null;
          });
          canvas.addEventListener('pointerleave', () => { hit = null; });
          return { update() {
            for (let i = 0; i < count; i++) {
              let target = 0;
              if (hit) {
                const dx = pos.getX(i) - hit.x, dy = pos.getY(i) - hit.y;
                const d2 = dx * dx + dy * dy;
                if (d2 < 0.55) target = -0.42 * Math.exp(-d2 / 0.07);
              }
              cur[i] += (target - cur[i]) * 0.14;
              pos.setZ(i, cur[i]);
            }
            pos.needsUpdate = true;
            geo.computeVertexNormals();
          } };
        });
      } catch (err: any) {
        console.warn("[motion-menu] upholstery-touch failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default UpholsteryTouch;
