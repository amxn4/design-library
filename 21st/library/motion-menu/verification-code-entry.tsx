// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Verification code entry — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">265</span><h3>Verification code entry</h3><div class=\"tags\"><i>auth</i><i>form</i><i>2fa</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"verification-code-entry\" href=\"/r/verification-code-entry.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"acb\">\n  <h3 class=\"acb-title\">Enter your code</h3>\n  <p class=\"acb-sub\">Six digits, sent to your email.</p>\n  <div class=\"acb-row\">\n    <input class=\"acb-cell\" inputmode=\"numeric\" maxlength=\"1\" aria-label=\"Digit 1\" value=\"4\">\n    <input class=\"acb-cell\" inputmode=\"numeric\" maxlength=\"1\" aria-label=\"Digit 2\" value=\"8\">\n    <input class=\"acb-cell\" inputmode=\"numeric\" maxlength=\"1\" aria-label=\"Digit 3\" value=\"2\">\n    <input class=\"acb-cell acb-live\" inputmode=\"numeric\" maxlength=\"1\" aria-label=\"Digit 4\">\n    <input class=\"acb-cell\" inputmode=\"numeric\" maxlength=\"1\" aria-label=\"Digit 5\">\n    <input class=\"acb-cell\" inputmode=\"numeric\" maxlength=\"1\" aria-label=\"Digit 6\">\n  </div>\n  <p class=\"acb-resend\">Didn&#8217;t arrive? <a href=\"#\">Send again</a></p>\n</div></div>\n        <p class=\"order\">Say: &quot;code entry is boxed&quot; \u2014 six separated digits with a focus ring. The step everyone builds badly.</p>\n      </article>";

export function VerificationCodeEntry() {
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
        console.warn("[motion-menu] verification-code-entry failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default VerificationCodeEntry;
