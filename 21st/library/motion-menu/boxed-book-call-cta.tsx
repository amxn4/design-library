// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Boxed book-a-call CTA — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">444</span><h3>Boxed book-a-call CTA</h3><div class=\"tags\"><i>cta</i><i>call</i><i>box</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"boxed-book-call-cta\" href=\"/r/boxed-book-call-cta.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"cbc\">\n  <div class=\"cbc-box\">\n    <span class=\"cbc-icon\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M4 5h4l2 5-2.5 1.5a11 11 0 0 0 5 5L14 14l5 2v4a2 2 0 0 1-2 2C9.5 22 2 14.5 2 7a2 2 0 0 1 2-2Z\"></path></svg></span>\n    <h3 class=\"cbc-h\">Book a call</h3>\n    <p class=\"cbc-sub\">Twenty minutes, no deck, just the project.</p>\n    <button class=\"cbc-btn\" type=\"button\">Choose a time</button>\n  </div>\n</div></div>\n        <p class=\"order\">Say: &quot;give me a boxed book-a-call CTA&quot; \u2014 an icon, a heading and one button sit inside a bordered card; reach for it when booking a call is the single next step you want on the page.</p>\n      </article>";

export function BoxedBookCallCta() {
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
        console.warn("[motion-menu] boxed-book-call-cta failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default BoxedBookCallCta;
