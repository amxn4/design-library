"use client";

/**
 * Particle Form
 *
 * A real HTML waitlist card (eyebrow, serif headline, email field, button, footer) drawn into WebGL with
 * Chrome's HTML-in-Canvas API. The live card ripples like cloth and tilts toward the pointer; press the
 * button and the whole form bursts into tens of thousands of particles, each one carrying its own pixel of
 * the card, swirls, and re-forms as the success state. A few seconds later it bursts back into the form.
 *
 * Usage
 *   <div style={{ position: "relative", height: 560 }}>
 *     <ParticleForm
 *       title="Get in"
 *       titleEm="early."
 *       onSubmit={(email) => fetch("/api/waitlist", { method: "POST", body: email })}
 *     />
 *   </div>
 *
 * Fills its positioned parent; the card scales to fit. Type into the field (click it or Tab to it), press
 * the button or Enter. Autoplay types a demo address and submits it in a loop until a visitor takes over,
 * then comes back after 6 s idle. Pauses off screen and in hidden tabs; prefers-reduced-motion gets a still
 * card and an instant swap.
 *
 * Browser support
 *   The WebGL effect needs Chrome 157+ (HTML-in-Canvas: <canvas layoutsubtree> + texElementSubImage2D).
 *   Safari, Firefox and older Chrome get the same card as plain, fully working HTML with a soft dissolve
 *   instead of the particles, and a small pill saying where to see the effect.
 *
 * Theming
 *   The stage follows your shadcn theme out of the box: a warm paper stage with a soft coloured shadow in
 *   light mode, a deep glow in dark mode under a `.dark` ancestor. It reads the Tailwind v4 theme variables
 *   --color-background, --color-muted, --color-foreground, --color-muted-foreground and --color-border.
 *   Pass theme="light" or theme="dark" to fix it. The card keeps its own `palette` in both themes.
 *
 * No dependencies.
 */

import * as React from "react";

export type ParticleFormPalette = "sunset" | "ocean" | "citrus" | "paper";

export interface ParticleFormProps {
  /** Card colours: a gradient card with its own ink. The stage around it follows the theme. */
  palette?: ParticleFormPalette;
  /** "auto" follows the `.dark` class like shadcn; "light" or "dark" fixes the stage. */
  theme?: "auto" | "light" | "dark";
  /** How far the particles fly when the form bursts, 0.3 to 1.6. */
  intensity?: number;
  /** Speed of the cloth ripple and the burst, 0.5 to 2. */
  speed?: number;
  /** Types `demoEmail` and submits it in a loop until a visitor takes over; resumes after 6 s idle. */
  autoplay?: boolean;
  /** Shows the "This card is real HTML" pill under the card (Chrome 157+ only). */
  badge?: boolean;
  /** Small mono line above the headline. */
  eyebrow?: string;
  /** Headline, upright part. */
  title?: string;
  /** Headline, italic part after `title`. */
  titleEm?: string;
  /** Paragraph under the headline. */
  body?: string;
  /** Label of the email field. */
  label?: string;
  /** Placeholder of the email field. */
  placeholder?: string;
  /** Button text. */
  cta?: string;
  /** Headline of the success state the particles re-form into. */
  successTitle?: string;
  /** Line under the success headline. */
  successNote?: string;
  /** Footer text, left. */
  footLeft?: string;
  /** Footer text, right. */
  footRight?: string;
  /** The address autoplay types. */
  demoEmail?: string;
  /** Called with the typed address when a visitor submits (not during autoplay). */
  onSubmit?: (email: string) => void;
  /** Class on the root element. */
  className?: string;
  /** Style on the root element. */
  style?: React.CSSProperties;
}

const PALETTES: Record<ParticleFormPalette, Record<string, string>> = {
  sunset: { a: "#ff6a3d", b: "#ff3d7f", c: "#8a3dff", ink: "#ffffff", btn: "#140b2a", hot: "#3b2470", btnInk: "#ffffff", field: "#1a0f2e", bg1: "#2a1d63", bg2: "#120d2b", bg3: "#07060c" },
  ocean: { a: "#3ddcff", b: "#3d7bff", c: "#6a3dff", ink: "#ffffff", btn: "#071433", hot: "#1d3a7a", btnInk: "#ffffff", field: "#0b1a3a", bg1: "#123a6e", bg2: "#0a1733", bg3: "#04070e" },
  citrus: { a: "#e6ff4d", b: "#5cffa8", c: "#14b8a6", ink: "#06231c", btn: "#06231c", hot: "#0f4a3b", btnInk: "#ffffff", field: "#06231c", bg1: "#0f4a3c", bg2: "#08221b", bg3: "#030a08" },
  paper: { a: "#fbf8f1", b: "#efe9dc", c: "#d8cfbd", ink: "#16130f", btn: "#16130f", hot: "#3a342b", btnInk: "#fbf8f1", field: "#16130f", bg1: "#3a362f", bg2: "#1a1815", bg3: "#0a0908" },
};

// Stage palettes, written as CSS custom properties (--pf-*). Values that read a shadcn token keep a
// fallback, so the stage also works without a theme. A fixed theme ("light" / "dark") uses only the
// fallbacks, because the page's tokens may belong to the other mode.
type Stage = { [key: string]: string };
const LIGHT: Stage = {
  s1: "color-mix(in oklab, var(--pf-a) 9%, var(--color-background, #ffffff))",
  s2: "color-mix(in oklab, color-mix(in oklab, var(--pf-b) 6%, var(--color-muted, #f5f3ef)) 100%, #fff)",
  s3: "color-mix(in oklab, color-mix(in oklab, var(--pf-c) 7%, var(--color-muted, #f5f3ef)) 93%, #000)",
  dots: "color-mix(in srgb, var(--color-foreground, #171717) 9%, transparent)",
  sh: "color-mix(in oklab, var(--pf-c) 58%, #1b1030)",
  shO: ".5",
  floor: "color-mix(in srgb, var(--pf-b) 18%, transparent)",
  tag: "color-mix(in srgb, var(--color-background, #ffffff) 74%, transparent)",
  tagLine: "var(--color-border, #e5e5e5)",
  tagInk: "var(--color-foreground, #171717)",
  tagSub: "var(--color-muted-foreground, #737373)",
  ok: "#16a34a",
  warn: "#d97706",
};
const DARK: Stage = {
  s1: "var(--pf-bg1)",
  s2: "var(--pf-bg2)",
  s3: "color-mix(in oklab, var(--pf-bg3) 70%, var(--color-background, #0a0a0a))",
  dots: "rgba(255,255,255,.05)",
  sh: "#000000",
  shO: ".55",
  floor: "color-mix(in srgb, var(--pf-b) 22%, transparent)",
  tag: "rgba(255,255,255,.07)",
  tagLine: "rgba(255,255,255,.15)",
  tagInk: "var(--color-foreground, #fafafa)",
  tagSub: "var(--color-muted-foreground, #a1a1a1)",
  ok: "#5cffa8",
  warn: "#ffc35c",
};
const decl = (p: Stage, fixed: boolean) =>
  Object.keys(p)
    .map((k) => `--pf-${k}:${fixed ? p[k].replace(/var\(--[a-z-]+, (#[0-9A-Fa-f]+)\)/g, "$1") : p[k]}`)
    .join(";");

const CSS = `
.pf-root{${decl(LIGHT, false)}}
:where(.dark) .pf-root,.pf-root:where(.dark){${decl(DARK, false)}}
.pf-root[data-pf-theme="light"]{${decl(LIGHT, true)}}
.pf-root[data-pf-theme="dark"]{${decl(DARK, true)}}
.pf-root{position:absolute;inset:0;overflow:hidden;touch-action:manipulation;container-type:size;font-family:Inter,ui-sans-serif,system-ui,sans-serif;isolation:isolate;
 background:radial-gradient(72% 74% at 50% 46%,var(--pf-s1) 0%,var(--pf-s2) 48%,var(--pf-s3) 100%)}
.pf-root::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle,var(--pf-dots) 1px,transparent 1.4px) 0 0/22px 22px;
 -webkit-mask:radial-gradient(60% 62% at 50% 48%,transparent 30%,#000 100%);mask:radial-gradient(60% 62% at 50% 48%,transparent 30%,#000 100%)}
.pf-floor{position:absolute;left:50%;top:50%;width:70%;height:70%;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(closest-side,var(--pf-floor),transparent);pointer-events:none;filter:blur(20px)}
.pf-shadow{position:absolute;left:50%;top:50%;pointer-events:none;border-radius:40px;background:var(--pf-sh);filter:blur(34px);opacity:0;will-change:transform,opacity}
.pf-canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.pf-card{position:relative;width:640px;min-height:520px;display:flex;flex-direction:column;padding:46px 48px 40px;border-radius:34px;box-sizing:border-box;
 color:var(--pf-ink);background:linear-gradient(150deg,var(--pf-a) 0%,var(--pf-b) 42%,var(--pf-c) 100%);box-shadow:inset 0 0 0 1px #ffffff40;font-family:Inter,ui-sans-serif,system-ui,sans-serif;text-align:left}
.pf-gl .pf-card{pointer-events:none}
.pf-card .pf-eye{font:500 14px/1 "JetBrains Mono","Geist Mono",ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;opacity:.85}
.pf-card .pf-h{margin:18px 0 10px;font:400 82px/0.95 "Instrument Serif",Georgia,"Times New Roman",serif;letter-spacing:-.01em}
.pf-card .pf-h em{font-style:italic}
.pf-card .pf-p{margin:0 0 26px;font-size:20px;line-height:1.45;opacity:.92}
.pf-card .pf-label{display:block;font:600 15px/1 Inter,ui-sans-serif,system-ui,sans-serif;opacity:.9;margin-bottom:10px}
.pf-card .pf-input{display:block;width:100%;box-sizing:border-box;height:64px;border-radius:18px;border:0;padding:0 20px;margin:0;font:500 22px Inter,ui-sans-serif,system-ui,sans-serif;color:var(--pf-field);background:#fff;outline:none;box-shadow:0 0 0 4px #ffffff40;transition:box-shadow .2s}
.pf-card .pf-input::placeholder{color:#8a8296}
.pf-card .pf-input:focus,.pf-card .pf-input.is-focus{box-shadow:0 0 0 4px #ffffff8c}
.pf-card .pf-input.is-nudge{box-shadow:0 0 0 4px #ffffffd9}
.pf-card .pf-btn{display:block;margin:16px 0 0;width:100%;height:66px;border:0;border-radius:18px;background:var(--pf-btn);color:var(--pf-btn-ink);font:700 21px Inter,ui-sans-serif,system-ui,sans-serif;letter-spacing:.01em;cursor:pointer;padding:0}
.pf-card .pf-btn.is-hot,.pf-card .pf-btn.is-down,.pf-flat .pf-card .pf-btn:hover{background:var(--pf-hot)}
.pf-card .pf-btn:focus-visible{outline:3px solid #fff;outline-offset:3px}
.pf-card .pf-ok{display:none;flex:1;align-content:center;font:400 64px/1.02 "Instrument Serif",Georgia,"Times New Roman",serif}
.pf-card .pf-ok small{display:block;margin-top:16px;font:500 20px/1.4 Inter,ui-sans-serif,system-ui,sans-serif;opacity:.9}
.pf-card.is-done .pf-form{display:none}
.pf-card.is-done .pf-ok{display:grid}
.pf-flat .pf-card.is-done .pf-ok{animation:pf-in .5s ease both}
@keyframes pf-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.pf-card .pf-foot{margin-top:auto;padding-top:22px;font:500 14px/1.3 "JetBrains Mono","Geist Mono",ui-monospace,monospace;opacity:.75;display:flex;justify-content:space-between;gap:12px}
.pf-flat-wrap{position:absolute;left:50%;top:50%;transform-origin:50% 50%}
.pf-tag{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);display:flex;gap:7px;align-items:center;padding:6px 12px;border-radius:999px;background:var(--pf-tag);box-shadow:inset 0 0 0 1px var(--pf-tagLine);color:var(--pf-tagSub);font:500 12px/1.2 Inter,ui-sans-serif,system-ui,sans-serif;white-space:nowrap;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);pointer-events:none;max-width:calc(100% - 24px);box-sizing:border-box}
.pf-tag b{color:var(--pf-tagInk);font-weight:600}
.pf-tag i{flex:none;width:6px;height:6px;border-radius:50%;background:var(--pf-ok);box-shadow:0 0 10px var(--pf-ok)}
.pf-tag.is-warn i{background:var(--pf-warn);box-shadow:0 0 10px var(--pf-warn)}
@container (max-width:620px){.pf-tag span{display:none}}
@container (max-height:420px){.pf-tag{bottom:8px;padding:4px 10px;font-size:11px}}
@media (prefers-reduced-motion:reduce){.pf-card .pf-input{transition:none}.pf-flat .pf-card.is-done .pf-ok{animation:none}}
`;

const SHARED = `#version 300 es
precision highp float;
uniform vec2 uView; uniform vec2 uCard; uniform float uTime; uniform vec2 uTilt; uniform float uScatter; uniform float uFit; uniform float uSpread;
in vec2 aUv;
vec3 cloth(vec2 uv){
  vec3 p = vec3((uv.x-.5)*uCard.x, (.5-uv.y)*uCard.y, 0.);
  float w = sin(uv.x*5.2 - uTime*1.7)*.55 + sin(uv.y*4.1 + uv.x*2.3 - uTime*1.25)*.45;
  p.z = w * 22. * uFit * (0.35 + uv.x*.65);
  return p;
}
vec3 rot(vec3 p){
  float cy = cos(uTilt.x), sy = sin(uTilt.x), cx = cos(uTilt.y), sx = sin(uTilt.y);
  p = vec3(p.x*cy + p.z*sy, p.y, -p.x*sy + p.z*cy);
  return vec3(p.x, p.y*cx - p.z*sx, p.y*sx + p.z*cx);
}
vec4 project(vec3 p, out float s){ float f = 1500.*uFit; s = f/(f - p.z); return vec4(p.x*s/(uView.x*.5), p.y*s/(uView.y*.5), -p.z*.0004/uFit, 1.); }
`
// Shading is centred on 1.0 so the card at rest keeps the real HTML colours; ripples lighten or darken it by
// at most 8% and catch a faint specular sheen.
const QUAD_VS = SHARED + `out vec2 vUv; out float vShade; out float vSpec;
void main(){ vUv = aUv; vec3 p = cloth(aUv);
  vec3 px = cloth(aUv + vec2(.01,0.)), py = cloth(aUv + vec2(0.,.01));
  vec3 n = normalize(cross(py - p, px - p));
  vec3 L = normalize(vec3(-.4,.5,.9)), Hv = normalize(L + vec3(0.,0.,1.));
  vShade = clamp(1. + 1.4*(dot(n, L) - L.z), .92, 1.08);
  vSpec = pow(max(dot(n, Hv), 0.), 90.) * .16;
  float s; gl_Position = project(rot(p), s); }`
const QUAD_FS = `#version 300 es
precision highp float; uniform sampler2D uTex; uniform vec2 uUv; in vec2 vUv; in float vShade; in float vSpec; out vec4 o;
void main(){ vec4 c = texture(uTex, vUv*uUv); vec3 rgb = min(c.rgb*vShade + vSpec, 1.); o = vec4(rgb*c.a, c.a); }`
const PT_VS = SHARED + `in vec3 aSeed; uniform float uCell; uniform float uDpr; out vec2 vUv; out float vA;
void main(){ vUv = aUv; vec3 p = cloth(aUv);
  float k = uScatter; float d = length(aSeed.xy);
  float ang = atan(p.y, p.x) + k*(3.2 + d*2.4);
  float rad = k*(60. + 340.*d*d*d)*uFit*uSpread;
  vec3 q = mix(p, p*.35, k) + vec3(cos(ang)*rad, sin(ang)*rad*.55, (aSeed.z-.5)*300.*k*uFit*uSpread);
  q.y += sin(uTime*1.3 + aSeed.x*9.)*40.*k*uFit;
  float s; gl_Position = project(rot(q), s);
  gl_PointSize = max(1., uCell*s*uDpr*(1.18 + k*.9));
  vA = 1. - k*.25; }`
const PT_FS = `#version 300 es
precision highp float; uniform sampler2D uTex; uniform vec2 uUv; uniform float uScatter; in vec2 vUv; in float vA; out vec4 o;
void main(){ vec2 d = gl_PointCoord - .5; float r = length(d); if (uScatter > .02 && r > .5) discard;
  vec4 c = texture(uTex, vUv*uUv); float glow = uScatter*smoothstep(.5,.0,r)*.6;
  float a = c.a*vA; o = vec4(min(c.rgb*(1.+glow), 1.)*a, a); }`

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
// The clip's burst curve, in seconds: 1.8 s out, 0.4 s held, 2 s back. The card swaps state at 1.7 s.
const burstCurve = (k: number) => (k < 1.8 ? ease(k / 1.8) : k < 2.2 ? 1 : k < 4.2 ? 1 - ease((k - 2.2) / 2) : 0)
const BURST_END = 4.2
const SWAP_AT = 1.7
const HOLD_DONE = 3
const RESUME_MS = 6000

// HTML-in-Canvas attributes (Chrome 157+). React 19 passes unknown attributes through as written.
const CANVAS_ATTRS = { layoutsubtree: "", content: "drawable" } as Record<string, string>
const DRAWABLE_ATTRS = { drawable: "" } as Record<string, string>

type GLX = WebGL2RenderingContext & { texElementSubImage2D?: (target: number, level: number, x: number, y: number, el: Element) => void }

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

export default function ParticleForm({
  palette = "sunset",
  theme = "auto",
  intensity = 1,
  speed = 1,
  autoplay = true,
  badge = true,
  eyebrow = "Early access · Batch 07",
  title = "Get in",
  titleEm = "early.",
  body = "Join the waitlist. We send one email when your seat is ready.",
  label = "Work email",
  placeholder = "you@company.com",
  cta = "Join the waitlist →",
  successTitle = "You're on the list. ✓",
  successNote = "Seat 401 of 412 is yours. We'll write when it opens.",
  footLeft = "412 seats left",
  footRight = "No spam, ever",
  demoEmail = "hello@example.com",
  onSubmit,
  className,
  style,
}: ParticleFormProps) {
  const rootRef = React.useRef(null as HTMLDivElement | null);
  const canvasRef = React.useRef(null as HTMLCanvasElement | null);
  const wrapRef = React.useRef(null as HTMLDivElement | null);
  const cardRef = React.useRef(null as HTMLDivElement | null);
  const inputRef = React.useRef(null as HTMLInputElement | null);
  const btnRef = React.useRef(null as HTMLButtonElement | null);
  const shadowRef = React.useRef(null as HTMLDivElement | null);
  const [mode, setMode] = React.useState(null as "gl" | "flat" | null);
  const id = React.useId();
  const props = React.useRef({ intensity, speed, autoplay, demoEmail, onSubmit });
  React.useEffect(() => {
    props.current = { intensity, speed, autoplay, demoEmail, onSubmit };
  });

  useIsoLayoutEffect(() => {
    const ok = typeof WebGL2RenderingContext !== "undefined" && "texElementSubImage2D" in WebGL2RenderingContext.prototype
    setMode(ok ? "gl" : "flat")
  }, [])

  React.useEffect(() => {
    if (!mode) return
    const root = rootRef.current, card = cardRef.current, input = inputRef.current, btn = btnRef.current
    if (!root || !card || !input || !btn) return
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
    const canvas = mode === "gl" ? canvasRef.current : null
    let gl: GLX | null = null
    if (canvas) {
      gl = canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: true }) as GLX | null
      if (!gl || typeof gl.texElementSubImage2D !== "function") {
        setMode("flat")
        return
      }
    }

    let W = 0, H = 0, SC = 1, raf = 0, visible = true, last = performance.now()
    const DPR = Math.min(devicePixelRatio || 1, 2.5)
    // Sequence state (seconds of timeline time, scaled by speed).
    const st = {
      t: 0, // cloth time
      phase: "form" as "form" | "done",
      burst: -1, // timeline seconds into the current burst, -1 when none
      burstTo: "done" as "done" | "form",
      swapped: false,
      hold: 0,
      auto: !reduced && props.current.autoplay,
      autoT: 0,
      typed: 0,
      pressed: false,
      lastInput: -Infinity,
      ptr: [0, 0] as [number, number],
      ptrIn: false,
      tiltX: 0,
      tiltY: 0,
      scatter: 0,
      dirty: true,
    }
    const repaint = () => {
      st.dirty = true
      if (canvas) (canvas as HTMLCanvasElement & { requestPaint?: () => void }).requestPaint?.()
      kick()
    }

    // ---- state changes
    const swap = (to: "done" | "form") => {
      st.phase = to
      card.classList.toggle("is-done", to === "done")
      if (to === "form") {
        input.value = ""
        st.typed = 0
        st.autoT = -0.4
      }
      st.hold = 0
      repaint()
    }
    const fire = (to: "done" | "form") => {
      if (st.burst >= 0) return
      if (reduced) {
        swap(to)
        return
      }
      st.burst = 0
      st.burstTo = to
      st.swapped = false
      kick()
    }
    const submit = () => {
      if (st.phase !== "form" || st.burst >= 0) return
      const v = input.value.trim()
      if (!v) {
        input.focus({ preventScroll: true })
        input.classList.add("is-nudge")
        setTimeout(() => input.classList.remove("is-nudge"), 500)
        repaint()
        return
      }
      props.current.onSubmit?.(v)
      fire("done")
    }
    const takeOver = () => {
      st.lastInput = performance.now()
      if (!st.auto) return
      st.auto = false
      btn.classList.remove("is-down")
      st.pressed = false
      if (st.phase === "form" && st.burst < 0) {
        input.value = ""
        st.typed = 0
      }
      repaint()
    }

    // ---- GL
    type GLState = {
      tex: WebGLTexture; progs: WebGLProgram[]; shaders: WebGLShader[]; buffers: WebGLBuffer[]; vaos: WebGLVertexArrayObject[]
      PQ: WebGLProgram; PP: WebGLProgram; qva: WebGLVertexArrayObject; qcount: number; pva: WebGLVertexArrayObject | null; pbufs: WebGLBuffer[]; np: number; nx: number
      tw: number; th: number; uw: number; uh: number; has: boolean; uq: Record<string, WebGLUniformLocation | null>; up: Record<string, WebGLUniformLocation | null>
    }
    let G: GLState | null = null
    if (gl && canvas) {
      const g = gl
      const shaders: WebGLShader[] = []
      const prog = (vs: string, fs: string) => {
        const p = g.createProgram()!
        for (const [type, src] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]] as [number, string][]) {
          const sh = g.createShader(type)!
          g.shaderSource(sh, src)
          g.compileShader(sh)
          if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) console.error("ParticleForm shader", g.getShaderInfoLog(sh))
          g.attachShader(p, sh)
          shaders.push(sh)
        }
        g.linkProgram(p)
        return p
      }
      const PQ = prog(QUAD_VS, QUAD_FS), PP = prog(PT_VS, PT_FS)
      const names = ["uView", "uCard", "uTime", "uTilt", "uScatter", "uFit", "uSpread", "uTex", "uCell", "uDpr", "uUv"]
      const locs = (p: WebGLProgram) => Object.fromEntries(names.map((n) => [n, g.getUniformLocation(p, n)]))
      // Cloth mesh.
      const GX = 80, GY = 60, quv: number[] = [], qix: number[] = []
      for (let y = 0; y <= GY; y++) for (let x = 0; x <= GX; x++) quv.push(x / GX, y / GY)
      for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) {
        const i = y * (GX + 1) + x
        qix.push(i, i + 1, i + GX + 1, i + 1, i + GX + 2, i + GX + 1)
      }
      const qva = g.createVertexArray()!
      g.bindVertexArray(qva)
      const qb = g.createBuffer()!
      g.bindBuffer(g.ARRAY_BUFFER, qb)
      g.bufferData(g.ARRAY_BUFFER, new Float32Array(quv), g.STATIC_DRAW)
      const la = g.getAttribLocation(PQ, "aUv")
      g.enableVertexAttribArray(la)
      g.vertexAttribPointer(la, 2, g.FLOAT, false, 0, 0)
      const qe = g.createBuffer()!
      g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, qe)
      g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(qix), g.STATIC_DRAW)
      g.bindVertexArray(null)
      const tex = g.createTexture()!
      G = { tex, progs: [PQ, PP], shaders, buffers: [qb, qe], vaos: [qva], PQ, PP, qva, qcount: qix.length, pva: null, pbufs: [], np: 0, nx: 230, tw: 0, th: 0, uw: 1, uh: 1, has: false, uq: locs(PQ), up: locs(PP) }
    }
    // Particles: one per cell of a fine grid over the card (seeded, so every load bursts the same way).
    const buildPoints = () => {
      if (!gl || !G) return
      const g = gl
      if (G.pva) g.deleteVertexArray(G.pva)
      G.pbufs.forEach((b) => g.deleteBuffer(b))
      const ar = card.offsetHeight / Math.max(1, card.offsetWidth), nx = G.nx, ny = Math.max(1, Math.round(nx * ar))
      G.np = nx * ny
      const uv = new Float32Array(G.np * 2), sd = new Float32Array(G.np * 3)
      let s = 7
      const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
      for (let y = 0, i = 0; y < ny; y++) for (let x = 0; x < nx; x++, i++) {
        uv[i * 2] = (x + 0.5) / nx
        uv[i * 2 + 1] = (y + 0.5) / ny
        const a = rnd() * 6.283, r = Math.sqrt(rnd())
        sd[i * 3] = Math.cos(a) * r
        sd[i * 3 + 1] = Math.sin(a) * r
        sd[i * 3 + 2] = rnd()
      }
      const pva = g.createVertexArray()!
      g.bindVertexArray(pva)
      const b1 = g.createBuffer()!
      g.bindBuffer(g.ARRAY_BUFFER, b1)
      g.bufferData(g.ARRAY_BUFFER, uv, g.STATIC_DRAW)
      let l = g.getAttribLocation(G.PP, "aUv")
      g.enableVertexAttribArray(l)
      g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0)
      const b2 = g.createBuffer()!
      g.bindBuffer(g.ARRAY_BUFFER, b2)
      g.bufferData(g.ARRAY_BUFFER, sd, g.STATIC_DRAW)
      l = g.getAttribLocation(G.PP, "aSeed")
      g.enableVertexAttribArray(l)
      g.vertexAttribPointer(l, 3, g.FLOAT, false, 0, 0)
      g.bindVertexArray(null)
      G.pva = pva
      G.pbufs = [b1, b2]
    }
    let pointsAr = -1
    const upload = () => {
      if (!gl || !G) return
      const g = gl
      // The element is drawn at the canvas's backing ratio (canvas.width / CSS width), not at devicePixelRatio:
      // allocate for that ratio with a margin and tell the shaders which part of the texture is used.
      const k = canvas && W > 0 ? canvas.width / W : DPR
      const cw = card.offsetWidth * k, ch = card.offsetHeight * k
      const w = Math.ceil(cw) + 2, h = Math.ceil(ch) + 2
      if (cw < 1 || ch < 1) return
      G.uw = cw / w
      G.uh = ch / h
      g.bindTexture(g.TEXTURE_2D, G.tex)
      try {
        if (w !== G.tw || h !== G.th) {
          g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null)
          G.tw = w
          G.th = h
        }
        gl.texElementSubImage2D!(g.TEXTURE_2D, 0, 0, 0, card)
        g.generateMipmap(g.TEXTURE_2D)
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR)
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR)
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE)
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE)
        G.has = true
      } catch (e) {
        console.error("ParticleForm upload", e)
      }
      const ar = Math.round((ch / cw) * 1000)
      if (ar !== pointsAr) {
        pointsAr = ar
        buildPoints()
      }
      st.dirty = true
      kick()
    }
    const paintable = canvas as (HTMLCanvasElement & { onpaint?: (() => void) | null }) | null
    if (canvas && paintable) {
      paintable.onpaint = upload
      ;(canvas as HTMLCanvasElement & { requestPaint?: () => void }).requestPaint?.()
    }

    const fit = () => {
      const cw = card.offsetWidth || 640, ch = card.offsetHeight || 520
      SC = Math.max(0.05, Math.min(1, (H * 0.74) / ch, (W * 0.8) / cw))
      const wrap = wrapRef.current
      if (wrap) {
        wrap.style.width = cw + "px"
        wrap.style.marginLeft = -cw / 2 + "px"
        wrap.style.marginTop = -ch / 2 + "px"
      }
      const sh = shadowRef.current
      if (sh) {
        sh.style.width = cw * SC * 0.82 + "px"
        sh.style.height = ch * SC * 0.78 + "px"
        sh.style.marginLeft = (-cw * SC * 0.82) / 2 + "px"
        sh.style.marginTop = (-ch * SC * 0.78) / 2 + "px"
      }
    }
    // The soft coloured shadow under the card: follows the tilt and fades as the card bursts.
    const shade = () => {
      const sh = shadowRef.current
      if (!sh) return
      const k = st.scatter, ch = card.offsetHeight * SC, cw = card.offsetWidth * SC
      sh.style.transform = `translate(${(-st.tiltX * cw * 0.18).toFixed(1)}px,${(ch * 0.16 + st.tiltY * ch * 0.1).toFixed(1)}px)`
      sh.style.opacity = `calc(var(--pf-shO) * ${((1 - k) * (1 - k)).toFixed(3)})`
    }
    const resize = () => {
      W = root.offsetWidth
      H = root.offsetHeight
      if (canvas && gl) {
        canvas.width = Math.max(1, Math.round(W * DPR))
        canvas.height = Math.max(1, Math.round(H * DPR))
        gl.viewport(0, 0, canvas.width, canvas.height)
        ;(canvas as HTMLCanvasElement & { requestPaint?: () => void }).requestPaint?.()
      }
      fit()
      st.dirty = true
      kick()
    }

    const render = () => {
      st.dirty = false
      if (W < 2 || H < 2) return
      shade()
      if (!gl || !G) {
        // Plain HTML: the card dissolves softly where the GL version bursts.
        const wrap = wrapRef.current
        if (wrap) {
          const k = st.scatter
          wrap.style.transform = `scale(${SC * (1 - k * 0.05)})`
          wrap.style.opacity = String(1 - k * 0.85)
          wrap.style.filter = k > 0.002 ? `blur(${(k * 10).toFixed(2)}px)` : ""
        }
        return
      }
      const g = gl
      g.clearColor(0, 0, 0, 0)
      g.clear(g.COLOR_BUFFER_BIT)
      if (!G.has) return
      g.activeTexture(g.TEXTURE0)
      g.bindTexture(g.TEXTURE_2D, G.tex)
      g.enable(g.BLEND)
      g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA) // shaders output premultiplied colour
      const pts = st.scatter >= 0.003 && G.pva
      const p = pts ? G.PP : G.PQ, u = pts ? G.up : G.uq
      g.useProgram(p)
      g.uniform2f(u.uView, W, H)
      g.uniform2f(u.uCard, card.offsetWidth * SC, card.offsetHeight * SC)
      g.uniform1f(u.uTime, st.t)
      g.uniform2f(u.uTilt, st.tiltX, st.tiltY)
      g.uniform1f(u.uScatter, st.scatter)
      g.uniform1f(u.uFit, SC)
      g.uniform1f(u.uSpread, props.current.intensity)
      g.uniform1i(u.uTex, 0)
      g.uniform2f(u.uUv, G.uw, G.uh)
      if (pts) {
        g.uniform1f(u.uCell, (card.offsetWidth / G.nx) * SC)
        g.uniform1f(u.uDpr, DPR)
        g.bindVertexArray(G.pva)
        g.drawArrays(g.POINTS, 0, G.np)
      } else {
        g.bindVertexArray(G.qva)
        g.drawElements(g.TRIANGLES, G.qcount, g.UNSIGNED_SHORT, 0)
      }
      g.bindVertexArray(null)
    }

    const step = (dtReal: number) => {
      const P = props.current
      const dt = dtReal * P.speed
      const now = performance.now()
      if (!reduced) st.t += dt
      // Autoplay comes back after a quiet spell.
      if (!st.auto && P.autoplay && !reduced && now - st.lastInput > RESUME_MS && st.burst < 0) {
        st.auto = true
        st.autoT = -0.4
        if (document.activeElement === input) input.blur()
        if (st.phase === "form") {
          input.value = ""
          st.typed = 0
          repaint()
        }
      }
      if (st.auto && !P.autoplay) {
        st.auto = false
        btn.classList.remove("is-down")
      }
      if (st.burst >= 0) {
        st.burst += dt * (st.burstTo === "form" ? 1.3 : 1)
        if (!st.swapped && st.burst >= SWAP_AT) {
          st.swapped = true
          swap(st.burstTo)
        }
        if (st.burst >= BURST_END) {
          st.burst = -1
          st.scatter = 0
        } else st.scatter = burstCurve(st.burst)
      } else if (st.phase === "done") {
        st.hold += dt
        if (st.hold > HOLD_DONE) fire("form")
      } else if (st.auto) {
        // The clip's script, tightened so the burst shows within 2 s: type, press, release and submit.
        st.autoT += dt
        const email = P.demoEmail
        const want = Math.max(0, Math.min(email.length, Math.floor((st.autoT - 0.2) * 24)))
        if (want !== st.typed) {
          st.typed = want
          input.value = email.slice(0, want)
          repaint()
        }
        const end = 0.2 + email.length / 24
        if (!st.pressed && st.autoT > end + 0.05 && st.autoT < end + 0.25) {
          st.pressed = true
          btn.classList.add("is-down")
          repaint()
        }
        if (st.autoT >= end + 0.25) {
          if (st.pressed) {
            st.pressed = false
            btn.classList.remove("is-down")
            repaint()
          }
          fire("done")
        }
      }
      // Tilt toward the pointer; autoplay drifts as in the clip.
      if (!reduced) {
        let px = st.ptr[0], py = st.ptr[1]
        if (!st.ptrIn) {
          const drift = st.auto ? 1 : 0
          px = Math.sin(st.t * 0.7) * 0.35 * drift
          py = Math.cos(st.t * 0.5) * 0.25 * drift
        }
        const a = 1 - Math.exp(-dtReal * 3.6)
        st.tiltX += (px * 0.5 + Math.sin(st.t * 0.4) * 0.16 - st.tiltX) * a
        st.tiltY += (py * -0.35 + Math.cos(st.t * 0.33) * 0.08 - st.tiltY) * a
      }
    }

    const needsLoop = () => !reduced || st.burst >= 0 || st.phase === "done"
    const loop = (now: number) => {
      raf = 0
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000))
      last = now
      step(dt)
      if (!reduced || st.dirty || mode === "flat") render()
      if (!raf && visible && !document.hidden && (needsLoop() || st.dirty)) raf = requestAnimationFrame(loop)
    }
    function kick() {
      if (!raf && visible && !document.hidden) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      }
    }

    // ---- pointer: the drawn card sits at the canvas centre, scaled by SC; the DOM copy lays out at the top-left.
    const local = (e: PointerEvent) => {
      const r = root.getBoundingClientRect()
      const k = r.width > 0 ? root.offsetWidth / r.width : 1
      return [(e.clientX - r.left) * k, (e.clientY - r.top) * k] as [number, number]
    }
    const hit = (x: number, y: number): "input" | "btn" | null => {
      const cw = card.offsetWidth, ch = card.offsetHeight
      const lx = (x - W / 2) / SC + cw / 2, ly = (y - H / 2) / SC + ch / 2
      if (st.phase !== "form") return null
      const inside = (el: HTMLElement) => lx >= el.offsetLeft && lx <= el.offsetLeft + el.offsetWidth && ly >= el.offsetTop && ly <= el.offsetTop + el.offsetHeight
      if (inside(input)) return "input"
      if (inside(btn)) return "btn"
      return null
    }
    let hot = false
    const onMove = (e: PointerEvent) => {
      const p = local(e)
      st.ptrIn = true
      st.ptr = [p[0] / Math.max(1, W) - 0.5, p[1] / Math.max(1, H) - 0.5]
      if (mode !== "gl") return
      const h = hit(p[0], p[1])
      root.style.cursor = h === "input" ? "text" : h === "btn" ? "pointer" : ""
      if ((h === "btn") !== hot) {
        hot = h === "btn"
        btn.classList.toggle("is-hot", hot)
        repaint()
      }
      if (reduced) {
        st.dirty = true
        kick()
      }
    }
    const onLeave = () => {
      st.ptrIn = false
      st.ptr = [0, 0]
      if (hot) {
        hot = false
        btn.classList.remove("is-hot")
        repaint()
      }
    }
    const onDown = (e: PointerEvent) => {
      takeOver()
      if (mode !== "gl") return
      const p = local(e)
      const h = hit(p[0], p[1])
      if (h === "input") {
        e.preventDefault()
        input.focus({ preventScroll: true })
      } else if (h === "btn") {
        e.preventDefault()
        btn.classList.add("is-down")
        repaint()
        const up = () => {
          btn.classList.remove("is-down")
          repaint()
          root.removeEventListener("pointerup", up)
        }
        root.addEventListener("pointerup", up)
        submit()
      } else if (document.activeElement === input) input.blur()
    }
    const onKey = (e: KeyboardEvent) => {
      takeOver()
      if (e.key === "Enter") {
        e.preventDefault()
        submit()
      }
    }
    const onInput = () => {
      takeOver()
      repaint()
    }
    const onFocus = () => {
      takeOver()
      input.classList.add("is-focus")
      repaint()
    }
    const onBlur = () => {
      input.classList.remove("is-focus")
      repaint()
    }
    const onClick = (e: MouseEvent) => {
      // Keyboard activation (and real clicks in the plain-HTML version).
      e.preventDefault()
      takeOver()
      submit()
    }
    const onBtnFocus = () => takeOver()

    const ro = new ResizeObserver(resize)
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting
      if (visible) {
        st.dirty = true
        kick()
      }
    })
    const onVis = () => {
      if (!document.hidden) {
        st.dirty = true
        kick()
      }
    }
    resize()
    ro.observe(root)
    ro.observe(card)
    io.observe(root)
    root.addEventListener("pointermove", onMove)
    root.addEventListener("pointerleave", onLeave)
    root.addEventListener("pointerdown", onDown)
    input.addEventListener("keydown", onKey)
    input.addEventListener("input", onInput)
    input.addEventListener("focus", onFocus)
    input.addEventListener("blur", onBlur)
    btn.addEventListener("click", onClick)
    btn.addEventListener("focus", onBtnFocus)
    document.addEventListener("visibilitychange", onVis)
    kick()

    return () => {
      cancelAnimationFrame(raf)
      raf = 0
      visible = false
      ro.disconnect()
      io.disconnect()
      root.removeEventListener("pointermove", onMove)
      root.removeEventListener("pointerleave", onLeave)
      root.removeEventListener("pointerdown", onDown)
      input.removeEventListener("keydown", onKey)
      input.removeEventListener("input", onInput)
      input.removeEventListener("focus", onFocus)
      input.removeEventListener("blur", onBlur)
      btn.removeEventListener("click", onClick)
      btn.removeEventListener("focus", onBtnFocus)
      document.removeEventListener("visibilitychange", onVis)
      root.style.cursor = ""
      card.classList.remove("is-done")
      btn.classList.remove("is-hot", "is-down")
      input.value = ""
      if (paintable) paintable.onpaint = null
      if (gl && G) {
        const g = gl
        g.deleteTexture(G.tex)
        G.buffers.concat(G.pbufs).forEach((b) => g.deleteBuffer(b))
        G.vaos.forEach((v) => g.deleteVertexArray(v))
        if (G.pva) g.deleteVertexArray(G.pva)
        G.progs.forEach((p) => g.deleteProgram(p))
        G.shaders.forEach((s) => g.deleteShader(s))
      }
    }
  }, [mode])

  const pal = PALETTES[palette] ?? PALETTES.sunset;
  const vars = {
    "--pf-a": pal.a, "--pf-b": pal.b, "--pf-c": pal.c, "--pf-ink": pal.ink, "--pf-btn": pal.btn, "--pf-hot": pal.hot,
    "--pf-btn-ink": pal.btnInk, "--pf-field": pal.field, "--pf-bg1": pal.bg1, "--pf-bg2": pal.bg2, "--pf-bg3": pal.bg3,
  } as React.CSSProperties;

  const cardEl = (
    <div ref={cardRef} className="pf-card" {...(mode === "gl" ? DRAWABLE_ATTRS : {})}>
      <div className="pf-eye">{eyebrow}</div>
      <h2 className="pf-h">
        {title} <em>{titleEm}</em>
      </h2>
      <div className="pf-form">
        <p className="pf-p">{body}</p>
        <label className="pf-label" htmlFor={id}>
          {label}
        </label>
        <input ref={inputRef} id={id} className="pf-input" type="email" placeholder={placeholder} autoComplete="off" spellCheck={false} />
        <button ref={btnRef} className="pf-btn" type="button">
          {cta}
        </button>
      </div>
      <div className="pf-ok" aria-live="polite">
        <div>
          {successTitle}
          <small>{successNote}</small>
        </div>
      </div>
      <div className="pf-foot">
        <span>{footLeft}</span>
        <span>{footRight}</span>
      </div>
    </div>
  );

  return (
    <div
      ref={rootRef}
      className={`pf-root ${mode === "gl" ? "pf-gl" : "pf-flat"}${className ? " " + className : ""}`}
      data-pf-theme={theme === "auto" ? undefined : theme}
      style={{ ...vars, ...style }}
    >
      <style>{CSS}</style>
      <div className="pf-floor" aria-hidden="true" />
      <div ref={shadowRef} className="pf-shadow" aria-hidden="true" />
      {mode === "gl" && (
        <canvas ref={canvasRef} className="pf-canvas" {...CANVAS_ATTRS}>
          {cardEl}
        </canvas>
      )}
      {mode === "flat" && (
        <div ref={wrapRef} className="pf-flat-wrap">
          {cardEl}
        </div>
      )}
      {mode === "gl" && badge && (
        <div className="pf-tag" aria-hidden="true">
          <i />
          <b>This card is real HTML</b>
          <span>· drawn into WebGL with HTML-in-Canvas</span>
        </div>
      )}
      {mode === "flat" && (
        <div className="pf-tag is-warn">
          <i />
          <b>Open in Chrome 157+ to see the WebGL effect</b>
        </div>
      )}
    </div>
  );
}
