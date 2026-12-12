// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Session gate card — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">296</span><h3>Session gate card</h3><div class=\"tags\"><i>auth</i><i>css</i><i>gate</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"session-gate-card\" href=\"/r/session-gate-card.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class='asg-wrap'><div class='asg-stage'><div class='asg-skeleton' aria-hidden='true'><span></span><span></span><span></span><span></span></div><div class='asg-veil'><svg class='asg-lock' viewBox='0 0 24 24' fill='none' aria-hidden='true'><rect x='5' y='10.5' width='14' height='10' rx='2' stroke='currentColor' stroke-width='1.6'/><path d='M8 10.5V8a4 4 0 0 1 8 0v2.5' stroke='currentColor' stroke-width='1.6' stroke-linecap='round'/></svg><h3 class='asg-title'>Session required</h3><p class='asg-copy'>Sign in to view this page.</p><button class='asg-btn' type='button'>Sign in to continue</button></div></div></div></div>\n        <p class=\"order\">Say: &quot;session gate&quot; \u2014 blurred generic content behind a lock and a sign-in prompt; reach for it wherever a page needs to say you're logged out without leaking what's behind it.</p>\n      </article>";

export function SessionGateCard() {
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
        console.warn("[motion-menu] session-gate-card failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SessionGateCard;
