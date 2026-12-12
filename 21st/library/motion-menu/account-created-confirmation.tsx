// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Account-created confirmation — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">292</span><h3>Account-created confirmation</h3><div class=\"tags\"><i>auth</i><i>css</i><i>confirmation</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"account-created-confirmation\" href=\"/r/account-created-confirmation.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class='aac-wrap'><div class='aac-card'><div class='aac-icon' aria-hidden='true'><span class='aac-ring'></span><svg viewBox='0 0 24 24' fill='none'><path d='M5 12.5 10 17l9-10' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/></svg></div><div class='aac-body'><h3 class='aac-title'>Account created</h3><p class='aac-copy'>Your account is ready. A confirmation has been sent to the email on file.</p><button class='aac-btn' type='button'>Continue</button></div></div></div></div>\n        <p class=\"order\">Say: &quot;account created&quot; \u2014 an off-centre check mark and a calm confirmation line instead of a full-screen celebration; reach for it as the last step of a signup flow.</p>\n      </article>";

export function AccountCreatedConfirmation() {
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
        console.warn("[motion-menu] account-created-confirmation failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AccountCreatedConfirmation;
