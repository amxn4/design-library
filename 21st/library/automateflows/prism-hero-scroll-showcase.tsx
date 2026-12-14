"use client"

import * as React from "react"
import * as THREE from "three"

/**
 * Prism Hero Scroll Showcase. MIT. Troy Lorents / AutomateFlows.
 *
 * A five-beat scroll story drawn on one WebGL canvas with real DOM text on top:
 * refractive prism hero, curved project carousel, inverted wipe with a statement,
 * a chromatic zoom through a word, and a 3D showcase of curved screens.
 *
 * - Give it a tall scroll track with `scrollLength`. The stage pins itself with `position: sticky`.
 * - Colors come from the host theme (`--color-background`, `--color-foreground`, `--color-primary`, ...),
 *   so it follows light and dark mode. Pass `accent` and per-item `color` to add your brand colors.
 * - All copy, links and images are props. Items without an image get a generated placeholder.
 * - Honors `prefers-reduced-motion`: no spin, no parallax, no scramble, and the zoom distortion is cut down.
 * - Required dependency: `three`. No other runtime dependencies besides React.
 */

export type PrismNavItem = { label: string; href: string }

export type PrismProject = {
  /** Shown large, scrambles in when the card becomes active. */
  title: string
  subtitle?: string
  /** Short date or label shown above the title. */
  date?: string
  /** Short callout shown in a chip next to the date. */
  highlight?: string
  tags?: string[]
  /** Image URL. Must allow cross-origin use. */
  image?: string
  /** Any CSS color. Tints the backdrop while this project is active. Defaults to `accent`. */
  color?: string
}

export type PrismService = {
  title: string
  body: string
  /** Small secondary line under the body. */
  note?: string
  /** Short label in an outlined chip above the title. */
  badge?: string
  /** Image URL. Must allow cross-origin use. */
  image?: string
  /** Any CSS color. Tints the backdrop while this screen is in view. Defaults to `accent`. */
  color?: string
}

export type PrismHeroScrollShowcaseProps = {
  /** Wordmark in the header. */
  brand?: string
  /** Header links. */
  nav?: PrismNavItem[]
  /** Label of the header call to action. */
  cta?: string
  ctaHref?: string
  /** Giant word behind the prism. */
  heroWord?: string
  /** Giant word the camera flies through, repeated behind the showcase. */
  portalWord?: string
  /** Cards in the curved carousel. */
  projects?: PrismProject[]
  /** Lines revealed on the inverted wipe, one box per line. */
  statement?: string[]
  /** Small paragraph under the statement. */
  statementNote?: string
  /** Curved screens in the closing showcase. */
  services?: PrismService[]
  /** Any CSS color for the prism, lit grid cells and scramble flash. Defaults to the host primary color. */
  accent?: string
  /** Total scroll distance in viewport heights. 300 or more. Default 800. */
  scrollLength?: number
  /** Strength of the colour-split and fisheye during the zoom. 0 to 1. Default 1. */
  distortion?: number
  /** Film grain amount. 0 to 1. Default 0.5. */
  grain?: number
  /** Idle spin speed of the prism. 0 to 1. Default 0.4. */
  spinSpeed?: number
  /** Font stack for display text and the giant words. */
  fontFamily?: string
  /** Font stack for small labels. */
  monoFamily?: string
  /** Label of the link under the carousel. */
  moreLabel?: string
  moreHref?: string
  className?: string
}

const DEFAULT_NAV: PrismNavItem[] = [
  { label: "News", href: "#news" },
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Lab", href: "#lab" },
]

const DEFAULT_PROJECTS: PrismProject[] = [
  { title: "Signal Garden", subtitle: "Inbox triage that sorts itself", date: "2026.03.14", highlight: "Live in 9 days", tags: ["agents", "email", "realtime"] },
  { title: "Night Shift", subtitle: "Reports written while you sleep", date: "2026.02.02", highlight: "41 hrs saved weekly", tags: ["reporting", "scheduling"] },
  { title: "Paper Trail Zero", subtitle: "Invoices from photo to ledger", date: "2025.11.20", highlight: "Zero manual entry", tags: ["documents", "finance"] },
]

const DEFAULT_SERVICES: PrismService[] = [
  { title: "Agent Systems", body: "Small teams of AI agents that take a task from request to done, with a person in the loop where it counts.", note: "Planning, build and handover in one engagement.", badge: "Built with care" },
  { title: "Realtime Pipelines", body: "Data moves the moment it changes, so nothing waits on a nightly export.", note: "Monitoring and alerts included from day one.", badge: "Runs 24 / 7" },
]

const DEFAULT_STATEMENT = ["Work that runs itself", "should still feel like", "somebody made it."]

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))
const smooth = (t: number) => t * t * (3 - 2 * t)
const outCubic = (t: number) => 1 - Math.pow(1 - t, 3)
const inOutExpo = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const cssOf = (c: THREE.Color) => `rgb(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)})`

const VERT_UV = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`

const VERT_SCREEN = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`

const FRAG_BACKDROP = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform vec3 uBg, uGlow, uAccent, uInk;
uniform float uTime, uAspect, uLit, uGrid;
uniform vec2 uOffset;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  vec2 g = p * 9.0 + uOffset;
  vec2 id = floor(g);
  vec2 f = fract(g);
  vec2 fw = fwidth(g);
  vec2 l = 1.0 - smoothstep(vec2(0.0), fw * 1.6, min(f, 1.0 - f));
  float line = max(l.x, l.y);
  float r = length(p);
  float glow = exp(-r * r * 2.0);
  float t = floor(uTime * 0.55 + hash(id) * 8.0);
  float lit = step(0.80, hash(id + t * 0.37));
  float litMask = smoothstep(1.1, 0.1, r);
  vec2 gi = g + 0.5;
  vec2 cid = floor(gi);
  vec2 cf = fract(gi) - 0.5;
  float isP = step(0.88, hash(cid * 1.7 + 3.1));
  float px = (1.0 - smoothstep(0.0, fw.y * 1.4, abs(cf.y))) * step(abs(cf.x), 0.09);
  float py = (1.0 - smoothstep(0.0, fw.x * 1.4, abs(cf.x))) * step(abs(cf.y), 0.09);
  float plus = max(px, py) * isP;
  vec3 col = uBg;
  col = mix(col, uGlow, glow * 0.34);
  col = mix(col, uAccent, lit * litMask * uLit * (0.2 + 0.4 * hash(id + 9.0)));
  col = mix(col, uInk, clamp(line * 0.08 * uGrid, 0.0, 1.0));
  col = mix(col, uInk, clamp(plus * 0.6 * uGrid, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
}`

const FRAG_WORD = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uMap;
uniform vec3 uColor;
uniform float uOpacity, uAspect, uCols;
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
void main(){
  vec2 g = vUv * vec2(uCols, uCols / uAspect);
  vec2 id = floor(g);
  vec2 f = fract(g);
  vec2 fw = fwidth(g);
  vec2 cut = smoothstep(vec2(0.0), fw * 1.5 + 0.012, min(f, 1.0 - f));
  float gap = cut.x * cut.y;
  vec2 uv = vUv + (vec2(hash(id), hash(id + 3.0)) - 0.5) * 0.006;
  float a = texture2D(uMap, uv).a;
  float shade = 0.72 + 0.28 * hash(id + 7.0);
  float drop = hash(id + 5.0) < 0.07 ? 0.25 : 1.0;
  gl_FragColor = vec4(uColor, a * uOpacity * shade * mix(0.55, 1.0, gap) * drop);
}`

const VERT_PRISM = /* glsl */ `
attribute vec3 bary;
varying vec3 vN, vView, vBary;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalMatrix * normal;
  vView = -mv.xyz;
  vBary = bary;
  gl_Position = projectionMatrix * mv;
}`

const FRAG_PRISM = /* glsl */ `
precision highp float;
varying vec3 vN, vView, vBary;
uniform sampler2D tBack;
uniform vec2 uRes;
uniform vec3 uTint, uInk;
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec3 n = normalize(vN);
  vec3 v = normalize(vView);
  float fres = pow(1.0 - max(dot(n, v), 0.0), 2.2);
  vec2 off = n.xy * 0.11 + (uv - 0.5) * 0.04;
  vec3 c;
  c.r = texture2D(tBack, uv - off * 0.82).r;
  c.g = texture2D(tBack, uv - off).g;
  c.b = texture2D(tBack, uv - off * 1.22).b;
  c = mix(c, uTint, 0.2 + 0.5 * fres);
  float spec = pow(max(dot(reflect(-v, n), normalize(vec3(0.35, 0.8, 0.55))), 0.0), 22.0);
  c += spec * 0.45;
  float e = min(min(vBary.x, vBary.y), vBary.z);
  float edge = 1.0 - smoothstep(0.0, fwidth(e) * 2.0 + 0.004, e);
  c = mix(c, uInk, edge * 0.95);
  gl_FragColor = vec4(c, 1.0);
}`

const VERT_CARD = /* glsl */ `
varying vec2 vUv;
uniform float uTheta, uR, uVel;
void main(){
  vUv = uv;
  float a = uTheta + position.x / uR;
  vec3 p = vec3(uR * sin(a), position.y, uR * (1.0 - cos(a)));
  p.x += uVel * position.y * 0.3;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`

const FRAG_CARD = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uMap;
uniform vec3 uFade, uInk;
uniform float uImgAspect, uPlaneAspect, uAlpha, uDim, uVel;
void main(){
  float r = uPlaneAspect / uImgAspect;
  vec2 s = r > 1.0 ? vec2(1.0, 1.0 / r) : vec2(r, 1.0);
  vec2 uv = (vUv - 0.5) * s + 0.5;
  float sp = uVel * 0.05;
  vec3 c = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    float t = float(i) / 4.0 - 0.5;
    vec2 o = vec2(t * sp * 1.2, 0.0);
    c.r += texture2D(uMap, uv + o + vec2(sp, 0.0)).r;
    c.g += texture2D(uMap, uv + o).g;
    c.b += texture2D(uMap, uv + o - vec2(sp, 0.0)).b;
  }
  c /= 5.0;
  c = mix(uFade, c, uDim);
  vec2 e = min(vUv, 1.0 - vUv);
  float border = 1.0 - smoothstep(0.0, 0.006, min(e.x * uPlaneAspect, e.y));
  c = mix(c, uInk, border * 0.3);
  gl_FragColor = vec4(c, uAlpha);
}`

const FRAG_POST = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tDiffuse;
uniform float uCA, uFish, uTime, uGrain;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 c = vUv - 0.5;
  float r2 = dot(c, c);
  vec2 uvd = 0.5 + c * (1.0 + uFish * (r2 - 0.28));
  vec2 dir = c * uCA * (0.6 + 2.4 * r2);
  vec3 acc = vec3(0.0);
  vec3 ws = vec3(0.0);
  for (int i = 0; i < 9; i++) {
    float t = float(i) / 8.0;
    vec3 w = vec3(1.0 - t, 1.0 - abs(2.0 * t - 1.0), t);
    w *= w;
    acc += texture2D(tDiffuse, uvd + dir * (t - 0.5) * 2.0).rgb * w;
    ws += w;
  }
  vec3 col = acc / ws;
  col *= 1.0 - 0.3 * r2;
  col += (hash(gl_FragCoord.xy + uTime * 60.0) - 0.5) * uGrain;
  gl_FragColor = vec4(col, 1.0);
}`

const CSS = `
.psx{--psx-bg:var(--color-background,#07080b);--psx-fg:var(--color-foreground,#fafafa);--psx-muted:var(--color-muted-foreground,#9a9da3);--psx-pri:var(--color-primary,#2a5bff);--psx-pri-fg:var(--color-primary-foreground,#ffffff);position:relative;width:100%;background:var(--psx-bg);color:var(--psx-fg);font-family:var(--psx-font);-webkit-font-smoothing:antialiased}
.psx *{box-sizing:border-box}
.psx-stage{position:sticky;top:0;height:100vh;height:100dvh;width:100%;overflow:hidden;background:var(--psx-bg)}
.psx-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
.psx-probe{position:absolute;width:0;height:0;visibility:hidden;pointer-events:none}
.psx-sheet{position:absolute;inset:0;background:var(--psx-fg);color:var(--psx-bg);transform:translate3d(0,100%,0);visibility:hidden;will-change:transform,clip-path;overflow:hidden}
.psx-sheet::before{content:"";position:absolute;inset:0;background-image:radial-gradient(circle,color-mix(in srgb,var(--psx-bg) 22%,transparent) 1px,transparent 1.5px);background-size:120px 120px;background-position:60px 60px}
.psx-tri{position:absolute;right:8%;top:50%;width:min(46vw,620px);transform:translateY(-50%);opacity:.35;animation:psx-spin 26s linear infinite}
.psx-tri path{fill:none;stroke:currentColor;stroke-width:1.2;vector-effect:non-scaling-stroke}
@keyframes psx-spin{from{transform:translateY(-50%) rotateY(0) rotateZ(0)}to{transform:translateY(-50%) rotateY(360deg) rotateZ(12deg)}}
.psx-copy{position:absolute;left:clamp(20px,16vw,260px);top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:10px;max-width:min(calc(100% - 40px),760px)}
.psx-line{display:block;width:fit-content;background:var(--psx-bg);color:var(--psx-fg);font-weight:800;letter-spacing:-.02em;line-height:1.05;font-size:clamp(24px,4.6vw,64px);padding:.12em .28em .16em;clip-path:inset(0 100% 0 0)}
.psx-note{margin:18px 0 0;font-family:var(--psx-mono);font-size:12px;line-height:1.6;color:color-mix(in srgb,var(--psx-bg) 72%,transparent);max-width:44ch;opacity:0}
.psx-header{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:clamp(16px,2.6vw,34px) clamp(18px,3vw,44px);z-index:5;color:var(--psx-fg);transition:color .35s ease}
.psx-stage[data-tone="invert"] .psx-header,.psx-stage[data-tone="invert"] .psx-ticks{color:var(--psx-bg)}
.psx-brand{display:flex;align-items:center;gap:9px;font-weight:800;letter-spacing:.04em;font-size:clamp(13px,1.5vw,20px);min-width:0}
.psx-brand svg{width:1.05em;height:1.05em;flex:none}
.psx-nav{display:flex;gap:clamp(16px,2.4vw,34px);font-family:var(--psx-mono);font-size:11px;letter-spacing:.04em}
.psx-nav a,.psx-more{color:inherit;text-decoration:none;opacity:.85;transition:opacity .2s}
.psx-nav a:hover,.psx-more:hover{opacity:1}
.psx-cta{flex:none;font-family:var(--psx-mono);font-size:11px;color:inherit;text-decoration:none;border:1px solid currentColor;border-radius:999px;padding:9px 16px;transition:background .25s,color .25s}
.psx-cta:hover{background:var(--psx-fg);color:var(--psx-bg)}
.psx-stage[data-tone="invert"] .psx-cta:hover{background:var(--psx-bg);color:var(--psx-fg)}
.psx-cta:focus-visible,.psx-nav a:focus-visible,.psx-reset:focus-visible,.psx-more:focus-visible,.psx-gizmo svg:focus-visible{outline:2px solid currentColor;outline-offset:3px;border-radius:4px}
.psx-ticks{position:absolute;left:clamp(14px,2.4vw,38px);top:32%;height:36%;width:60px;z-index:4;font-family:var(--psx-mono);font-size:9px;letter-spacing:.08em;transition:color .35s ease;pointer-events:none}
.psx-ticks i{position:absolute;left:0;height:1px;width:7px;background:currentColor;opacity:.45}
.psx-ticks i.big{width:13px;opacity:.9}
.psx-ticks b{position:absolute;left:0;top:0;width:18px;height:2px;background:currentColor;font-weight:400}
.psx-ticks b span{position:absolute;left:26px;top:-5px;white-space:nowrap;text-transform:uppercase}
.psx-gizmo{position:absolute;right:clamp(18px,3vw,44px);top:clamp(84px,13vh,150px);z-index:4;display:flex;flex-direction:column;align-items:center;gap:8px;font-family:var(--psx-mono);font-size:9px;letter-spacing:.04em}
.psx-gizmo .q{display:flex;gap:8px;opacity:.75;font-variant-numeric:tabular-nums}
.psx-gizmo svg{width:62px;height:62px;cursor:grab;touch-action:none;overflow:visible}
.psx-gizmo svg:active{cursor:grabbing}
.psx-gizmo path{fill:none;stroke:currentColor;stroke-width:1.1}
.psx-reset{font:inherit;color:inherit;background:none;border:0;padding:4px;cursor:pointer;opacity:.8}
.psx-reset:hover{opacity:1;text-decoration:underline}
.psx-meta{position:absolute;left:clamp(20px,11vw,180px);bottom:clamp(40px,11vh,110px);z-index:4;opacity:0;pointer-events:none;max-width:min(calc(100% - 40px),640px);text-shadow:0 0 18px var(--psx-bg),0 0 4px var(--psx-bg)}
.psx-date{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;font-family:var(--psx-mono);font-size:11px;letter-spacing:.06em}
.psx-date em{font-style:normal;background:var(--psx-pri);color:var(--psx-pri-fg);padding:2px 7px;font-size:10px;text-shadow:none}
.psx-title{margin:8px 0 6px;font-weight:800;letter-spacing:-.01em;line-height:1;font-size:clamp(24px,3.4vw,46px);text-transform:uppercase;min-height:1em}
.psx-sub{margin:0 0 14px;font-family:var(--psx-mono);font-size:12px}
.psx-tags{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:0;padding:0}
.psx-tags li{font-family:var(--psx-mono);font-size:10px;border:1px solid color-mix(in srgb,var(--psx-fg) 40%,transparent);background:color-mix(in srgb,var(--psx-bg) 55%,transparent);border-radius:4px;padding:4px 9px;opacity:0;text-shadow:none;animation:psx-up .45s cubic-bezier(.2,.7,.2,1) forwards}
@keyframes psx-up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.psx-more{position:absolute;right:clamp(18px,3vw,44px);bottom:clamp(40px,11vh,110px);z-index:4;font-family:var(--psx-mono);font-size:12px;opacity:0;text-shadow:0 0 14px var(--psx-bg)}
.psx-svc{position:absolute;right:clamp(20px,6vw,110px);top:50%;transform:translateY(-50%);z-index:4;width:min(40vw,400px);opacity:0;pointer-events:none;text-align:left;text-shadow:0 0 22px var(--psx-bg),0 0 6px var(--psx-bg)}
.psx-svc>*{animation:psx-rise .5s cubic-bezier(.2,.7,.2,1) both}
.psx-svc>*:nth-child(2){animation-delay:.06s}.psx-svc>*:nth-child(3){animation-delay:.12s}.psx-svc>*:nth-child(4){animation-delay:.18s}
@keyframes psx-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
.psx-badge{display:inline-block;font-family:var(--psx-mono);font-size:10px;letter-spacing:.14em;text-transform:uppercase;border:1px solid color-mix(in srgb,var(--psx-fg) 55%,transparent);padding:5px 9px;margin-bottom:22px}
.psx-svc h3{margin:0 0 14px;font-weight:700;font-size:clamp(24px,2.8vw,40px);letter-spacing:-.02em;line-height:1.05}
.psx-svc p{margin:0 0 16px;font-size:14px;line-height:1.7}
.psx-svc small{display:block;font-family:var(--psx-mono);font-size:11px;line-height:1.6;color:color-mix(in srgb,var(--psx-fg) 72%,transparent)}
.psx-hint{position:absolute;left:50%;bottom:28px;transform:translateX(-50%);z-index:4;font-family:var(--psx-mono);font-size:10px;letter-spacing:.2em;text-transform:uppercase;opacity:.7;pointer-events:none}
.psx-hint::after{content:"";display:block;width:1px;height:26px;margin:8px auto 0;background:currentColor;animation:psx-drop 1.6s ease-in-out infinite;transform-origin:top}
@keyframes psx-drop{0%{transform:scaleY(0)}60%{transform:scaleY(1)}100%{transform:scaleY(1);opacity:0}}
@media (max-width:760px){
  .psx-nav,.psx-gizmo,.psx-ticks{display:none}
  .psx-copy{left:20px}
  .psx-meta{left:20px;bottom:72px}
  .psx-more{bottom:32px;left:20px;right:auto}
  .psx-svc{right:20px;left:20px;width:auto;top:auto;bottom:40px;transform:none}
  .psx-badge{margin-bottom:14px}
  .psx-tri{right:-10%;width:80vw;opacity:.25}
}
@media (prefers-reduced-motion:reduce){
  .psx-tri,.psx-hint::after{animation:none}
  .psx-tags li,.psx-svc>*{animation-duration:.01s;animation-delay:0s}
}
`

const SCRAMBLE = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#/_<>"

function scrambleText(el: HTMLElement, text: string, duration: number) {
  const start = performance.now()
  let id = 0
  el.style.color = "var(--psx-accent)"
  const tick = (now: number) => {
    const t = clamp01((now - start) / duration)
    const n = Math.floor(t * text.length)
    let out = text.slice(0, n)
    for (let i = n; i < text.length; i++) out += text[i] === " " ? " " : SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0]
    el.textContent = out
    if (t < 1) id = requestAnimationFrame(tick)
    else { el.textContent = text; el.style.color = "" }
  }
  id = requestAnimationFrame(tick)
  return () => { cancelAnimationFrame(id); el.textContent = text; el.style.color = "" }
}

function drawWord(canvas: HTMLCanvasElement, text: string, font: string, rows = 1) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const { width: w, height: h } = canvas
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = "#fff"
  ctx.textBaseline = "middle"
  const word = text.toUpperCase()
  if (!word) return
  if (rows === 1) {
    let size = h * 0.98
    ctx.font = `800 ${size}px ${font}`
    const m = ctx.measureText(word).width
    if (m > w * 0.97) size *= (w * 0.97) / m
    ctx.font = `800 ${size}px ${font}`
    ctx.textAlign = "center"
    ctx.fillText(word, w / 2, h * 0.53)
    return
  }
  const rowH = h / rows
  const size = rowH * 0.92
  ctx.font = `800 ${size}px ${font}`
  ctx.textAlign = "left"
  const step = ctx.measureText(word).width + size * 0.35
  for (let r = 0; r < rows; r++) {
    for (let x = -step + ((r % 2) * step) / 2; x < w + step; x += step) ctx.fillText(word, x, rowH * (r + 0.54))
  }
}

function drawPlaceholder(canvas: HTMLCanvasElement, color: string, base: string, seed: number) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const { width: w, height: h } = canvas
  const g = ctx.createLinearGradient(0, 0, w, h)
  g.addColorStop(0, color)
  g.addColorStop(1, base)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 7; i++) {
    const x = (seed * 97 + i * 151) % w
    const y = (seed * 53 + i * 89) % h
    const r = 40 + ((seed * 31 + i * 47) % 120)
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r)
    rg.addColorStop(0, "rgba(255,255,255,.35)")
    rg.addColorStop(1, "rgba(255,255,255,0)")
    ctx.fillStyle = rg
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
}

function buildPrismGeometry() {
  const apex = new THREE.Vector3(0, 1.55, 0)
  const base = [0, 1, 2].map((i) => {
    const a = Math.PI / 2 + (i * Math.PI * 2) / 3
    return new THREE.Vector3(Math.cos(a) * 1.5, -1.05, Math.sin(a) * 1.5)
  })
  const centre = new THREE.Vector3().add(apex).add(base[0]).add(base[1]).add(base[2]).multiplyScalar(0.25)
  const faces = [[apex, base[0], base[1]], [apex, base[1], base[2]], [apex, base[2], base[0]], [base[0], base[2], base[1]]]
  const pos: number[] = []
  const bary: number[] = []
  const n = new THREE.Vector3()
  const ab = new THREE.Vector3()
  const ac = new THREE.Vector3()
  for (const f of faces) {
    ab.subVectors(f[1], f[0])
    ac.subVectors(f[2], f[0])
    n.crossVectors(ab, ac)
    const mid = new THREE.Vector3().add(f[0]).add(f[1]).add(f[2]).multiplyScalar(1 / 3).sub(centre)
    const tri = n.dot(mid) < 0 ? [f[0], f[2], f[1]] : f
    for (const v of tri) pos.push(v.x, v.y, v.z)
    bary.push(1, 0, 0, 0, 1, 0, 0, 0, 1)
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute("bary", new THREE.Float32BufferAttribute(bary, 3))
  geo.computeVertexNormals()
  return geo
}

const SECTION_LABELS = ["Top", "Work", "Vision", "Services"]

export function PrismHeroScrollShowcase({
  brand = "AUTOMATEFLOWS",
  nav = DEFAULT_NAV,
  cta = "Start a project",
  ctaHref = "#contact",
  heroWord = "WORKS",
  portalWord = "SERVICES",
  projects = DEFAULT_PROJECTS,
  statement = DEFAULT_STATEMENT,
  statementNote = "Quiet systems that take the repeat work off your desk and keep the judgement calls with you.",
  services = DEFAULT_SERVICES,
  accent = "var(--color-primary, #2a5bff)",
  scrollLength = 800,
  distortion = 1,
  grain = 0.5,
  spinSpeed = 0.4,
  fontFamily = '"Archivo", "Helvetica Neue", Arial, sans-serif',
  monoFamily = '"JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  moreLabel = "All work",
  moreHref = "#work",
  className,
}: PrismHeroScrollShowcaseProps) {
  const rootRef = React.useRef<HTMLElement>(null)
  const stageRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const sheetRef = React.useRef<HTMLDivElement>(null)
  const copyRef = React.useRef<HTMLDivElement>(null)
  const noteRef = React.useRef<HTMLParagraphElement>(null)
  const tickRef = React.useRef<HTMLElement>(null)
  const gizmoRef = React.useRef<HTMLDivElement>(null)
  const gizmoSvgRef = React.useRef<SVGSVGElement>(null)
  const resetRef = React.useRef<HTMLButtonElement>(null)
  const metaRef = React.useRef<HTMLDivElement>(null)
  const moreRef = React.useRef<HTMLAnchorElement>(null)
  const svcRef = React.useRef<HTMLDivElement>(null)
  const hintRef = React.useRef<HTMLDivElement>(null)
  const titleRef = React.useRef<HTMLHeadingElement>(null)
  const dateRef = React.useRef<HTMLSpanElement>(null)

  const [active, setActive] = React.useState(0)
  const [section, setSection] = React.useState(0)
  const [screen, setScreen] = React.useState(0)

  const live = React.useRef({ accent, distortion, grain, spinSpeed, heroWord, portalWord })
  live.current = { accent, distortion, grain, spinSpeed, heroWord, portalWord }

  const project = projects[Math.min(active, projects.length - 1)]
  const service = services[Math.min(screen, services.length - 1)]

  React.useEffect(() => {
    const t = titleRef.current
    const d = dateRef.current
    if (!t || !d || !project) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t.textContent = project.title
      d.textContent = project.date ?? ""
      return
    }
    const stopA = scrambleText(t, project.title, 650)
    const stopB = scrambleText(d, project.date ?? "", 420)
    return () => { stopA(); stopB() }
  }, [project])

  React.useEffect(() => {
    const root = rootRef.current
    const stage = stageRef.current
    const canvas = canvasRef.current
    const sheet = sheetRef.current
    if (!root || !stage || !canvas || !sheet) return

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const N = Math.max(1, projects.length)
    const S = Math.max(1, services.length)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" })
    } catch {
      return
    }

    const disposables: { dispose: () => void }[] = []
    const textures: THREE.Texture[] = []
    let dead = false

    // Theme colors, read from CSS so any color format and any host token works.
    const probe = document.createElement("span")
    probe.className = "psx-probe"
    stage.appendChild(probe)
    const px = document.createElement("canvas")
    px.width = px.height = 1
    const pctx = px.getContext("2d", { willReadFrequently: true })
    const readColor = (css: string, into: THREE.Color) => {
      probe.style.color = ""
      probe.style.color = css
      const resolved = getComputedStyle(probe).color
      if (pctx) {
        pctx.clearRect(0, 0, 1, 1)
        pctx.fillStyle = "#000"
        pctx.fillStyle = resolved
        pctx.fillRect(0, 0, 1, 1)
        const d = pctx.getImageData(0, 0, 1, 1).data
        into.setRGB(d[0] / 255, d[1] / 255, d[2] / 255)
      }
      return into
    }
    const BG = new THREE.Color()
    const INK = new THREE.Color()
    const ACCENT = new THREE.Color()
    const projectColors = projects.map(() => new THREE.Color())
    const svcColors = services.map(() => new THREE.Color())
    let accentCss = ""
    const placeholders: { canvas: HTMLCanvasElement; tex: THREE.CanvasTexture; color: THREE.Color; seed: number }[] = []
    const readTheme = () => {
      readColor("var(--psx-bg)", BG)
      readColor("var(--psx-fg)", INK)
      accentCss = live.current.accent
      readColor(accentCss, ACCENT)
      projects.forEach((p, i) => readColor(p.color ?? accentCss, projectColors[i]))
      services.forEach((s, i) => readColor(s.color ?? accentCss, svcColors[i]))
      renderer.setClearColor(BG, 1)
      for (const ph of placeholders) {
        drawPlaceholder(ph.canvas, cssOf(ph.color), cssOf(BG), ph.seed)
        ph.tex.needsUpdate = true
      }
    }

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
    camera.position.set(0, 0, 8)
    const world = new THREE.Group()
    scene.add(world)

    // Backdrop
    const backdropMat = new THREE.ShaderMaterial({
      vertexShader: VERT_SCREEN,
      fragmentShader: FRAG_BACKDROP,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uBg: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uAccent: { value: new THREE.Color() }, uInk: { value: INK },
        uTime: { value: 0 }, uAspect: { value: 1 }, uLit: { value: 1 }, uGrid: { value: 1 },
        uOffset: { value: new THREE.Vector2() },
      },
    })
    const screenGeo = new THREE.PlaneGeometry(2, 2)
    const backdrop = new THREE.Mesh(screenGeo, backdropMat)
    backdrop.frustumCulled = false
    backdrop.renderOrder = -10
    scene.add(backdrop)
    disposables.push(backdropMat, screenGeo)

    // Word planes
    const unitPlane = new THREE.PlaneGeometry(1, 1)
    disposables.push(unitPlane)
    const makeWord = (w: number, h: number, cols: number, color: THREE.Color) => {
      const c = document.createElement("canvas")
      c.width = w
      c.height = h
      const tex = new THREE.CanvasTexture(c)
      tex.anisotropy = 4
      textures.push(tex)
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT_UV,
        fragmentShader: FRAG_WORD,
        transparent: true,
        depthWrite: false,
        uniforms: { uMap: { value: tex }, uColor: { value: color }, uOpacity: { value: 1 }, uAspect: { value: w / h }, uCols: { value: cols } },
      })
      disposables.push(mat)
      return { canvas: c, tex, mat, mesh: new THREE.Mesh(unitPlane, mat), aspect: w / h }
    }

    const hero = makeWord(2048, 600, 18, INK)
    hero.mesh.position.set(0, 0, -1.2)
    const heroGroup = new THREE.Group()
    heroGroup.add(hero.mesh)
    world.add(heroGroup)

    const ghost = makeWord(2048, 360, 40, INK)
    ghost.mesh.position.set(0.4, -1.75, -1)
    ghost.mesh.scale.set(8.4, 8.4 / ghost.aspect, 1)

    const portal = makeWord(2048, 440, 22, INK)
    const portalGroup = new THREE.Group()
    portalGroup.add(portal.mesh)
    world.add(portalGroup)

    const wallColor = new THREE.Color()
    const wall = makeWord(2048, 2048, 26, wallColor)
    wall.mesh.position.set(6, 0, -9)
    wall.mesh.scale.set(46, 46, 1)

    let drawnHero = ""
    let drawnPortal = ""
    const redrawWords = () => {
      drawnHero = live.current.heroWord
      drawnPortal = live.current.portalWord
      drawWord(hero.canvas, drawnHero, fontFamily)
      drawWord(portal.canvas, drawnPortal, fontFamily)
      drawWord(wall.canvas, drawnPortal, fontFamily, 5)
      drawWord(ghost.canvas, projects[activeIdx]?.title ?? "", fontFamily)
      hero.tex.needsUpdate = portal.tex.needsUpdate = wall.tex.needsUpdate = ghost.tex.needsUpdate = true
    }

    // Prism
    const prismGeo = buildPrismGeometry()
    const prismMat = new THREE.ShaderMaterial({
      vertexShader: VERT_PRISM,
      fragmentShader: FRAG_PRISM,
      uniforms: { tBack: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uTint: { value: ACCENT }, uInk: { value: INK } },
    })
    const prism = new THREE.Mesh(prismGeo, prismMat)
    const prismGroup = new THREE.Group()
    prismGroup.add(prism)
    world.add(prismGroup)
    disposables.push(prismGeo, prismMat)
    const userQ = new THREE.Quaternion()
    const spinQ = new THREE.Quaternion()
    const identQ = new THREE.Quaternion()
    const Y = new THREE.Vector3(0, 1, 0)
    let resetting = false
    let spinAngle = 0.5

    // Cards
    const loader = new THREE.TextureLoader()
    loader.setCrossOrigin("anonymous")
    const CARD_W = 4.4
    const CARD_H = 2.6
    const cardGeo = new THREE.PlaneGeometry(CARD_W, CARD_H, 36, 1)
    disposables.push(cardGeo)
    const makeCard = (image: string | undefined, color: THREE.Color, seed: number, radius: number) => {
      const pc = document.createElement("canvas")
      pc.width = 640
      pc.height = 400
      const ph = new THREE.CanvasTexture(pc)
      textures.push(ph)
      placeholders.push({ canvas: pc, tex: ph, color, seed })
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT_CARD,
        fragmentShader: FRAG_CARD,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uMap: { value: ph }, uFade: { value: BG }, uInk: { value: INK }, uImgAspect: { value: 1.6 }, uPlaneAspect: { value: CARD_W / CARD_H },
          uAlpha: { value: 0 }, uDim: { value: 1 }, uVel: { value: 0 }, uTheta: { value: 0 }, uR: { value: radius },
        },
      })
      disposables.push(mat)
      if (image) {
        loader.load(image, (tex) => {
          if (dead) { tex.dispose(); return }
          tex.anisotropy = 4
          textures.push(tex)
          mat.uniforms.uMap.value = tex
          const img = tex.image as { width: number; height: number }
          mat.uniforms.uImgAspect.value = img.width / img.height
        })
      }
      const mesh = new THREE.Mesh(cardGeo, mat)
      mesh.frustumCulled = false
      return { mesh, mat }
    }

    const carousel = new THREE.Group()
    carousel.add(ghost.mesh)
    const cards = projects.map((p, i) => makeCard(p.image, projectColors[i], i + 1, 8))
    cards.forEach((c, i) => { c.mesh.renderOrder = 2 + i; carousel.add(c.mesh) })
    world.add(carousel)
    const STEP = 0.62

    // Showcase
    const showcase = new THREE.Group()
    showcase.add(wall.mesh)
    const screenPos = services.map((_, i) => new THREE.Vector3(-1.3 + i * 8.6, -0.15 * i, -3.2 * i))
    const screens = services.map((s, i) => {
      const c = makeCard(s.image, svcColors[i], i + 21, 7)
      c.mesh.position.copy(screenPos[i])
      c.mesh.rotation.y = i % 2 ? -0.3 : 0.22
      c.mesh.scale.setScalar(1.08)
      c.mesh.renderOrder = 3
      showcase.add(c.mesh)
      return c
    })
    world.add(showcase)

    // Post
    const rtOpts = { depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }
    const rtBack = new THREE.WebGLRenderTarget(2, 2, rtOpts)
    const rtMain = new THREE.WebGLRenderTarget(2, 2, { ...rtOpts, samples: 4 })
    const postMat = new THREE.ShaderMaterial({
      vertexShader: VERT_SCREEN,
      fragmentShader: FRAG_POST,
      depthTest: false,
      depthWrite: false,
      uniforms: { tDiffuse: { value: rtMain.texture }, uCA: { value: 0 }, uFish: { value: 0 }, uTime: { value: 0 }, uGrain: { value: 0 } },
    })
    const postScene = new THREE.Scene()
    const postQuad = new THREE.Mesh(screenGeo, postMat)
    postQuad.frustumCulled = false
    postScene.add(postQuad)
    const postCam = new THREE.Camera()
    disposables.push(rtBack, rtMain, postMat)

    // State
    let activeIdx = 0
    let sectionIdx = 0
    let screenIdx = 0
    let tone = "normal"
    let pSmooth = 0
    let carPos = 0
    let velS = 0
    let mx = 0, my = 0, mxS = 0, myS = 0
    let aspect = 1
    let fit = 1
    let visible = true
    let raf = 0
    let last = performance.now()
    let time = 0
    let first = true

    readTheme()
    redrawWords()
    if (document.fonts?.load) {
      document.fonts.load(`800 64px ${fontFamily}`).then(() => { if (!dead) redrawWords() }).catch(() => {})
      document.fonts.ready.then(() => { if (!dead) redrawWords() }).catch(() => {})
    }

    // Follow host theme switches.
    const mo = new MutationObserver(() => { if (!dead) readTheme() })
    const attrs = { attributes: true, attributeFilter: ["class", "data-theme", "style"] }
    mo.observe(document.documentElement, attrs)
    if (document.body) mo.observe(document.body, attrs)
    const scheme = window.matchMedia("(prefers-color-scheme: dark)")
    const onScheme = () => readTheme()
    scheme.addEventListener("change", onScheme)

    const resize = () => {
      const w = stage.clientWidth
      const h = stage.clientHeight
      if (!w || !h) return
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      renderer.setPixelRatio(dpr)
      renderer.setSize(w, h, false)
      const bw = Math.floor(w * dpr)
      const bh = Math.floor(h * dpr)
      rtBack.setSize(bw, bh)
      rtMain.setSize(bw, bh)
      prismMat.uniforms.uRes.value.set(bw, bh)
      aspect = w / h
      camera.aspect = aspect
      camera.updateProjectionMatrix()
      backdropMat.uniforms.uAspect.value = aspect
      fit = Math.min(1, Math.max(0.42, aspect / 1.7))
      const tan = Math.tan(THREE.MathUtils.degToRad(19))
      const heroW = 2 * tan * 9.2 * aspect * (aspect < 1 ? 1.25 : 1.02)
      hero.mesh.scale.set(heroW, heroW / hero.aspect, 1)
      const pw = 2 * tan * 8 * aspect * 0.5
      portal.mesh.scale.set(pw, pw / portal.aspect, 1)
      portal.mesh.userData.base = pw
      carousel.scale.setScalar(fit)
      carousel.position.x = aspect > 1.2 ? 0.9 * fit : 0
      carousel.position.y = aspect > 1.2 ? 0.15 : 0.7
      prismGroup.userData.fit = Math.min(1, Math.max(0.5, aspect / 1.3))
    }
    const ro = new ResizeObserver(resize)
    ro.observe(stage)
    resize()

    const io = new IntersectionObserver((entries) => { visible = entries[0]?.isIntersecting ?? true }, { rootMargin: "200px" })
    io.observe(root)

    const onPointer = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect()
      mx = ((e.clientX - r.left) / r.width) * 2 - 1
      my = ((e.clientY - r.top) / r.height) * 2 - 1
    }
    if (!reduce) stage.addEventListener("pointermove", onPointer, { passive: true })

    // Rotation gizmo
    const gizmoSvg = gizmoSvgRef.current
    const resetBtn = resetRef.current
    const ringPaths = gizmoSvg ? Array.from(gizmoSvg.querySelectorAll<SVGPathElement>("path")) : []
    const axisDots = gizmoSvg ? Array.from(gizmoSvg.querySelectorAll<SVGCircleElement>("circle.axis")) : []
    const qSpans = gizmoRef.current ? Array.from(gizmoRef.current.querySelectorAll<HTMLElement>(".q span")) : []
    const gv = new THREE.Vector3()
    let dragging = false
    let lx = 0, ly = 0
    const dq = new THREE.Quaternion()
    const de = new THREE.Euler()
    const announce = () => {
      const deg = Math.round(THREE.MathUtils.radToDeg(userQ.angleTo(identQ)))
      gizmoSvg?.setAttribute("aria-valuenow", String(deg))
      gizmoSvg?.setAttribute("aria-valuetext", `${deg} degrees from rest`)
    }
    const onDown = (e: PointerEvent) => { dragging = true; resetting = false; lx = e.clientX; ly = e.clientY; gizmoSvg?.setPointerCapture(e.pointerId) }
    const onMove = (e: PointerEvent) => {
      if (!dragging) return
      de.set((e.clientY - ly) * 0.018, (e.clientX - lx) * 0.018, 0)
      userQ.premultiply(dq.setFromEuler(de))
      lx = e.clientX
      ly = e.clientY
    }
    const onUp = () => { if (dragging) announce(); dragging = false }
    const onKey = (e: KeyboardEvent) => {
      const k = e.key
      if (k === "Home") { e.preventDefault(); resetting = true; return }
      if (!k.startsWith("Arrow")) return
      e.preventDefault()
      resetting = false
      de.set(k === "ArrowUp" ? -0.15 : k === "ArrowDown" ? 0.15 : 0, k === "ArrowLeft" ? -0.15 : k === "ArrowRight" ? 0.15 : 0, 0)
      userQ.premultiply(dq.setFromEuler(de))
      announce()
    }
    const onReset = () => { resetting = true }
    gizmoSvg?.addEventListener("pointerdown", onDown)
    gizmoSvg?.addEventListener("pointermove", onMove)
    gizmoSvg?.addEventListener("pointerup", onUp)
    gizmoSvg?.addEventListener("pointercancel", onUp)
    gizmoSvg?.addEventListener("keydown", onKey)
    resetBtn?.addEventListener("click", onReset)

    const drawGizmo = (q: THREE.Quaternion) => {
      for (let r = 0; r < ringPaths.length; r++) {
        let d = ""
        for (let i = 0; i <= 32; i++) {
          const a = (i / 32) * Math.PI * 2
          const c = Math.cos(a), s = Math.sin(a)
          if (r === 0) gv.set(c, s, 0)
          else if (r === 1) gv.set(0, c, s)
          else gv.set(c, 0, s)
          gv.applyQuaternion(q)
          d += `${i ? "L" : "M"}${(31 + gv.x * 26).toFixed(1)} ${(31 - gv.y * 26).toFixed(1)}`
        }
        ringPaths[r].setAttribute("d", d)
      }
      for (let i = 0; i < axisDots.length; i++) {
        gv.set(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0).applyQuaternion(q)
        axisDots[i].setAttribute("cx", (31 + gv.x * 26).toFixed(1))
        axisDots[i].setAttribute("cy", (31 - gv.y * 26).toFixed(1))
      }
      if (qSpans.length === 4) {
        qSpans[0].textContent = q.x.toFixed(2)
        qSpans[1].textContent = q.y.toFixed(2)
        qSpans[2].textContent = q.z.toFixed(2)
        qSpans[3].textContent = q.w.toFixed(2)
      }
    }

    const lines = copyRef.current ? Array.from(copyRef.current.querySelectorAll<HTMLElement>(".psx-line")) : []
    const camPos = new THREE.Vector3()
    const camLook = new THREE.Vector3()
    const showPos = new THREE.Vector3()
    const showLook = new THREE.Vector3()
    const targetBg = new THREE.Color()
    const targetGlow = new THREE.Color()
    const targetAccent = new THREE.Color()
    const setOpacity = (el: HTMLElement | null, v: number) => { if (el) el.style.opacity = v < 0.004 ? "0" : v.toFixed(3) }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!visible) return
      time += dt
      const L = live.current
      if (L.accent !== accentCss) readTheme()
      if (L.heroWord !== drawnHero || L.portalWord !== drawnPortal) redrawWords()
      const fx = clamp01(L.distortion) * (reduce ? 0.12 : 1)

      const rect = root.getBoundingClientRect()
      const span = rect.height - stage.clientHeight
      const pT = span > 0 ? clamp01(-rect.top / span) : 0
      pSmooth = reduce || first ? pT : pSmooth + (pT - pSmooth) * Math.min(1, dt * 6.5)
      if (Math.abs(pT - pSmooth) < 0.00002) pSmooth = pT
      const p = pSmooth

      mxS += (mx - mxS) * 0.08
      myS += (my - myS) * 0.08
      world.rotation.y = mxS * 0.05
      world.rotation.x = myS * 0.035

      // Hero
      const heroT = seg(p, 0, 0.13)
      const heroOut = smooth(seg(p, 0.09, 0.17))
      hero.mat.uniforms.uOpacity.value = 1 - heroOut
      hero.mesh.position.z = -1.2 - heroOut * 3.5
      heroGroup.visible = heroOut < 0.999
      const pf = prismGroup.userData.fit as number
      prismGroup.position.set(lerp(0, -0.8, heroOut), lerp(-0.1, 0.35, heroOut), lerp(1.2, -2.6, heroOut))
      prismGroup.scale.setScalar(lerp(1, 0.78, heroOut) * pf)
      const prismOn = p < 0.575
      if (resetting) {
        userQ.slerp(identQ, 0.12)
        if (userQ.angleTo(identQ) < 0.002) { userQ.identity(); resetting = false; announce() }
      }
      if (!reduce) spinAngle += dt * clamp01(L.spinSpeed) * 0.95
      spinQ.setFromAxisAngle(Y, spinAngle)
      prism.quaternion.copy(userQ).multiply(spinQ)
      if (prismOn) drawGizmo(prism.quaternion)

      // Carousel
      const carIn = outCubic(seg(p, 0.1, 0.18))
      const carOut = seg(p, 0.455, 0.52)
      const carAlpha = carIn * (1 - carOut)
      const idx = Math.min(N - 1, Math.max(0, Math.round(seg(p, 0.18, 0.455) * (N - 1))))
      const prev = carPos
      carPos = reduce || first ? idx : carPos + (idx - carPos) * Math.min(1, dt * 7.5)
      velS += ((carPos - prev) / Math.max(dt, 0.001) - velS) * 0.25
      const vel = first ? 0 : THREE.MathUtils.clamp(velS * 0.35, -1, 1)
      carousel.visible = carAlpha > 0.002
      carousel.position.z = -carOut * 2.5
      for (let i = 0; i < cards.length; i++) {
        const u = cards[i].mat.uniforms
        const d = i - carPos
        u.uTheta.value = d * STEP + (1 - carIn) * 1.5
        u.uVel.value = reduce ? 0 : vel
        u.uDim.value = 0.42 + 0.58 * clamp01(1 - Math.abs(d))
        u.uAlpha.value = carAlpha * clamp01(2.4 - Math.abs(d))
      }
      ghost.mat.uniforms.uOpacity.value = 0.13 * carAlpha
      if (idx !== activeIdx) {
        activeIdx = idx
        setActive(idx)
        drawWord(ghost.canvas, projects[idx]?.title ?? "", fontFamily)
        ghost.tex.needsUpdate = true
      }
      setOpacity(metaRef.current, carAlpha)
      setOpacity(moreRef.current, carAlpha * 0.9)
      if (moreRef.current) moreRef.current.style.visibility = carAlpha > 0.05 ? "visible" : "hidden"
      setOpacity(hintRef.current, 0.7 * (1 - seg(p, 0.005, 0.05)))
      const gz = 1 - seg(p, 0.46, 0.5)
      setOpacity(gizmoRef.current, gz)
      if (gizmoRef.current) gizmoRef.current.style.visibility = gz > 0.05 ? "visible" : "hidden"

      // Inverted wipe
      const wipe = 1 - Math.pow(1 - seg(p, 0.5, 0.575), 2)
      const hole = smooth(seg(p, 0.665, 0.765))
      const sheetOn = wipe > 0 && hole < 1
      sheet.style.visibility = sheetOn ? "visible" : "hidden"
      if (sheetOn) {
        sheet.style.transform = `translate3d(0,${((1 - wipe) * 100).toFixed(2)}%,0)`
        const rad = ((1 - wipe) * 50).toFixed(1)
        const rv = ((1 - wipe) * 22).toFixed(1)
        sheet.style.borderRadius = `${rad}% ${rad}% 0 0 / ${rv}vh ${rv}vh 0 0`
        if (hole > 0) {
          const l = (50 - hole * 50).toFixed(2)
          const r = (50 + hole * 50).toFixed(2)
          sheet.style.clipPath = `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${l}% 0,${r}% 0,${r}% 100%,${l}% 100%,${l}% 0)`
        } else sheet.style.clipPath = "none"
        for (let i = 0; i < lines.length; i++) {
          const t = outCubic(seg(p, 0.56 + i * 0.02, 0.6 + i * 0.02))
          lines[i].style.clipPath = `inset(0 ${((1 - t) * 100).toFixed(1)}% 0 0)`
        }
        setOpacity(noteRef.current, seg(p, 0.61, 0.635))
        setOpacity(copyRef.current, 1 - seg(p, 0.645, 0.675))
      }
      const nextTone = wipe > 0.93 && hole < 0.62 ? "invert" : "normal"
      if (nextTone !== tone) { tone = nextTone; stage.dataset.tone = tone }

      // Portal
      const z = seg(p, 0.655, 0.795)
      const ez = inOutExpo(z)
      const portalOn = p > 0.58 && z < 1
      portalGroup.visible = portalOn
      if (portalOn) {
        const base = (portal.mesh.userData.base as number) || 4
        const sc = base * (1 + ez * 30)
        portal.mesh.scale.set(sc, sc / portal.aspect, 1)
        portal.mesh.position.x = -ez * sc * 0.07
        portal.mat.uniforms.uOpacity.value = 1 - seg(z, 0.72, 1)
        portal.mesh.rotation.z = ez * 0.12
      }
      const burst = Math.sin(Math.PI * clamp01(z))
      postMat.uniforms.uCA.value = (0.006 + Math.abs(vel) * 0.05 + Math.pow(burst, 1.3) * 0.34) * fx
      postMat.uniforms.uFish.value = burst * 1.1 * fx
      postMat.uniforms.uGrain.value = reduce ? 0 : clamp01(L.grain) * 0.08
      postMat.uniforms.uTime.value = time

      // Showcase
      const showIn = smooth(seg(p, 0.765, 0.83))
      const sRaw = seg(p, 0.83, 1) * (S - 1)
      const sBase = Math.min(S - 1, Math.floor(sRaw))
      const sK = S > 1 ? sBase + smooth(seg(sRaw - sBase, 0.2, 0.8)) : 0
      const sA = Math.min(S - 1, Math.floor(sK))
      const sB = Math.min(S - 1, sA + 1)
      const sF = sK - sA
      showcase.visible = showIn > 0.002
      if (showcase.visible) {
        wall.mat.uniforms.uOpacity.value = 0.2 * showIn
        for (let i = 0; i < screens.length; i++) {
          const u = screens[i].mat.uniforms
          u.uAlpha.value = showIn
          u.uDim.value = 1
        }
        const narrow = aspect < 1.1
        const wide = clamp01((aspect - 1.1) / 0.7)
        const off = narrow ? 0 : lerp(1.15, 1.5, wide)
        const dist = narrow ? 11.5 : lerp(11.2, 7.4, wide)
        const drop = narrow ? -1.5 : 0
        showLook.lerpVectors(screenPos[sA], screenPos[sB], sF)
        showPos.copy(showLook)
        showLook.x += off
        showLook.y += drop
        showPos.x += off * 0.55 + (sK - (S - 1) / 2) * 0.9 + Math.sin(sF * Math.PI) * 1.2
        showPos.y += 0.2 + drop
        showPos.z += dist + Math.sin(sF * Math.PI) * 1.4 + (1 - showIn) * 4
        const nextScreen = Math.min(S - 1, Math.round(sK))
        if (nextScreen !== screenIdx) { screenIdx = nextScreen; setScreen(nextScreen) }
      }
      setOpacity(svcRef.current, seg(p, 0.8, 0.84) * (1 - Math.sin(sF * Math.PI) * 0.9))

      // Camera
      camPos.set(0, 0, 8 - heroT * 0.9)
      camLook.set(0, 0, 0)
      if (showIn > 0) {
        camPos.lerp(showPos, showIn)
        camLook.lerp(showLook, showIn)
      }
      camera.position.copy(camPos)
      camera.lookAt(camLook)

      // Backdrop
      const bu = backdropMat.uniforms
      let lit = 1
      let grid = 1
      if (p < 0.6) {
        targetBg.copy(BG)
        targetGlow.copy(ACCENT).lerp(projectColors[activeIdx] ?? ACCENT, carAlpha)
        targetAccent.copy(ACCENT).lerp(projectColors[activeIdx] ?? ACCENT, carAlpha * 0.6)
      } else if (showIn < 0.5) {
        targetBg.copy(BG)
        targetGlow.copy(BG)
        targetAccent.copy(ACCENT)
        lit = 0.25
      } else {
        targetAccent.copy(svcColors[sA] ?? ACCENT).lerp(svcColors[sB] ?? ACCENT, sF)
        targetBg.copy(BG).lerp(targetAccent, 0.22)
        targetGlow.copy(targetAccent)
        lit = 0.7
        grid = 1.6
      }
      const cl = reduce || first ? 1 : Math.min(1, dt * 5)
      ;(bu.uBg.value as THREE.Color).lerp(targetBg, cl)
      ;(bu.uGlow.value as THREE.Color).lerp(targetGlow, cl)
      ;(bu.uAccent.value as THREE.Color).lerp(targetAccent, cl)
      bu.uLit.value = lerp(bu.uLit.value as number, lit, cl)
      bu.uGrid.value = lerp(bu.uGrid.value as number, grid, cl)
      bu.uTime.value = reduce ? 0 : time
      ;(bu.uOffset.value as THREE.Vector2).set(p * 14 + mxS * 0.25 + camPos.x * 0.35, -myS * 0.25 + p * 3)
      wallColor.copy(bu.uAccent.value as THREE.Color).lerp(INK, 0.35)

      // Ticks + section
      if (tickRef.current) tickRef.current.style.top = `${(p * 100).toFixed(2)}%`
      const sec = p < 0.12 ? 0 : p < 0.5 ? 1 : p < 0.67 ? 2 : 3
      if (sec !== sectionIdx) { sectionIdx = sec; setSection(sec) }

      // Render
      prism.visible = false
      if (prismOn) {
        const cv = carousel.visible
        carousel.visible = false
        renderer.setRenderTarget(rtBack)
        renderer.render(scene, camera)
        carousel.visible = cv
        prismMat.uniforms.tBack.value = rtBack.texture
        prism.visible = true
      }
      renderer.setRenderTarget(rtMain)
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      renderer.render(postScene, postCam)
      first = false
    }
    raf = requestAnimationFrame(frame)

    return () => {
      dead = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      scheme.removeEventListener("change", onScheme)
      stage.removeEventListener("pointermove", onPointer)
      gizmoSvg?.removeEventListener("pointerdown", onDown)
      gizmoSvg?.removeEventListener("pointermove", onMove)
      gizmoSvg?.removeEventListener("pointerup", onUp)
      gizmoSvg?.removeEventListener("pointercancel", onUp)
      gizmoSvg?.removeEventListener("keydown", onKey)
      resetBtn?.removeEventListener("click", onReset)
      probe.remove()
      for (const t of textures) t.dispose()
      for (const d of disposables) d.dispose()
      renderer.dispose()
    }
  }, [projects, services, fontFamily])

  const style = {
    height: `${Math.max(300, scrollLength)}vh`,
    "--psx-accent": accent,
    "--psx-font": fontFamily,
    "--psx-mono": monoFamily,
  } as React.CSSProperties

  return (
    <section ref={rootRef} className={className ? `psx ${className}` : "psx"} style={style} aria-label={`${brand} showcase`}>
      <style>{CSS}</style>
      <div ref={stageRef} className="psx-stage" data-tone="normal">
        <canvas ref={canvasRef} className="psx-canvas" aria-hidden="true" />

        <div ref={sheetRef} className="psx-sheet">
          <svg className="psx-tri" viewBox="0 0 200 180" aria-hidden="true">
            <path d="M100 8 L188 164 L12 164 Z M100 8 L100 122 M12 164 L100 122 L188 164" />
          </svg>
          <div ref={copyRef} className="psx-copy">
            {statement.map((line, i) => (
              <span key={`${i}-${line}`} className="psx-line">{line}</span>
            ))}
            <p ref={noteRef} className="psx-note">{statementNote}</p>
          </div>
        </div>

        <header className="psx-header">
          <div className="psx-brand">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2 L19 18 H1 Z" fill="currentColor" /></svg>
            {brand}
          </div>
          <nav className="psx-nav" aria-label="Primary">
            {nav.map((n) => (
              <a key={n.label} href={n.href}>{n.label}</a>
            ))}
          </nav>
          <a className="psx-cta" href={ctaHref}>{cta}</a>
        </header>

        <div className="psx-ticks" aria-hidden="true">
          {Array.from({ length: 17 }, (_, i) => (
            <i key={i} className={i % 4 === 0 ? "big" : undefined} style={{ top: `${(i / 16) * 100}%` }} />
          ))}
          <b ref={tickRef}><span>{SECTION_LABELS[section]}</span></b>
        </div>

        <div ref={gizmoRef} className="psx-gizmo">
          <span>Prism rotation</span>
          <div className="q" aria-hidden="true"><span>0.00</span><span>0.00</span><span>0.00</span><span>1.00</span></div>
          <svg
            ref={gizmoSvgRef}
            viewBox="0 0 62 62"
            role="slider"
            tabIndex={0}
            aria-label="Prism rotation. Drag, or use the arrow keys. Home resets."
            aria-valuemin={0}
            aria-valuemax={180}
            aria-valuenow={0}
            aria-valuetext="0 degrees from rest"
          >
            <circle cx="31" cy="31" r="29" fill="currentColor" fillOpacity="0.05" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
            <path strokeOpacity="0.95" />
            <path strokeOpacity="0.6" />
            <path strokeOpacity="0.35" />
            <circle className="axis" r="2.4" fill="currentColor" />
            <circle className="axis" r="2.4" fill="currentColor" fillOpacity="0.7" />
            <circle className="axis" r="2.4" fill="currentColor" fillOpacity="0.45" />
          </svg>
          <button ref={resetRef} type="button" className="psx-reset">Reset rotation</button>
        </div>

        <div ref={metaRef} className="psx-meta">
          <div className="psx-date">
            <span ref={dateRef}>{project?.date}</span>
            {project?.highlight ? <em>{project.highlight}</em> : null}
          </div>
          <h2 ref={titleRef} className="psx-title">{project?.title}</h2>
          {project?.subtitle ? <p className="psx-sub">{project.subtitle}</p> : null}
          <ul className="psx-tags" key={active}>
            {(project?.tags ?? []).map((t, i) => (
              <li key={t} style={{ animationDelay: `${i * 40}ms` }}>{t}</li>
            ))}
          </ul>
        </div>
        <a ref={moreRef} className="psx-more" href={moreHref}>{moreLabel} ↗</a>

        <div ref={svcRef} className="psx-svc" key={screen}>
          {service?.badge ? <span className="psx-badge">{service.badge}</span> : <span />}
          <h3>{service?.title}</h3>
          <p>{service?.body}</p>
          {service?.note ? <small>{service.note}</small> : <small />}
        </div>

        <div ref={hintRef} className="psx-hint" aria-hidden="true">Scroll</div>
      </div>
    </section>
  )
}

export default PrismHeroScrollShowcase
