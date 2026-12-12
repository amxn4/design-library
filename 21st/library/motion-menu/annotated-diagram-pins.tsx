// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Annotated diagram pins — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">542</span><h3>Annotated diagram pins</h3><div class=\"tags\"><i>content</i><i>diagram</i><i>svg</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"annotated-diagram-pins\" href=\"/r/annotated-diagram-pins.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"cdp-wrap\">\n  <svg class=\"cdp-svg\" viewBox=\"0 0 200 140\" aria-hidden=\"true\">\n    <rect x=\"10\" y=\"10\" width=\"180\" height=\"120\" rx=\"6\" fill=\"none\" stroke=\"var(--line)\" stroke-width=\"1\"></rect>\n    <line x1=\"46\" y1=\"40\" x2=\"120\" y2=\"76\" stroke=\"var(--line)\" stroke-width=\"1\"></line>\n    <line x1=\"120\" y1=\"76\" x2=\"158\" y2=\"108\" stroke=\"var(--line)\" stroke-width=\"1\"></line>\n    <line x1=\"46\" y1=\"40\" x2=\"70\" y2=\"104\" stroke=\"var(--line)\" stroke-width=\"1\"></line>\n    <circle class=\"cdp-pin\" cx=\"46\" cy=\"40\" r=\"9\"></circle>\n    <text class=\"cdp-num\" x=\"46\" y=\"41\">1</text>\n    <circle class=\"cdp-pin\" cx=\"120\" cy=\"76\" r=\"9\"></circle>\n    <text class=\"cdp-num\" x=\"120\" y=\"77\">2</text>\n    <circle class=\"cdp-pin\" cx=\"158\" cy=\"108\" r=\"9\"></circle>\n    <text class=\"cdp-num\" x=\"158\" y=\"109\">3</text>\n    <circle class=\"cdp-pin\" cx=\"70\" cy=\"104\" r=\"9\"></circle>\n    <text class=\"cdp-num\" x=\"70\" y=\"105\">4</text>\n  </svg>\n  <ul class=\"cdp-legend\">\n    <li><b>1</b> Where the input enters</li>\n    <li><b>2</b> Where it gets checked</li>\n    <li><b>3</b> Where it exits</li>\n    <li><b>4</b> Where it can branch off</li>\n  </ul>\n</div></div>\n        <p class=\"order\">Say: &quot;pin the diagram and list it&quot; \u2014 an inline SVG connects numbered points to a plain-text legend. For anything that needs a labelled part more than a caption.</p>\n      </article>";

export function AnnotatedDiagramPins() {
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
        console.warn("[motion-menu] annotated-diagram-pins failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AnnotatedDiagramPins;
