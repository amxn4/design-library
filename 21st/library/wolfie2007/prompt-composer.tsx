"use client";

/**
 * Prompt composer.
 *
 * Ported 1:1 from the Freebuff review's "Experiment 01: Prompt Composer"
 * (components/reviews/report/redesigns/freebuff-composer.tsx + redesigns.css),
 * the component that runs on reviews/software/freebuff. The markup, the
 * measured values and every state are the prototype's own; the Tailwind/Base UI
 * dependencies of the site build were not part of the source, so this is the
 * same code in one file. Do not restyle it: a value that looks wrong is a value
 * the prototype also has.
 *
 * Host controls: accent, effort (track ramp base), radius, border, width.
 * Inner radii follow the button radius, which follows the outer radius.
 */

import * as React from "react";

const { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useReducer, useRef, useState } =
  React;

/* ------------------------------------------------------------------ *
 * colour helpers for the host controls
 * ------------------------------------------------------------------ */
const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));

const hexRgb = (h: string): [number, number, number] | null => {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(h).trim());
  if (!m) return null;
  let s = m[1]!;
  if (s.length === 3)
    s = s
      .split("")
      .map((c) => c + c)
      .join("");
  return [
    parseInt(s.slice(0, 2), 16) / 255,
    parseInt(s.slice(2, 4), 16) / 255,
    parseInt(s.slice(4, 6), 16) / 255,
  ];
};

const rgbHex = (r: number, g: number, b: number) =>
  "#" +
  [r, g, b]
    .map((v) => Math.round(clamp(v) * 255).toString(16).padStart(2, "0"))
    .join("");

/** Five-step ramp with the base hue and saturation, at the prototype's lightness levels. */
const rampOf = (base: string): string[] | null => {
  const rgb = hexRgb(base);
  if (!rgb) return null;
  const [r, g, b] = rgb;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  const d = mx - mn;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d) {
    if (mx === r) h = ((g - b) / d) % 6;
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const sat = Math.min(0.85, s);
  return [0.147, 0.3, 0.47, 0.64, 0.86].map((v) => {
    const c = (1 - Math.abs(2 * v - 1)) * sat;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c / 2;
    let rr = 0;
    let gg = 0;
    let bb = 0;
    if (h < 60) {
      rr = c;
      gg = x;
    } else if (h < 120) {
      rr = x;
      gg = c;
    } else if (h < 180) {
      gg = c;
      bb = x;
    } else if (h < 240) {
      gg = x;
      bb = c;
    } else if (h < 300) {
      rr = x;
      bb = c;
    } else {
      rr = c;
      bb = x;
    }
    return rgbHex(rr + m, gg + m, bb + m);
  });
};

/* ------------------------------------------------------------------ *
 * prototype data (verbatim)
 * ------------------------------------------------------------------ */
type ThemeName = 'dark' | 'light';

const COMPOSER_THEMES = {
  dark: {
    bg: '#141414',
    sf: '#181a18',
    tx: '#ececec',
    mu: '#8d928d',
    on: '#141414',
    trk: '#0e0f0e',
    ring: '#9ccc7a',
    tg: ['#1f3318', '#3f6a2e', '#6aa34c', '#9ccc7a', '#d9f2c4'],
  },
  light: {
    bg: '#f4f5f2',
    sf: '#ffffff',
    tx: '#161816',
    mu: '#5d635d',
    on: '#141414',
    trk: '#ffffff',
    ring: '#2a6a18',
    tg: ['#bfdfa5', '#8fc46b', '#5f9c40', '#3c7229', '#234a17'],
  },
} as const;

const EFFORT_LEVELS = [
  { n: 'Efficient', d: 'Fastest replies, light reasoning' },
  { n: 'Medium', d: 'Balanced speed and depth' },
  { n: 'High', d: 'Slower, deeper reasoning' },
  { n: 'Max', d: 'Slowest, thorough checks' },
  { n: 'Ultra', d: 'Longest runs, most depth' },
] as const;

const PROJECTS = ['Personal', 'Portfolio site', 'Acme API', 'Docs'];

const MODELS = [
  { n: 'DeepSeek V4.1 Flash', d: 'Fast everyday work', paid: false },
  { n: 'Claude Opus 5.5', d: 'Deepest reasoning', paid: true },
  { n: 'Gemini 4 Neon', d: 'Long context', paid: true },
] as const;

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

const bayerMatrix = (n: number): number[] => {
  let m = [[0]];
  for (let s = 1; s < n; s *= 2) {
    const k = m.length;
    const o: number[][] = [];
    for (let y = 0; y < k * 2; y++) {
      o.push([]);
      for (let x = 0; x < k * 2; x++) {
        o[y]!.push(4 * m[y % k]![x % k]! + [0, 2, 3, 1][(y >= k ? 2 : 0) + (x >= k ? 1 : 0)]!);
      }
    }
    m = o;
  }
  return m.flat();
};

const B8 = bayerMatrix(8);

const CATS: Record<string, [string, string]> = {
  code: ['#b79bff', '#6a3dc2'],
  doc: ['#8db8ff', '#1d5fbf'],
  pdf: ['#ff8f84', '#c0392b'],
  data: ['#8fe0a6', '#1f7a3a'],
  image: ['#ffc266', '#a05a00'],
  zip: ['#e6cd6b', '#7a5c00'],
  audio: ['#ff9cc7', '#b0306f'],
  file: ['#aab0aa', '#555b55'],
};

const GLY: Record<string, string> = {
  code: 'M6 5L3 8l3 3M10 5l3 3-3 3',
  doc: 'M4 5h8M4 8h8M4 11h5',
  pdf: 'M4 2.5h5l3 3v8H4zM9 2.5v3h3M6 10.5h4',
  data: 'M3 4h10v8H3zM3 8h10M7 4v8',
  image: 'M3 3.5h10v9H3zM3 11l3.5-3.5 2.5 2.5 1.5-1.5L13 11M10.5 6.2h.01',
  zip: 'M4 2.5h8v11H4zM8 2.5v5M7 10h2v2H7z',
  audio: 'M3 8v0M5.5 6v4M8 3.5v9M10.5 6v4M13 8v0',
  file: 'M4 2.5h5l3 3v8H4zM9 2.5v3h3',
};

const extOf = (f: File) =>
  (f.name.includes('.') ? f.name.split('.').pop()! : '').toLowerCase();

const catOf = (f: File) => {
  const e = extOf(f);
  if (f.type.startsWith('image/')) return 'image';
  if (/^(audio|video)\//.test(f.type)) return 'audio';
  if (e === 'pdf') return 'pdf';
  if (/^(ts|tsx|js|jsx|py|rs|go|java|c|cpp|h|css|html|json|sh|rb|php|swift|kt|sql|ya?ml|toml)$/.test(e))
    return 'code';
  if (/^(csv|tsv|xlsx?|parquet)$/.test(e)) return 'data';
  if (/^(zip|tar|gz|7z|rar)$/.test(e)) return 'zip';
  if (/^(md|txt|docx?|rtf)$/.test(e)) return 'doc';
  return 'file';
};

const fmtBytes = (n: number) =>
  n < 1024
    ? `${n} B`
    : n < 1048576
      ? `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`
      : `${(n / 1048576).toFixed(1)} MB`;

const STYLES = `
.fb-cmp *{box-sizing:border-box}
.fb-cmp button,.fb-cmp input,.fb-cmp textarea{font:inherit;color:inherit}
.fb-cmp button{background:none;border:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.fb-cmp textarea{font:inherit}
/* ===== Composer (.fb-cmp) ===== */
.fb-cmp {
  --ease: cubic-bezier(0.23, 1, 0.32, 1);
  --hl: rgb(255 255 255 / calc(0.08 * var(--bd, 1)));
  --hv: rgb(255 255 255 / calc(0.06 * var(--bd, 1)));
  --bg: #141414;
  --sf: #181a18;
  --tx: #ececec;
  --mu: #8d928d;
  --on: #141414;
  --trk: #0e0f0e;
  --ring: #9ccc7a;
  --g1: #1f3318;
  --g2: #3f6a2e;
  --g3: #6aa34c;
  --g4: #9ccc7a;
  --g5: #d9f2c4;
  --v1: #8b90f0;
  --v2: #4e55c8;
  --it: #e4e6f8;
  color-scheme: dark;
  color: var(--tx);
  font: 14px/20px Geist, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  font-feature-settings: "ss01", "cv11";
  -webkit-font-smoothing: antialiased;
}

.fb-cmp[data-fb-theme="light"] {
  color-scheme: light;
  --hl: rgb(0 0 0 / calc(0.09 * var(--bd, 1)));
  --hv: rgb(0 0 0 / calc(0.05 * var(--bd, 1)));
  --bg: #f4f5f2;
  --sf: #ffffff;
  --tx: #161816;
  --mu: #5d635d;
  --on: #141414;
  --trk: #ffffff;
  --ring: #2a6a18;
  --g1: #bfdfa5;
  --g2: #8fc46b;
  --g3: #5f9c40;
  --g4: #3c7229;
  --g5: #234a17;
  --v1: #4a50c6;
  --v2: #8d93ee;
  --it: #2a2d52;
}

.fb-cmp :focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}

.fb-cmp .dock {
  width: 100%;
  max-width: var(--w, 792px);
  margin: 0 auto;
}

.fb-cmp .pillrow {
  display: flex;
  justify-content: center;
  margin-bottom: 8px;
}

.fb-cmp .comp {
  position: relative;
  isolation: isolate;
  border-radius: var(--r-comp, 16px);
  padding: 8px;
  background: var(--sf);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.06),
    0 0 0 1px rgb(255 255 255 / calc(0.08 * var(--bd, 1))),
    0 1px 2px rgb(0 0 0 / 0.4),
    0 4px 12px rgb(0 0 0 / 0.3),
    0 12px 32px rgb(0 0 0 / 0.24);
  transition: box-shadow 120ms ease-out;
}

.fb-cmp .comp:focus-within {
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.06),
    0 0 0 1px rgb(255 255 255 / 0.14),
    0 1px 2px rgb(0 0 0 / 0.4),
    0 4px 12px rgb(0 0 0 / 0.3),
    0 12px 32px rgb(0 0 0 / 0.24);
}

.fb-cmp[data-fb-theme="light"] .comp {
  box-shadow:
    inset 0 1px 0 #fff,
    0 0 0 1px rgb(0 0 0 / calc(0.08 * var(--bd, 1))),
    0 1px 2px rgb(0 0 0 / 0.06),
    0 4px 12px rgb(0 0 0 / 0.06),
    0 12px 32px rgb(0 0 0 / calc(0.08 * var(--bd, 1)));
}

.fb-cmp[data-fb-theme="light"] .comp:focus-within {
  box-shadow:
    inset 0 1px 0 #fff,
    0 0 0 1px rgb(0 0 0 / 0.18),
    0 1px 2px rgb(0 0 0 / 0.06),
    0 4px 12px rgb(0 0 0 / 0.06),
    0 12px 32px rgb(0 0 0 / calc(0.08 * var(--bd, 1)));
}

.fb-cmp .twrap {
  position: relative;
  overflow: hidden;
  transition: height 120ms var(--ease);
}

.fb-cmp textarea {
  display: block;
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  field-sizing: content;
  resize: none;
  background: transparent;
  border: 0;
  outline: 0;
  padding: 8px;
  font-size: 15px;
  line-height: 24px;
  min-height: var(--min-h, 40px);
  max-height: 208px;
  overflow-y: auto;
  caret-color: var(--ring);
  scrollbar-width: none;
}

.fb-cmp textarea::-webkit-scrollbar {
  display: none;
}

.fb-cmp textarea::placeholder {
  color: var(--mu);
}

.fb-cmp .cbar {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  margin-top: 4px;
}

.fb-cmp .grow {
  flex: 1;
}

.fb-cmp .btn {
  position: relative;
  height: 32px;
  min-width: 0;
  padding: 0 8px;
  border-radius: var(--r-btn, 8px);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: var(--mu);
  white-space: nowrap;
  transition: transform 120ms ease-out, background-color 120ms ease-out, color 120ms ease-out;
}

.fb-cmp .btn::before {
  content: "";
  position: absolute;
  inset: -4px;
}

.fb-cmp .btn.bi {
  width: 32px;
  padding: 0;
  flex: none;
}

.fb-cmp .btn:active:not(:disabled) {
  transform: scale(0.96);
}

@media (hover: hover) {
  .fb-cmp .btn:hover:not(:disabled) {
    background: rgb(255 255 255 / 0.06);
    color: var(--tx);
  }
  .fb-cmp[data-fb-theme="light"] .btn:hover:not(:disabled) {
    background: rgb(0 0 0 / 0.06);
  }
}

.fb-cmp .btn[aria-expanded="true"] {
  color: var(--tx);
  background: rgb(255 255 255 / 0.06);
}

.fb-cmp[data-fb-theme="light"] .btn[aria-expanded="true"] {
  background: rgb(0 0 0 / 0.06);
}

.fb-cmp .btn .t {
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 110px;
}

@media (min-width: 421px) {
  .fb-cmp .btn .t {
    max-width: 150px;
  }
}

.fb-cmp .csend {
  background: var(--g4);
  color: var(--on);
}

@media (hover: hover) {
  .fb-cmp .csend:hover:not(:disabled) {
    background: var(--g5);
    color: var(--on);
  }
  .fb-cmp[data-fb-theme="light"] .csend:hover:not(:disabled) {
    background: var(--g3);
    color: var(--on);
  }
}

.fb-cmp .csend:disabled {
  background: rgb(255 255 255 / 0.06);
  color: var(--mu);
  cursor: default;
}

.fb-cmp[data-fb-theme="light"] .csend:disabled {
  background: rgb(0 0 0 / 0.06);
}

.fb-cmp .clip {
  position: relative;
  display: block;
  width: 20px;
  height: 20px;
  overflow: hidden;
}

.fb-cmp .ar {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.fb-cmp .ar.b {
  opacity: 0;
}

.fb-cmp .pill {
  height: 28px;
  padding: 0 12px;
  border-radius: 10px;
  background: var(--sf);
  box-shadow: 0 0 0 1px rgb(255 255 255 / calc(0.08 * var(--bd, 1)));
  color: var(--tx);
  max-width: 100%;
}

.fb-cmp[data-fb-theme="light"] .pill {
  box-shadow: 0 0 0 1px rgb(0 0 0 / calc(0.08 * var(--bd, 1)));
}

.fb-cmp .cchev {
  display: inline-flex;
}

.fb-cmp .cchev svg {
  transition: transform 200ms var(--ease);
}

.fb-cmp .btn[aria-expanded="true"] .cchev svg {
  transform: rotate(180deg);
}

.fb-cmp .pop {
  position: absolute;
  bottom: calc(100% + 8px);
  padding: 4px;
  border-radius: var(--r-pop, 12px);
  background: var(--sf);
  box-shadow:
    0 0 0 1px rgb(255 255 255 / calc(0.08 * var(--bd, 1))),
    0 2px 6px rgb(0 0 0 / 0.4),
    0 12px 32px rgb(0 0 0 / 0.5);
  z-index: 30;
  outline: 0;
  max-width: calc(100vw - 16px);
}

.fb-cmp[data-fb-theme="light"] .pop {
  box-shadow:
    0 0 0 1px rgb(0 0 0 / calc(0.08 * var(--bd, 1))),
    0 2px 6px rgb(0 0 0 / calc(0.08 * var(--bd, 1))),
    0 12px 32px rgb(0 0 0 / 0.14);
}

.fb-cmp .pop[data-s="open"] {
  animation: fb-pin 180ms var(--ease);
}

.fb-cmp .pop[data-s="closing"] {
  animation: fb-pout 120ms ease-out forwards;
}

.fb-cmp .pop.kb {
  animation: none !important;
}

@keyframes fb-pin {
  from {
    opacity: 0;
    transform: scale(0.96);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes fb-pout {
  to {
    opacity: 0;
    transform: scale(0.96);
  }
}

@keyframes fb-fd {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.fb-cmp .fade {
  animation: fb-fd 150ms ease-out;
}

.fb-cmp .row {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 36px;
  padding: 6px 8px;
  border-radius: var(--r-btn, 8px);
  text-align: left;
}

.fb-cmp .row[aria-disabled="true"] {
  color: var(--mu);
  cursor: default;
}

.fb-cmp .ell {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
  flex: 1;
}

.fb-cmp .note {
  color: var(--mu);
  font-size: 12px;
  line-height: 16px;
}

.fb-cmp .badge {
  font-size: 11px;
  line-height: 16px;
  padding: 0 6px;
  border-radius: 6px;
  background: var(--g1);
  color: var(--g4);
}

.fb-cmp[data-fb-theme="light"] .badge {
  background: var(--g5);
  color: var(--g1);
}

.fb-cmp .hr {
  height: 1px;
  background: rgb(255 255 255 / calc(0.08 * var(--bd, 1)));
  margin: 4px 0;
}

.fb-cmp[data-fb-theme="light"] .hr {
  background: rgb(0 0 0 / calc(0.08 * var(--bd, 1)));
}

.fb-cmp .cap {
  padding: 6px 8px 2px;
  color: var(--mu);
  font-size: 12px;
}

.fb-cmp .srch {
  width: 100%;
  height: 32px;
  margin-bottom: 4px;
  border-radius: var(--r-btn, 8px);
  border: 0;
  background: rgb(255 255 255 / 0.06);
  padding: 0 8px;
  outline: 0;
}

.fb-cmp[data-fb-theme="light"] .srch {
  background: rgb(0 0 0 / 0.06);
}

.fb-cmp .glide {
  position: absolute;
  left: 4px;
  right: 4px;
  top: 0;
  height: 0;
  border-radius: var(--r-btn, 8px);
  background: rgb(255 255 255 / 0.07);
  opacity: 0;
  pointer-events: none;
  z-index: 0;
  transition: transform 220ms var(--ease), height 220ms var(--ease), opacity 150ms ease-out;
}

.fb-cmp[data-fb-theme="light"] .glide {
  background: rgb(0 0 0 / 0.09);
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.04);
}

.fb-cmp .glide.k {
  box-shadow: inset 0 0 0 2px var(--ring);
}

/* Effort slider */
.fb-cmp .track {
  position: relative;
  height: 40px;
  border-radius: var(--r-btn, 8px);
  padding: 4px;
  background: var(--trk);
  box-shadow: inset 0 1px 3px rgb(0 0 0 / 0.6), 0 0 0 1px var(--hl);
  touch-action: none;
  cursor: pointer;
  margin: 4px 0 0;
}

.fb-cmp[data-fb-theme="light"] .track {
  background: linear-gradient(180deg, #f1f4ee, #fff 70%);
  box-shadow:
    inset 0 1px 2px rgb(0 0 0 / 0.07),
    inset 0 0 0 1px rgb(0 0 0 / 0.07),
    0 0 0 1px rgb(0 0 0 / 0.06);
}

.fb-cmp .track canvas {
  position: absolute;
  inset: 4px;
  width: calc(100% - 8px);
  height: 32px;
  border-radius: 4px;
}

.fb-cmp .track:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 3px;
}

.fb-cmp .thumb {
  position: absolute;
  display: grid;
  place-items: center;
  will-change: transform;
  pointer-events: none;
  left: 4px;
  top: 4px;
  width: 22px;
  height: 32px;
  border-radius: 4px;
  background: var(--tx);
  box-shadow: 0 1px 3px rgb(0 0 0 / 0.35), 0 0 0 1px rgb(0 0 0 / 0.12);
  transition: box-shadow 160ms ease-out, transform 0s;
}

.fb-cmp .thumb::before {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 2px;
  height: 12px;
  margin: -6px 0 0 -4px;
  border-radius: 1px;
  background: var(--bg);
  opacity: 0.55;
  box-shadow: 6px 0 0 var(--bg);
  transition: opacity 160ms ease-out;
}

.fb-cmp .track:active .thumb,
.fb-cmp .track:focus-visible .thumb {
  box-shadow:
    0 0 0 2px var(--ring),
    0 0 0 5px color-mix(in srgb, var(--ring) 28%, transparent),
    0 2px 6px rgb(0 0 0 / 0.35);
}

.fb-cmp .track:active .thumb::before,
.fb-cmp .track:focus-visible .thumb::before {
  opacity: 0.9;
}

.fb-cmp .tick {
  position: absolute;
  top: 50%;
  width: 2px;
  height: 2px;
  margin: -1px 0 0 -1px;
  background: rgb(255 255 255 / 0.4);
  pointer-events: none;
}

.fb-cmp[data-fb-theme="light"] .tick {
  background: rgb(0 0 0 / 0.22);
}

/* Queue */
.fb-cmp .x {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  color: var(--mu);
  border-radius: var(--r-btn, 8px);
}

.fb-cmp .qbox {
  overflow: hidden;
  transition: height 240ms var(--ease);
}

.fb-cmp .qs {
  display: block;
  position: relative;
  margin: 0 -4px;
  padding: 0 4px;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: none;
  -webkit-mask-image: linear-gradient(
    180deg,
    transparent 0,
    #000 var(--mt, 0px),
    #000 calc(100% - var(--mb, 0px)),
    transparent 100%
  );
  mask-image: linear-gradient(
    180deg,
    transparent 0,
    #000 var(--mt, 0px),
    #000 calc(100% - var(--mb, 0px)),
    transparent 100%
  );
}

.fb-cmp .qs::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

.fb-cmp .qsep::before {
  content: "";
  display: block;
  height: 1px;
  margin: 4px 0;
  background: var(--hl);
}

.fb-cmp .q {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 36px;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 0 2px 0 0;
  border-radius: var(--r-btn, 8px);
  will-change: transform;
  animation: fb-fd 200ms ease-out;
}

.fb-cmp .q:hover {
  background: var(--hv);
}

.fb-cmp .q.dr {
  z-index: 2;
  background: var(--sf);
  box-shadow: 0 0 0 1px var(--hl), 0 8px 24px rgb(0 0 0 / 0.35);
}

.fb-cmp .q .ell {
  padding: 0 4px;
}

.fb-cmp .q .x {
  cursor: grab;
  touch-action: none;
  flex: none;
}

.fb-cmp .q.dr .x {
  cursor: grabbing;
}

/* Timer + Voice */
.fb-cmp .tm {
  display: inline-flex;
  justify-content: flex-end;
  min-width: 38px;
  font: 500 12px/16px "Geist Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace, monospace;
  color: var(--mu);
}

.fb-cmp .rw {
  display: inline-block;
  overflow: hidden;
  height: 16px;
}

.fb-cmp .rl {
  display: inline-block;
  animation: fb-roll 220ms var(--ease);
}

@keyframes fb-roll {
  from {
    transform: translateY(70%);
    opacity: 0;
  }
  to {
    transform: none;
    opacity: 1;
  }
}

/* Attachments */
.fb-cmp .fbox {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 280ms var(--ease);
}

.fb-cmp .fbox[data-open] {
  grid-template-rows: 1fr;
}

.fb-cmp .fin {
  min-height: 0;
  overflow: hidden;
}

.fb-cmp .chips {
  display: flex;
  flex-wrap: nowrap;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  gap: 0;
  padding: 0 0 8px;
  scroll-snap-type: x proximity;
  overscroll-behavior-x: contain;
}

.fb-cmp .chips::-webkit-scrollbar {
  display: none;
}

.fb-cmp .att {
  position: relative;
  flex: none;
  display: flex;
  align-items: center;
  gap: 10px;
  width: 208px;
  height: 48px;
  margin-right: 8px;
  padding: 4px 40px 4px 4px;
  border-radius: var(--r-btn, 8px);
  overflow: hidden;
  background: var(--hv);
  box-shadow: inset 0 0 0 1px var(--hl);
  scroll-snap-align: start;
  animation: fb-attin 320ms var(--ease);
  transition: opacity 180ms ease-out, transform 260ms var(--ease), width 260ms var(--ease), margin-right 260ms var(--ease), padding 260ms var(--ease);
}

.fb-cmp .att.out {
  opacity: 0;
  transform: scale(0.9);
  width: 0;
  margin-right: 0;
  padding-left: 0;
  padding-right: 0;
  pointer-events: none;
}

@keyframes fb-attin {
  from {
    opacity: 0;
    transform: scale(0.9);
    width: 0;
    margin-right: 0;
    padding-left: 0;
    padding-right: 0;
  }
  to {
    opacity: 1;
    transform: none;
    width: 208px;
    margin-right: 8px;
    padding-left: 4px;
    padding-right: 40px;
  }
}

.fb-cmp .itag {
  position: absolute;
  right: 16px;
  bottom: 100%;
  transform: translateY(50%) scale(0.94);
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 22px;
  padding: 0 9px 0 7px;
  border-radius: 999px;
  background: var(--sf);
  color: var(--it);
  font: 500 11px/16px "Geist Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace, monospace;
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--v1) 32%, transparent);
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  transition: opacity 220ms ease-out, transform 260ms var(--ease), visibility 0s linear 220ms;
}

.fb-cmp .itag[data-on] {
  opacity: 1;
  visibility: visible;
  transform: translateY(50%);
  transition: opacity 220ms ease-out, transform 260ms var(--ease), visibility 0s;
}

.fb-cmp .ai {
  width: 40px;
  height: 40px;
  flex: none;
  border-radius: 4px;
  display: grid;
  place-items: center;
  overflow: hidden;
  color: var(--c);
  background: color-mix(in srgb, var(--c) 16%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 22%, transparent);
}

.fb-cmp .ai img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.fb-cmp .ab {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.fb-cmp .an {
  font-size: 13px;
  line-height: 18px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.fb-cmp .am {
  font: 400 11px/14px "Geist Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace, monospace;
  color: var(--mu);
}

.fb-cmp .ax {
  position: absolute;
  right: 12px;
  top: 50%;
  margin-top: -12px;
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  border-radius: 999px;
  color: var(--mu);
  transition: opacity 120ms, background 120ms;
}

@media (hover: hover) {
  .fb-cmp .ax {
    opacity: 0;
  }
  .fb-cmp .att:hover .ax,
  .fb-cmp .ax:focus-visible {
    opacity: 1;
  }
  .fb-cmp .ax:hover {
    background: var(--hl);
    color: var(--tx);
  }
}

.fb-cmp .dropv {
  position: absolute;
  inset: 0;
  z-index: 5;
  border-radius: inherit;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-weight: 500;
  background: color-mix(in srgb, var(--sf) 88%, transparent);
  border: 2px dashed var(--ring);
  animation: fb-fd 120ms;
}

.fb-cmp .twave {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 16px;
  padding: 0 4px 0 8px;
}

.fb-cmp .twave i {
  width: 3px;
  height: 100%;
  border-radius: 2px;
  background: var(--ring);
  transform: scaleY(0.25);
  animation: fb-tw 1s ease-in-out infinite;
}

.fb-cmp .twave i:nth-child(2) { animation-delay: 0.12s; }
.fb-cmp .twave i:nth-child(3) { animation-delay: 0.24s; }
.fb-cmp .twave i:nth-child(4) { animation-delay: 0.36s; }
.fb-cmp .twave i:nth-child(5) { animation-delay: 0.48s; }

@keyframes fb-tw {
  0%, 100% {
    transform: scaleY(0.25);
  }
  50% {
    transform: scaleY(1);
  }
}

.fb-cmp .tlabel {
  font-size: 13px;
  font-weight: 500;
  color: transparent;
  background: linear-gradient(90deg, var(--mu) 38%, var(--tx) 50%, var(--mu) 62%) 100% 0 / 250% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  animation: fb-shim 1.6s linear infinite;
}

@keyframes fb-shim {
  to {
    background-position: 0 0;
  }
}

.fb-cmp .log {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-end;
  margin-bottom: 14px;
}

.fb-cmp .log p {
  margin: 0;
  padding: 8px 12px;
  border-radius: var(--r-pop, 12px);
  background: var(--g1);
  max-width: 90%;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  font-size: 13.5px;
}

.fb-cmp[data-fb-theme="light"] .log p {
  background: var(--g5);
  color: var(--g1);
}
@media (pointer: coarse){
  .fb-cmp textarea{font-size:16px}
}
@media (max-width: 430px){
  .fb-cmp .btn .cchev{display:none}
  .fb-cmp .btn .t{max-width:64px}
}
@media (prefers-reduced-motion: reduce){
  .fb-cmp *, .fb-cmp *::before, .fb-cmp *::after{
    animation-duration:0.01ms !important;
    transition-duration:0.01ms !important;
  }
}
`;

/* ------------------------------------------------------------------ *
 * ported component
 * ------------------------------------------------------------------ */
const RM = () =>
  typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const P = {
  plus: 'M8 3v10M3 8h10',
  arrow: 'M8 13V3M4 7l4-4 4 4',
  check: 'M3 8.5l3.2 3L13 4.5',
  x: 'M4 4l8 8M12 4l-8 8',
  chev: 'M4 6l4 4 4-4',
  mic: 'M8 2a2 2 0 0 0-2 2v4a2 2 0 0 0 4 0V4a2 2 0 0 0-2-2zM3.5 8a4.5 4.5 0 0 0 9 0M8 12.5V14',
};

const Ic = ({ d, s = 16 }: { d: string; s?: number }) => (
  <svg
    width={s}
    height={s}
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

const FOCUSABLE = '[data-row]:not([aria-disabled=true]),[role=slider],input';

function Pop({
  label,
  cls,
  aria,
  w,
  align = 'l',
  children,
}: {
  label: React.ReactNode;
  cls: string;
  aria: string;
  w: number;
  align?: 'l' | 'c' | 'r';
  children: (close: (ret?: boolean) => void) => React.ReactNode;
}) {
  const [s, setS] = useState<'closed' | 'open' | 'closing'>('closed');
  const gl = useRef<HTMLElement>(null);
  const kb = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const tb = useRef<HTMLButtonElement>(null);
  const pn = useRef<HTMLDivElement>(null);

  const glide = (e: React.SyntheticEvent) => {
    const r = (e.target as HTMLElement).closest('[data-row]') as HTMLElement | null;
    const g = gl.current;
    if (!r || !g) return;
    const first = g.style.opacity !== '1';
    if (first) g.style.transition = 'none';
    g.style.transform = `translateY(${r.offsetTop}px)`;
    g.style.height = `${r.offsetHeight}px`;
    g.style.opacity = '1';
    g.classList.toggle('k', e.type === 'focus' && kb.current);
    if (first) {
      g.getBoundingClientRect();
      g.style.transition = '';
    }
  };

  const close = useCallback((ret = true) => {
    if (RM()) setS('closed');
    else {
      setS('closing');
      setTimeout(() => setS((x) => (x === 'closing' ? 'closed' : x)), 120);
    }
    if (ret) tb.current?.focus();
  }, []);

  useLayoutEffect(() => {
    if (s !== 'open') return;
    const fit = () => {
      const p = pn.current;
      const rt = root.current;
      if (!p || !rt) return;
      const rr = rt.getBoundingClientRect();
      const W = p.offsetWidth;
      const M = 8;
      const L =
        align === 'c'
          ? rr.left + rr.width / 2 - w / 2
          : align === 'r'
            ? rr.right - W
            : rr.left;
      let dx = 0;
      if (L < M) dx = M - L;
      else if (L + W > innerWidth - M) dx = innerWidth - M - L - W;
      p.style.translate = `${dx}px 0`;
      p.style.transformOrigin = `${rr.left + rr.width / 2 - (L + dx)}px 100%`;
      p.style.maxHeight = `${Math.max(140, Math.min(340, rr.top - 16))}px`;
      p.style.overflowY = 'auto';
    };
    fit();
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, [s, align, w]);

  useEffect(() => {
    if (s !== 'open') return;
    (kb.current
      ? pn.current?.querySelector<HTMLElement>(FOCUSABLE) || pn.current
      : pn.current
    )?.focus();
    const d = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener('pointerdown', d);
    return () => document.removeEventListener('pointerdown', d);
  }, [s, close]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const t = e.target as HTMLElement;
      if (t.getAttribute('role') === 'slider') return;
      const rows = [...pn.current!.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const i = rows.indexOf(t);
      e.preventDefault();
      rows[(i + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length]?.focus();
    }
  };

  const pos: React.CSSProperties =
    align === 'c'
      ? { left: `calc(50% - ${w / 2}px)`, transformOrigin: '50% 100%' }
      : align === 'r'
        ? { right: 0, transformOrigin: '100% 100%' }
        : { left: 0, transformOrigin: '0 100%' };

  return (
    <div
      ref={root}
      style={{ position: 'relative', display: 'inline-flex', minWidth: 0, maxWidth: '100%' }}
    >
      <button
        ref={tb}
        type="button"
        className={cls}
        aria-haspopup="dialog"
        aria-expanded={s === 'open'}
        onClick={(e) => {
          kb.current = e.detail === 0;
          if (s === 'open') close(false);
          else setS('open');
        }}
      >
        {label}
      </button>
      {s !== 'closed' && (
        <div
          ref={pn}
          className={`pop${kb.current ? ' kb' : ''}`}
          data-s={s === 'open' ? 'open' : 'closing'}
          role="dialog"
          aria-label={aria}
          tabIndex={-1}
          onKeyDown={onKey}
          onPointerMove={glide}
          onFocus={glide}
          onPointerLeave={() => {
            if (gl.current) gl.current.style.opacity = '0';
          }}
          style={{ width: `min(${w}px,calc(100vw - 16px))`, ...pos }}
        >
          <i ref={gl} className="glide" aria-hidden="true" />
          {children(close)}
        </div>
      )}
    </div>
  );
}

function ProjectsMenu({
  cur,
  set,
  close,
}: {
  cur: string;
  set: (p: string) => void;
  close: (ret?: boolean) => void;
}) {
  const [q, setQ] = useState('');
  const list = PROJECTS.filter((p) => p.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      {PROJECTS.length > 5 && (
        <input
          className="srch"
          placeholder="Search projects"
          aria-label="Search projects"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      )}
      {['New project', 'Import from GitHub'].map((t) => (
        <button key={t} type="button" data-row className="row" tabIndex={-1} onClick={() => close()}>
          <span className="ell">{t}</span>
        </button>
      ))}
      <div className="hr" />
      <div className="cap">Cloud</div>
      <div role="group" aria-label="Cloud">
        {list.map((p) => (
          <button
            key={p}
            type="button"
            data-row
            className="row"
            tabIndex={-1}
            aria-current={p === cur}
            onClick={() => {
              set(p);
              close();
            }}
          >
            <span className="ell">{p}</span>
            {p === cur && <Ic d={P.check} />}
          </button>
        ))}
      </div>
    </>
  );
}

function EffortSlider({
  v,
  set,
  theme,
  ramp,
}: {
  v: number;
  set: (n: number) => void;
  theme: ThemeName;
  /** Optional host ramp: five stops, dark → light (reverse it for the light theme). */
  ramp?: string[];
}) {
  const tr = useRef<HTMLDivElement>(null);
  const th = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const pos = useRef(v);
  const drag = useRef(false);
  const raf = useRef(0);
  const tw = useRef(0);
  const tgt = () => Math.max(0, Math.min(1, pos.current - 3));
  const ig = useRef(tgt());
  const run = useRef(false);
  const lastT = useRef(0);
  const acc = useRef(0);
  const fire = useRef({ h: new Float32Array(0), cols: 0, rows: 0 });
  const [lv, setLv] = useState(v);
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const rampRef = useRef(ramp);
  rampRef.current = ramp;

  const THW = 22;
  const CELL = 2;
  const STEP_MS = 41;
  const span = () => Math.max(1, (tr.current?.clientWidth ?? 260) - 8 - THW);

  const draw = useCallback(() => {
    const c = cv.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const w = c.clientWidth;
    const h = c.clientHeight;
    if (!w || !h) return;
    const dpr = devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const p = pos.current;
    const cx = THW / 2 + (p * span()) / 4;
    const cols = Math.ceil(w / CELL);
    const rows = Math.ceil(h / CELL);
    const f = fire.current;
    const g = ig.current;
    const rm = RM();
    const tg = rampRef.current ?? COMPOSER_THEMES[themeRef.current].tg;
    const dens = 0.2 + (0.8 * p) / 4;
    const top = Math.min(3, Math.floor(1 + p * 0.7));
    ctx.globalAlpha = 1 - 0.8 * g;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const px = x * CELL;
        if (px > cx) break;
        const b = BAYER[(y & 3) * 4 + (x & 3)]! / 16;
        if (b < dens * (0.35 + (0.65 * px) / Math.max(cx, 1))) {
          ctx.fillStyle = tg[Math.max(0, top - (b > 0.5 ? 1 : 0))]!;
          ctx.fillRect(px, y * CELL, CELL, CELL);
        }
      }
    }
    if (g > 0.004 && f.cols === cols) {
      ctx.globalAlpha = rm ? g : 1;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const px = x * CELL;
          if (px > cx) break;
          if (!rm && B8[(y & 7) * 8 + (x & 7)]! / 64 >= g) continue;
          const hv = f.h[y * cols + x]!;
          if (hv < 0.04) continue;
          const q = hv * 4.6 + (BAYER[(y & 3) * 4 + (x & 3)]! / 16 - 0.5) * 0.8;
          if (q < 1) continue;
          ctx.fillStyle = tg[q > 3.4 ? 4 : q > 2.4 ? 3 : q > 1.6 ? 2 : 1]!;
          ctx.fillRect(px, y * CELL, CELL, CELL);
        }
      }
    }
    ctx.globalAlpha = 1;
  }, []);

  const step = () => {
    const f = fire.current;
    const { cols, rows, h } = f;
    const t = performance.now() / 900;
    const gs = 0.4 + 0.6 * ig.current;
    for (let y = 0; y < rows - 1; y++) {
      const sw = Math.sin(t * 1.7 + y * 0.33) * 0.7;
      for (let x = 0; x < cols; x++) {
        const sx = Math.min(cols - 1, Math.max(0, x + Math.round(sw + (Math.random() - 0.5) * 1.6)));
        h[y * cols + x] = Math.max(0, h[(y + 1) * cols + sx]! - (0.03 + Math.random() * 0.065));
      }
    }
    for (let x = 0; x < cols; x++) {
      const n = Math.pow(
        ((Math.sin(x * 0.23 + t) + Math.sin(x * 0.11 - t * 1.3) + Math.sin(x * 0.47 + t * 0.6) * 0.6) /
          2.6) *
          0.5 +
          0.5,
        1.2
      );
      h[(rows - 1) * cols + x] = Math.min(1, (0.25 + n + Math.random() * 0.1) * gs);
    }
  };

  const warm = () => {
    for (let i = 0; i < 30; i++) step();
  };

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current);
    run.current = false;
    lastT.current = 0;
    acc.current = 0;
  }, []);

  const tick = useCallback(
    (now: number) => {
      raf.current = requestAnimationFrame(tick);
      const dt = Math.min(64, now - (lastT.current || now));
      lastT.current = now;
      const tg = tgt();
      const g = ig.current;
      ig.current =
        Math.abs(tg - g) < 0.003 ? tg : g + (tg - g) * (1 - Math.exp(-dt / (RM() ? 200 : 120)));
      if (ig.current > 0 && !RM()) {
        acc.current += dt;
        let n = 0;
        while (acc.current >= STEP_MS && n++ < 3) {
          step();
          acc.current -= STEP_MS;
        }
      }
      draw();
      if (RM() ? ig.current === tg : ig.current === 0 && tg === 0) {
        stop();
        draw();
      }
    },
    [draw, stop]
  );

  const kick = useCallback(() => {
    if (run.current || (tgt() === ig.current && (RM() || tgt() === 0))) return;
    if (ig.current === 0 && tgt() > 0) warm();
    run.current = true;
    raf.current = requestAnimationFrame(tick);
  }, [tick]);

  const place = useCallback(() => {
    if (!th.current) return;
    const d = devicePixelRatio || 1;
    const x = (pos.current * span()) / 4;
    th.current.style.transform = `translateX(${Math.round(x * d) / d}px)`;
  }, []);

  const upd = () => {
    place();
    kick();
    draw();
    const r = Math.round(pos.current);
    setLv((o) => (o === r ? o : r));
    set(r);
  };

  const build = useCallback(() => {
    const c = cv.current;
    const dpr = devicePixelRatio || 1;
    if (!c || !c.clientWidth) return;
    const w = c.clientWidth;
    const h = c.clientHeight;
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    const cols = Math.ceil(w / CELL);
    const rows = Math.ceil(h / CELL);
    const f = fire.current;
    if (f.cols !== cols || f.rows !== rows) {
      fire.current = { h: new Float32Array(cols * rows), cols, rows };
      if (ig.current > 0 || tgt() > 0) warm();
    }
    place();
    draw();
  }, [draw, place]);

  useLayoutEffect(() => {
    build();
    const ro = new ResizeObserver(build);
    if (tr.current) ro.observe(tr.current);
    return () => ro.disconnect();
  }, [build]);

  useEffect(() => {
    draw();
  }, [theme, draw]);

  useEffect(() => {
    kick();
    return () => {
      cancelAnimationFrame(tw.current);
      stop();
    };
  }, [kick, stop]);

  const snap = (to: number) => {
    cancelAnimationFrame(tw.current);
    const from = pos.current;
    const t0 = performance.now();
    if (RM() || from === to) {
      pos.current = to;
      upd();
      return;
    }
    const f = (now: number) => {
      const t = Math.min(1, (now - t0) / 180);
      pos.current = from + (to - from) * (1 - Math.pow(1 - t, 3));
      upd();
      if (t < 1) tw.current = requestAnimationFrame(f);
    };
    tw.current = requestAnimationFrame(f);
  };

  const fromEvt = (e: React.PointerEvent) => {
    const r = tr.current!.getBoundingClientRect();
    pos.current = Math.max(0, Math.min(4, ((e.clientX - r.left - 4 - THW / 2) / span()) * 4));
    upd();
  };

  const key = (e: React.KeyboardEvent) => {
    const r = Math.round(pos.current);
    let n = r;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') n = Math.min(4, r + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') n = Math.max(0, r - 1);
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = 4;
    else return;
    e.preventDefault();
    e.stopPropagation();
    snap(n);
  };

  return (
    <div>
      <div style={{ padding: '8px 8px 4px' }}>
        <div style={{ fontWeight: 600 }}>{EFFORT_LEVELS[lv]!.n}</div>
        <div className="note" aria-live="polite">
          {EFFORT_LEVELS[lv]!.d}
        </div>
      </div>
      <div
        ref={tr}
        className="track"
        role="slider"
        tabIndex={0}
        aria-label="Reasoning effort"
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={lv}
        aria-valuetext={EFFORT_LEVELS[lv]!.n}
        onKeyDown={key}
        onPointerDown={(e) => {
          cancelAnimationFrame(tw.current);
          drag.current = true;
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          fromEvt(e);
        }}
        onPointerMove={(e) => {
          if (drag.current) fromEvt(e);
        }}
        onPointerUp={() => {
          drag.current = false;
          snap(Math.round(pos.current));
        }}
        onPointerCancel={() => {
          drag.current = false;
          snap(Math.round(pos.current));
        }}
      >
        <canvas ref={cv} aria-hidden="true" />
        {[0, 1, 2, 3, 4].map((i) => (
          <i
            key={i}
            className="tick"
            aria-hidden="true"
            style={{ left: `calc(15px + (100% - 30px) * ${i / 4})` }}
          />
        ))}
        <div ref={th} className="thumb" />
      </div>
    </div>
  );
}

export type VoiceState = { s: 'idle' | 'asking' | 'recording' | 'transcribing' | 'error'; msg?: string };
const vr = (st: VoiceState, a: { t: string; msg?: string }): VoiceState => {
  switch (a.t) {
    case 'ask':
      return { s: 'asking' };
    case 'rec':
      return st.s === 'asking' ? { s: 'recording' } : st;
    case 'err':
      return { s: 'error', msg: a.msg };
    case 'stop':
      return st.s === 'recording' ? { s: 'transcribing' } : st;
    case 'idle':
      return { s: 'idle' };
    default:
      return st;
  }
};
const transcribe = () =>
  new Promise<string>((r) => setTimeout(() => r('This is a mock transcription.'), 900));

const Roll = ({ v }: { v: number }) => (
  <span className="rw">
    <span key={v} className="rl">
      {v}
    </span>
  </span>
);

function RecBar({
  mic,
  cancel,
  ok,
  theme,
  ramp,
}: {
  mic: React.MutableRefObject<{
    an?: { fftSize: number; getByteTimeDomainData: (b: Uint8Array<ArrayBuffer>) => void };
  }>;
  cancel: () => void;
  ok: () => void;
  theme: ThemeName;
  ramp?: string[];
}) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [sec, setSec] = useState(0);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const t0 = performance.now();
    const i = setInterval(() => setSec(Math.floor((performance.now() - t0) / 1000)), 200);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    const c = cv.current!;
    const dpr = devicePixelRatio || 1;
    const w = c.clientWidth || 200;
    const h = c.clientHeight || 32;
    c.width = w * dpr;
    c.height = h * dpr;
    const ctx = c.getContext('2d')!;
    ctx.scale(dpr, dpr);
    const STEP = 5;
    const n = Math.ceil(w / STEP) + 2;
    const amps = new Float32Array(n);
    const an = mic.current.an;
    if (!an) return;
    const buf = new Uint8Array(an.fftSize);
    const every = 70;
    const rm = RM();
    let lvl = 0;
    let peak = 0;
    let lp = performance.now();
    let raf = 0;
    let last = 0;
    const f = (now: number) => {
      raf = requestAnimationFrame(f);
      if (now - last < 33) return;
      last = now;
      an.getByteTimeDomainData(buf);
      let s = 0;
      for (let i = 0; i < buf.length; i++) {
        const d = (buf[i]! - 128) / 128;
        s += d * d;
      }
      const r = Math.min(1, Math.sqrt(s / buf.length) * 4);
      lvl += (r - lvl) * (r > lvl ? 0.5 : 0.12);
      peak = Math.max(peak, lvl);
      if (now - lp >= every) {
        lp += every;
        amps.copyWithin(0, 1);
        amps[n - 1] = peak;
        peak = 0;
      }
      const off = rm ? 0 : Math.min(1, (now - lp) / every) * STEP;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = (ramp ?? COMPOSER_THEMES[themeRef.current].tg)[3] ?? '#9ccc7a';
      for (let i = 0; i < n; i++) {
        const a = ((amps[i - 1] || 0) + 2 * amps[i]! + (amps[i + 1] || 0)) / 4;
        const x = w - 3 - (n - 1 - i) * STEP - off;
        const bh = Math.max(3, a * (h - 4));
        ctx.globalAlpha = 0.15 + 0.85 * Math.pow(i / n, 1.2);
        ctx.beginPath();
        ctx.roundRect(x, (h - bh) / 2, 3, bh, 1.5);
        ctx.fill();
      }
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [mic, ramp]);

  const m = Math.floor(sec / 60);
  const s = sec % 60;

  return (
    <div className="cbar fade">
      <button type="button" className="btn bi" aria-label="Cancel recording" onClick={cancel}>
        <Ic d={P.x} />
      </button>
      <canvas
        ref={cv}
        role="img"
        aria-label="Live microphone level"
        style={{ flex: 1, minWidth: 0, height: 32 }}
      />
      <span className="tm" role="timer" aria-label={`${m} minutes ${s} seconds`}>
        <Roll v={m % 10} />:<Roll v={Math.floor(s / 10)} />
        <Roll v={s % 10} />
      </span>
      <button type="button" className="btn bi csend" aria-label="Confirm recording" onClick={ok}>
        <Ic d={P.check} />
      </button>
    </div>
  );
}

export type QueueItem = { id: number; text: string; st?: string; y?: number };
const QH = 36;
const QMAX = 162;

function QueueList({
  items,
  setItems,
  onSend,
  onEdit,
  onDrag,
  toComposer,
}: {
  items: QueueItem[];
  setItems: React.Dispatch<React.SetStateAction<QueueItem[]>>;
  onSend: (text: string, rect?: DOMRect) => void;
  onEdit: (text: string) => void;
  onDrag: (d: boolean) => void;
  toComposer: () => void;
}) {
  const [drag, setDrag] = useState<{ id: number; y0: number; c0: number; s0: number; y: number } | null>(
    null
  );
  const [rov, setRov] = useState<[number, number]>([0, 0]);
  const [ed, setEd] = useState<[number, number]>([0, 0]);
  const sc = useRef<HTMLDivElement>(null);

  const live = items.filter((x) => !x.st);
  const slot = (id: number) => live.findIndex((x) => x.id === id);
  const total = live.length * QH;
  const maxH = typeof window !== 'undefined' ? Math.round(innerHeight * 0.28) : QMAX;
  const vis = Math.min(total, QMAX, maxH);

  const chk = useCallback(() => {
    const e = sc.current;
    if (!e) return;
    const t = e.scrollTop > 1 ? 1 : 0;
    const b = e.scrollTop + e.clientHeight < e.scrollHeight - 1 ? 1 : 0;
    setEd((o) => (o[0] === t && o[1] === b ? o : [t, b]));
  }, []);

  useLayoutEffect(() => {
    chk();
  }, [chk, total, vis, live.length]);

  const act = live.some((x) => x.id === rov[0]) ? rov[0] : live[0]?.id;
  const focusAt = (i: number, c: number) => {
    const x = live[i];
    const b = x && sc.current?.querySelector<HTMLElement>(`[data-q="${x.id}-${c}"]`);
    b?.focus();
    b?.scrollIntoView({ block: 'nearest' });
    return !!b;
  };

  const leave = (x: QueueItem, st: string, composer = false) => {
    const i = slot(x.id);
    if (composer || !(focusAt(i + 1, 0) || focusAt(i - 1, 0))) toComposer();
    setItems((q) => q.map((r) => (r.id === x.id ? { ...r, st, y: i * QH } : r)));
    setTimeout(() => setItems((q) => q.filter((r) => r.id !== x.id)), st === 'del' ? 260 : 160);
  };

  const move = (id: number, to: number) =>
    setItems((q) => {
      const l = q.filter((i) => !i.st);
      const a = l.find((i) => i.id === id);
      if (!a) return q;
      const r = l.filter((i) => i !== a);
      r.splice(Math.max(0, Math.min(r.length, to)), 0, a);
      return [...r, ...q.filter((i) => i.st)];
    });

  const end = () => {
    setDrag((d) => {
      if (d) onDrag(false);
      return null;
    });
  };

  const down = (e: React.PointerEvent, x: QueueItem) => {
    if (e.button !== 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const y = slot(x.id) * QH;
    onDrag(true);
    setDrag({ id: x.id, y0: y, c0: e.clientY, s0: sc.current!.scrollTop, y });
  };

  const mv = (e: React.PointerEvent) => {
    if (!drag) return;
    const s = sc.current!;
    const r = s.getBoundingClientRect();
    if (e.clientY < r.top + 18) s.scrollTop -= 8;
    else if (e.clientY > r.bottom - 18) s.scrollTop += 8;
    const y = Math.max(
      0,
      Math.min((live.length - 1) * QH, drag.y0 + e.clientY - drag.c0 + s.scrollTop - drag.s0)
    );
    setDrag((d) => d && { ...d, y });
    const to = Math.round(y / QH);
    if (to !== slot(drag.id)) move(drag.id, to);
  };

  const key = (e: React.KeyboardEvent, x: QueueItem) => {
    const t = e.target as HTMLElement;
    const c = +(t.dataset.q || '0-0').split('-')[1]!;
    const i = slot(x.id);
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const d = e.key === 'ArrowUp' ? -1 : 1;
      if (e.altKey) {
        move(x.id, i + d);
        setTimeout(() => t.scrollIntoView({ block: 'nearest' }), 30);
      } else focusAt(i + d, c);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      focusAt(i, Math.max(0, Math.min(3, c + (e.key === 'ArrowLeft' ? -1 : 1))));
    }
  };

  const tb = (x: QueueItem, c: number) => ({
    'data-q': `${x.id}-${c}`,
    tabIndex: act === x.id && rov[1] === c ? 0 : -1,
    onFocus: () => setRov([x.id, c]),
  });

  return (
    <div className="qbox" style={{ height: live.length ? vis + 9 : 0 }}>
      <div
        ref={sc}
        className="qs"
        role="list"
        aria-label="Queued messages"
        onScroll={chk}
        style={
          {
            height: vis,
            '--mt': ed[0] ? '14px' : '0px',
            '--mb': ed[1] ? '14px' : '0px',
          } as React.CSSProperties
        }
      >
        <div style={{ position: 'relative', height: total }}>
          {[...items]
            .sort((a, b) => a.id - b.id)
            .map((x) => {
              const d = drag && drag.id === x.id;
              const y = d ? drag.y : x.st ? (x.y ?? 0) : slot(x.id) * QH;
              return (
                <div
                  key={x.id}
                  role="listitem"
                  {...(x.st ? { inert: true } : {})}
                  aria-posinset={slot(x.id) + 1}
                  aria-setsize={live.length}
                  className={`q${d ? ' dr' : ''}`}
                  onKeyDown={(e) => key(e, x)}
                  style={{
                    transform: `translateY(${y + (x.st === 'del' ? 10 : 0)}px)`,
                    opacity: x.st ? 0 : 1,
                    pointerEvents: x.st ? 'none' : undefined,
                    transition: d ? 'none' : 'transform 240ms var(--ease),opacity 160ms ease-out',
                  }}
                >
                  <button
                    type="button"
                    className="x"
                    {...tb(x, 0)}
                    aria-label="Reorder: drag, or hold Alt and press arrow up or down"
                    onPointerDown={(e) => down(e, x)}
                    onPointerMove={mv}
                    onPointerUp={end}
                    onPointerCancel={end}
                    onLostPointerCapture={end}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M6 4h.01M10 4h.01M6 8h.01M10 8h.01M6 12h.01M10 12h.01" />
                    </svg>
                  </button>
                  <span className="ell">{x.text}</span>
                  <button
                    type="button"
                    className="btn bi"
                    {...tb(x, 1)}
                    aria-label="Send now"
                    title="Send now"
                    onClick={(e) => {
                      onSend(
                        x.text,
                        (e.currentTarget.closest('.q') as HTMLElement | null)?.getBoundingClientRect()
                      );
                      leave(x, 'send');
                    }}
                  >
                    <Ic d={P.arrow} />
                  </button>
                  <button
                    type="button"
                    className="btn bi"
                    {...tb(x, 2)}
                    aria-label="Edit"
                    title="Edit"
                    onClick={() => {
                      onEdit(x.text);
                      leave(x, 'send', true);
                    }}
                  >
                    <Ic d="M3 13l.5-2.5L11 3l2 2-7.5 7.5L3 13zM9.5 4.5l2 2" />
                  </button>
                  <button
                    type="button"
                    className="btn bi"
                    {...tb(x, 3)}
                    aria-label="Delete"
                    title="Delete"
                    onClick={() => leave(x, 'del')}
                  >
                    <Ic d={P.x} />
                  </button>
                </div>
              );
            })}
        </div>
      </div>
      <div className="qsep" />
    </div>
  );
}

export type ComposerHandle = {
  setText: (s: string) => void;
  getText: () => string;
  queueSamples: () => void;
  attachSample: () => void;
  startDemoMic: () => void;
  startTranscribing: () => void;
  triggerMicError: () => void;
  setEffort: (n: number) => void;
  resetLocal: () => void;
};

type Attachment = { id: number; file: File; url: string; out?: number };

export const FreebuffComposer = React.forwardRef<
  ComposerHandle,
  {
    theme?: ThemeName;
    busy?: boolean;
    /** Send button, focus ring and effort highlight. Defaults to the prototype's ring. */
    accent?: string;
    /** Base colour of the effort ramp (dots, fire, thumb). Defaults to the prototype's green. */
    effort?: string;
    /** Outer corner radius. Buttons follow at −8, popovers at −4. */
    radius?: number;
    /** Hairline multiplier: 1 is the prototype, 0 removes the lines. */
    border?: number;
    /** Max width in px. */
    width?: number;
    /** Empty input height in lines, as if a draft sits in the box. 1 is the prototype. */
    minLines?: number;
    agentOn?: boolean;
    agentFin?: boolean;
    incognito?: boolean;
    initialText?: string;
    onSubmit: (text: string, fromRect?: DOMRect) => void;
    onToggleAgent?: () => void;
    stopModeSupported?: boolean;
  }
>(function FreebuffComposer(
  {
    theme = 'dark',
    busy = false,
    accent,
    effort,
    radius = 16,
    border = 1,
    width = 792,
    minLines = 1,
    agentOn = false,
    agentFin = false,
    incognito = false,
    initialText = '',
    onSubmit,
    onToggleAgent,
    stopModeSupported = false,
  },
  ref
) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const fi = useRef<HTMLInputElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  const a1 = useRef<HTMLSpanElement>(null);
  const a2 = useRef<HTMLSpanElement>(null);
  const lock = useRef(false);
  const mic = useRef<{
    stream?: MediaStream;
    ctx?: AudioContext;
    an?: { fftSize: number; getByteTimeDomainData: (b: Uint8Array<ArrayBuffer>) => void };
  }>({});
  const tok = useRef(0);
  const smp = useRef(0);
  const dt = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const [empty, setEmpty] = useState(!initialText.trim());
  const [files, setFiles] = useState<Attachment[]>([]);
  const [drop, setDrop] = useState(false);
  const [qd, setQd] = useState(false);
  const [proj, setProj] = useState(PROJECTS[0]!);
  const [model, setModel] = useState(0);
  const [lvl, setLvl] = useState(1);
  const [vs, dispatch] = useReducer(vr, { s: 'idle' });
  const [queue, setQueue] = useState<QueueItem[]>([]);

  const fr = useRef<Attachment[]>([]);
  fr.current = files;

  // Host controls sit on CSS variables, so the prototype's own rules do the work.
  const base = effort ? rampOf(effort) : null;
  const trackRamp = base ? (theme === 'light' ? [...base].reverse() : base) : undefined;
  const vars = {
    '--w': width + 'px',
    '--r-comp': radius + 'px',
    '--r-btn': Math.max(4, Math.round(radius - 8)) + 'px',
    '--r-pop': Math.max(6, Math.round(radius - 4)) + 'px',
    '--bd': String(border),
    '--min-h': Math.max(40, Math.round(minLines * 24 + 16)) + 'px',
    ...(accent ? { '--ring': accent } : null),
  } as React.CSSProperties;

  const native = useRef(
    typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('field-sizing', 'content')
  );

  const sync = useCallback(() => {
    const t = ta.current;
    if (!t) return;
    if (!native.current) {
      t.style.height = 'auto';
      t.style.height = `${Math.min(208, t.scrollHeight)}px`;
    }
    setEmpty(!t.value.trim());
  }, []);

  useEffect(() => {
    if (ta.current && initialText) {
      ta.current.value = initialText;
      sync();
    }
  }, [initialText, sync]);

  useEffect(
    () => () => {
      fr.current.forEach((a) => a.url && URL.revokeObjectURL(a.url));
    },
    []
  );

  useLayoutEffect(() => {
    const t = ta.current;
    const w = wrap.current;
    if (!t || !w) return;
    const fit = () => {
      w.style.height = `${t.offsetHeight}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(t);
    return () => ro.disconnect();
  }, []);

  const qid = () => Date.now() + Math.random();

  const addFiles = useCallback((fl: File[]) => {
    if (!fl.length) return;
    setFiles((f) => [
      ...f,
      ...fl.map((file) => ({
        id: qid(),
        file,
        url: file.type.startsWith('image/') ? URL.createObjectURL(file) : '',
      })),
    ]);
  }, []);

  const rmFile = (a: Attachment) => {
    if (fr.current.find((x) => x.id === a.id)?.out) return;
    const l = fr.current.filter((x) => !x.out);
    const i = l.indexOf(a);
    const n = l[i + 1] || l[i - 1];
    ((n && document.querySelector<HTMLElement>(`[data-ax="${n.id}"]`)) || ta.current)?.focus();
    setFiles((f) => f.map((x) => (x.id === a.id ? { ...x, out: 1 } : x)));
    setTimeout(() => {
      if (a.url) URL.revokeObjectURL(a.url);
      setFiles((f) => f.filter((x) => x.id !== a.id));
    }, RM() ? 20 : 280);
  };

  useEffect(() => {
    const c = chipsRef.current;
    if (c) c.scrollTo({ left: c.scrollWidth, behavior: RM() ? 'auto' : 'smooth' });
  }, [files.length]);

  const attachSample = useCallback(() => {
    const i = smp.current++ % 5;
    const S: [string, number, string][] = [
      ['design-notes.md', 2300, 'text/markdown'],
      ['Q3-report.pdf', 1.8e6, 'application/pdf'],
      ['App.tsx', 8400, ''],
      ['metrics.csv', 420000, 'text/csv'],
    ];
    if (i < 4) {
      const [name, size, type] = S[i]!;
      addFiles([new File([new ArrayBuffer(size)], name, { type })]);
      return;
    }
    const c = document.createElement('canvas');
    c.width = c.height = 160;
    const g = c.getContext('2d')!;
    const gr = g.createLinearGradient(0, 0, 160, 160);
    gr.addColorStop(0, '#3f6a2e');
    gr.addColorStop(1, '#d9f2c4');
    g.fillStyle = gr;
    g.fillRect(0, 0, 160, 160);
    c.toBlob((b) => b && addFiles([new File([b], 'screenshot.png', { type: 'image/png' })]));
  }, [addFiles]);

  // Agent finished: send next queued message unless dragging a row
  useEffect(() => {
    if (busy || qd) return;
    const f = queue.find((x) => !x.st);
    if (!f) return;
    const el = document.querySelector('.fb-cmp .q:not([inert])') as HTMLElement | null;
    onSubmit(f.text, el?.getBoundingClientRect());
    setQueue((q) => q.map((i) => (i.id === f.id ? { ...i, st: 'send', y: 0 } : i)));
    setTimeout(() => setQueue((q) => q.filter((i) => i.id !== f.id)), 160);
  }, [busy, qd, queue, onSubmit]);

  const setText = useCallback(
    (s: string) => {
      const t = ta.current;
      if (!t) return;
      t.value = s;
      sync();
      t.focus();
      // The caret sits at the end; show the start of the draft when a demo fills the box.
      t.scrollTop = 0;
    },
    [sync]
  );

  const stopMic = useCallback(() => {
    tok.current++;
    const m = mic.current;
    m.stream?.getTracks().forEach((x) => x.stop());
    if (m.ctx && m.ctx.state !== 'closed') m.ctx.close();
    mic.current = {};
  }, []);

  useEffect(() => () => stopMic(), [stopMic]);

  const demoMic = useCallback(() => {
    mic.current = {
      an: {
        fftSize: 256,
        getByteTimeDomainData: (b: Uint8Array) => {
          const t = performance.now() / 1000;
          const a = 0.25 + 0.2 * Math.sin(t * 3) * Math.sin(t * 0.7);
          for (let i = 0; i < b.length; i++) {
            b[i] = 128 + Math.sin(i * 0.4 + t * 9) * a * 127 * (Math.random() * 0.6 + 0.4);
          }
        },
      },
    };
    dispatch({ t: 'ask' });
    dispatch({ t: 'rec' });
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      setText,
      getText: () => ta.current?.value || '',
      queueSamples: () =>
        setQueue((q) => [
          ...q,
          { id: qid(), text: 'Add tests for the parser' },
          { id: qid(), text: 'Rename the config file' },
        ]),
      attachSample,
      startDemoMic: demoMic,
      startTranscribing: () => {
        clearTimeout(dt.current);
        dispatch({ t: 'ask' });
        dispatch({ t: 'rec' });
        dispatch({ t: 'stop' });
        dt.current = setTimeout(() => dispatch({ t: 'idle' }), 4000);
      },
      triggerMicError: () =>
        dispatch({
          t: 'err',
          msg: 'Microphone access was denied. Check the site permission, then retry.',
        }),
      setEffort: (n) => setLvl(Math.max(0, Math.min(4, Math.round(n)))),
      resetLocal: () => {
        stopMic();
        setQueue([]);
        dispatch({ t: 'idle' });
      },
    }),
    [attachSample, demoMic, setText, stopMic]
  );

  const send = (flourish: boolean) => {
    const t = ta.current;
    if (!t) return;
    const v = t.value.trim();
    if (!v || lock.current) return;
    if (busy) {
      setQueue((q) => [...q, { id: qid(), text: v }]);
      t.value = '';
      sync();
      return;
    }
    lock.current = true;
    onSubmit(v, wrap.current?.getBoundingClientRect());
    t.value = '';
    sync();
    const a = a1.current;
    const b = a2.current;
    if (!flourish || !a || !b) {
      lock.current = false;
      return;
    }
    const o: KeyframeAnimationOptions = { duration: 200, easing: 'ease-out' };
    if (RM()) {
      a.animate([{ opacity: 1 }, { opacity: 0 }], o);
      b.animate([{ opacity: 0 }, { opacity: 1 }], o);
    } else {
      a.animate(
        [
          { transform: 'translateY(0)', opacity: 1 },
          { transform: 'translateY(-120%)', opacity: 0 },
        ],
        o
      );
      b.animate(
        [
          { transform: 'translateY(120%)', opacity: 0 },
          { transform: 'translateY(0)', opacity: 1 },
        ],
        o
      );
    }
    setTimeout(() => {
      lock.current = false;
    }, 200);
  };

  const startMic = async () => {
    const my = ++tok.current;
    dispatch({ t: 'ask' });
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (my !== tok.current) {
        stream.getTracks().forEach((x) => x.stop());
        return;
      }
      const ctx = new AudioContext();
      const an = ctx.createAnalyser();
      an.fftSize = 256;
      ctx.createMediaStreamSource(stream).connect(an);
      mic.current = { stream, ctx, an };
      dispatch({ t: 'rec' });
    } catch (e: unknown) {
      if (my !== tok.current) return;
      const err = e as { name?: string } | null;
      dispatch({
        t: 'err',
        msg:
          err && err.name === 'NotFoundError'
            ? 'No microphone found.'
            : 'Microphone access was denied. Check the site permission, then retry.',
      });
    }
  };

  const cancel = () => {
    stopMic();
    dispatch({ t: 'idle' });
    ta.current?.focus();
  };

  const cancelTr = () => {
    clearTimeout(dt.current);
    tok.current++;
    dispatch({ t: 'idle' });
    ta.current?.focus();
  };

  const confirm = async () => {
    stopMic();
    const my = tok.current;
    dispatch({ t: 'stop' });
    const text = await transcribe();
    if (my !== tok.current) return;
    const t = ta.current!;
    t.setRangeText(text, t.selectionStart, t.selectionEnd, 'end');
    sync();
    dispatch({ t: 'idle' });
    t.focus();
  };

  useEffect(() => {
    if (vs.s !== 'transcribing') return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        cancelTr();
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [vs.s]);

  useEffect(() => {
    if (vs.s !== 'recording') return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        cancel();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        confirm();
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const stopMode = stopModeSupported && busy && empty;
  const sendLabel = stopMode
    ? agentOn
      ? 'Pause agent'
      : 'Resume agent'
    : busy
      ? 'Queue message'
      : 'Send';

  const ml = (
    <>
      <span className="t">{EFFORT_LEVELS[lvl]!.n}</span>
      <span className="cchev">
        <Ic d={P.chev} s={12} />
      </span>
    </>
  );

  const bar =
    vs.s === 'recording' ? (
      <RecBar key="r" mic={mic} cancel={cancel} ok={confirm} theme={theme} ramp={trackRamp} />
    ) : vs.s === 'transcribing' ? (
      <div key="t" className="cbar fade">
        <span className="twave" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className="tlabel" role="status">
          Transcribing
        </span>
        <span className="grow" />
        <button
          type="button"
          className="btn bi"
          aria-label="Cancel transcription"
          title="Cancel (Esc)"
          onClick={cancelTr}
        >
          <Ic d={P.x} />
        </button>
      </div>
    ) : vs.s === 'error' ? (
      <div key="e" className="cbar fade" role="alert">
        <span className="note ell" style={{ padding: '0 8px', color: 'var(--tx)' }}>
          {vs.msg}
        </span>
        <button type="button" className="btn" onClick={startMic}>
          Retry
        </button>
        <button type="button" className="btn" onClick={demoMic}>
          Demo mic
        </button>
        <button
          type="button"
          className="btn bi"
          aria-label="Dismiss"
          onClick={() => dispatch({ t: 'idle' })}
        >
          <Ic d={P.x} />
        </button>
      </div>
    ) : (
      <div key="i" className="cbar fade">
        <button
          type="button"
          className="btn bi"
          aria-label="Attach files"
          onClick={() => fi.current?.click()}
        >
          <Ic d={P.plus} />
        </button>
        <input
          ref={fi}
          type="file"
          multiple
          hidden
          onChange={(e) => {
            addFiles(Array.from(e.target.files || []));
            e.target.value = '';
          }}
        />
        <Pop
          cls="btn"
          aria="Model"
          w={260}
          label={
            <>
              <span className="t">{MODELS[model]!.n}</span>
              <span className="cchev">
                <Ic d={P.chev} s={12} />
              </span>
            </>
          }
        >
          {(close) =>
            MODELS.map((m, i) => (
              <button
                key={m.n}
                type="button"
                data-row
                className="row"
                tabIndex={-1}
                aria-disabled={m.paid}
                onClick={() => {
                  if (!m.paid) {
                    setModel(i);
                    close();
                  }
                }}
              >
                <span className="ell">
                  <span>{m.n}</span>
                  <br />
                  <span className="note">{m.d}</span>
                </span>
                {m.paid ? <span className="badge">Paid</span> : i === model && <Ic d={P.check} />}
              </button>
            ))
          }
        </Pop>
        <Pop cls="btn" aria="Effort" w={280} label={ml}>
          {() => <EffortSlider v={lvl} set={setLvl} theme={theme} ramp={trackRamp} />}
        </Pop>
        <span className="grow" />
        <button
          type="button"
          className="btn bi"
          aria-label="Voice input"
          aria-busy={vs.s === 'asking'}
          onClick={startMic}
        >
          <Ic d={P.mic} />
        </button>
        <button
          type="button"
          className="btn bi csend"
          aria-label={sendLabel}
          title={sendLabel}
          disabled={!stopMode && empty}
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => (stopMode ? onToggleAgent?.() : send(true))}
        >
          {stopMode ? (
            <span key="s" className="clip fade">
              <span className="ar">
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  {agentOn ? (
                    <rect x="4" y="4" width="8" height="8" rx="1.5" fill="currentColor" />
                  ) : (
                    <path
                      d="M5.5 3.8v8.4L12.3 8z"
                      fill="currentColor"
                      stroke="currentColor"
                      strokeWidth="1"
                      strokeLinejoin="round"
                    />
                  )}
                </svg>
              </span>
            </span>
          ) : (
            <span key="a" className="clip">
              <span ref={a1} className="ar">
                <Ic d={P.arrow} />
              </span>
              <span ref={a2} className="ar b">
                <Ic d={P.arrow} />
              </span>
            </span>
          )}
        </button>
      </div>
    );

  return (
    <div className="fb-cmp" data-fb-theme={theme} style={vars}>
      <style>{STYLES}</style>
      <div className="dock">
      <div className="pillrow">
        <Pop
          cls="btn pill"
          aria="Project"
          w={280}
          align="c"
          label={
            <>
              <span className="t" style={{ maxWidth: 180 }}>
                {proj}
              </span>
              <span className="cchev">
                <Ic d={P.chev} s={12} />
              </span>
            </>
          }
        >
          {(close) => <ProjectsMenu cur={proj} set={setProj} close={close} />}
        </Pop>
      </div>

      <div
        className="comp"
        data-incog={incognito || undefined}
        data-drop={drop || undefined}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes('Files')) {
            e.preventDefault();
            setDrop(true);
          }
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setDrop(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDrop(false);
          addFiles(Array.from(e.dataTransfer.files));
        }}
      >
        {drop && (
          <div className="dropv" aria-hidden="true">
            <Ic d={P.plus} s={16} />
            Drop to attach
          </div>
        )}
        <QueueList
          items={queue}
          setItems={setQueue}
          onDrag={setQd}
          toComposer={() => ta.current?.focus()}
          onSend={(t, r) => onSubmit(t, r)}
          onEdit={(t) => {
            const e = ta.current;
            if (!e) return;
            setText(e.value ? `${e.value}\n${t}` : t);
          }}
        />
        <span className="itag" data-on={incognito || undefined} aria-hidden={!incognito}>
          <Ic
            d="M3 13V7a5 5 0 0 1 10 0v6l-1.7-1.3L9.7 13 8 11.7 6.3 13l-1.6-1.3zM6.5 7h.01M9.5 7h.01"
            s={13}
          />
          Incognito
        </span>
        <div className="fbox" data-open={files.some((x) => !x.out) || undefined}>
          <div className="fin">
            {files.length > 0 && (
              <div ref={chipsRef} className="chips" role="list" aria-label="Attachments">
                {files.map((a) => {
                  const c = catOf(a.file);
                  const e = extOf(a.file);
                  return (
                    <span
                      key={a.id}
                      role="listitem"
                      className={`att${a.out ? ' out' : ''}`}
                      style={{ '--c': CATS[c]![theme === 'dark' ? 0 : 1] } as React.CSSProperties}
                    >
                      <span className="ai">
                        {a.url ? <img src={a.url} alt="" /> : <Ic d={GLY[c]!} s={20} />}
                      </span>
                      <span className="ab">
                        <span className="an" title={a.file.name}>
                          {a.file.name}
                        </span>
                        <span className="am">
                          {(e || 'file').toUpperCase()} · {fmtBytes(a.file.size)}
                        </span>
                      </span>
                      <button
                        type="button"
                        className="ax"
                        data-ax={a.id}
                        aria-label={`Remove ${a.file.name}`}
                        onClick={() => rmFile(a)}
                      >
                        <Ic d={P.x} s={12} />
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        <div className="twrap" ref={wrap}>
          <textarea
            ref={ta}
            rows={1}
            aria-label="Message"
            placeholder={
              busy
                ? 'Queue a follow-up…'
                : agentFin
                  ? 'Ask a follow-up…'
                  : 'Ask me... Use / for commands'
            }
            onInput={sync}
            onPaste={(e) => {
              const f = Array.from(e.clipboardData.files);
              if (f.length) {
                e.preventDefault();
                addFiles(f);
              }
            }}
            onKeyDown={(e) => {
              if (
                e.key === 'Enter' &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing &&
                e.keyCode !== 229
              ) {
                e.preventDefault();
                send(false);
              }
            }}
          />
        </div>
        {bar}
      </div>
      </div>
    </div>
  );
});

export default FreebuffComposer;
