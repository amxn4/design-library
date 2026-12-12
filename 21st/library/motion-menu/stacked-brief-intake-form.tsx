// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Stacked brief intake form — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">338</span><h3>Stacked brief intake form</h3><div class=\"tags\"><i>form</i><i>intake</i><i>brief</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"stacked-brief-intake-form\" href=\"/r/stacked-brief-intake-form.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><form class='sbfi-wrap'><p class='sbfi-kicker'>Project brief</p><div class='sbfi-row'><div class='sbfi-field'><label class='sbfi-label' for='sbfi-name'>Project name</label><input class='sbfi-input' id='sbfi-name' type='text' aria-label=\"sbfi-name\"></div><div class='sbfi-field'><label class='sbfi-label' for='sbfi-budget'>Budget range</label><input class='sbfi-input' id='sbfi-budget' type='text' placeholder='e.g. $5k-20k' aria-label=\"e.g. $5k-20k\"></div></div><div class='sbfi-field sbfi-field-full'><label class='sbfi-label' for='sbfi-brief'>What are you building?</label><textarea class='sbfi-textarea' id='sbfi-brief' rows='3' aria-label=\"sbfi-brief\"></textarea></div><button class='sbfi-btn' type='button'>Submit brief</button></form></div>\n        <p class=\"order\">Say: &quot;intake form is &lt;n&gt;&quot; \u2014 a vertically stacked brief form with a full-width textarea; reach for it when the ask is open-ended and needs room to write.</p>\n      </article>";

export function StackedBriefIntakeForm() {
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
        console.warn("[motion-menu] stacked-brief-intake-form failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default StackedBriefIntakeForm;
