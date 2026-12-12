// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Subtitle track bar — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">579</span><h3>Subtitle track bar</h3><div class=\"tags\"><i>media</i><i>captions</i><i>video</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"subtitle-track-bar\" href=\"/r/subtitle-track-bar.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><figure class=\"sbt-wrap\">\n  <div class=\"sbt-media\"></div>\n  <div class=\"sbt-track\"><span class=\"sbt-cc\">CC</span><p class=\"sbt-line\">A line of dialogue appears here, timed to the clip.</p><span class=\"sbt-time\">00:42</span></div>\n</figure></div>\n        <p class=\"order\">Say: &quot;give it a caption track&quot; \u2014 a solid subtitle plate fixed under the frame with a CC chip and a timecode, not a scrim over the image.</p>\n      </article>";

export function SubtitleTrackBar() {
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
        console.warn("[motion-menu] subtitle-track-bar failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SubtitleTrackBar;
