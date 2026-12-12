// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// voice interface — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card ai-card\" data-tier=\"B\">\n        <header><span class=\"num\">55</span><h3>Voice interface</h3><div class=\"tags\"><i>Web Speech</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"voice-interface\" href=\"/r/voice-interface.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"flex-direction:column;\">\n          <div class=\"voice-demo\">\n            <div class=\"voice-bars\" id=\"voice-bars\"></div>\n            <button class=\"btn\" id=\"voice-btn\">\u25b6 hear the site speak</button>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"add 55\"</b> \u2014 spoken answers and voice-driven browsing. This demo really speaks \u2014 the button uses your browser's own voice engine.</p>\n      </article>";

export function VoiceInterface() {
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
        /* ---- 55 · voice interface ---- */
        {
          const bars = document.getElementById('voice-bars');
          for (let i = 0; i < 14; i++) {
            const b = document.createElement('i');
            b.style.animationDelay = (i * 0.08) + 's';
            b.style.animationDuration = (0.7 + (i % 5) * 0.12) + 's';
            bars.appendChild(b);
          }
          document.getElementById('voice-btn').addEventListener('click', () => {
            if (!('speechSynthesis' in window)) return;
            speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance('Welcome to the motion menu. Fifty six patterns, live and numbered. Point at one, and it ships.');
            utter.rate = 0.95;
            speechSynthesis.speak(utter);
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] voice-interface failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default VoiceInterface;
