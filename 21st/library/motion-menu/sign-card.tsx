// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Sign-in card — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">297</span><h3>Sign-in card</h3><div class=\"tags\"><i>auth</i><i>css</i><i>form</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"sign-card\" href=\"/r/sign-card.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class='asc-wrap'><div class='asc-card'><p class='asc-kicker'>Welcome back</p><h3 class='asc-title'>Sign in</h3><div class='asc-field'><label class='asc-label' for='asc-email'>Email</label><input class='asc-input' id='asc-email' type='email' placeholder='you@company.com' autocomplete='email' aria-label=\"you@company.com\"></div><div class='asc-field'><label class='asc-label' for='asc-pass'>Password</label><input class='asc-input' id='asc-pass' type='password' placeholder='\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022' autocomplete='current-password' aria-label=\"\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\"></div><button class='asc-btn' type='button'>Sign in</button><a class='asc-link' href='#'>Forgot password?</a></div></div></div>\n        <p class=\"order\">Say: &quot;sign-in card&quot; \u2014 an email-and-password card with generous spacing and a quiet accent on focus; the default when a client just needs a login screen.</p>\n      </article>";

export function SignCard() {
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
        console.warn("[motion-menu] sign-card failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SignCard;
