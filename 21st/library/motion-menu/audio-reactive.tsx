// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// audio-reactive — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">99</span><h3>Audio-reactive</h3><div class=\"tags\"><i>WebAudio</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"audio-reactive\" href=\"/r/audio-reactive.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <div class=\"audio-wrap\">\n            <canvas class=\"audio-canvas\" id=\"audio-canvas\"></canvas>\n            <button class=\"btn\" id=\"audio-btn\">\u25b6 start the pulse</button>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"visuals hear with 99\"</b> \u2014 real frequency analysis driving the graphics. This demo synthesizes its own beat.</p>\n      </article>";

export function AudioReactive() {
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
        /* ---- 99 · audio-reactive ---- */
        {
          const btn = document.getElementById('audio-btn');
          const canvas = document.getElementById('audio-canvas');
          canvas.width = 260; canvas.height = 110;
          const ctx2 = canvas.getContext('2d');
          let actx = null, analyser = null, timers = [];
          function start() {
            actx = new (window.AudioContext || window.webkitAudioContext)();
            const master = actx.createGain(); master.gain.value = 0.10;
            analyser = actx.createAnalyser(); analyser.fftSize = 64;
            master.connect(analyser); analyser.connect(actx.destination);
            // bass drone through a wobbling filter
            const bass = actx.createOscillator(); bass.type = 'sawtooth'; bass.frequency.value = 55;
            const filt = actx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 300;
            const lfo = actx.createOscillator(); lfo.frequency.value = 0.6;
            const lfoGain = actx.createGain(); lfoGain.gain.value = 220;
            lfo.connect(lfoGain); lfoGain.connect(filt.frequency);
            const bassGain = actx.createGain(); bassGain.gain.value = 0.35;
            bass.connect(filt); filt.connect(bassGain); bassGain.connect(master);
            bass.start(); lfo.start();
            // kick every 480ms
            timers.push(setInterval(() => {
              const o = actx.createOscillator(); const g = actx.createGain();
              o.frequency.setValueAtTime(150, actx.currentTime);
              o.frequency.exponentialRampToValueAtTime(45, actx.currentTime + 0.12);
              g.gain.setValueAtTime(1, actx.currentTime);
              g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.25);
              o.connect(g); g.connect(master); o.start(); o.stop(actx.currentTime + 0.3);
            }, 480));
            btn.textContent = '◼ stop the pulse';
          }
          function stop() {
            timers.forEach(clearInterval); timers = [];
            if (actx) actx.close();
            actx = analyser = null;
            btn.textContent = '▶ start the pulse';
            ctx2.clearRect(0, 0, 260, 110);
          }
          btn.addEventListener('click', () => (actx ? stop() : start()));
          const freq = new Uint8Array(32);
          gsap.ticker.add(() => {
            if (!analyser) return;
            analyser.getByteFrequencyData(freq);
            ctx2.clearRect(0, 0, 260, 110);
            const bw = 260 / 24;
            for (let i = 0; i < 24; i++) {
              const v = freq[i] / 255;
              ctx2.fillStyle = i % 4 === 0 ? '#b7ff2e' : 'rgba(122,92,255,0.85)';
              ctx2.fillRect(i * bw + 1, 110 - v * 104, bw - 3, v * 104);
            }
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] audio-reactive failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AudioReactive;
