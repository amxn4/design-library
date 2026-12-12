// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// speech input — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">208</span><h3>Speech input</h3><div class=\"tags\"><i>Web Speech</i><i>real</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"speech-input\" href=\"/r/speech-input.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"flex-direction:column; gap:1rem;\">\n          <button class=\"btn\" id=\"stt-btn\">\ud83c\udf99 hold to speak</button>\n          <div class=\"hv-status\" id=\"stt-out\" style=\"text-align:center; font:400 .74rem var(--mono); color:var(--txt); min-height:2.4em;\">your words appear here \u2014 recognition runs in the browser</div>\n        </div>\n        <p class=\"order\">Say: <b>\"voice input via 208\"</b> \u2014 hold the button, speak, watch it transcribe. The input side of 55.</p>\n      </article>";

export function SpeechInput() {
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
        /* ---- 208 · speech input ---- */
        {
          const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
          const btn = document.getElementById('stt-btn');
          const out = document.getElementById('stt-out');
          if (!SR) {
            out.textContent = 'speech recognition not available in this browser';
          } else {
            let rec = null;
            btn.addEventListener('pointerdown', () => {
              rec = new SR();
              rec.interimResults = true;
              rec.onresult = (e) => (out.textContent = [...e.results].map((r) => r[0].transcript).join(''));
              rec.onerror = (e) => (out.textContent = e.error === 'not-allowed' ? 'microphone permission declined' : 'listening error: ' + e.error);
              out.textContent = 'listening…';
              rec.start();
            });
            btn.addEventListener('pointerup', () => rec?.stop());
          }
        }
      } catch (err: any) {
        console.warn("[motion-menu] speech-input failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SpeechInput;
