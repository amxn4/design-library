// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// AR model-viewer — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\" data-cdn-hosts=\"model-viewer\">\n        <header><span class=\"num\">102</span><h3>AR model-viewer</h3><div class=\"tags\"><i>web component</i><i>real</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"ar-model-viewer\" href=\"/r/ar-model-viewer.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <model-viewer src=\"https://modelviewer.dev/shared-assets/models/Astronaut.glb\"\n            camera-controls auto-rotate loading=\"lazy\" reveal=\"auto\" ar\n            alt=\"Sample 3D model \u2014 drag to rotate\"></model-viewer>\n        </div>\n        <p class=\"order\">Say: <b>\"products get 102\"</b> \u2014 drag to inspect; on a phone this places the object in your room via AR. Feeds from our GLB pipeline.</p>\n      </article>";

export function ArModelViewer() {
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

      } catch (err: any) {
        console.warn("[motion-menu] ar-model-viewer failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ArModelViewer;
