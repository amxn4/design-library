// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Segmented choice picker — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">336</span><h3>Segmented choice picker</h3><div class=\"tags\"><i>form</i><i>segmented</i><i>radio</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"segmented-choice-picker\" href=\"/r/segmented-choice-picker.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><form class='sgcp-wrap'><fieldset class='sgcp-fieldset'><legend class='sgcp-legend'>Plan</legend><div class='sgcp-group'><input class='sgcp-input' type='radio' name='sgcp-plan' id='sgcp-a' aria-label=\"sgcp-a\"><label class='sgcp-opt' for='sgcp-a'>Monthly</label><input class='sgcp-input' type='radio' name='sgcp-plan' id='sgcp-b' checked aria-label=\"sgcp-b\"><label class='sgcp-opt' for='sgcp-b'>Yearly</label><input class='sgcp-input' type='radio' name='sgcp-plan' id='sgcp-c' aria-label=\"sgcp-c\"><label class='sgcp-opt' for='sgcp-c'>Lifetime</label></div></fieldset></form></div>\n        <p class=\"order\">Say: &quot;segmented picker is &lt;n&gt;&quot; \u2014 a pill-shaped radio group that reads as one control; reach for it instead of a dropdown when there are 2-4 real choices.</p>\n      </article>";

export function SegmentedChoicePicker() {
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
        console.warn("[motion-menu] segmented-choice-picker failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SegmentedChoicePicker;
