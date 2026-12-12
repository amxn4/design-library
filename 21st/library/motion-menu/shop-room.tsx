// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// shop the room — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">135</span><h3>Shop the room</h3><div class=\"tags\"><i>decor</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"shop-room\" href=\"/r/shop-room.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <div class=\"room\" id=\"room\"></div>\n        </div>\n        <p class=\"order\">Say: <b>\"editorial sells with 135\"</b> \u2014 tap the pulsing dots inside the scene. Photography becomes a storefront.</p>\n      </article>";

export function ShopRoom() {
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
        /* ---- 135 · shop the room ---- */
        {
          const room = document.getElementById('room');
          [
            ['6%', '58%', '55%', '30%', 'linear-gradient(150deg,#8a4a30,#4a2418)', '3px'],      // rug
            ['22%', '34%', '34%', '26%', 'linear-gradient(160deg,#7a8468,#464e3e)', '8px'],     // sofa
            ['62%', '26%', '7%', '34%', 'linear-gradient(#d8d4cc,#8a877e)', '3px'],             // lamp
            ['74%', '14%', '15%', '20%', 'linear-gradient(140deg,#7a5cff,#241a66)', '4px'],     // art
          ].forEach(([l, t, w, h, bg, r]) => {
            const o = document.createElement('div');
            o.className = 'rm-obj';
            Object.assign(o.style, { left: l, top: t, width: w, height: h, background: bg, borderRadius: r });
            room.appendChild(o);
          });
          const pop = document.createElement('div');
          pop.className = 'rm-pop';
          room.appendChild(pop);
          const SPOTS = [
            ['38%', '48%', 'Seat module — bouclé', '$2,140'], ['65%', '32%', 'Brass floor lamp', '$380'],
            ['80%', '22%', 'Signed print №7', '$260'], ['30%', '78%', 'Rust wool rug', '$540'],
          ];
          SPOTS.forEach(([x, y, name, price]) => {
            const hs = document.createElement('button');
            hs.className = 'hotspot';
            hs.style.left = x; hs.style.top = y;
            hs.addEventListener('click', (e) => {
              e.stopPropagation();
              pop.innerHTML = `<b>${name}</b><span class="rp-price">${price}</span><br><button>add to cart</button>`;
              pop.style.left = `min(calc(${x} + 14px), 55%)`;
              pop.style.top = `max(calc(${y} - 40px), 4%)`;
              pop.classList.add('show');
            });
            room.appendChild(hs);
          });
          room.addEventListener('click', () => pop.classList.remove('show'));
        }
      } catch (err: any) {
        console.warn("[motion-menu] shop-room failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ShopRoom;
