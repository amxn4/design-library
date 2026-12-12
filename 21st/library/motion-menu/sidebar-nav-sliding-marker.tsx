// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Sidebar nav with sliding marker — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">316</span><h3>Sidebar nav with sliding marker</h3><div class=\"tags\"><i>nav</i><i>css</i><i>sidebar</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"sidebar-nav-sliding-marker\" href=\"/r/sidebar-nav-sliding-marker.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class='nsm-wrap'><nav class='nsm-rail' aria-label='Sidebar'><a class='nsm-link' href='#'>Overview</a><a class='nsm-link' href='#' aria-current='page'>Projects</a><a class='nsm-link' href='#'>Clients</a><a class='nsm-link' href='#'>Settings</a><span class='nsm-marker' aria-hidden='true'></span></nav></div></div>\n        <p class=\"order\">Say: &quot;sidebar marker nav&quot; \u2014 a vertical rail where a thin accent bar tracks the hovered or focused item; reach for it on dashboards and account settings panels.</p>\n      </article>";

export function SidebarNavSlidingMarker() {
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
        console.warn("[motion-menu] sidebar-nav-sliding-marker failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SidebarNavSlidingMarker;
