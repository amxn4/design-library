"use client";

/**
 * Melting Cancel
 *
 * A subscription card for a churn flow, written as real HTML, that melts when the visitor hovers
 * "Cancel plan": a few seconds of barely-there sag while the warning types itself out, then a gravity
 * rush into drips with bulb tips and a glossy puddle on the floor. Moving to "Keep my plan" pulls it
 * back up like stretched elastic, with one overshoot, and the relief line types in.
 *
 * Usage
 *   <div style={{ position: "relative", height: 600 }}>
 *     <MeltingCancel plan="Studio" planEm="Pro" price="$29" accent="#c8ff3a" />
 *   </div>
 *
 * Fills its positioned parent. Wide parents get the headline on the left and the card on the right;
 * tall ones stack the headline above the card; small ones show the card alone. The card itself is laid
 * out at 620×560 and scaled to fit.
 *
 * Theming
 *   The stage follows your shadcn theme out of the box: a warm paper stage with a soft heat glow in
 *   light mode, a dark ember stage under a `.dark` ancestor. It reads the Tailwind v4 variables
 *   --color-background, --color-foreground and --color-muted-foreground, so it takes on your palette.
 *   Pass theme="light" or theme="dark" to fix it. The card keeps its violet brand colours in both.
 *   Fonts: Inter, Instrument Serif and JetBrains Mono if your page loads them, system fonts otherwise.
 *
 * Browser support: the melt is real HTML drawn into WebGL with Chrome's HTML-in-Canvas API
 * (`<canvas layoutsubtree>` + `texElementSubImage2D`, Chrome 157+). Safari, Firefox and older Chrome get
 * the same card as plain, working HTML with a small note saying where to see the effect.
 *
 * Autoplay runs the clip's timeline on a loop with a drawn cursor; a real pointer takes over, and
 * autoplay comes back after 6 s idle. Hover, tap or keyboard focus on the buttons drives it live.
 * Pauses off screen and in hidden tabs; prefers-reduced-motion gets a still card (the text still
 * reacts, nothing melts). No dependencies.
 */

import * as React from "react";

export interface MeltingCancelProps {
  /** Accent on the card: plan name, Keep button, checks, meter. Lime by default. */
  accent?: string;
  /** "auto" follows the `.dark` class like shadcn; "light" or "dark" fixes the stage. */
  theme?: "auto" | "light" | "dark";
  /** Drip length multiplier, 0.3 to 1.6. */
  drips?: number;
  /** Time scale for the melt and the autoplay loop. */
  speed?: number;
  /** Plays the melt on a loop with a drawn cursor until the visitor moves their own pointer. */
  autoplay?: boolean;
  /** Shows the "This card is real HTML" pill. */
  badge?: boolean;
  /** Small caps line above the headline. */
  eyebrow?: string;
  /** First line of the headline beside the card. */
  headline?: string;
  /** Italic second line of the headline, in the stage's hot colour. */
  headlineEm?: string;
  /** Small caps label at the top of the card. */
  cardLabel?: string;
  /** Plan name. */
  plan?: string;
  /** Italic accent word after the plan name. */
  planEm?: string;
  /** Price, large. */
  price?: string;
  /** Billing period after the price. */
  period?: string;
  /** Renewal note at the right of the price row. */
  renews?: string;
  /** Plan features, up to six, in two columns. */
  features?: string[];
  /** Label above the usage meter. */
  meterLabel?: string;
  /** Used amount for the meter. */
  projectsUsed?: number;
  /** Total for the meter. */
  projectsTotal?: number;
  /** Status pill text while the plan is safe. */
  statusActive?: string;
  /** Status pill text while Cancel is hovered. */
  statusHot?: string;
  /** Label of the button that keeps the plan. */
  keepLabel?: string;
  /** Label of the cancel button. */
  cancelLabel?: string;
  /** What the cancel button says while hovered. */
  cancelHotLabel?: string;
  /** Typed while Cancel is hovered. */
  warning?: string;
  /** Typed after the card springs back. */
  relief?: string;
  /** Text of the HTML-in-Canvas pill. */
  badgeLabel?: string;
  /** Second, smaller part of the pill (hidden on narrow stages). */
  badgeDetail?: string;
  /** Note shown in browsers without HTML-in-Canvas. */
  fallbackLabel?: string;
  /** Called when the Keep button is clicked. */
  onKeep?: () => void;
  /** Called when the Cancel button is clicked. */
  onCancel?: () => void;
  /** Class on the root. */
  className?: string;
  /** Style on the root; it fills its positioned parent by default. */
  style?: React.CSSProperties;
}

const DEF_ACCENT = "#c8ff3a";
const CW = 620, CH = 560, YFK = 1.21;
// Clip timeline (seconds): hover Cancel at 1.22, full melt by ~6.5, Keep at 7, back by ~9.2, loop at 11.
// Autoplay starts at T0 so the cursor is already moving in a card preview.
const HOT_AT = 1.22, KEEP_AT = 7.0, KEEP_END = 10.3, LOOP = 11, T0 = 0.32;
// drips: x (fraction of width), width px, max length px, gravity exponent (higher = starts later, then rushes)
const DR = [[0.07, 14, 44, 2.3], [0.18, 20, 100, 1.6], [0.29, 12, 38, 2.9], [0.41, 24, 120, 1.35], [0.53, 15, 62, 2.0], [0.62, 11, 32, 3.1], [0.74, 22, 112, 1.5], [0.855, 16, 72, 1.85], [0.945, 12, 40, 2.6]];

const VS = `#version 300 es
in vec2 aP; void main(){ gl_Position = vec4(aP,0.,1.); }`;
const FS = `#version 300 es
precision highp float;
uniform sampler2D uTex; uniform vec2 uRes; uniform float uDpr, uSC; uniform vec2 uOrg, uCard;
uniform float uM, uT, uBreath, uPud; uniform vec4 uD[9]; uniform vec2 uUV; uniform vec4 uShc;
out vec4 o;
float CW, CH, mm, YF;
const float R = 30.;
float smin(float a, float b, float k){ if(k<=.001) return min(a,b); float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float topf(float x){ float r=(x-CW*.5)/(CW*.5); return mm*CH*.035*max(1.-r*r,0.); }
float sag(float x){ float r=(x-CW*.5)/(CW*.5); return mm*CH*(.04+.022*sin(x/CW*8.+1.3)+.05*max(1.-r*r,0.)); }
float ecol(float x){ float e=sag(x); for(int i=0;i<9;i++){ float r=(x-uD[i].x)/(uD[i].y*1.35); e+=uD[i].z*exp(-r*r); } return e; }
float halfw(float y){ float v=clamp(y/CH,0.,1.25); return CW*.5*(1.+mm*.06*v*v*v); }
float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-4),0.,1.); return length(pa-ba*h); }
float sdEll(vec2 p, vec2 ab){ float k0=length(p/ab), k1=length(p/(ab*ab)); return k0*(k0-1.)/max(k1,1e-4); }
float scene(vec2 p){
  float dx = abs(p.x-CW*.5)-halfw(p.y);
  float dy = max(topf(p.x)-p.y, p.y-(CH+sag(p.x)));
  vec2 q = vec2(dx,dy)+R; float d = length(max(q,0.))+min(max(q.x,q.y),0.)-R;
  for(int i=0;i<9;i++){
    float L=uD[i].z; if(L<.5) continue;
    float bx=uD[i].x, w=uD[i].y; float edge=CH+sag(bx);
    float g=smoothstep(0.,45.,L);
    float rn=w*mix(.85,.46,clamp(L/170.,0.,1.));
    float rb=w*(.62+.32*g)*(1.+.05*sin(uT*4.2+uD[i].w*2.3));
    float tipc=edge+L-rb;
    float cap=sdSeg(p, vec2(bx, edge-w*1.6), vec2(bx, max(tipc, edge-w))) - rn;
    float bulb=length((p-vec2(bx,tipc))*vec2(1.,.86))-rb;
    d=smin(d, smin(cap,bulb,rb*.9), 24.*g);
  }
  float pm=uPud;
  if(pm>.01){
    float pd=sdEll(p-vec2(CW*.6, YF+2.), vec2(CW*.47*pm+4., 3.+13.*pm));
    pd=smin(pd, sdEll(p-vec2(CW*1.0, YF+5.), vec2(CW*.12*pm+2., 2.+7.*pm)), 18.*pm);
    d=smin(d,pd,40.*pm);
  }
  return d;
}
float height(vec2 p, float d){
  float Re=4.+22.*mm; float e=clamp(-d/Re,0.,1.); float h=Re*sqrt(1.-(1.-e)*(1.-e));
  h+=mm*1.1*sin(p.y*.09-uT*3.+sin(p.x*.028+uT*.6)*2.)*smoothstep(CH*.35,CH*1.05,p.y)*e;
  return h;
}
vec3 contentUV(vec2 p){
  float T=topf(p.x), E=ecol(p.x), dw=0.;
  for(int i=0;i<9;i++){ float r=(p.x-uD[i].x)/(uD[i].y*1.6); dw+=exp(-r*r)*smoothstep(0.,30.,uD[i].z); }
  float v=clamp((p.y-T)/(CH+E-T),0.,1.);
  float fp=CH;
  for(int i=0;i<6;i++){ float f=T*(1.-v)+v*CH+E*v*v*v-p.y; fp=CH-T+3.*E*v*v; v=clamp(v-f/fp,0.,1.); }
  if(v>.925) v=mix(v,.925,clamp(dw,0.,1.)*smoothstep(.925,1.,v)*1.);
  float u=(CW*.5+(p.x-CW*.5)/(1.+mm*.06*v*v*v)+mm*1.6*sin(p.y*.022+uT*1.2)*v*v)/CW;
  return vec3(clamp(u,.002,.998), clamp(v,.002,.996), fp/CH);
}
void main(){
  CW=uCard.x; CH=uCard.y; mm=clamp(uM,0.,1.); YF=CH*1.21;
  vec2 s=vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uDpr;
  vec2 p=(s-uOrg)/uSC;
  vec2 cc=vec2(CW*.5,CH*.5); p=(p-cc)/(1.+uBreath)+cc;
  float mn=max(-uM,0.); p.y=CH-(CH-p.y)/(1.+mn*.18); p.x=CW*.5+(p.x-CW*.5)/(1.-mn*.07); p.y+=mn*40.;
  float d=scene(p);
  float px=1./(uSC*uDpr);
  float a=clamp(.5-d/px,0.,1.);
  float ds=scene(p-vec2(0.,18.+8.*mm)); float sh=(1.-smoothstep(-34.,56.,ds))*uShc.a;
  vec3 shc=uShc.rgb;
  if(a<=0.){ o=vec4(shc*sh, sh); return; }
  float h=height(p,d), hx=height(p+vec2(1.,0.),scene(p+vec2(1.,0.))), hy=height(p+vec2(0.,1.),scene(p+vec2(0.,1.)));
  vec3 n=normalize(vec3(-(hx-h),-(hy-h),1.));
  vec3 uvj=contentUV(p); vec2 uv=uvj.xy;
  float st=mm*min(.045,.004+.011*max(uvj.z-1.,0.))/12.;
  vec3 acc=vec3(0.); float ws=0.;
  for(int k=0;k<13;k++){ float fk=float(k)/12.; float wk=exp(-fk*fk*2.2); acc+=texture(uTex,vec2(uv.x,max(uv.y-float(k)*st,0.))*uUV).rgb*wk; ws+=wk; }
  vec3 base=acc/ws;
  base=mix(base, textureLod(uTex, vec2(uv.x,.93)*uUV, 5.5).rgb, smoothstep(YF-46.,YF-12.,p.y)*.85);
  vec3 L=normalize(vec3(-.45,-.78,.6)); vec3 Hh=normalize(L+vec3(0.,0.,1.));
  float nh=max(dot(n,Hh),0.); float g=.4+.6*mm;
  vec3 col=base*(1.+(.35+.45*mm)*(dot(n,L)-L.z));
  col+=g*(pow(nh,120.)*1.5+pow(nh,20.)*.12)*vec3(1.,.96,.9);
  float fr=pow(1.-n.z,2.4); col+=fr*g*vec3(1.,.55,.18)*.6;
  vec3 L2=normalize(vec3(.3,.9,.35)); col+=pow(max(dot(n,normalize(L2+vec3(0.,0.,1.))),0.),40.)*.35*mm*vec3(1.,.5,.15);
  float sc=(p.x+p.y*.55)/CW; float band=fract(uT*.15)*3.4-1.2; col+=exp(-pow((sc-band)*4.5,2.))*.065*(1.-mm);
  o=vec4(col*a+shc*sh*(1.-a), a+sh*(1.-a));
}`;

// Stage palettes as CSS custom properties (--mc-*). Values that read a shadcn token keep a fallback, so
// the stage also works without a theme. A fixed theme uses only the fallbacks, because the page's tokens
// may belong to the other mode. `shc` / `sha` are the drawn shadow's colour (r,g,b 0-1) and strength.
type Palette = { [key: string]: string };
const LIGHT: Palette = {
  bg: "color-mix(in oklab, var(--color-background, #ffffff) 62%, #f5d2b2)",
  g0: "#ff9440",
  g1: "#ffbf85",
  g2: "color-mix(in oklab, var(--color-background, #ffffff) 45%, #ffd9b5)",
  g3: "color-mix(in oklab, var(--color-background, #ffffff) 62%, #f5d2b2)",
  ink: "color-mix(in oklab, var(--color-foreground, #1a1020) 78%, #3b1470)",
  sub: "color-mix(in oklab, var(--color-muted-foreground, #6b6170) 80%, #8a3a10)",
  hot: "#ee4a0b",
  hotShadow: "rgba(238,74,11,.16)",
  tagBg: "rgba(38,10,58,.9)",
  tagInk: "#f3e9ff",
  tagStrong: "#ffffff",
  tagLine: "transparent",
  cardShadow: "0 30px 60px -18px rgba(120,40,0,.45), 0 2px 0 rgba(255,255,255,.14) inset",
  curShadow: "rgba(80,30,0,.35)",
  shc: ".44,.17,.04",
  sha: ".34",
};
const DARK: Palette = {
  bg: "color-mix(in oklab, var(--color-background, #0b0807) 92%, #ff5a10)",
  g0: "color-mix(in oklab, #ff6a1a 62%, var(--color-background, #0b0807))",
  g1: "color-mix(in oklab, #ff5410 42%, var(--color-background, #0b0807))",
  g2: "color-mix(in oklab, #ff4a0a 15%, var(--color-background, #0b0807))",
  g3: "color-mix(in oklab, var(--color-background, #0b0807) 80%, #000)",
  ink: "var(--color-foreground, #f7f1ec)",
  sub: "color-mix(in oklab, var(--color-muted-foreground, #a1958c) 80%, #ff8a4a)",
  hot: "#ff7a2e",
  hotShadow: "rgba(255,106,26,.35)",
  tagBg: "rgba(255,255,255,.07)",
  tagInk: "color-mix(in oklab, var(--color-foreground, #f7f1ec) 75%, transparent)",
  tagStrong: "var(--color-foreground, #f7f1ec)",
  tagLine: "rgba(255,255,255,.12)",
  cardShadow: "0 30px 70px -14px rgba(0,0,0,.7), 0 0 80px -20px rgba(255,90,20,.45), 0 2px 0 rgba(255,255,255,.14) inset",
  curShadow: "rgba(0,0,0,.5)",
  shc: "0,0,0",
  sha: ".6",
};
const decl = (p: Palette, fixed: boolean) =>
  Object.keys(p)
    .map((k) => `--mc-${k}:${fixed ? p[k].replace(/var\(--[a-z-]+, (#[0-9A-Fa-f]+)\)/g, "$1") : p[k]}`)
    .join(";");

const SERIF = '"Instrument Serif", ui-serif, "Iowan Old Style", Georgia, serif';
const SANS = 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const CSS = `
.mcx{${decl(LIGHT, false)}}
:where(.dark) .mcx,.mcx:where(.dark){${decl(DARK, false)}}
.mcx[data-mc-theme="light"]{${decl(LIGHT, true)}}
.mcx[data-mc-theme="dark"]{${decl(DARK, true)}}
.mcx{position:absolute;inset:0;overflow:hidden;font-family:${SANS};background:var(--mc-bg);-webkit-tap-highlight-color:transparent}
.mcx-bg{position:absolute;inset:0;background:radial-gradient(52% 67% at 70% 44%,var(--mc-g0) 0%,var(--mc-g1) 34%,var(--mc-g2) 70%,var(--mc-g3) 100%)}
.mcx[data-lay=tall] .mcx-bg,.mcx[data-lay=small] .mcx-bg{background:radial-gradient(90% 60% at 50% 58%,var(--mc-g0) 0%,var(--mc-g1) 34%,var(--mc-g2) 70%,var(--mc-g3) 100%)}
.mcx-cv{position:absolute;left:0;top:0;display:block}
.mcx-card{position:relative;width:620px;height:560px;box-sizing:border-box;padding:40px 46px;color:#fff;overflow:hidden;display:flex;flex-direction:column;text-align:left;font-family:${SANS};
 background:linear-gradient(168deg,#5420b0 0%,#33107a 48%,#1f0a4d 100%)}
.mcx-card *{box-sizing:border-box}
.mcx-top{display:flex;justify-content:space-between;align-items:center}
.mcx-eye{font:600 13px/1 ${MONO};letter-spacing:.18em;text-transform:uppercase;opacity:.78}
.mcx-badge{display:flex;align-items:center;gap:8px;font:600 14px/1 ${SANS};padding:8px 12px;border-radius:999px;background:#ffffff16;box-shadow:inset 0 0 0 1px #ffffff26}
.mcx-badge i{width:8px;height:8px;border-radius:50%;background:var(--mc-accent);box-shadow:0 0 10px var(--mc-accent)}
.mcx-card.mcx-hot .mcx-badge i{background:#ff4d6a;box-shadow:0 0 10px #ff4d6a}
.mcx-h1{margin:20px 0 0;font:400 82px/.9 ${SERIF};letter-spacing:-.01em}
.mcx-h1 em{font-style:italic;color:var(--mc-accent)}
.mcx-price{display:flex;align-items:baseline;gap:6px;margin-top:14px}
.mcx-price b{font:800 58px/1 ${SANS};letter-spacing:-.04em}
.mcx-price span{font:600 20px ${SANS};opacity:.8}
.mcx-price small{margin-left:auto;font:500 14px ${SANS};opacity:.62}
.mcx-ul{list-style:none;margin:26px 0 0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:14px 18px}
.mcx-ul li{display:flex;align-items:center;gap:12px;font:500 18px/1.2 ${SANS};margin:0}
.mcx-ul svg{flex:none;width:24px;height:24px}
.mcx-ck{fill:var(--mc-accent)}
.mcx-meter{margin-top:26px}
.mcx-mrow{display:flex;justify-content:space-between;font:600 15px ${SANS};opacity:.9}
.mcx-mrow span:last-child{font-family:${MONO}}
.mcx-bar{margin-top:10px;height:12px;border-radius:99px;background:#ffffff1c;overflow:hidden}
.mcx-fill{display:block;height:100%;width:60%;border-radius:99px;background:var(--mc-bar)}
.mcx-card.mcx-hot .mcx-fill{background:linear-gradient(90deg,#ff3d5a,#ff7a4a)}
.mcx-warn{margin-top:14px;height:22px;font:600 16px/22px ${SANS};color:#ff8597;white-space:nowrap}
.mcx-warn.mcx-ok{color:var(--mc-accent)}
.mcx-btns{margin-top:auto;display:flex;gap:12px}
.mcx-card button{height:62px;border:0;border-radius:18px;font:700 19px ${SANS};letter-spacing:.005em;transition:none;cursor:pointer;margin:0;padding:0 12px;outline:none}
.mcx-keep{flex:1.25;background:var(--mc-accent);color:#1a0a3a}
.mcx-keep.mcx-hov,.mcx-keep:focus-visible{background:var(--mc-keep-hov);box-shadow:0 0 0 4px var(--mc-glow1),0 0 28px var(--mc-glow2)}
.mcx-cancel{flex:1;background:transparent;color:#ffffffd0;box-shadow:inset 0 0 0 2px #ffffff40}
.mcx-cancel.mcx-hov,.mcx-cancel:focus-visible{background:#ff3d5a;color:#fff;box-shadow:0 0 0 4px #ff3d5a55}
.mcx-fb .mcx-card{position:absolute;left:0;top:0;transform-origin:0 0;border-radius:30px;box-shadow:var(--mc-cardShadow)}
.mcx-hl{position:absolute;color:var(--mc-ink);pointer-events:none;display:none}
.mcx[data-lay=wide] .mcx-hl{display:block;left:6.5%;top:50%;transform:translateY(-54%);width:40%}
.mcx[data-lay=tall] .mcx-hl{display:block;left:6%;right:6%;top:7%;text-align:center}
.mcx-k{font:600 15px/1 ${MONO};letter-spacing:.2em;text-transform:uppercase;color:var(--mc-sub)}
.mcx-h2{margin:.2em 0 0;font-family:${SERIF};font-weight:400;line-height:.93;letter-spacing:-.015em}
.mcx-h2 em{display:block;font-style:italic;color:var(--mc-hot);text-shadow:0 6px 24px var(--mc-hotShadow)}
.mcx[data-lay=tall] .mcx-k{font-size:12px}
.mcx-tag{position:absolute;display:flex;gap:8px;align-items:center;padding:8px 13px;border-radius:999px;background:var(--mc-tagBg);box-shadow:inset 0 0 0 1px var(--mc-tagLine);color:var(--mc-tagInk);font:500 12px/1.2 ${SANS};white-space:nowrap;pointer-events:none;max-width:calc(100% - 24px);overflow:hidden;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.mcx-tag b{color:var(--mc-tagStrong);font-weight:600}.mcx-tag i{flex:none;width:7px;height:7px;border-radius:50%;background:var(--mc-accent);box-shadow:0 0 10px var(--mc-accent)}.mcx-tag span{opacity:.7;overflow:hidden;text-overflow:ellipsis}
.mcx[data-lay=wide] .mcx-tag{left:6.5%;bottom:28px}
.mcx[data-lay=tall] .mcx-tag,.mcx[data-lay=small] .mcx-tag{left:50%;transform:translateX(-50%);bottom:14px}
.mcx[data-lay=small] .mcx-tag.mcx-real{display:none}
.mcx[data-lay=small] .mcx-tag{font-size:10px;padding:6px 10px;bottom:10px}
.mcx[data-lay=tall] .mcx-tag span,.mcx[data-lay=small] .mcx-tag span{display:none}
.mcx-tag.mcx-fbk i{background:#ffb02e;box-shadow:0 0 10px #ffb02e}
.mcx-cur{position:absolute;left:0;top:0;width:34px;height:34px;margin:0;padding:0;border:0;background:none;box-shadow:none;pointer-events:none;z-index:5;filter:drop-shadow(0 3px 4px var(--mc-curShadow));display:none}
.mcx-cur.mcx-curon{display:block}
.mcx-cur svg{position:absolute;left:0;top:0;width:34px;height:34px}.mcx-cur .mcx-hand{display:none;left:-9px}.mcx-cur.mcx-onbtn .mcx-arrow{display:none}.mcx-cur.mcx-onbtn .mcx-hand{display:block}
`;

type GLX = WebGL2RenderingContext & { texElementSubImage2D?: (target: number, level: number, x: number, y: number, el: Element) => void };
type PaintCanvas = HTMLCanvasElement & { onpaint?: ((e: Event) => void) | null; requestPaint?: () => void };

const CHECK = "M7 12.4l3.2 3.1L17 8.8";
const canvasAttrs = { layoutsubtree: "", content: "drawable" } as Record<string, string>;
const drawableAttr = { drawable: "" } as Record<string, string>;
const DEF_FEATURES = ["Unlimited client sites", "Custom domains", "Priority rendering", "5 team seats"];

const noopSubscribe = () => () => {};
const detectSupport = (): "gl" | "fallback" =>
  typeof WebGL2RenderingContext !== "undefined" && "texElementSubImage2D" in WebGL2RenderingContext.prototype ? "gl" : "fallback";
const serverSupport = (): "gl" | "fallback" | null => null;
const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export function MeltingCancel({
  accent = DEF_ACCENT,
  theme = "auto",
  drips = 1,
  speed = 1,
  autoplay = true,
  badge = true,
  eyebrow = "POV · your churn flow",
  headline = "When users hover",
  headlineEm = "“Cancel plan”",
  cardLabel = "Your plan",
  plan = "Studio",
  planEm = "Pro",
  price = "$29",
  period = "/mo",
  renews = "Renews Dec 1",
  features = DEF_FEATURES,
  meterLabel = "Projects used",
  projectsUsed = 3,
  projectsTotal = 5,
  statusActive = "Active",
  statusHot = "Ending soon",
  keepLabel = "Keep my plan",
  cancelLabel = "Cancel plan",
  cancelHotLabel = "Wait, really?",
  warning = "You'll lose 3 projects and 18.2 GB.",
  relief = "Good call. Your 3 projects are safe.",
  badgeLabel = "This card is real HTML",
  badgeDetail = "· melted live in WebGL with Chrome's HTML-in-Canvas",
  fallbackLabel = "Open in Chrome 157+ to see the WebGL effect",
  onKeep,
  onCancel,
  className,
  style,
}: MeltingCancelProps) {
  const rootRef = React.useRef(null as HTMLDivElement | null);
  const canvasRef = React.useRef(null as HTMLCanvasElement | null);
  const cardRef = React.useRef(null as HTMLDivElement | null);
  const hlRef = React.useRef(null as HTMLDivElement | null);
  const h2Ref = React.useRef(null as HTMLDivElement | null);
  const curRef = React.useRef(null as HTMLDivElement | null);
  const refreshRef = React.useRef(null as (() => void) | null);
  // HTML-in-Canvas support, read on the client only (null during the server render and hydration)
  const support = React.useSyncExternalStore(noopSubscribe, detectSupport, serverSupport);
  const [glFailed, setGlFailed] = React.useState(false);
  const mode = support === "gl" && glFailed ? "fallback" : support;
  const live = { drips, speed, autoplay, projectsUsed, projectsTotal, statusActive, statusHot, cancelLabel, cancelHotLabel, warning, relief };
  const props = React.useRef(live);
  useIsoLayoutEffect(() => {
    props.current = live;
  });

  React.useEffect(() => {
    if (!mode) return;
    const root = rootRef.current, card = cardRef.current, hl = hlRef.current, h2 = h2Ref.current, cur = curRef.current;
    if (!root || !card || !hl || !h2 || !cur) return;
    const q = (s: string) => card.querySelector(s) as HTMLElement;
    const keepB = q(".mcx-keep"), canB = q(".mcx-cancel"), warnEl = q(".mcx-warn"), fillEl = q(".mcx-fill"), cntEl = q(".mcx-cnt"), stEl = q(".mcx-st");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---- GL (only in gl mode)
    const cv = canvasRef.current as PaintCanvas | null;
    let gl: GLX | null = null;
    let prog: WebGLProgram | null = null, vao: WebGLVertexArrayObject | null = null, vb: WebGLBuffer | null = null, tex: WebGLTexture | null = null;
    const shaders: WebGLShader[] = [];
    const U: { [name: string]: WebGLUniformLocation | null } = {};
    let tw = 0, th = 0, hasTex = false, uvx = 1, uvy = 1;
    if (mode === "gl") {
      if (!cv) return;
      gl = cv.getContext("webgl2", { antialias: false, premultipliedAlpha: true }) as GLX | null;
      if (!gl || !gl.texElementSubImage2D) { queueMicrotask(() => setGlFailed(true)); return; }
      try {
        const g = gl;
        prog = g.createProgram()!;
        for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as [number, string][]) {
          const sh = g.createShader(t)!;
          g.shaderSource(sh, s); g.compileShader(sh);
          if (!g.getShaderParameter(sh, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(sh) || "shader");
          g.attachShader(prog, sh); shaders.push(sh);
        }
        g.linkProgram(prog);
        vao = g.createVertexArray(); g.bindVertexArray(vao);
        vb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, vb);
        g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
        const aP = g.getAttribLocation(prog, "aP"); g.enableVertexAttribArray(aP); g.vertexAttribPointer(aP, 2, g.FLOAT, false, 0, 0);
        for (const n of ["uPud", "uTex", "uRes", "uDpr", "uSC", "uOrg", "uCard", "uM", "uT", "uBreath", "uD", "uUV", "uShc"]) U[n] = g.getUniformLocation(prog, n);
        tex = g.createTexture();
      } catch (e) {
        console.error("MeltingCancel", e);
        queueMicrotask(() => setGlFailed(true));
        return;
      }
    }

    // ---- stage colours for the shader, read from the theme's CSS variables
    const shc = [0.44, 0.17, 0.04, 0.34];
    const readTheme = () => {
      const cs = getComputedStyle(root);
      const c = cs.getPropertyValue("--mc-shc").split(",").map((x) => parseFloat(x));
      const a = parseFloat(cs.getPropertyValue("--mc-sha"));
      if (c.length === 3 && c.every((x) => isFinite(x))) { shc[0] = c[0]; shc[1] = c[1]; shc[2] = c[2]; }
      if (isFinite(a)) shc[3] = a;
    };
    readTheme();

    // ---- layout
    let W = 0, H = 0, SC = 1, OX = 0, OY = 0, DPR = 1;
    const layout = () => {
      W = root.offsetWidth; H = root.offsetHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      DPR = dpr;
      if (gl && cv) {
        // the drawn card must fit inside the canvas's own box (the browser clips it otherwise), so a host smaller
        // than the card gets a canvas that overhangs it; the host clips the overhang
        const cw = Math.max(W, CW + 2), ch = Math.max(H, CH + 2);
        cv.style.width = cw + "px"; cv.style.height = ch + "px";
        cv.width = Math.max(1, Math.round(cw * DPR)); cv.height = Math.max(1, Math.round(ch * DPR));
        gl.viewport(0, 0, cv.width, cv.height);
        cv.requestPaint?.(); // the backing ratio may have changed: re-snapshot the card
      }
      const lay = W >= 760 && W / Math.max(1, H) >= 1.2 ? "wide" : H > W * 1.25 && W >= 300 ? "tall" : "small";
      root.dataset.lay = lay;
      if (lay === "wide") {
        h2.style.fontSize = Math.min(W * 0.07, 100) + "px";
        SC = Math.min(0.7 * H / CH, 0.44 * W / CW);
        OX = W * 0.69 - CW * SC / 2; OY = H * 0.1;
      } else if (lay === "tall") {
        h2.style.fontSize = Math.min(W * 0.11, 72) + "px";
        const top = H * 0.07 + hl.offsetHeight + H * 0.045;
        SC = Math.max(0.05, Math.min(0.9 * W / CW, (H - top - H * 0.06) / (CH * 1.27)));
        OX = W * 0.5 - CW * SC / 2; OY = top;
      } else {
        SC = Math.max(0.05, Math.min(0.7 * H / CH, 0.9 * W / CW));
        OX = W * 0.5 - CW * SC / 2; OY = H * 0.1;
      }
      if (mode === "fallback") card.style.transform = `translate(${OX.toFixed(2)}px,${OY.toFixed(2)}px) scale(${SC.toFixed(4)})`;
    };

    // ---- texture from the live HTML
    const upload = () => {
      if (!gl || !tex || !gl.texElementSubImage2D) return;
      // the browser draws the element at the canvas's backing ratio k, not at devicePixelRatio: size the
      // texture from k (rounded up, with a margin) and tell the shader which fraction of it is filled
      if (!cv || card.offsetWidth < 1 || card.offsetHeight < 1) return;
      const kx = cv.width / Math.max(1, cv.offsetWidth), ky = cv.height / Math.max(1, cv.offsetHeight);
      const w = Math.ceil(card.offsetWidth * kx) + 2, h = Math.ceil(card.offsetHeight * ky) + 2;
      uvx = card.offsetWidth * kx / w; uvy = card.offsetHeight * ky / h;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      try {
        if (w !== tw || h !== th) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); tw = w; th = h; }
        gl.texElementSubImage2D(gl.TEXTURE_2D, 0, 0, 0, card);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        hasTex = true;
      } catch (e) { console.error("MeltingCancel upload", e); }
    };

    // ---- state: hover drives a melt amount m (the clip's physics)
    const restFill = () => Math.max(0, Math.min(100, props.current.projectsUsed / Math.max(1, props.current.projectsTotal) * 100));
    const S = { m: 0, m0: 0, v: 0, t: 0, hot: false, keep: false, hotT: 0, coolT: 0, fillP: restFill() };
    const resetS = () => { S.m = 0; S.m0 = 0; S.v = 0; S.hot = false; S.keep = false; S.hotT = 0; S.coolT = 0; S.fillP = restFill(); };
    const ret = (t: number) => {
      // like stretched elastic: slow to start, then it snaps home, overshoots once and settles
      const T1 = 1.25, PW = 2.2;
      if (t < T1) return 1 - Math.pow(t / T1, PW);
      const s = t - T1, V = PW / T1, w = Math.PI / 0.36;
      return -(V / w) * Math.sin(w * s) * Math.exp(-3.4 * s);
    };
    const step = (dt: number) => {
      if (S.hot) { S.v = S.hotT < 3.3 ? 0.035 : 0.15 + 0.55 * Math.max(S.m, 0); S.m = Math.min(1.12, S.m + S.v * dt); S.hotT += dt; S.coolT = 0; S.m0 = S.m; }
      else { S.hotT = 0; S.coolT += dt; S.m = S.m0 * ret(S.coolT); }
      const target = S.hot ? 0 : restFill();
      S.fillP += (target - S.fillP) * Math.min(1, dt * (S.hot ? 1.1 : 3.5));
      S.t += dt;
    };
    let lastHTML = "", warnFade = 1;
    const applyHTML = () => {
      const p = props.current;
      canB.classList.toggle("mcx-hov", S.hot); keepB.classList.toggle("mcx-hov", S.keep); card.classList.toggle("mcx-hot", S.hot);
      let w = "", ok = false;
      if (S.hot) w = p.warning.slice(0, Math.max(0, Math.floor((S.hotT - 0.25) * 30)));
      else if (S.m0 > 0.05 && S.coolT > 1.0) { w = p.relief.slice(0, Math.max(0, Math.floor((S.coolT - 1.0) * 34))); ok = true; }
      const cl = S.hot ? p.cancelHotLabel : p.cancelLabel, sl = S.hot ? p.statusHot : p.statusActive;
      const cn = Math.round(S.fillP / 100 * Math.max(1, p.projectsTotal)) + " of " + p.projectsTotal;
      const fp = S.fillP.toFixed(1), op = warnFade.toFixed(2);
      const key = [S.hot, S.keep, w, ok, fp, cl, sl, cn, op].join("|");
      if (key === lastHTML) return;
      lastHTML = key;
      if (canB.textContent !== cl) canB.textContent = cl;
      if (stEl.textContent !== sl) stEl.textContent = sl;
      if (warnEl.textContent !== w) warnEl.textContent = w;
      warnEl.classList.toggle("mcx-ok", ok);
      warnEl.style.opacity = op;
      fillEl.style.width = fp + "%";
      if (cntEl.textContent !== cn) cntEl.textContent = cn;
      cv?.requestPaint?.();
    };
    const dripBuf = new Float32Array(36);
    const render = () => {
      if (!gl || !cv || !prog) return;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      if (!hasTex || W < 2 || H < 2) return;
      const m = S.m, mp = Math.max(0, m);
      const mm = Math.min(1, mp), YF = CH * YFK, dk = Math.max(0, props.current.drips);
      let pud = 0;
      for (let i = 0; i < 9; i++) {
        const d = DR[i], x = d[0] * CW, r = (x - CW * 0.5) / (CW * 0.5);
        const edge = CH + mm * CH * (0.04 + 0.022 * Math.sin(x / CW * 8 + 1.3) + 0.05 * Math.max(1 - r * r, 0));
        const raw = d[2] * dk * Math.pow(mp, d[3]), room = YF + 4 - edge;
        pud += Math.max(0, raw - room + 14) / 70;
        dripBuf[i * 4] = x; dripBuf[i * 4 + 1] = d[1]; dripBuf[i * 4 + 2] = Math.min(raw, room); dripBuf[i * 4 + 3] = i;
      }
      pud = Math.min(1, pud); pud = pud * pud * (3 - 2 * pud);
      const t = S.t;
      gl.useProgram(prog); gl.bindVertexArray(vao); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(U.uTex, 0); gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uDpr, DPR); gl.uniform1f(U.uSC, SC);
      gl.uniform2f(U.uOrg, OX, OY); gl.uniform2f(U.uCard, CW, CH); gl.uniform1f(U.uM, m); gl.uniform1f(U.uT, t);
      gl.uniform1f(U.uBreath, reduced ? 0 : 0.006 * Math.sin(t * 1.7) * (1 - Math.min(1, Math.abs(m) * 3)));
      gl.uniform4fv(U.uD, dripBuf); gl.uniform2f(U.uUV, uvx, uvy); gl.uniform1f(U.uPud, pud);
      gl.uniform4f(U.uShc, shc[0], shc[1], shc[2], shc[3]);
      gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    if (cv) {
      cv.onpaint = () => { upload(); if (!raf) render(); };
      cv.requestPaint?.();
    }

    // ---- buttons on screen (resting card), for the cursor and live hit-testing
    const btnBox = (el: HTMLElement) => [OX + el.offsetLeft * SC, OY + el.offsetTop * SC, el.offsetWidth * SC, el.offsetHeight * SC];
    const inBox = (x: number, y: number, b: number[]) => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3];
    const ctr = (el: HTMLElement) => { const b = btnBox(el); return [b[0] + b[2] * 0.74, b[1] + b[3] * 0.8]; };
    const ease = (x: number) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    const lerp = (a: number[], b: number[], k: number) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

    // ---- input
    let mx = -1, my = -1, touchHot = false, focusHot = false, focusKeep = false;
    let isLive = false, lastInput = 0, tc = T0;
    const local = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      const kx = root.offsetWidth / (r.width || 1), ky = root.offsetHeight / (r.height || 1);
      return [(e.clientX - r.left) * kx, (e.clientY - r.top) * ky];
    };
    const takeOver = () => {
      if (!isLive) { isLive = true; S.keep = false; warnFade = 1; }
      lastInput = performance.now();
      cur.classList.remove("mcx-curon");
      kick();
    };
    const onMove = (e: PointerEvent) => {
      const pt = local(e);
      if (e.pointerType === "mouse" || e.pointerType === "pen") { mx = pt[0]; my = pt[1]; }
      takeOver();
    };
    const onDown = (e: PointerEvent) => {
      const pt = local(e);
      if (e.pointerType !== "mouse") {
        touchHot = inBox(pt[0], pt[1], btnBox(canB));
        if (inBox(pt[0], pt[1], btnBox(keepB))) { touchHot = false; S.keep = true; }
      }
      takeOver();
    };
    const onLeave = () => { mx = -1; my = -1; root.style.cursor = ""; };
    const onFocusC = () => { focusHot = true; takeOver(); };
    const onBlurC = () => { focusHot = false; kick(); };
    const onFocusK = () => { focusKeep = true; takeOver(); };
    const onBlurK = () => { focusKeep = false; kick(); };

    const liveStep = (dt: number) => {
      const hc = inBox(mx, my, btnBox(canB)) || touchHot || focusHot;
      const hk = inBox(mx, my, btnBox(keepB)) || focusKeep;
      S.hot = hc;
      if (hk) S.keep = true;
      if (hc) S.keep = false;
      root.style.cursor = inBox(mx, my, btnBox(canB)) || inBox(mx, my, btnBox(keepB)) ? "pointer" : "";
      if (!reduced) for (let k = 0; k < 4; k++) step(dt / 4);
      else S.fillP = S.hot ? 0 : restFill();
    };
    const autoStep = (dt: number) => {
      const n = Math.max(1, Math.ceil(dt * 240));
      for (let k = 0; k < n; k++) {
        tc += dt / n;
        if (tc >= LOOP) { tc = T0; resetS(); }
        S.hot = tc >= HOT_AT && tc < KEEP_AT; S.keep = tc >= KEEP_AT && tc < KEEP_END;
        step(dt / n);
      }
      const p0 = [W * 0.965, H * 0.9], pc = ctr(canB), pk = ctr(keepB), t = tc;
      let pos: number[];
      if (t < 0.55) pos = [p0[0] + Math.sin(t * 2) * 4, p0[1]];
      else if (t < 1.22) pos = lerp(p0, pc, ease((t - 0.55) / 0.67));
      else if (t < 6.45) pos = [pc[0] + Math.sin(t * 1.3) * 2, pc[1] + Math.cos(t * 1.1) * 1.5];
      else if (t < 7.0) pos = lerp(pc, pk, ease((t - 6.45) / 0.55));
      else if (t < 10.1) pos = [pk[0] + Math.sin(t * 0.9) * 2, pk[1]];
      else pos = lerp(pk, p0, ease(Math.min(1, (t - 10.1) / 0.8)));
      const k = Math.max(0.6, Math.min(1, SC * 1.6));
      cur.style.transform = `translate(${(pos[0] - 6 * k).toFixed(1)}px,${(pos[1] - 3 * k).toFixed(1)}px) scale(${k.toFixed(3)})`;
      cur.style.transformOrigin = "0 0";
      cur.classList.add("mcx-curon");
      cur.classList.toggle("mcx-onbtn", t > 1.05 && t < 10.3);
      warnFade = t > 10 ? Math.max(0, 1 - (t - 10) / 0.8) : 1;
    };

    // ---- loop
    let raf = 0, last = 0, visible = true;
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      const p = props.current;
      const sp = Math.max(0, p.speed);
      // back to autoplay after 6 s without input, unless the visitor is still resting on a button
      if (isLive && p.autoplay && !reduced && now - lastInput > 6000 && !focusHot && !focusKeep && !touchHot && !inBox(mx, my, btnBox(canB)) && !inBox(mx, my, btnBox(keepB))) { isLive = false; tc = T0; mx = -1; my = -1; }
      if (!isLive && p.autoplay && !reduced) autoStep(dt * sp);
      else { cur.classList.remove("mcx-curon"); warnFade = 1; liveStep(dt * sp); }
      applyHTML();
      render();
      if (!reduced && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    function kick() {
      if (raf || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    refreshRef.current = () => { lastHTML = ""; S.fillP = S.hot ? 0 : restFill(); readTheme(); kick(); };

    // theme changes: watch the class / data-theme of every ancestor (where a `.dark` toggle lives)
    const mo = new MutationObserver(() => { readTheme(); render(); kick(); });
    for (let el: HTMLElement | null = root.parentElement; el; el = el.parentElement) mo.observe(el, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    const ro = new ResizeObserver(() => { layout(); render(); kick(); });
    const io = new IntersectionObserver((ens) => {
      visible = ens[ens.length - 1].isIntersecting;
      if (visible) kick();
    });
    const onVis = () => { if (!document.hidden) kick(); };
    layout();
    ro.observe(root); io.observe(root);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointerleave", onLeave);
    canB.addEventListener("focus", onFocusC); canB.addEventListener("blur", onBlurC);
    keepB.addEventListener("focus", onFocusK); keepB.addEventListener("blur", onBlurK);
    document.addEventListener("visibilitychange", onVis);
    kick();

    return () => {
      cancelAnimationFrame(raf); raf = 0;
      refreshRef.current = null;
      mo.disconnect(); ro.disconnect(); io.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointerleave", onLeave);
      canB.removeEventListener("focus", onFocusC); canB.removeEventListener("blur", onBlurC);
      keepB.removeEventListener("focus", onFocusK); keepB.removeEventListener("blur", onBlurK);
      document.removeEventListener("visibilitychange", onVis);
      root.style.cursor = "";
      card.style.transform = "";
      cur.classList.remove("mcx-curon");
      if (cv) cv.onpaint = null;
      if (gl) {
        for (const sh of shaders) gl.deleteShader(sh);
        gl.deleteProgram(prog); gl.deleteBuffer(vb); gl.deleteVertexArray(vao); gl.deleteTexture(tex);
      }
    };
  }, [mode]);

  const featKey = features.join("\u0001");
  React.useEffect(() => { refreshRef.current?.(); }, [theme, accent, drips, speed, autoplay, statusActive, statusHot, cancelLabel, cancelHotLabel, warning, relief, projectsUsed, projectsTotal, cardLabel, plan, planEm, price, period, renews, meterLabel, keepLabel, featKey]);

  const isDef = accent.toLowerCase() === DEF_ACCENT;
  const vars = {
    "--mc-accent": accent,
    "--mc-bar": isDef ? "linear-gradient(90deg,#9dff3a,#d9ff4a)" : `linear-gradient(90deg,${accent},color-mix(in srgb,${accent} 70%,#fff))`,
    "--mc-keep-hov": isDef ? "#e2ff6e" : `color-mix(in srgb,${accent} 72%,#fff)`,
    "--mc-glow1": `color-mix(in srgb,${accent} 33%,transparent)`,
    "--mc-glow2": `color-mix(in srgb,${accent} 53%,transparent)`,
  } as React.CSSProperties;

  const cardEl = (
    <div ref={cardRef} className="mcx-card" {...(mode === "gl" ? drawableAttr : {})}>
      <div className="mcx-top"><span className="mcx-eye">{cardLabel}</span><span className="mcx-badge"><i /><span className="mcx-st" /></span></div>
      <div className="mcx-h1">{plan} <em>{planEm}</em></div>
      <div className="mcx-price"><b>{price}</b><span>{period}</span><small>{renews}</small></div>
      <ul className="mcx-ul">
        {features.slice(0, 6).map((f, i) => (
          <li key={i}><svg viewBox="0 0 24 24" aria-hidden="true"><circle className="mcx-ck" cx="12" cy="12" r="12" /><path d={CHECK} fill="none" stroke="#1a0a3a" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>{f}</li>
        ))}
      </ul>
      <div className="mcx-meter"><div className="mcx-mrow"><span>{meterLabel}</span><span className="mcx-cnt" /></div><div className="mcx-bar"><i className="mcx-fill" /></div></div>
      <div className="mcx-warn" aria-live="polite" />
      <div className="mcx-btns">
        <button className="mcx-keep" type="button" onClick={onKeep}>{keepLabel}</button>
        <button className="mcx-cancel" type="button" onClick={onCancel} />
      </div>
    </div>
  );

  return (
    <div
      ref={rootRef}
      className={`mcx${mode === "fallback" ? " mcx-fb" : ""}${className ? " " + className : ""}`}
      data-lay="wide"
      data-mc-theme={theme === "auto" ? undefined : theme}
      style={{ ...vars, ...style }}
    >
      <style>{CSS}</style>
      <div className="mcx-bg" />
      <div ref={hlRef} className="mcx-hl"><div className="mcx-k">{eyebrow}</div><div ref={h2Ref} className="mcx-h2">{headline} <em>{headlineEm}</em></div></div>
      {mode === "gl" && <canvas ref={canvasRef} className="mcx-cv" {...canvasAttrs}>{cardEl}</canvas>}
      {mode === "fallback" && cardEl}
      <div ref={curRef} className="mcx-cur" aria-hidden="true">
        <svg className="mcx-arrow" viewBox="0 0 24 24"><path d="M5 2.5v17.2l4.3-4.1 2.7 6.3 3-1.3-2.7-6.2h6z" fill="#fff" stroke="#111" strokeWidth="1.4" strokeLinejoin="round" /></svg>
        <svg className="mcx-hand" viewBox="0 0 24 24"><path d="M9 11V4.2a1.6 1.6 0 013.2 0V10l.1-1.6a1.6 1.6 0 013.1 0v1.9a1.6 1.6 0 013.1.2v1.6a1.5 1.5 0 012.9.3V16c0 3.6-2.6 6.4-6.2 6.4h-1.6c-2.2 0-3.6-.9-4.9-2.6L5 15.4a1.6 1.6 0 012.5-2z" fill="#fff" stroke="#111" strokeWidth="1.3" strokeLinejoin="round" /></svg>
      </div>
      {mode === "gl" && badge && <div className="mcx-tag mcx-real"><i /><b>{badgeLabel}</b><span>{badgeDetail}</span></div>}
      {mode === "fallback" && <div className="mcx-tag mcx-fbk"><i /><b>{fallbackLabel}</b></div>}
    </div>
  );
}

export default MeltingCancel;
