// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// velocity marquee — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "    <div class=\"mm-stage\" data-slug=\"velocity-marquee\" data-n=\"11\" data-role=\"gallery\" data-kind=\"pattern\" data-tech=\"gsap\" data-intensity=\"light\" data-status=\"works\" data-sec=\"B\" data-tier=\"B\" data-tags=\"text\" data-title=\"velocity marquee\">\n      <p style=\"font-family:var(--mono); font-size:.72rem; color:var(--acc);\">11 \u00b7 VELOCITY MARQUEE \u2014 scroll fast and watch it speed up</p>\n      <div class=\"marquee-block\">\n        <div class=\"marquee-track\" id=\"marquee-track\">\n          <span>Endless</span><span>Marquee</span><span>Reacts to</span><span>Your Scroll</span><span>\u2014</span>\n          <span>Endless</span><span>Marquee</span><span>Reacts to</span><span>Your Scroll</span><span>\u2014</span>\n        </div>\n      </div>\n      <p class=\"marquee-note\">Say: <b style=\"color:var(--txt)\">\"divider strips are 11\"</b> \u2014 infinite ticker whose speed is tied to scroll velocity.</p>\n    </div>";

export function VelocityMarquee() {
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
        /* ============ 11 · velocity marquee ============ */
        const marqueeTween = gsap.to('#marquee-track', { xPercent: -50, ease: 'none', duration: 16, repeat: -1 });
        lenis.on('scroll', ({ velocity }) => {
          const boost = 1 + Math.min(Math.abs(velocity) / 4, 4);
          gsap.to(marqueeTween, { timeScale: boost, duration: 0.3, overwrite: 'auto' });
        });
      } catch (err: any) {
        console.warn("[motion-menu] velocity-marquee failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default VelocityMarquee;
