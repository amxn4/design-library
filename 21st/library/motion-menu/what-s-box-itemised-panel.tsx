// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// What's in the box, itemised panel — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">394</span><h3>What's in the box, itemised panel</h3><div class=\"tags\"><i>product</i><i>unboxing</i><i>itemised</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"what-s-box-itemised-panel\" href=\"/r/what-s-box-itemised-panel.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"pbx-wrap\">\n  <p class=\"pbx-kick\">What's in the box</p>\n  <ol class=\"pbx-list\">\n    <li class=\"pbx-row\"><span class=\"pbx-qty\">1\u00d7</span><span class=\"pbx-name\">Bench, assembled</span></li>\n    <li class=\"pbx-row\"><span class=\"pbx-qty\">1\u00d7</span><span class=\"pbx-name\">Care kit \u2014 oil and cloth</span></li>\n    <li class=\"pbx-row\"><span class=\"pbx-qty\">2\u00d7</span><span class=\"pbx-name\">Felt floor pads</span></li>\n    <li class=\"pbx-row\"><span class=\"pbx-qty\">1\u00d7</span><span class=\"pbx-name\">Hardware pack, spare</span></li>\n  </ol>\n</div></div>\n        <p class=\"order\">Say: &quot;in the box is &lt;n&gt;&quot; \u2014 a numbered itemised list of what ships, each line with a quantity; reach for it right after the buy button to set expectations before checkout.</p>\n      </article>";

export function WhatSBoxItemisedPanel() {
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
        console.warn("[motion-menu] what-s-box-itemised-panel failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default WhatSBoxItemisedPanel;
