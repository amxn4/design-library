// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Booking date and slot picker — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">331</span><h3>Booking date and slot picker</h3><div class=\"tags\"><i>form</i><i>booking</i><i>calendar</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"booking-date-slot-picker\" href=\"/r/booking-date-slot-picker.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><form class='bkds-wrap'><div class='bkds-days'><button class='bkds-day' type='button'><span class='bkds-dname'>Mon</span><span class='bkds-dnum'>12</span></button><button class='bkds-day bkds-day-active' type='button'><span class='bkds-dname'>Tue</span><span class='bkds-dnum'>13</span></button><button class='bkds-day' type='button'><span class='bkds-dname'>Wed</span><span class='bkds-dnum'>14</span></button><button class='bkds-day' type='button'><span class='bkds-dname'>Thu</span><span class='bkds-dnum'>15</span></button></div><div class='bkds-slots'><button class='bkds-slot' type='button'>9:00</button><button class='bkds-slot bkds-slot-active' type='button'>11:30</button><button class='bkds-slot' type='button'>2:00</button><button class='bkds-slot' type='button'>4:30</button></div></form></div>\n        <p class=\"order\">Say: &quot;booking picker is &lt;n&gt;&quot; \u2014 a week strip with one day selected above a grid of time slots; static and visual, wire real availability yourself.</p>\n      </article>";

export function BookingDateSlotPicker() {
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
        console.warn("[motion-menu] booking-date-slot-picker failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default BookingDateSlotPicker;
