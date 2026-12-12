// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// booking slots — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">207</span><h3>Booking slots</h3><div class=\"tags\"><i>scheduling</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"booking-slots\" href=\"/r/booking-slots.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"padding:1.2rem 0;\"><div class=\"bookslots\" id=\"bookslots\"></div></div>\n        <p class=\"order\">Say: <b>\"consults book via 207\"</b> \u2014 the cal.com pattern: pick a day, pick a slot, done in two taps.</p>\n      </article>";

export function BookingSlots() {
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
        /* ---- 207 · booking slots ---- */
        {
          const wrap = document.getElementById('bookslots');
          wrap.innerHTML = '<div class="bs-days" id="bs-days"></div><div class="bs-times" id="bs-times"></div><div class="bs-confirm" id="bs-confirm"></div>';
          const days = ['Mon 21', 'Tue 22', 'Wed 23', 'Thu 24'];
          const daysEl = document.getElementById('bs-days');
          const timesEl = document.getElementById('bs-times');
          let day = null;
          days.forEach((dd, i) => {
            const b = document.createElement('button');
            b.textContent = dd;
            b.addEventListener('click', () => {
              day = dd;
              daysEl.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
              timesEl.innerHTML = '';
              ['9:30', '11:00', '13:30', '15:00', '16:30', '17:15'].filter((_, j) => (i + j) % 3 !== 0).forEach((tt) => {
                const tb = document.createElement('button');
                tb.textContent = tt;
                tb.addEventListener('click', () => {
                  timesEl.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === tb));
                  document.getElementById('bs-confirm').textContent = `✓ ${day} at ${tt} — 20 min consult held for you`;
                });
                timesEl.appendChild(tb);
              });
              gsap.from(timesEl.children, { opacity: 0, y: 8, duration: 0.3, stagger: 0.05 });
            });
            daysEl.appendChild(b);
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] booking-slots failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default BookingSlots;
