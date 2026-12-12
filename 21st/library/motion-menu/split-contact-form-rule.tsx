// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Split contact form with rule — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">337</span><h3>Split contact form with rule</h3><div class=\"tags\"><i>form</i><i>contact</i><i>split</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"split-contact-form-rule\" href=\"/r/split-contact-form-rule.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class='fscr-wrap'><div class='fscr-intro'><p class='fscr-eyebrow'>Contact</p><h3 class='fscr-h'>Tell us what you're building.</h3><p class='fscr-note'>We reply within one business day \u2014 usually sooner.</p></div><form class='fscr-form'><div class='fscr-field'><label class='fscr-label' for='fscr-name'>Name</label><input class='fscr-input' id='fscr-name' type='text' autocomplete='name' aria-label=\"fscr-name\"></div><div class='fscr-field'><label class='fscr-label' for='fscr-email'>Email</label><input class='fscr-input' id='fscr-email' type='email' autocomplete='email' aria-label=\"fscr-email\"></div><button class='fscr-btn' type='button'>Send message</button></form></div></div>\n        <p class=\"order\">Say: &quot;contact form is &lt;n&gt;&quot; \u2014 a short pitch column beside a compact two-field form, divided by a single rule; reach for it when a contact block needs to feel considered, not bolted on.</p>\n      </article>";

export function SplitContactFormRule() {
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
        console.warn("[motion-menu] split-contact-form-rule failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SplitContactFormRule;
