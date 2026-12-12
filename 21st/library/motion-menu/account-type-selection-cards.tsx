// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Account type selection cards — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">531</span><h3>Account type selection cards</h3><div class=\"tags\"><i>auth</i><i>onboarding</i><i>cards</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"account-type-selection-cards\" href=\"/r/account-type-selection-cards.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><form class=\"arc-wrap\">\n  <input class=\"arc-input\" type=\"radio\" name=\"arc-role\" id=\"arc-a\" checked aria-label=\"arc-a\">\n  <label class=\"arc-card\" for=\"arc-a\"><b>Individual</b><span>A line about who this is for.</span></label>\n  <input class=\"arc-input\" type=\"radio\" name=\"arc-role\" id=\"arc-b\" aria-label=\"arc-b\">\n  <label class=\"arc-card\" for=\"arc-b\"><b>Team</b><span>A line about who this is for.</span></label>\n  <input class=\"arc-input\" type=\"radio\" name=\"arc-role\" id=\"arc-c\" aria-label=\"arc-c\">\n  <label class=\"arc-card\" for=\"arc-c\"><b>Enterprise</b><span>A line about who this is for.</span></label>\n</form></div>\n        <p class=\"order\">Say: &quot;role select cards are &lt;n&gt;&quot; \u2014 three radio-driven cards for choosing an account type, no JS; reach for it as the step right after signup, before the workspace exists.</p>\n      </article>";

export function AccountTypeSelectionCards() {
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
        console.warn("[motion-menu] account-type-selection-cards failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AccountTypeSelectionCards;
