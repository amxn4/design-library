"use client";

/**
 * Burn Away
 *
 * Two real HTML pages, an editorial article and a product landing page, drawn into WebGL with Chrome's
 * HTML-in-Canvas API. A click sets the top page alight: the paper toasts, chars and burns open in a ragged
 * glowing ring, with flames, embers, flakes and smoke, and the page underneath is already there, live.
 * The landing page is a working page: its counters tick, its email field takes real typing, and its button
 * burns it back to the article.
 *
 * Usage
 *   <section style={{ position: "relative", height: "80vh" }}>
 *     <BurnAway productName="Afterglow" headline="Leave a mark on" headlineAccent="every click." />
 *   </section>
 *
 * Fills its positioned parent and scales the two 1040×580 pages to fit. Idle, it plays the burn on its own
 * (click, burn, type, click, burn back) and loops; a visitor's click or key takes over, and the loop comes
 * back after 6 s idle. It pauses off screen and in hidden tabs; prefers-reduced-motion gets a still frame
 * and instant page swaps.
 *
 * Browser support
 *   The WebGL burn needs Chrome 157+ (HTML-in-Canvas: <canvas layoutsubtree> + texElementSubImage2D).
 *   Safari, Firefox and older Chrome get the same two pages as plain HTML with a crossfade and a small note.
 *
 * Theming
 *   The stage, its vignette and shadow, the fire glow on the stage, the badge and the fallback chrome follow
 *   your shadcn theme: light by default (a soft stone stage with real paper shadows), dark under a `.dark`
 *   ancestor (a warm near-black stage). It reads the Tailwind v4 variables --color-background, --color-muted,
 *   --color-card, --color-border, --color-foreground and --color-muted-foreground, with fallbacks, and re-reads
 *   them when the theme changes. The two pages keep their own designs in both themes. Pass theme="light" or
 *   theme="dark" to fix it.
 *
 * No dependencies besides React.
 */

import * as React from "react";

export interface BurnAwayProps {
  /** Playback speed of the burn and the idle loop (0.5 to 2). */
  speed?: number;
  /** Brightness of the fire: rim glow, flames, embers (0.3 to 1.6). */
  intensity?: number;
  /** Play the click-burn-type-burn loop on its own while nobody is interacting. */
  autoplay?: boolean;
  /** The small "Two real HTML pages" pill under the pages. */
  badge?: boolean;
  /** "auto" follows the `.dark` class like shadcn; "light" or "dark" fixes the stage. */
  theme?: "auto" | "light" | "dark";
  /** Brand on the landing page. */
  productName?: string;
  /** Magazine on the article page, set after "The". */
  magazine?: string;
  /** Small red line above the article headline. */
  kicker?: React.ReactNode;
  /** Article headline. Wrap a word in <em> to set it in red. */
  articleTitle?: React.ReactNode;
  /** Article standfirst under the headline. */
  articleStandfirst?: React.ReactNode;
  /** Byline row under the standfirst. */
  byline?: React.ReactNode;
  /** Article body; its first letter becomes the drop cap. */
  articleBody?: string;
  /** Pull quote beside the article. */
  pullQuote?: React.ReactNode;
  /** Landing-page headline, then its highlighted second half. */
  headline?: React.ReactNode;
  /** Highlighted (lime) second half of the landing-page headline. */
  headlineAccent?: React.ReactNode;
  /** Landing-page line under the headline. Defaults to a line about `productName`. */
  tagline?: React.ReactNode;
  /** Placeholder of the email field. */
  emailPlaceholder?: string;
  /** What the idle loop types into the email field. */
  email?: string;
  /** Label of the landing-page button. */
  ctaLabel?: string;
  /** Label the button shows once pressed. */
  ctaDoneLabel?: string;
  /** Small print under the email field. */
  finePrint?: React.ReactNode;
  /** Extra class on the root. */
  className?: string;
  /** Extra style on the root (it is absolutely positioned to fill its parent). */
  style?: React.CSSProperties;
}

const PW = 1040
const PH = 580
const NBARS = 22

// Stage palettes as CSS custom properties (--ba-*). Values that read a shadcn token keep a fallback, so the
// stage also works without a theme. A fixed theme ("light" / "dark") uses only the fallbacks.
// bg0 / bg1: stage centre / edge (the WebGL stage reads them as uniforms). sh: page shadow strength. light: 1 / 0.
const LIGHT: Record<string, string> = {
  bg0: "color-mix(in oklab, var(--color-muted, #f4f4f5) 50%, #ece9e3)",
  bg1: "color-mix(in oklab, var(--color-muted, #f4f4f5) 25%, #d2ccc2)",
  sh: ".27",
  light: "1",
  pshadow: "0 1px 2px #3b2a1a24,0 26px 60px -14px #3b2a1a59,0 0 0 1px #3b2a1a1a",
  rip: "0 0 0 3px #fff,0 0 0 4.5px #1c181338,0 0 24px #ff7a2e",
  tagbg: "color-mix(in oklab, var(--color-card, #ffffff) 78%, transparent)",
  tagline: "color-mix(in oklab, var(--color-border, #e4e4e7) 90%, #5b4630)",
  tagsh: "0 6px 18px -8px #3b2a1a40",
  tagfg: "var(--color-muted-foreground, #6f6458)",
  tagb: "var(--color-foreground, #1c1813)",
  dot: "#f0621f",
};
const DARK: Record<string, string> = {
  bg0: "color-mix(in oklab, var(--color-background, #0a0a0a) 40%, #2a1912)",
  bg1: "color-mix(in oklab, var(--color-background, #0a0a0a) 35%, #030202)",
  sh: ".72",
  light: "0",
  pshadow: "0 30px 70px #000a,0 0 0 1px #ffffff10",
  rip: "0 0 0 3px #fff,0 0 24px #ffb45a",
  tagbg: "#ffffff12",
  tagline: "#ffffff26",
  tagsh: "0 0 0 0 transparent",
  tagfg: "color-mix(in oklab, var(--color-muted-foreground, #a1a1aa) 50%, #efe6dc)",
  tagb: "#ffffff",
  dot: "#ff8a3d",
};
const decl = (p: Record<string, string>, fixed: boolean) =>
  Object.keys(p)
    .map((k) => `--ba-${k}:${fixed ? p[k].replace(/var\(--[a-z-]+, (#[0-9A-Fa-f]+)\)/g, "$1") : p[k]}`)
    .join(";");
function themeCss() {
  return `.ba-root{${decl(LIGHT, false)}}
:where(.dark) .ba-root,.ba-root:where(.dark){${decl(DARK, false)}}
.ba-root[data-ba-theme="light"]{${decl(LIGHT, true)}}
.ba-root[data-ba-theme="dark"]{${decl(DARK, true)}}`;
}

const CSS = `
.ba-root{position:absolute;inset:0;overflow:hidden;background:radial-gradient(120% 95% at 50% 45%,var(--ba-bg0) 0%,var(--ba-bg1) 100%);background-color:var(--ba-bg1);font-family:Inter,system-ui,sans-serif;container-type:size;touch-action:manipulation;-webkit-user-select:none;user-select:none}
.ba-root .ba-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
.ba-root .ba-fit{position:absolute;left:0;top:0;width:${PW}px;height:${PH}px;transform-origin:0 0;border-radius:14px;box-shadow:var(--ba-pshadow)}
.ba-root .ba-page{position:absolute;left:0;top:0;width:${PW}px;height:${PH}px;box-sizing:border-box;overflow:hidden;border-radius:14px;pointer-events:none;text-align:left}
.ba-root .ba-fit .ba-pa{transition:opacity .7s ease}
.ba-root .ba-pa{background:#f4ede1;color:#1c1813;font-family:Fraunces,Georgia,serif;padding:0 36px}
.ba-root .ba-pa .ba-mast{height:54px;display:flex;align-items:center;justify-content:space-between;border-bottom:1.5px solid #1c1813;font:500 12px/1 Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase}
.ba-root .ba-pa .ba-logo{font:400 30px/1 "Instrument Serif",serif;letter-spacing:-.01em;text-transform:none}
.ba-root .ba-pa .ba-logo i{color:#d4432a}
.ba-root .ba-pa nav{display:flex;gap:26px;opacity:.8}
.ba-root .ba-pa .ba-iss{opacity:.65}
.ba-root .ba-pa main{display:flex;gap:40px;padding-top:26px}
.ba-root .ba-pa .ba-lede{width:566px;flex:none}
.ba-root .ba-pa .ba-kick{font:600 11.5px/1 Inter,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#d4432a}
.ba-root .ba-pa h1{margin:12px 0 12px;font:400 66px/.94 "Instrument Serif",serif;letter-spacing:-.018em}
.ba-root .ba-pa h1 em{color:#d4432a}
.ba-root .ba-pa .ba-stand{margin:0 0 14px;font:italic 400 18.5px/1.38 Fraunces,serif;color:#3a3229}
.ba-root .ba-pa .ba-by{font:500 12.5px/1 Inter,sans-serif;color:#5d5246;padding:11px 0;border-top:1px solid #1c181330;border-bottom:1px solid #1c181330}
.ba-root .ba-pa .ba-by b{color:#1c1813;font-weight:700}
.ba-root .ba-pa .ba-body{margin-top:14px;font:400 14.6px/1.6 Fraunces,serif;color:#2a241d;columns:2;column-gap:26px}
.ba-root .ba-pa .ba-body p{margin:0}
.ba-root .ba-pa .ba-dc{float:left;font:400 66px/.8 "Instrument Serif",serif;color:#d4432a;margin:6px 8px 0 0}
.ba-root .ba-pa aside{flex:1;display:flex;flex-direction:column}
.ba-root .ba-pa figure{margin:0;height:262px;border-radius:6px;overflow:hidden}
.ba-root .ba-pa figure svg{display:block}
.ba-root .ba-pa figcaption{font:500 11px/1.3 Inter,sans-serif;color:#6b5f52;margin-top:8px;letter-spacing:.02em}
.ba-root .ba-pa blockquote{margin:18px 0 0;padding-left:18px;border-left:3px solid #d4432a;font:italic 400 25px/1.18 "Instrument Serif",serif;color:#1c1813}
.ba-root .ba-pa blockquote small{display:block;margin-top:10px;font:600 11px/1 Inter,sans-serif;font-style:normal;letter-spacing:.16em;text-transform:uppercase;color:#8a7c6c}
.ba-root .ba-pb{color:#fff;padding:0 38px;font-family:Inter,sans-serif;background:radial-gradient(520px 420px at 92% 104%,#ff3d8bdd 0%,#ff3d8b00 70%),radial-gradient(600px 380px at 6% -10%,#00e0ff66 0%,#00e0ff00 70%),linear-gradient(135deg,#2a17d6 0%,#5b22ff 48%,#8f1fff 100%)}
.ba-root .ba-pb header{height:64px;display:flex;align-items:center;justify-content:space-between;font:500 14px Inter,sans-serif}
.ba-root .ba-pb .ba-logo{display:flex;align-items:center;gap:10px;font:800 21px Inter,sans-serif;letter-spacing:-.02em}
.ba-root .ba-pb .ba-logo i{width:22px;height:22px;border-radius:50%;background:conic-gradient(from 200deg,#d6ff3d,#ff3d8b,#00e0ff,#d6ff3d);box-shadow:0 0 18px #d6ff3d88}
.ba-root .ba-pb nav{display:flex;gap:28px;opacity:.85}
.ba-root .ba-pb .ba-sign{padding:9px 16px;border-radius:999px;box-shadow:inset 0 0 0 1.5px #ffffff70;font-weight:600}
.ba-root .ba-pb main{display:flex;gap:34px;padding-top:30px}
.ba-root .ba-pb .ba-hero{width:540px;flex:none}
.ba-root .ba-pb .ba-pill{display:inline-flex;gap:8px;align-items:center;padding:6px 12px 6px 6px;border-radius:999px;background:#ffffff1c;font:500 13px Inter,sans-serif}
.ba-root .ba-pb .ba-pill b{background:#d6ff3d;color:#1a0a4a;padding:4px 9px;border-radius:999px;font:800 11px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase}
.ba-root .ba-pb h1{margin:18px 0 14px;font:900 70px/.92 Inter,sans-serif;letter-spacing:-.045em}
.ba-root .ba-pb h1 span{color:#d6ff3d}
.ba-root .ba-pb .ba-sub{margin:0 0 22px;font:400 17.5px/1.45 Inter,sans-serif;opacity:.9;width:470px}
.ba-root .ba-pb form{display:flex;gap:10px;margin:0}
.ba-root .ba-pb input{flex:1;min-width:0;height:58px;border-radius:16px;border:0;padding:0 18px;font:500 18px Inter,sans-serif;color:#1a0a4a;background:#fff;outline:none;box-shadow:0 0 0 4px #ffffff30;caret-color:#5b22ff;-webkit-user-select:text;user-select:text}
.ba-root .ba-pb input::placeholder{color:#1a0a4a66}
.ba-root .ba-pb input:focus,.ba-root .ba-pb input.ba-f{box-shadow:0 0 0 4px #d6ff3d}
.ba-root .ba-pb button{height:58px;padding:0 22px;border:0;border-radius:16px;background:#d6ff3d;color:#1a0a4a;font:800 17px Inter,sans-serif;letter-spacing:-.01em;transition:none;white-space:nowrap;cursor:pointer}
.ba-root .ba-pb button.ba-hov{background:#ecff8a;box-shadow:0 10px 30px #d6ff3d80,0 0 0 3px #ffffff;transform:translateY(-2px)}
.ba-root .ba-pb button.ba-down{transform:translateY(1px) scale(.97);box-shadow:0 2px 8px #d6ff3d60}
.ba-root .ba-pb button.ba-ok{background:#fff;color:#2a17d6}
.ba-root .ba-pb .ba-note{margin-top:12px;font:500 13px Inter,sans-serif;opacity:.72}
.ba-root .ba-pb .ba-dash{flex:1;border-radius:22px;padding:22px 22px 20px;background:#0e0838d0;box-shadow:inset 0 0 0 1px #ffffff26,0 30px 60px #10063a80}
.ba-root .ba-pb .ba-row{display:flex;justify-content:space-between;align-items:center;font:500 13px Inter,sans-serif;opacity:.9}
.ba-root .ba-pb .ba-live{display:flex;gap:7px;align-items:center;color:#d6ff3d;font:700 12px "JetBrains Mono",monospace;letter-spacing:.08em}
.ba-root .ba-pb .ba-live i{width:8px;height:8px;border-radius:50%;background:#d6ff3d;box-shadow:0 0 10px #d6ff3d}
.ba-root .ba-pb .ba-big{margin:10px 0 2px;font:700 50px/1 "JetBrains Mono",monospace;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.ba-root .ba-pb .ba-delta{font:600 13px Inter,sans-serif;color:#7dffc4}
.ba-root .ba-pb .ba-bars{height:110px;display:flex;align-items:flex-end;gap:6px;margin:18px 0 16px;padding-bottom:1px;border-bottom:1px solid #ffffff25}
.ba-root .ba-pb .ba-bars i{flex:1;border-radius:5px 5px 2px 2px;background:linear-gradient(#ff3d8b,#8f1fff)}
.ba-root .ba-pb .ba-bars i:last-child{background:linear-gradient(#d6ff3d,#7dffc4)}
.ba-root .ba-pb .ba-stats{display:flex;justify-content:space-between}
.ba-root .ba-pb .ba-stats div{font:500 12px Inter,sans-serif;opacity:.75}
.ba-root .ba-pb .ba-stats b{display:block;font:700 22px "JetBrains Mono",monospace;opacity:1;color:#fff;margin-bottom:3px;font-variant-numeric:tabular-nums}
.ba-root .ba-pb footer{position:absolute;left:38px;right:38px;bottom:22px;display:flex;justify-content:space-between;align-items:center;font:700 15px Inter,sans-serif;letter-spacing:.02em;opacity:.6}
.ba-root .ba-pb footer span:first-child{font:500 12px Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;opacity:.9}
.ba-root .ba-cur{position:absolute;left:0;top:0;width:30px;height:30px;pointer-events:none;opacity:0;will-change:transform;transform-origin:5px 3px}
.ba-root .ba-rip{position:absolute;left:0;top:0;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;pointer-events:none;opacity:0;box-shadow:var(--ba-rip)}
.ba-root .ba-tag{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);display:flex;gap:8px;align-items:center;max-width:calc(100% - 24px);box-sizing:border-box;padding:7px 13px;border-radius:999px;background:var(--ba-tagbg);box-shadow:inset 0 0 0 1px var(--ba-tagline),var(--ba-tagsh);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:var(--ba-tagfg);font:500 12px/1.2 Inter,sans-serif;white-space:nowrap;pointer-events:none;overflow:hidden;text-overflow:ellipsis}
.ba-root .ba-tag b{color:var(--ba-tagb);font-weight:600}
.ba-root .ba-tag i{flex:none;width:7px;height:7px;border-radius:50%;background:var(--ba-dot);box-shadow:0 0 10px var(--ba-dot)}
.ba-root .ba-tag span{opacity:.75;overflow:hidden;text-overflow:ellipsis}
@container (max-width: 420px){.ba-root .ba-tag span:not(.ba-keep){display:none}}
@container (max-width: 620px){.ba-root .ba-tag span.ba-long{display:none}.ba-root .ba-tag{font-size:11px;padding:6px 11px;bottom:9px}}
.ba-root:focus-visible{outline:2px solid var(--ba-tagb);outline-offset:-3px}
.ba-root .ba-probe{display:none}
` + themeCss()

/* ---- noise shared by GLSL and JS (same integer hash, so embers are born exactly on the burning rim) ---- */
const NOISE = `
float ss(float a, float b, float x){ float t = clamp((x-a)/(b-a), 0., 1.); return t*t*(3.-2.*t); }
float hash(ivec2 i){ uvec2 v = uvec2(i)*1664525u + 1013904223u; v.x += v.y*1664525u; v.y += v.x*1664525u; v ^= v>>16u;
  v.x += v.y*1664525u; v.y += v.x*1664525u; v ^= v>>16u; return float(v.x)/4294967295.; }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f); ivec2 k = ivec2(i);
  return mix(mix(hash(k), hash(k+ivec2(1,0)), u.x), mix(hash(k+ivec2(0,1)), hash(k+ivec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float s = 0., a = .5, t = 0.; for (int i = 0; i < 5; i++){ s += a*vnoise(p); t += a; p = mat2(.8,.6,-.6,.8)*p*2.02 + 17.3; a *= .5; } return s/t; }
`
const HM = 1664525
const HA = 1013904223
function hash(x: number, y: number) {
  let vx = (Math.imul(x, HM) + HA) >>> 0
  let vy = (Math.imul(y, HM) + HA) >>> 0
  vx = (vx + Math.imul(vy, HM)) >>> 0
  vy = (vy + Math.imul(vx, HM)) >>> 0
  vx = (vx ^ (vx >>> 16)) >>> 0
  vy = (vy ^ (vy >>> 16)) >>> 0
  vx = (vx + Math.imul(vy, HM)) >>> 0
  vy = (vy + Math.imul(vx, HM)) >>> 0
  vx = (vx ^ (vx >>> 16)) >>> 0
  return vx / 4294967295
}
function vnoise(px: number, py: number) {
  const ix = Math.floor(px), iy = Math.floor(py), fx = px - ix, fy = py - iy
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy)
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1)
  return (a + (b - a) * ux) * (1 - uy) + (c + (d - c) * ux) * uy
}
function fbm(px: number, py: number) {
  let s = 0, a = 0.5, t = 0
  for (let i = 0; i < 5; i++) {
    s += a * vnoise(px, py)
    t += a
    const nx = (0.8 * px - 0.6 * py) * 2.02 + 17.3
    const ny = (0.6 * px + 0.8 * py) * 2.02 + 17.3
    px = nx
    py = ny
    a *= 0.5
  }
  return s / t
}
function burnN(px: number, py: number, seed: number) {
  const qx = px / 210 + seed, qy = py / 210 + seed
  const wx = fbm(qx * 1.6 + 3.1, qy * 1.6 + 3.1), wy = fbm(qx * 1.6 + 7.7, qy * 1.6 + 7.7)
  return (fbm(qx + wx * 1.3, qy + wy * 1.3) - 0.5) * 2
}

/* ---- burns: each one turns the top page into the bottom page ---- */
type Part = { ts: number; x: number; y: number; vx: number; vy: number; buoy: number; sw: number; w: number; ph: number; sz: number; life: number; seed: number; spin?: number; grow?: number; bx?: number; by?: number }
type Burn = { cx: number; cy: number; t0: number; dur: number; seed: number; rmax: number; top: 'A' | 'B'; bot: 'A' | 'B'; E: Part[]; F: Part[]; S: Part[] }

const ampOf = (R: number) => 14 + Math.min(Math.max(R, 0) * 0.42, 200)
function radiusAt(b: Burn, t: number) {
  const k = Math.min(1, Math.max(0, (t - b.t0) / b.dur))
  const e = k * k * (1.6 - 0.6 * k)
  return -38 + (b.rmax + 330) * e
}
const inPage = (x: number, y: number, m: number) => x > m && x < PW - m && y > m && y < PH - m

function makeBurn(cx: number, cy: number, t0: number, dur: number, seed: number, tEnd: number, top: 'A' | 'B'): Burn {
  let rmax = 0
  for (const [x, y] of [[0, 0], [PW, 0], [0, PH], [PW, PH]]) rmax = Math.max(rmax, Math.hypot(x - cx, y - cy))
  const b: Burn = { cx, cy, t0, dur, seed, rmax, top, bot: top === 'A' ? 'B' : 'A', E: [], F: [], S: [] }
  let s = Math.floor(seed * 1e5) + 11
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  const rimAt = (ts: number, th: number) => {
    const R = radiusAt(b, ts), amp = ampOf(R), dx = Math.cos(th), dy = Math.sin(th)
    let d = R
    for (let i = 0; i < 3; i++) d = R + burnN(cx + dx * d, cy + dy * d, seed) * amp * 1.6
    return [cx + dx * d, cy + dy * d]
  }
  const spawn = (n: number, list: Part[], ember: boolean, mk: (ts: number, x: number, y: number) => Part) => {
    for (let i = 0; i < n; i++) {
      const ts = t0 + 0.12 + (dur + 0.15) * Math.sqrt(rnd())
      const th = rnd() * 6.2832
      const p = rimAt(ts, th)
      if (!inPage(p[0], p[1], 3)) continue
      const o = mk(ts, p[0], p[1])
      o.life = Math.min(o.life, (ember ? tEnd : tEnd - 0.5) - ts)
      if (o.life > 0.2) list.push(o)
    }
  }
  spawn(Math.round(rmax * 1.5), b.E, true, (ts, x, y) => ({ ts, x, y, vx: (rnd() - 0.5) * 40, vy: 25 + rnd() * 70, buoy: 20 + rnd() * 50, sw: 10 + rnd() * 26, w: 2 + rnd() * 5, ph: rnd() * 6.3, sz: 9 + rnd() * 16, life: 0.7 + rnd() * rnd() * 2.6, seed: rnd() }))
  spawn(Math.round(rmax * 0.05), b.F, false, (ts, x, y) => ({ ts, x, y, vx: (rnd() - 0.5) * 30, vy: 20 + rnd() * 45, buoy: 12 + rnd() * 26, sw: 18 + rnd() * 30, w: 1.5 + rnd() * 3, ph: rnd() * 6.3, sz: 4 + rnd() * 7, life: 0.8 + rnd() * 1.3, spin: (rnd() - 0.5) * 9, seed: rnd() }))
  spawn(Math.round(rmax * 0.07), b.S, false, (ts, x, y) => ({ ts, x, y, vx: (rnd() - 0.5) * 14, vy: 22 + rnd() * 30, buoy: 6, sw: 16 + rnd() * 20, w: 0.6 + rnd() * 0.8, ph: rnd() * 6.3, sz: 50 + rnd() * 40, grow: 40 + rnd() * 40, life: 1.8 + rnd() * 1.4, seed: rnd() }))
  // ignition burst: sparks flung outward from the click
  for (let i = 0; i < 70; i++) {
    const th = rnd() * 6.2832, v = 90 + rnd() * 260
    b.E.push({ ts: t0 + 0.02 + rnd() * 0.12, x: cx, y: cy, bx: Math.cos(th) * v, by: Math.sin(th) * v * 0.8 - 60, vx: 0, vy: 30, buoy: 60, sw: 6, w: 4, ph: rnd() * 6, sz: 10 + rnd() * 14, life: 0.5 + rnd() * 0.9, seed: rnd() })
  }
  return b
}

/* ---- shaders ---- */
const FSQ = `#version 300 es
in vec2 aP; void main(){ gl_Position = vec4(aP, 0., 1.); }`
const FFS = `#version 300 es
precision highp float;
uniform vec2 uView; uniform float uDpr; uniform vec2 uOrg; uniform vec2 uPage; uniform float uSc; uniform vec2 uUV;
uniform sampler2D uTop, uBot; uniform int uMode; uniform vec2 uC; uniform float uR, uAmp, uSeed, uTime, uFire, uFlash;
uniform vec3 uBg0, uBg1; uniform float uShadow, uLight;
out vec4 o;
${NOISE}
float burnN(vec2 p){ vec2 q = p/210. + uSeed; vec2 w = vec2(fbm(q*1.6+3.1), fbm(q*1.6+7.7)); return (fbm(q + w*1.3) - .5)*2.; }
float burnF(vec2 p){ float fine = (vnoise(p/7.+uSeed*5.)-.5)*1. + (vnoise(p/19.+uSeed*2.)-.5)*1.6;
  return length(p-uC) - uR - burnN(p)*uAmp*1.6 + fine*(5. + uAmp*.06); }
float rbox(vec2 p, float r){ vec2 hs = uPage*.5; vec2 d = abs(p-hs) - hs + r; return length(max(d,0.)) + min(max(d.x,d.y),0.) - r; }
void main(){
  vec2 fc = vec2(gl_FragCoord.x, uView.y*uDpr - gl_FragCoord.y)/uDpr;
  vec2 p = (fc - uOrg)/uSc;
  vec2 sv = fc/uView;
  float fl = .78 + .22*vnoise(vec2(uTime*11., 2.3)) * (.6 + .4*vnoise(vec2(uTime*4.1, 9.)));
  vec3 bg = mix(uBg0, uBg1, ss(.15, 1.05, length((sv-vec2(.5,.45))*vec2(1.25,1.))));
  bg += (vnoise(fc*.9) - .5) * .022 * uLight;
  float sr = mix(34., 50., uLight);
  float boxS = rbox(p - vec2(0., mix(18., 30., uLight)), 14.);
  bg *= 1. - uShadow*exp(-max(boxS,0.)/sr)*ss(-40.,0.,-boxS+20.);
  float box = rbox(p, 14.);
  bg *= 1. - .16*uLight*exp(-max(box,0.)*uSc/1.6);
  float glow = .14*uFire*fl*exp(-max(box,0.)/110.);
  bg = mix(bg + vec3(1.,.38,.08)*glow, mix(bg, vec3(1.,.5,.2), clamp(glow*1.5, 0., .5)), uLight);
  vec3 col = bg;
  float aa = 1./(uSc*uDpr);
  float pm = ss(aa, -aa, box);
  vec3 add = vec3(0.);
  if (box < 50.) {
    vec2 uvp = p/uPage*uUV;
    vec3 pc;
    if (uMode == 0) pc = texture(uTop, uvp).rgb;
    else if (uMode == 2) pc = texture(uBot, uvp).rgb;
    else {
      float f = burnF(p);
      float heat = exp(-abs(f)/55.) * uFire;
      vec2 rise = vec2(0., uTime*2.8);
      vec2 off = (vec2(vnoise(p/46. + rise), vnoise(p/46. + rise + 5.2)) - .5) * 5. * heat;
      vec3 top = texture(uTop, (p+off)/uPage*uUV).rgb;
      vec3 bot = texture(uBot, (p+off*.6)/uPage*uUV).rgb;
      float cw = 18. + 34.*fbm(p/64. + uSeed*3.);
      float toast = ss(cw*5.5, cw*.8, f);
      top = mix(top, top*vec3(.95,.76,.5), toast*.8);
      float sc = ss(cw*1.25, cw*.2, f);
      vec3 charC = mix(vec3(.30,.15,.06), vec3(.03,.022,.02), ss(cw*.8, cw*.25, f));
      charC *= .8 + .4*vnoise(p/3.);
      top = mix(top, charC, sc);
      vec2 g = vec2(dFdx(f), -dFdy(f)); g /= max(length(g), 1e-4);
      float lip = ss(14., 2., f) * ss(-1., 2., f);
      top += vec3(.35,.25,.18) * lip * max(0., dot(g, normalize(vec2(.6,.8)))) * .35;
      top += vec3(1.,.40,.09) * .55 * exp(-max(f,0.)/13.) * fl * uFire;
      float rim = exp(-max(f,0.)/2.4) * ss(-2.2, .6, f);
      float coal = ss(.60, .86, vnoise(p/4.2 + uSeed*9.)) * ss(cw*.9, 1., f) * (.45 + .55*vnoise(p/10. + vec2(uTime*3.3, -uTime*2.)));
      float e = (rim*(1.3 + .7*vnoise(p/16. + uTime*5.)) + coal*1.1) * fl * uFire;
      vec3 emC = mix(vec3(.7,.07,.01), vec3(1.,.46,.07), clamp(e,0.,1.));
      emC = mix(emC, vec3(1.,.9,.66), clamp(e-1.,0.,1.));
      top += emC * e;
      float sf = burnF(p - vec2(6., 10.));
      bot *= 1. - .62*ss(-20., 6., sf);
      bot += vec3(1.,.38,.07) * .7 * exp(min(f,0.)/9.) * fl * uFire;
      float ash = ss(.55,.75, vnoise(p/2.6 + 3.)) * ss(-5., -1., f);
      bot = mix(bot, vec3(.42,.38,.35), ash*.5);
      pc = mix(bot, top, ss(-.8, .8, f));
      float flame = 0.;
      for (int k = 1; k <= 4; k++){
        vec2 s = p + vec2((vnoise(p/16. + vec2(0., uTime*3.5 + float(k)))-.5)*12., float(k)*7.5);
        float fk = burnF(s);
        flame += exp(-abs(fk-1.5)/3.5) * (1. - float(k)/5.) * step(rbox(s, 14.), 0.);
      }
      flame *= .35 + .9*vnoise(p/vec2(7.,16.) + vec2(0., uTime*6.));
      flame *= fl * uFire;
      add += vec3(1.,.5,.12)*flame*.55 + vec3(1.,.85,.5)*pow(flame, 2.5)*.5;
    }
    col = mix(bg, pc, pm) + add;
  }
  float dfl = length(p - uC);
  col += vec3(1.,.6,.25) * uFlash * (exp(-dfl/22.)*1.4 + exp(-dfl/90.)*.35);
  o = vec4(col, 1.);
}`
const PVS = `#version 300 es
in vec2 aQ; in vec4 aA; in vec4 aB;
uniform vec2 uView, uOrg; uniform float uSc;
out vec2 vQ; out vec4 vB; out float vAl;
void main(){ float c = cos(aB.y), s = sin(aB.y); vec2 q = mat2(c,s,-s,c)*aQ;
  vec2 sp = uOrg + (aA.xy + q*aA.z*.5)*uSc; gl_Position = vec4(sp.x/uView.x*2.-1., 1.-sp.y/uView.y*2., 0., 1.);
  vQ = aQ; vB = aB; vAl = aA.w; }`
const PFS = `#version 300 es
precision highp float; uniform int uKind; uniform float uTime, uLight; in vec2 vQ; in vec4 vB; in float vAl; out vec4 o;
${NOISE}
vec3 heatC(float h){ return h > .5 ? mix(vec3(1.,.42,.06), vec3(1.,.93,.7), (h-.5)*2.) : mix(vec3(.55,.05,.01), vec3(1.,.42,.06), h*2.); }
void main(){
  float r = length(vQ);
  if (uKind == 0) {
    float h = vB.x; float core = exp(-r*r*30.), halo = exp(-r*r*6.)*.5;
    vec3 c = (heatC(h*.85)*core*1.5 + vec3(1.,.32,.05)*halo*(.3+h)) * vAl;
    // light stage: deeper sparks blended over (premultiplied), so they read on pale paper as well as on the pages
    vec3 cl = c * vec3(1., .74, .5);
    float al = clamp(max(cl.r, max(cl.g, cl.b)), 0., 1.);
    o = mix(vec4(c, 1.), vec4(min(cl, vec3(al)), al*.9), uLight);
  } else if (uKind == 1) {
    float n = vnoise(vQ*2.2 + vB.z*40.);
    float a = ss(.95, .7, r + (n-.5)*.7);
    float h = vB.x;
    vec3 c = mix(vec3(.04,.03,.03), vec3(.13,.09,.07), n);
    float edge = ss(.45, .85, r + (n-.5)*.7) * a;
    c += heatC(h) * edge * h * 1.6;
    o = vec4(c, a * vAl);
  } else {
    float d = fbm(vQ*1.3 + vB.z*31. + vec2(0., -uTime*.25));
    float a = ss(1., .15, r) * ss(.35, .75, d);
    o = vec4(mix(vec3(.36,.32,.29), vec3(.30,.27,.25), uLight) * (.75 + .5*d), a * vAl * (1. + .35*uLight));
  }
}`

/* ---- the idle script (seconds into one 12 s loop; the clip's timeline) ---- */
const LOOP = 12
const IGN: [number, number] = [282, 452]
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const lerp = (a: number, b: number, k: number) => a + (b - a) * k
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

type Rect = { x: number; y: number; w: number; h: number }
/** Element's box in its page's coordinates (layout px, immune to CSS scaling of the preview). */
function boxIn(el: HTMLElement, page: HTMLElement): Rect {
  let x = 0, y = 0
  let n: HTMLElement | null = el
  while (n && n !== page) {
    x += n.offsetLeft
    y += n.offsetTop
    n = n.offsetParent as HTMLElement | null
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight }
}
const inRect = (x: number, y: number, r: Rect) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h

const ARTICLE_BODY =
  "There is a moment, just after you click, when a page is neither here nor there. Most of the web treats it as dead air: a flash of white, a spinner, a jolt. Print never had that problem. A page turned, and the next one was already waiting underneath, warm from the press. We built faster networks and forgot the part where leaving is part of the story. A good transition is not decoration. It is the hand that carries you from one thought to the next.";

export default function BurnAway({
  speed = 1,
  intensity = 1,
  autoplay = true,
  badge = true,
  theme = "auto",
  productName = "Afterglow",
  magazine = "Margin",
  kicker = "Essay · On craft",
  articleTitle = (<>Every page deserves a <em>better</em> ending.</>),
  articleStandfirst = "On the small, invisible moments between one screen and the next, and why the best of them still feel like turning paper.",
  byline = (<>Words by <b>Iris Okafor</b> &nbsp;·&nbsp; Illustration by Teo Brandt &nbsp;·&nbsp; 12 min read</>),
  articleBody = ARTICLE_BODY,
  pullQuote = "“The transition is the part of the story nobody notices, until it is gone.”",
  headline = "Leave a mark on",
  headlineAccent = "every click.",
  tagline,
  emailPlaceholder = "you@studio.com",
  email = "maya@northfield.studio",
  ctaLabel = "Get early access →",
  ctaDoneLabel = "You’re in ✓",
  finePrint = "Free for 14 days · No card needed · Cancel anytime",
  className,
  style,
}: BurnAwayProps) {
  const rootRef = React.useRef(null as HTMLDivElement | null);
  const canvasRef = React.useRef(null as HTMLCanvasElement | null);
  const fitRef = React.useRef(null as HTMLDivElement | null);
  const paRef = React.useRef(null as HTMLDivElement | null);
  const pbRef = React.useRef(null as HTMLDivElement | null);
  const curRef = React.useRef(null as SVGSVGElement | null);
  const ripRef = React.useRef(null as HTMLDivElement | null);
  const probeRef = React.useRef(null as HTMLSpanElement | null);
  const actRef = React.useRef(null as { press: () => void } | null);
  const props = React.useRef({ speed, intensity, autoplay, email, ctaLabel, ctaDoneLabel });
  React.useEffect(() => {
    props.current = { speed, intensity, autoplay, email, ctaLabel, ctaDoneLabel };
  });
  const [mode, setMode] = React.useState("gl" as "gl" | "fallback");
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");

  React.useEffect(() => {
    const root = rootRef.current, PA = paRef.current, PB = pbRef.current, cur = curRef.current, rip = ripRef.current, probe = probeRef.current
    if (!root || !PA || !PB || !cur || !rip || !probe) return
    const cv = mode === 'gl' ? canvasRef.current : null
    const fit = mode === 'fallback' ? fitRef.current : null
    let gl: WebGL2RenderingContext | null = null
    if (mode === 'gl') {
      gl = cv ? (cv.getContext('webgl2', { alpha: false, antialias: false, premultipliedAlpha: false }) as WebGL2RenderingContext | null) : null
      if (!gl || !(gl as unknown as { texElementSubImage2D?: unknown }).texElementSubImage2D) {
        let live = true
        queueMicrotask(() => { if (live) setMode('fallback') })
        return () => { live = false }
      }
    }

    /* ---- stage colours from the theme (CSS variables → uniforms), re-read when the theme changes ---- */
    let bg0 = [0.085, 0.06, 0.05], bg1 = [0.012, 0.01, 0.01], shadow = 0.72, light = 0, sig = ''
    const pc = document.createElement('canvas')
    pc.width = pc.height = 1
    const px = pc.getContext('2d', { willReadFrequently: true })
    const rgbOf = (k: string, d: number[]) => {
      probe.style.color = `var(--ba-${k})`
      const c = getComputedStyle(probe).color
      if (!px || !c) return d
      px.clearRect(0, 0, 1, 1)
      px.fillStyle = '#000'
      px.fillStyle = c
      px.fillRect(0, 0, 1, 1)
      const v = px.getImageData(0, 0, 1, 1).data
      return [v[0] / 255, v[1] / 255, v[2] / 255]
    }
    const readStage = () => {
      const cs = getComputedStyle(root)
      const s = ['bg0', 'bg1', 'sh', 'light'].map((k) => cs.getPropertyValue('--ba-' + k)).join('|')
      if (s === sig) return false
      sig = s
      bg0 = rgbOf('bg0', bg0)
      bg1 = rgbOf('bg1', bg1)
      const sh = parseFloat(cs.getPropertyValue('--ba-sh'))
      shadow = Number.isFinite(sh) ? sh : 0.72
      light = parseFloat(cs.getPropertyValue('--ba-light')) > 0.5 ? 1 : 0
      return true
    }
    let frames = 0
    const em = PB.querySelector('input') as HTMLInputElement
    const go = PB.querySelector('button') as HTMLButtonElement
    const barEls = Array.from(PB.querySelectorAll('.ba-bars i')) as HTMLElement[]
    const ctr = PB.querySelector('.ba-ctr') as HTMLElement
    const fpsEl = PB.querySelector('.ba-fps') as HTMLElement
    const msEl = PB.querySelector('.ba-ms') as HTMLElement
    const sitesEl = PB.querySelector('.ba-sites') as HTMLElement
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const DPR = Math.min(devicePixelRatio || 1, 2)

    let W = 0, H = 0, SC = 1, OX = 0, OY = 0, BK = 1
    let uvx = 1, uvy = 1, kx = 1, ky = 1
    let T = 0 // scene clock, seconds (scaled by speed)
    let wall = 0 // unscaled clock for the live counters
    let raf = 0, visible = true, last = performance.now()
    let showing: 'A' | 'B' = 'A'
    let burns: Burn[] = []
    let ap = false // idle script running
    let apStart = 0
    let lastInput = -1e9
    let focusAt = -1
    let goR: Rect = { x: 0, y: 0, w: 0, h: 0 }
    let emR: Rect = { x: 0, y: 0, w: 0, h: 0 }

    const measure = () => {
      goR = boxIn(go, PB)
      emR = boxIn(em, PB)
    }
    const resize = () => {
      W = root.offsetWidth
      H = root.offsetHeight
      const m = Math.max(8, Math.min(40, Math.min(W, H) * 0.045))
      const res = badge || mode === 'fallback' ? (W < 620 ? 40 : 48) : 0
      SC = Math.max(0.05, Math.min(1.25, (W - 2 * m) / PW, (H - 2 * m - res) / PH))
      OX = (W - PW * SC) / 2
      OY = Math.max(m, (H - res - PH * SC) / 2)
      if (cv && gl) {
        // backing scale: device pixels, more when the pages are scaled up, so the drawn HTML stays sharp
        BK = Math.min(2.5, DPR * Math.max(1, SC))
        cv.width = Math.max(1, Math.round(W * BK))
        cv.height = Math.max(1, Math.round(H * BK))
        gl.viewport(0, 0, cv.width, cv.height)
        const cs = getComputedStyle(cv)
        kx = cv.width / Math.max(1, parseFloat(cs.width) || W)
        ky = cv.height / Math.max(1, parseFloat(cs.height) || H)
      }
      if (fit) fit.style.transform = `translate(${OX}px,${OY}px) scale(${SC})`
      cur.style.width = cur.style.height = Math.round(30 * Math.max(0.6, Math.min(1, SC * 1.4))) + 'px'
    }

    /* ---- page B is alive: counters, bars ---- */
    const liveB = (t: number) => {
      ctr.textContent = Math.floor(1284093 + t * 1873 + Math.sin(t * 3) * 40).toLocaleString('en-US')
      sitesEl.textContent = Math.floor(8412 + t * 1.6).toLocaleString('en-US')
      fpsEl.textContent = String(118 + Math.round(2 * Math.sin(t * 5.3)))
      msEl.textContent = (0.42 + 0.03 * Math.sin(t * 7.1)).toFixed(2)
      for (let i = 0; i < barEls.length; i++) {
        const base = 0.32 + 0.5 * (0.5 + 0.5 * Math.sin(i * 0.9 + 1.3)) * (0.55 + (i / barEls.length) * 0.45)
        const h = i === barEls.length - 1 ? 0.45 + 0.5 * ((t * 0.35) % 1) : base + 0.08 * Math.sin(t * 2.4 + i * 0.7)
        barEls[i].style.height = Math.round(Math.min(1, h) * 108) + 'px'
      }
    }

    const setOk = (v: boolean) => {
      if (go.classList.contains('ba-ok') === v) return
      go.classList.toggle('ba-ok', v)
      go.textContent = v ? props.current.ctaDoneLabel : props.current.ctaLabel
    }
    const resetB = () => {
      em.value = ''
      setOk(false)
      go.classList.remove('ba-hov', 'ba-down')
    }
    const front = (): 'A' | 'B' => (burns.length ? burns[burns.length - 1].bot : showing)
    const busy = () => {
      const b = burns[burns.length - 1]
      return !!b && T < b.t0 + b.dur + 0.4
    }
    const prune = () => {
      showing = front()
      burns = burns.filter((b) => b.t0 <= T && T < b.t0 + b.dur + 6)
    }

    /* ---- the idle script ---- */
    const hideCursor = () => {
      cur.style.opacity = '0'
      rip.style.opacity = '0'
    }
    const startAuto = (k0: number) => {
      prune()
      ap = true
      apStart = T - k0
      measure()
      if (k0 < 0.8) {
        showing = 'A'
        resetB()
        burns.push(makeBurn(IGN[0], IGN[1], apStart + 0.8, 4.5, 0.37, 1e9, 'A'))
      } else {
        showing = 'B'
      }
      const bx = goR.x + goR.w / 2 - 30, by = goR.y + goR.h / 2
      burns.push(makeBurn(bx, by, apStart + 7.6, 3.0, 1.91, apStart + 11.88, 'B'))
    }
    const stopAuto = () => {
      if (!ap) return
      ap = false
      burns = burns.filter((b) => b.t0 <= T)
      // a burn already under way keeps going; if it is opening onto the landing page, the visitor gets its field
      const b = burns[burns.length - 1]
      if (b && b.bot === 'B' && T < b.t0 + b.dur + 0.4) focusAt = Math.max(T + 0.01, b.t0 + b.dur * 0.75)
      hideCursor()
      go.classList.remove('ba-hov', 'ba-down')
      em.classList.remove('ba-f')
    }
    const P2S = (x: number, y: number): [number, number] => [OX + x * SC, OY + y * SC]
    const cursorAt = (x: number, y: number, op: number, press: boolean) => {
      const s = P2S(x, y)
      cur.style.opacity = String(op)
      cur.style.transform = `translate(${s[0] - 5}px,${s[1] - 3}px) scale(${press ? 0.86 : 1})`
    }
    const ripple = (x: number, y: number, k: number) => {
      const s = P2S(x, y)
      rip.style.left = s[0] + 'px'
      rip.style.top = s[1] + 'px'
      rip.style.opacity = String(k <= 0 || k >= 1 ? 0 : (1 - k) * 0.9)
      rip.style.transform = `scale(${(0.2 + k * 1.4) * Math.max(0.5, Math.min(1, SC * 1.4))})`
    }
    const script = (k: number) => {
      const bx = goR.x + goR.w / 2, by = goR.y + goR.h / 2
      if (k < 1.9) {
        const e = ease(clamp01((k - 0.15) / 0.62))
        cursorAt(lerp(700, IGN[0], e), lerp(560, IGN[1], e), k < 1.3 ? 1 : Math.max(0, 1 - (k - 1.3) / 0.4), k > 0.74 && k < 0.9)
        ripple(IGN[0], IGN[1], (k - 0.8) / 0.5)
      } else if (k > 6.45 && k < 8.6) {
        const e = ease(clamp01((k - 6.5) / 0.65))
        cursorAt(lerp(bx + 160, bx - 30, e), lerp(by + 170, by + 4, e), k < 6.5 ? 0 : k < 8.0 ? 1 : Math.max(0, 1 - (k - 8.0) / 0.4), k > 7.42 && k < 7.6)
        ripple(bx - 30, by, (k - 7.6) / 0.5)
      } else hideCursor()
      go.classList.toggle('ba-hov', k > 7.05 && k < 7.42)
      go.classList.toggle('ba-down', k >= 7.42 && k < 7.58)
      setOk(k >= 7.58)
      em.classList.toggle('ba-f', k >= 5.0 && k < 7.6)
      const text = props.current.email
      if (k >= 5.45) em.value = text.slice(0, Math.min(text.length, Math.floor((k - 5.45) * 15) + 1))
      else if (k < 5.0) em.value = ''
    }

    /* ---- live: click to burn ---- */
    const ignite = (x: number, y: number) => {
      prune()
      const from = showing
      if (from === 'A') resetB()
      if (reduced) {
        showing = from === 'A' ? 'B' : 'A'
        burns = []
        if (showing === 'B') em.focus({ preventScroll: true })
        frame()
        return
      }
      const b = makeBurn(x, y, T, 3.2 + Math.random() * 0.8, Math.random() * 9, 1e9, from)
      burns.push(b)
      focusAt = from === 'A' ? T + b.dur * 0.75 : -1
      if (from === 'B' && document.activeElement === em) em.blur()
    }
    const press = () => {
      if (busy() || front() !== 'B') return
      takeOver()
      setOk(true)
      go.classList.add('ba-down')
      setTimeout(() => go.classList.remove('ba-down'), 160)
      ignite(goR.x + goR.w / 2 - 30, goR.y + goR.h / 2)
    }
    actRef.current = { press }
    const takeOver = () => {
      lastInput = performance.now()
      stopAuto()
      start()
    }
    const toPage = (e: PointerEvent): [number, number] => {
      const r = root.getBoundingClientRect()
      const kx = r.width ? root.offsetWidth / r.width : 1, ky = r.height ? root.offsetHeight / r.height : 1
      return [((e.clientX - r.left) * kx - OX) / SC, ((e.clientY - r.top) * ky - OY) / SC]
    }
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return
      takeOver()
      const p = toPage(e)
      if (!inPage(p[0], p[1], 0) || busy()) return
      measure()
      if (front() === 'B') {
        if (inRect(p[0], p[1], emR)) {
          e.preventDefault()
          em.focus({ preventScroll: true })
          return
        }
        if (inRect(p[0], p[1], goR)) {
          e.preventDefault()
          press()
          return
        }
      }
      e.preventDefault()
      ignite(p[0], p[1])
    }
    const onMove = (e: PointerEvent) => {
      if (ap) return
      const p = toPage(e)
      const on = inPage(p[0], p[1], 0)
      const b = front() === 'B' && !busy()
      const overBtn = b && inRect(p[0], p[1], goR)
      const overEm = b && inRect(p[0], p[1], emR)
      go.classList.toggle('ba-hov', overBtn)
      root.style.cursor = overEm ? 'text' : on && !busy() ? 'pointer' : ''
      lastInput = performance.now()
    }
    const onLeave = () => go.classList.remove('ba-hov')
    const onKey = (e: KeyboardEvent) => {
      if (e.target === em && e.key === 'Enter') {
        e.preventDefault()
        press()
        return
      }
      takeOver()
    }
    const onFocusIn = () => takeOver()

    /* ---- WebGL ---- */
    type Tex = { t: WebGLTexture; w: number; h: number }
    let TA: Tex | null = null, TB: Tex | null = null, hasTex = false
    let PF: WebGLProgram | null = null, PP: WebGLProgram | null = null
    const shaders: WebGLShader[] = []
    const buffers: WebGLBuffer[] = []
    const vaos: WebGLVertexArrayObject[] = []
    let fva: WebGLVertexArrayObject | null = null, pva: WebGLVertexArrayObject | null = null, ib: WebGLBuffer | null = null
    const MAXP = 6000
    const pdata = new Float32Array(MAXP * 8)
    const ul = new Map() as Map<string, WebGLUniformLocation | null>
    const u = (p: WebGLProgram, tag: string, n: string) => {
      const key = tag + n
      if (!ul.has(key)) ul.set(key, gl!.getUniformLocation(p, n))
      return ul.get(key)!
    }
    const upload = (T: Tex, el: HTMLElement) => {
      const g = gl as WebGL2RenderingContext & { texElementSubImage2D: (...a: unknown[]) => void }
      // the element is drawn at the canvas's backing ratio (canvas px / CSS px), which can be fractional
      const w = Math.ceil(el.offsetWidth * kx) + 2, h = Math.ceil(el.offsetHeight * ky) + 2
      uvx = (el.offsetWidth * kx) / w
      uvy = (el.offsetHeight * ky) / h
      g.bindTexture(g.TEXTURE_2D, T.t)
      if (w !== T.w || h !== T.h) {
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null)
        T.w = w
        T.h = h
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR)
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR)
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE)
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE)
      }
      g.texElementSubImage2D(g.TEXTURE_2D, 0, 0, 0, el)
    }
    if (gl && cv) {
      const g = gl
      const prog = (vs: string, fs: string) => {
        const p = g.createProgram()!
        for (const [type, src] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]] as [number, string][]) {
          const sh = g.createShader(type)!
          g.shaderSource(sh, src)
          g.compileShader(sh)
          if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) console.error('BurnAway shader', g.getShaderInfoLog(sh))
          g.attachShader(p, sh)
          shaders.push(sh)
        }
        g.linkProgram(p)
        return p
      }
      PF = prog(FSQ, FFS)
      PP = prog(PVS, PFS)
      fva = g.createVertexArray()!
      vaos.push(fva)
      g.bindVertexArray(fva)
      const fb = g.createBuffer()!
      buffers.push(fb)
      g.bindBuffer(g.ARRAY_BUFFER, fb)
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
      let l = g.getAttribLocation(PF, 'aP')
      g.enableVertexAttribArray(l)
      g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0)
      pva = g.createVertexArray()!
      vaos.push(pva)
      g.bindVertexArray(pva)
      const qb = g.createBuffer()!
      buffers.push(qb)
      g.bindBuffer(g.ARRAY_BUFFER, qb)
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW)
      l = g.getAttribLocation(PP, 'aQ')
      g.enableVertexAttribArray(l)
      g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0)
      ib = g.createBuffer()!
      buffers.push(ib)
      g.bindBuffer(g.ARRAY_BUFFER, ib)
      g.bufferData(g.ARRAY_BUFFER, pdata.byteLength, g.DYNAMIC_DRAW)
      l = g.getAttribLocation(PP, 'aA')
      g.enableVertexAttribArray(l)
      g.vertexAttribPointer(l, 4, g.FLOAT, false, 32, 0)
      g.vertexAttribDivisor(l, 1)
      l = g.getAttribLocation(PP, 'aB')
      g.enableVertexAttribArray(l)
      g.vertexAttribPointer(l, 4, g.FLOAT, false, 32, 16)
      g.vertexAttribDivisor(l, 1)
      g.bindVertexArray(null)
      TA = { t: g.createTexture()!, w: 0, h: 0 }
      TB = { t: g.createTexture()!, w: 0, h: 0 }
      ;(cv as HTMLCanvasElement & { onpaint: (() => void) | null }).onpaint = () => {
        try {
          upload(TA!, PA)
          upload(TB!, PB)
          hasTex = true
          if (!raf) render(T)
        } catch (err) {
          console.error('BurnAway upload', err)
        }
      }
    }
    const requestPaint = () => (cv as (HTMLCanvasElement & { requestPaint?: () => void }) | null)?.requestPaint?.()

    const fillKind = (t: number, kind: number) => {
      let n = 0
      const amp = Math.min(1.5, props.current.intensity)
      for (const b of burns) {
        if (t < b.t0 || t > b.t0 + b.dur + 6) continue
        const L = kind === 0 ? b.E : kind === 1 ? b.F : b.S
        for (const o of L) {
          const a = t - o.ts
          if (a < 0 || a > o.life || n >= MAXP) continue
          const k = a / o.life
          let x = o.x + o.vx * a + Math.sin(a * o.w + o.ph) * o.sw * Math.min(1, a)
          let y = o.y - (o.vy * a + 0.5 * o.buoy * a * a)
          if (o.bx !== undefined) {
            const kk = (1 - Math.exp(-3.2 * a)) / 3.2
            x += o.bx * kk
            y += (o.by ?? 0) * kk
          }
          const i = n * 8
          pdata[i] = x
          pdata[i + 1] = y
          pdata[i + 6] = o.seed
          pdata[i + 7] = 0
          if (kind === 0) {
            const h = Math.pow(1 - k, 0.8) * (o.bx !== undefined ? 1 : 0.85 + 0.15 * o.seed)
            const fl = 0.7 + 0.3 * Math.sin(t * 31 + o.seed * 60)
            pdata[i + 2] = o.sz * (0.55 + 0.45 * h)
            pdata[i + 3] = Math.min(1, a / 0.06) * fl * Math.min(1, (1 - k) * 4) * amp
            pdata[i + 4] = h
            pdata[i + 5] = 0
          } else if (kind === 1) {
            pdata[i + 2] = o.sz
            pdata[i + 3] = Math.min(1, a / 0.1) * Math.min(1, (1 - k) * 3)
            pdata[i + 4] = Math.max(0, 1 - k * 2.2) * Math.min(1, amp)
            pdata[i + 5] = o.ph + (o.spin ?? 0) * a
          } else {
            pdata[i + 2] = o.sz + (o.grow ?? 0) * a
            pdata[i + 3] = 0.2 * Math.sin(Math.PI * k) * (1 - k * 0.5)
            pdata[i + 4] = 0
            pdata[i + 5] = o.ph
          }
          n++
        }
      }
      return n
    }
    const drawKind = (t: number, kind: number) => {
      const g = gl!
      const n = fillKind(t, kind)
      if (!n) return
      g.bindBuffer(g.ARRAY_BUFFER, ib)
      g.bufferSubData(g.ARRAY_BUFFER, 0, pdata, 0, n * 8)
      if (kind === 0) g.blendFuncSeparate(g.ONE, light ? g.ONE_MINUS_SRC_ALPHA : g.ONE, g.ZERO, g.ONE)
      else g.blendFuncSeparate(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA, g.ZERO, g.ONE)
      g.uniform1i(u(PP!, 'p', 'uKind'), kind)
      g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, n)
    }
    const latest = (t: number) => {
      let b: Burn | null = null
      for (const x of burns) if (t >= x.t0) b = x
      return b
    }
    const render = (t: number) => {
      if (!gl) {
        // fallback: the same pages, crossfaded where the burn would open
        const b = latest(t)
        const vis = b ? ((t - b.t0) / b.dur > 0.35 ? b.bot : b.top) : showing
        PA.style.opacity = vis === 'A' ? '1' : '0'
        return
      }
      const g = gl
      g.disable(g.BLEND)
      g.clearColor(bg1[0], bg1[1], bg1[2], 1)
      g.clear(g.COLOR_BUFFER_BIT)
      if (!hasTex || W < 2 || H < 2 || !TA || !TB) return
      const b = latest(t)
      let md = 0, R = -1e4, amp = 0, fire = 0, flash = 0
      let top = showing === 'A' ? TA : TB, bot = showing === 'A' ? TB : TA
      if (b) {
        top = b.top === 'A' ? TA : TB
        bot = b.top === 'A' ? TB : TA
        md = t > b.t0 + b.dur + 0.35 ? 2 : 1
        R = radiusAt(b, t)
        amp = ampOf(R)
        const k = (t - b.t0) / b.dur
        fire = Math.min(1, k * 6 + 0.25) * (k > 1 ? Math.max(0, 1 - (k - 1) / 0.08) : 1)
        flash = Math.max(0, 1 - (t - b.t0) / 0.45)
        flash *= flash
      }
      const I = props.current.intensity
      g.useProgram(PF)
      g.bindVertexArray(fva)
      g.uniform2f(u(PF!, 'f', 'uView'), W, H)
      g.uniform1f(u(PF!, 'f', 'uDpr'), cv!.width / Math.max(1, W))
      g.uniform2f(u(PF!, 'f', 'uUV'), uvx, uvy)
      g.uniform2f(u(PF!, 'f', 'uOrg'), OX, OY)
      g.uniform2f(u(PF!, 'f', 'uPage'), PW, PH)
      g.uniform1f(u(PF!, 'f', 'uSc'), SC)
      g.activeTexture(g.TEXTURE0)
      g.bindTexture(g.TEXTURE_2D, top.t)
      g.uniform1i(u(PF!, 'f', 'uTop'), 0)
      g.activeTexture(g.TEXTURE1)
      g.bindTexture(g.TEXTURE_2D, bot.t)
      g.uniform1i(u(PF!, 'f', 'uBot'), 1)
      g.uniform1i(u(PF!, 'f', 'uMode'), md)
      g.uniform2f(u(PF!, 'f', 'uC'), b ? b.cx : 0, b ? b.cy : 0)
      g.uniform1f(u(PF!, 'f', 'uR'), R)
      g.uniform1f(u(PF!, 'f', 'uAmp'), amp)
      g.uniform1f(u(PF!, 'f', 'uSeed'), b ? b.seed : 0)
      g.uniform1f(u(PF!, 'f', 'uTime'), t)
      g.uniform1f(u(PF!, 'f', 'uFire'), fire * I)
      g.uniform1f(u(PF!, 'f', 'uFlash'), flash * Math.min(1.3, I))
      g.uniform3f(u(PF!, 'f', 'uBg0'), bg0[0], bg0[1], bg0[2])
      g.uniform3f(u(PF!, 'f', 'uBg1'), bg1[0], bg1[1], bg1[2])
      g.uniform1f(u(PF!, 'f', 'uShadow'), shadow)
      g.uniform1f(u(PF!, 'f', 'uLight'), light)
      g.drawArrays(g.TRIANGLES, 0, 3)
      g.enable(g.BLEND)
      g.useProgram(PP)
      g.bindVertexArray(pva)
      g.uniform2f(u(PP!, 'p', 'uView'), W, H)
      g.uniform2f(u(PP!, 'p', 'uOrg'), OX, OY)
      g.uniform1f(u(PP!, 'p', 'uSc'), SC)
      g.uniform1f(u(PP!, 'p', 'uTime'), t)
      g.uniform1f(u(PP!, 'p', 'uLight'), light)
      drawKind(t, 2)
      drawKind(t, 1)
      drawKind(t, 0)
      g.bindVertexArray(null)
    }
    const frame = () => {
      requestPaint()
      render(T)
    }

    const loop = (now: number) => {
      raf = 0
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000))
      last = now
      wall += dt
      T += dt * props.current.speed
      const P = props.current
      if (ap) {
        if (!P.autoplay) stopAuto()
        else {
          if (T - apStart >= LOOP) startAuto(0)
          script(T - apStart)
        }
      } else if (P.autoplay && performance.now() - lastInput > 6000 && !busy() && !root.contains(document.activeElement)) {
        startAuto(front() === 'A' ? 0 : 4.9)
      }
      if (focusAt > 0 && T >= focusAt) {
        focusAt = -1
        if (!ap && front() === 'B') em.focus({ preventScroll: true })
      }
      liveB(wall)
      if (gl && ++frames % 20 === 0) readStage()
      frame()
      if (visible && !document.hidden) raf = requestAnimationFrame(loop)
    }
    function start() {
      if (reduced || raf || !visible || document.hidden) return
      last = performance.now()
      raf = requestAnimationFrame(loop)
    }

    const ro = new ResizeObserver(() => {
      resize()
      measure()
      frame()
    })
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting
      if (visible) start()
    })
    const onVis = () => {
      if (!document.hidden) start()
    }
    // theme switches (a .dark class or data-theme on <html>/<body>, or the theme prop) repaint even when paused
    const mo = new MutationObserver(() => {
      if (gl && readStage() && !raf) frame()
    })
    for (const el of [document.documentElement, document.body, root]) if (el) mo.observe(el, { attributes: true, attributeFilter: ['class', 'data-theme', 'data-ba-theme', 'style'] })
    if (gl) readStage()

    resize()
    measure()
    liveB(0)
    if (reduced) {
      // still frame: the article half burned open onto the landing page
      T = 2.4
      burns = [makeBurn(IGN[0], IGN[1], 0, 4.5, 0.37, 1e9, 'A')]
      frame()
    } else if (props.current.autoplay) startAuto(0)
    ro.observe(root)
    io.observe(root)
    root.addEventListener('pointerdown', onDown)
    root.addEventListener('pointermove', onMove)
    root.addEventListener('pointerleave', onLeave)
    root.addEventListener('keydown', onKey)
    root.addEventListener('focusin', onFocusIn)
    document.addEventListener('visibilitychange', onVis)
    frame()
    start()

    return () => {
      cancelAnimationFrame(raf)
      raf = 0
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      root.removeEventListener('pointerdown', onDown)
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', onLeave)
      root.removeEventListener('keydown', onKey)
      root.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('visibilitychange', onVis)
      actRef.current = null
      if (cv) (cv as HTMLCanvasElement & { onpaint: (() => void) | null }).onpaint = null
      if (gl) {
        const g = gl
        for (const v of vaos) g.deleteVertexArray(v)
        for (const b of buffers) g.deleteBuffer(b)
        if (PF) g.deleteProgram(PF)
        if (PP) g.deleteProgram(PP)
        for (const s of shaders) g.deleteShader(s)
        if (TA) g.deleteTexture(TA.t)
        if (TB) g.deleteTexture(TB.t)
      }
    }
  }, [mode, badge])

  const sky = `ba-sky-${uid}`, dots = `ba-dots-${uid}`, dots2 = `ba-dots2-${uid}`
  const drawable = mode === 'gl' ? ({ drawable: '' } as Record<string, string>) : {}

  const pageB = (
    <div ref={pbRef} className="ba-page ba-pb" {...drawable}>
      <header><span className="ba-logo"><i></i>{productName}</span><nav><span>Product</span><span>Pricing</span><span>Changelog</span><span>Docs</span></nav><span className="ba-sign">Sign in</span></header>
      <main>
        <section className="ba-hero">
          <div className="ba-pill"><b>New</b>Page transitions, rendered on the GPU</div>
          <h1>{headline} <span>{headlineAccent}</span></h1>
          <p className="ba-sub">{tagline ?? <>{productName} turns the space between two pages into a moment people remember. One tag. No rebuild.</>}</p>
          <form onSubmit={(e) => { e.preventDefault(); actRef.current?.press() }}>
            <input type="email" placeholder={emailPlaceholder} autoComplete="off" spellCheck={false} aria-label="Email" tabIndex={-1} />
            <button type="button" tabIndex={-1} onClick={() => actRef.current?.press()}>{ctaLabel}</button>
          </form>
          <div className="ba-note">{finePrint}</div>
        </section>
        <aside className="ba-dash">
          <div className="ba-row"><span>Transitions served today</span><span className="ba-live"><i></i>LIVE</span></div>
          <div className="ba-big ba-ctr">1,284,093</div>
          <div className="ba-delta">▲ 18.4% vs yesterday</div>
          <div className="ba-bars">{Array.from({ length: NBARS }, (_, i) => <i key={i}></i>)}</div>
          <div className="ba-stats"><div><b className="ba-fps">120</b>frames / sec</div><div><b className="ba-ms">0.42</b>ms per frame</div><div><b className="ba-sites">8,412</b>sites live</div></div>
        </aside>
      </main>
      <footer><span>Trusted by 12,000 studios</span><span>Kestrel</span><span>HALDEN&amp;CO</span><span>Orbitals</span><span>PAPERMILL</span><span>juniper/</span></footer>
    </div>
  )
  const pageA = (
    <div ref={paRef} className="ba-page ba-pa" {...drawable}>
      <header className="ba-mast"><span className="ba-logo">The <i>{magazine}</i></span><nav><span>Essays</span><span>Craft</span><span>Interviews</span><span>Archive</span></nav><span className="ba-iss">No. 41 · Winter</span></header>
      <main>
        <section className="ba-lede">
          <div className="ba-kick">{kicker}</div>
          <h1>{articleTitle}</h1>
          <p className="ba-stand">{articleStandfirst}</p>
          <div className="ba-by">{byline}</div>
          <div className="ba-body"><p><span className="ba-dc">{articleBody.charAt(0)}</span>{articleBody.slice(1)}</p></div>
        </section>
        <aside>
          <figure><svg viewBox="0 0 368 262" width="368" height="262" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6c453" /><stop offset=".62" stopColor="#f29a4a" /><stop offset="1" stopColor="#e8704a" /></linearGradient>
              <pattern id={dots} width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.25" fill="#b8301e" /></pattern>
              <pattern id={dots2} width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1" fill="#0f1f45" opacity=".55" /></pattern>
            </defs>
            <rect width="368" height="262" fill={`url(#${sky})`} />
            <circle cx="232" cy="128" r="70" fill="#e4492f" /><circle cx="232" cy="128" r="70" fill={`url(#${dots})`} opacity=".55" />
            <g fill="none" stroke="#fff6e4" strokeWidth="2" strokeLinecap="round" opacity=".8"><path d="M30 60 q10 -8 20 0 q10 8 20 0" /><path d="M300 44 q8 -6 16 0 q8 6 16 0" /></g>
            <path d="M0 176 C60 140 110 150 160 170 C210 190 260 150 368 160 V262 H0Z" fill="#2c4d8f" />
            <path d="M0 176 C60 140 110 150 160 170 C210 190 260 150 368 160 V262 H0Z" fill={`url(#${dots2})`} />
            <path d="M0 208 C70 186 130 196 196 214 C260 232 310 200 368 204 V262 H0Z" fill="#1b2f5e" />
            <path d="M0 238 C80 222 150 228 220 244 C290 258 330 236 368 238 V262 H0Z" fill="#0f1f45" />
            <g transform="translate(108 112) rotate(-14)"><path d="M0 14 L44 0 L18 22 Z" fill="#fff6e4" /><path d="M18 22 L44 0 L22 30 Z" fill="#e8dcc4" /></g>
            <path d="M100 132 q-30 18 -64 6" fill="none" stroke="#fff6e4" strokeWidth="1.6" strokeDasharray="3 5" opacity=".9" />
          </svg></figure>
          <figcaption>Fig. 1 — The page that is already waiting. Illustration: Teo Brandt for The {magazine}.</figcaption>
          <blockquote>{pullQuote}<small>— From the essay</small></blockquote>
        </aside>
      </main>
    </div>
  )

  return (
    <div ref={rootRef} className={'ba-root' + (className ? ' ' + className : '')} style={style} data-ba-theme={theme === 'auto' ? undefined : theme} role="region" aria-label="Two web pages; click one to burn it away into the other">
      <style>{CSS}</style>
      <span ref={probeRef} className="ba-probe" aria-hidden="true" />
      {mode === 'gl' ? (
        <canvas key="gl" ref={canvasRef} className="ba-cv" {...({ layoutsubtree: '', content: 'drawable' } as Record<string, string>)}>
          {pageB}
          {pageA}
        </canvas>
      ) : (
        <div key="fb" ref={fitRef} className="ba-fit">
          {pageB}
          {pageA}
        </div>
      )}
      <svg ref={curRef} className="ba-cur" viewBox="0 0 30 30" aria-hidden="true"><path d="M5 3 L5 24 L10.5 19 L14.2 27 L18 25.3 L14.4 17.6 L21.5 17.2 Z" fill="#fff" stroke="#120d0a" strokeWidth="1.8" strokeLinejoin="round" /></svg>
      <div ref={ripRef} className="ba-rip" aria-hidden="true" />
      {mode === 'fallback' ? (
        <div className="ba-tag"><i></i><b>Open in Chrome 157+</b><span className="ba-keep">to see the WebGL effect</span></div>
      ) : badge ? (
        <div className="ba-tag"><i></i><b>Two real HTML pages</b><span className="ba-long">· one burned into the other with WebGL and HTML-in-Canvas</span><span>· click to light it</span></div>
      ) : null}
    </div>
  )
}

export { BurnAway };
