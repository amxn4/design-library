// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// wishlist burst — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">211</span><h3>Wishlist burst</h3><div class=\"tags\"><i>micro</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"wishlist-burst\" href=\"/r/wishlist-burst.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><button class=\"iconbtn\" id=\"wish-btn\" style=\"width:66px; height:66px;\"><svg width=\"30\" viewBox=\"0 0 24 24\"><path id=\"wish-path\" d=\"M12,20 C4,13 4,7 8,5.6 C10.5,4.7 12,7 12,7 C12,7 13.5,4.7 16,5.6 C20,7 20,13 12,20 Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/></svg></button></div>\n        <p class=\"order\">Say: <b>\"saves feel good via 211\"</b> \u2014 the heart pops with particles. Dopamine at the save moment.</p>\n      </article>";

export function WishlistBurst() {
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
        /* ---- 211 · wishlist burst ---- */
        {
          const btn = document.getElementById('wish-btn');
          btn.addEventListener('click', function () {
            const liked = this.classList.toggle('liked');
            document.getElementById('wish-path').setAttribute('fill', liked ? 'currentColor' : 'none');
            if (!liked) return;
            gsap.fromTo(this, { scale: 0.7 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
            const r = this.getBoundingClientRect();
            const demo = this.closest('.demo');
            const dr = demo.getBoundingClientRect();
            for (let i = 0; i < 10; i++) {
              const p = document.createElement('div');
              p.className = 'confetti-bit';
              p.style.background = ['#ff6e9c', '#b7ff2e', '#ffd76e'][i % 3];
              p.style.left = r.left - dr.left + r.width / 2 + 'px';
              p.style.top = r.top - dr.top + r.height / 2 + 'px';
              demo.appendChild(p);
              const a = (i / 10) * Math.PI * 2;
              gsap.to(p, { x: Math.cos(a) * 52, y: Math.sin(a) * 52, opacity: 0, scale: 0.4, duration: 0.7, ease: 'power2.out', onComplete: () => p.remove() });
            }
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] wishlist-burst failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default WishlistBurst;
