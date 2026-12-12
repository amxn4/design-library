// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Two-factor code entry — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">298</span><h3>Two-factor code entry</h3><div class=\"tags\"><i>auth</i><i>css</i><i>2fa</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"two-factor-code-entry\" href=\"/r/two-factor-code-entry.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class='a2f-wrap'><p class='a2f-kicker'>Two-factor verification</p><h3 class='a2f-title'>Enter the 6-digit code</h3><div class='a2f-boxes' role='group' aria-label='Verification code'><input class='a2f-box' type='text' inputmode='numeric' maxlength='1' aria-label='Digit 1'><input class='a2f-box' type='text' inputmode='numeric' maxlength='1' aria-label='Digit 2'><input class='a2f-box' type='text' inputmode='numeric' maxlength='1' aria-label='Digit 3'><input class='a2f-box' type='text' inputmode='numeric' maxlength='1' aria-label='Digit 4'><input class='a2f-box' type='text' inputmode='numeric' maxlength='1' aria-label='Digit 5'><input class='a2f-box' type='text' inputmode='numeric' maxlength='1' aria-label='Digit 6'></div><button class='a2f-resend' type='button'>Resend code</button></div></div>\n        <p class=\"order\">Say: &quot;2FA code boxes&quot; \u2014 six separated digit boxes with a resend link and nothing else competing for attention; reach for it right after a sign-in card.</p>\n      </article>";

export function TwoFactorCodeEntry() {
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
        console.warn("[motion-menu] two-factor-code-entry failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TwoFactorCodeEntry;
