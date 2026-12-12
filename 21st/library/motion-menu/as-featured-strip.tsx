// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// As-featured-in strip — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">275</span><h3>As-featured-in strip</h3><div class=\"tags\"><i>testimonial</i><i>press</i><i>marquee</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"as-featured-strip\" href=\"/r/as-featured-strip.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"fis-wrap\">\n  <p class=\"fis-label\">As featured in</p>\n  <div class=\"fis-track\" aria-hidden=\"true\">\n    <div class=\"fis-row\">\n      <span class=\"fis-mark\"><svg viewBox=\"0 0 40 16\"><rect x=\"1\" y=\"1\" width=\"10\" height=\"14\" rx=\"2\"></rect><rect x=\"15\" y=\"4\" width=\"24\" height=\"8\" rx=\"4\"></rect></svg></span>\n      <span class=\"fis-mark\"><svg viewBox=\"0 0 40 16\"><circle cx=\"8\" cy=\"8\" r=\"7\"></circle><rect x=\"19\" y=\"6\" width=\"20\" height=\"4\" rx=\"2\"></rect></svg></span>\n      <span class=\"fis-mark\"><svg viewBox=\"0 0 40 16\"><polygon points=\"8,1 15,15 1,15\"></polygon><rect x=\"20\" y=\"5\" width=\"19\" height=\"6\" rx=\"3\"></rect></svg></span>\n      <span class=\"fis-mark\"><svg viewBox=\"0 0 40 16\"><rect x=\"1\" y=\"3\" width=\"9\" height=\"9\"></rect><line x1=\"16\" y1=\"8\" x2=\"39\" y2=\"8\"></line></svg></span>\n      <span class=\"fis-mark\"><svg viewBox=\"0 0 40 16\"><path d=\"M1 12 L6 2 L11 12\"></path><rect x=\"18\" y=\"5\" width=\"21\" height=\"6\" rx=\"3\"></rect></svg></span>\n    </div>\n    <div class=\"fis-row\">\n      <span class=\"fis-mark\"><svg viewBox=\"0 0 40 16\"><rect x=\"1\" y=\"1\" width=\"10\" height=\"14\" rx=\"2\"></rect><rect x=\"15\" y=\"4\" width=\"24\" height=\"8\" rx=\"4\"></rect></svg></span>\n      <span class=\"fis-mark\"><svg viewBox=\"0 0 40 16\"><circle cx=\"8\" cy=\"8\" r=\"7\"></circle><rect x=\"19\" y=\"6\" width=\"20\" height=\"4\" rx=\"2\"></rect></svg></span>\n      <span class=\"fis-mark\"><svg viewBox=\"0 0 40 16\"><polygon points=\"8,1 15,15 1,15\"></polygon><rect x=\"20\" y=\"5\" width=\"19\" height=\"6\" rx=\"3\"></rect></svg></span>\n      <span class=\"fis-mark\"><svg viewBox=\"0 0 40 16\"><rect x=\"1\" y=\"3\" width=\"9\" height=\"9\"></rect><line x1=\"16\" y1=\"8\" x2=\"39\" y2=\"8\"></line></svg></span>\n      <span class=\"fis-mark\"><svg viewBox=\"0 0 40 16\"><path d=\"M1 12 L6 2 L11 12\"></path><rect x=\"18\" y=\"5\" width=\"21\" height=\"6\" rx=\"3\"></rect></svg></span>\n    </div>\n  </div>\n</div></div>\n        <p class=\"order\">Say: &quot;proof is &lt;n&gt;&quot; \u2014 a slow continuous strip of press-style marks; reach for it as a quiet trust signal above the fold, not a hero claim.</p>\n      </article>";

export function AsFeaturedStrip() {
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
        console.warn("[motion-menu] as-featured-strip failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AsFeaturedStrip;
