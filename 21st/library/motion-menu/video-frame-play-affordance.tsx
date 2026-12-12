// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Video frame with play affordance — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">358</span><h3>Video frame with play affordance</h3><div class=\"tags\"><i>media</i><i>video</i><i>poster</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"video-frame-play-affordance\" href=\"/r/video-frame-play-affordance.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><figure class='vidp-wrap'><div class='vidp-frame'><button class='vidp-play' type='button' aria-label='Play video'><svg viewBox='0 0 24 24' aria-hidden='true'><path d='M9 6 L18 12 L9 18 Z'></path></svg></button><span class='vidp-time'>2:41</span></div><figcaption class='vidp-cap'><h3 class='vidp-title'>A short walkthrough</h3><p class='vidp-sub'>One line about what's in the clip.</p></figcaption></figure></div>\n        <p class=\"order\">Say: &quot;video block is &lt;n&gt;&quot; \u2014 a gradient poster frame with a play button and a caption row; drop in a real video element later, the layout is the point.</p>\n      </article>";

export function VideoFramePlayAffordance() {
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
        console.warn("[motion-menu] video-frame-play-affordance failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default VideoFramePlayAffordance;
