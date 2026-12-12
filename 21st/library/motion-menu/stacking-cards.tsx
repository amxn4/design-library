// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// stacking cards — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "  <div class=\"wrap mm-stage\" data-slug=\"stacking-cards\" data-n=\"18\" data-role=\"content\" data-kind=\"pattern\" data-tech=\"gsap\" data-intensity=\"light\" data-status=\"works\" data-sec=\"C\" data-tier=\"B\" data-tags=\"scroll\" data-title=\"stacking cards\">\n    <div class=\"section-head\" style=\"padding-top:10vh;\">\n      <div class=\"kicker\">18 \u00b7 Sticky stacking cards</div>\n      <p>Cards pile on top of each other as you scroll \u2014 each one shrinking slightly as the next arrives.</p>\n    </div>\n    <div class=\"stack-zone\">\n      <div class=\"stack-card s1\"><h4>Card one</h4><p>sticks at the top\u2026</p></div>\n      <div class=\"stack-card s2\"><h4>Card two</h4><p>\u2026slides over it\u2026</p></div>\n      <div class=\"stack-card s3\"><h4>Card three</h4><p>\u2026and completes the deck.</p></div>\n    </div>\n    <p class=\"order\" style=\"border:0;\">Say: <b>\"services/features section = 18\"</b>.</p>\n  </div>";

export function StackingCards() {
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
        /* ============ 18 · stacking cards ============ */
        gsap.utils.toArray('.stack-card').forEach((card, i, arr) => {
          if (i === arr.length - 1) return;
          gsap.to(card, {
            scale: 0.92 - (arr.length - 2 - i) * 0.03, ease: 'none',
            scrollTrigger: { trigger: arr[i + 1], start: 'top bottom', end: 'top 12%', scrub: true },
          });
        });
      } catch (err: any) {
        console.warn("[motion-menu] stacking-cards failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default StackingCards;
