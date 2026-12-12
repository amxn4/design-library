// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Account lockout cooldown notice — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">527</span><h3>Account lockout cooldown notice</h3><div class=\"tags\"><i>auth</i><i>lockout</i><i>security</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"account-lockout-cooldown-notice\" href=\"/r/account-lockout-cooldown-notice.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"alc-wrap\">\n  <span class=\"alc-ico\" aria-hidden=\"true\"></span>\n  <h4 class=\"alc-h\">Too many attempts</h4>\n  <p class=\"alc-p\">For your security, sign-in is paused. Try again in <b class=\"alc-time\">4:32</b>.</p>\n  <div class=\"alc-bar\" aria-hidden=\"true\"><span class=\"alc-fill\"></span></div>\n  <a class=\"alc-link\" href=\"#\">Contact support instead</a>\n</div></div>\n        <p class=\"order\">Say: &quot;lockout notice is &lt;n&gt;&quot; \u2014 a too-many-attempts card with a static cooldown readout and a depleting bar; the visual only, wire it to your own rate-limit state.</p>\n      </article>";

export function AccountLockoutCooldownNotice() {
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
        console.warn("[motion-menu] account-lockout-cooldown-notice failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AccountLockoutCooldownNotice;
