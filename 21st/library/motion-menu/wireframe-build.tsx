// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// wireframe build — Motion Menu
// Calls the Motion Menu shared runtime (webglDemo / canvas2dDemo / art helpers).
// Install `motion-menu-runtime` and mount it once at the app root, or the effect
// below throws ReferenceError on first paint.
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">82</span><h3>Wireframe build</h3><div class=\"tags\"><i>Three.js</i><i>ScrollTrigger</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"wireframe-build\" href=\"/r/wireframe-build.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><canvas class=\"gl\" id=\"gl-wire\"></canvas><p class=\"demo-hint\">scroll \u2014 it constructs itself</p></div>\n        <p class=\"order\">Say: <b>\"product constructs via 82\"</b> \u2014 the mesh draws itself into existence as you scroll.</p>\n      </article>";

export function WireframeBuild() {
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
        /* ---- 82 · wireframe build ---- */
        webglDemo('gl-wire', ({ scene, camera, canvas }) => {
          camera.position.z = 5.4;
          const geo = new THREE.IcosahedronGeometry(1.7, 3);
          const total = geo.attributes.position.count;
          const mat = new THREE.MeshBasicMaterial({ color: 0xb7ff2e, wireframe: true, transparent: true, opacity: 0.75 });
          const mesh = new THREE.Mesh(geo, mat);
          scene.add(mesh);
          const inner = new THREE.Mesh(new THREE.IcosahedronGeometry(1.62, 3), new THREE.MeshBasicMaterial({ color: 0x0a0a0e }));
          scene.add(inner);
          const prog = { current: 0, target: 0 };
          const st = ScrollTrigger.create({
            trigger: canvas.closest('.card'), start: 'top bottom', end: 'center center', scrub: true,
            onUpdate: (self) => (prog.target = self.progress),
          });
          return { update(t, delta) {
            const f = 1 - Math.pow(1 - 0.09, delta * 60);
            prog.current += (prog.target - prog.current) * f;
            geo.setDrawRange(0, Math.floor(total * prog.current));
            mesh.rotation.y += delta * 0.25;
            inner.rotation.y = mesh.rotation.y;
          }, dispose() { st.kill(); } };
        });
      } catch (err: any) {
        console.warn("[motion-menu] wireframe-build failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default WireframeBuild;
