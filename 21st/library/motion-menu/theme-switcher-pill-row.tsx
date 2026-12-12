// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Theme switcher pill row — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">417</span><h3>Theme switcher pill row</h3><div class=\"tags\"><i>chrome</i><i>switcher</i><i>css</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"theme-switcher-pill-row\" href=\"/r/theme-switcher-pill-row.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class='lts-group' role='group' aria-label='Theme'><span class='lts-active' aria-hidden='true'></span><button class='lts-btn' type='button' aria-pressed='false'><svg viewBox='0 0 24 24' fill='none' aria-hidden='true'><circle cx='12' cy='12' r='4.5' stroke='currentColor' stroke-width='1.6'/><path d='M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.4 1.4M18.6 18.6 20 20M5 19l1.4-1.4M18.6 5.4 20 4' stroke='currentColor' stroke-width='1.6' stroke-linecap='round'/></svg></button><button class='lts-btn lts-on' type='button' aria-pressed='true'><svg viewBox='0 0 24 24' fill='none' aria-hidden='true'><path d='M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z' stroke='currentColor' stroke-width='1.6' stroke-linejoin='round'/></svg></button><button class='lts-btn' type='button' aria-pressed='false'><svg viewBox='0 0 24 24' fill='none' aria-hidden='true'><rect x='3' y='4' width='18' height='13' rx='2' stroke='currentColor' stroke-width='1.6'/><path d='M8 21h8M12 17v4' stroke='currentColor' stroke-width='1.6' stroke-linecap='round'/></svg></button></div></div>\n        <p class=\"order\">Say: &quot;add a theme switcher pill&quot; \u2014 three icon options in a segmented pill with a sliding accent behind the active one.</p>\n      </article>";

export function ThemeSwitcherPillRow() {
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
        console.warn("[motion-menu] theme-switcher-pill-row failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ThemeSwitcherPillRow;
