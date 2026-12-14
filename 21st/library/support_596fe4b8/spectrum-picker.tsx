"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  type KeyboardEvent as RKeyboardEvent,
  type PointerEvent as RPointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export type SpectrumPickerProps = {
  /** wavelength to start on, 405 to 695 nm */
  wavelength?: number;
  onChange?: (color: { hex: string; wavelength: number; hue: number }) => void;
  sound?: boolean;
  /** 0 to 1 */
  volume?: number;
  autoplay?: boolean;
  className?: string;
};

// ───────────── sound: small synthesised notes, no audio files. The browser keeps it silent until the visitor has
// clicked or pressed a key somewhere on the page, so autoplay only makes sound once someone is using the page. ─────────────

type Engine = { ctx: AudioContext; noise: AudioBuffer };
const ENGINE_KEY = "__uiSoundEngine";
const engine = () =>
  (globalThis as unknown as Record<string, Engine | undefined>)[ENGINE_KEY] ??
  null;
function unlockAudio() {
  const g = globalThis as unknown as Record<string, Engine | undefined>;
  const e = g[ENGINE_KEY];
  if (e) {
    if (e.ctx.state === "suspended") void e.ctx.resume();
    return;
  }
  const AC =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AC) return;
  const ctx = new AC();
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  g[ENGINE_KEY] = { ctx, noise };
}

type NoteOpts = {
  at?: number;
  dur?: number;
  gain?: number;
  type?: OscillatorType;
  glide?: number;
  bell?: number;
};
type Sound = {
  /** a soft glassy note: a sine with a faint bell partial above it */
  note: (freq: number, o?: NoteOpts) => void;
  /** air moving: filtered noise swept from one pitch to another */
  whoosh: (
    from: number,
    to: number,
    o?: { at?: number; dur?: number; gain?: number },
  ) => void;
  /** a tiny dry click */
  tick: (o?: { at?: number; freq?: number; gain?: number }) => void;
};

function useSound(enabled: boolean, volume: number): Sound {
  useEffect(() => {
    if (!enabled) return;
    window.addEventListener("pointerdown", unlockAudio, true);
    window.addEventListener("keydown", unlockAudio, true);
    return () => {
      window.removeEventListener("pointerdown", unlockAudio, true);
      window.removeEventListener("keydown", unlockAudio, true);
    };
  }, [enabled]);
  const on = useRef(enabled);
  on.current = enabled;
  const vol = useRef(volume);
  vol.current = Math.max(0, Math.min(1, volume));
  return useMemo(() => {
    const live = () => {
      const e = engine();
      return e && on.current && vol.current > 0 && e.ctx.state === "running"
        ? e
        : null;
    };
    const env = (
      ctx: AudioContext,
      t: number,
      peak: number,
      attack: number,
      dur: number,
    ) => {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      return g;
    };
    return {
      note(freq, o = {}) {
        const e = live();
        if (!e) return;
        const { ctx } = e;
        const t = ctx.currentTime + 0.01 + (o.at ?? 0);
        const dur = o.dur ?? 0.3;
        const peak = (o.gain ?? 0.14) * vol.current;
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 7000;
        lp.connect(ctx.destination);
        const g = env(ctx, t, peak, 0.006, dur);
        g.connect(lp);
        const a = ctx.createOscillator();
        a.type = o.type ?? "sine";
        a.frequency.setValueAtTime(freq, t);
        if (o.glide)
          a.frequency.exponentialRampToValueAtTime(o.glide, t + dur * 0.6);
        a.connect(g);
        a.start(t);
        a.stop(t + dur + 0.05);
        const bell = o.bell ?? 0.25;
        if (bell > 0) {
          const g2 = env(ctx, t, peak * bell, 0.003, dur * 0.4);
          g2.connect(lp);
          const b = ctx.createOscillator();
          b.frequency.setValueAtTime(freq * 2.76, t);
          if (o.glide)
            b.frequency.exponentialRampToValueAtTime(
              o.glide * 2.76,
              t + dur * 0.6,
            );
          b.connect(g2);
          b.start(t);
          b.stop(t + dur * 0.4 + 0.05);
        }
      },
      whoosh(from, to, o = {}) {
        const e = live();
        if (!e) return;
        const { ctx, noise } = e;
        const t = ctx.currentTime + 0.01 + (o.at ?? 0);
        const dur = Math.min(0.95, o.dur ?? 0.4);
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.Q.value = 1.1;
        bp.frequency.setValueAtTime(from, t);
        bp.frequency.exponentialRampToValueAtTime(to, t + dur);
        const g = ctx.createGain();
        const peak = (o.gain ?? 0.08) * vol.current;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(
          Math.max(0.0002, peak),
          t + dur * 0.35,
        );
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(bp).connect(g).connect(ctx.destination);
        src.start(t, Math.random() * 0.3);
        src.stop(t + dur + 0.05);
      },
      tick(o = {}) {
        const e = live();
        if (!e) return;
        const { ctx, noise } = e;
        const t = ctx.currentTime + 0.005 + (o.at ?? 0);
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = o.freq ?? 3200;
        bp.Q.value = 4;
        const g = env(ctx, t, (o.gain ?? 0.09) * vol.current, 0.001, 0.03);
        src.connect(bp).connect(g).connect(ctx.destination);
        src.start(t, Math.random() * 0.5);
        src.stop(t + 0.05);
      },
    } satisfies Sound;
  }, []);
}

const I = {
  copy: "M184 64H40a8 8 0 0 0-8 8v144a8 8 0 0 0 8 8h144a8 8 0 0 0 8-8V72a8 8 0 0 0-8-8m-8 144H48V80h128Zm48-168v144a8 8 0 0 1-16 0V48H72a8 8 0 0 1 0-16h144a8 8 0 0 1 8 8",
  check:
    "m232.49 80.49l-128 128a12 12 0 0 1-17 0l-56-56a12 12 0 1 1 17-17L96 183L215.51 63.51a12 12 0 0 1 17 17Z",
};
const Ico = ({ d, size }: { d: string; size: number }) => (
  <svg
    viewBox="0 0 256 256"
    width={size}
    height={size}
    style={{ display: "block", flex: "none" }}
    aria-hidden="true"
  >
    <path fill="currentColor" d={d} />
  </svg>
);

const H = 540;
const N = 16; // wavelengths traced through the glass
const NMS = Array.from({ length: N }, (_, i) => 400 + (i * 300) / (N - 1));
const mono =
  "ui-monospace, 'SF Mono', SFMono-Regular, 'JetBrains Mono', Menlo, monospace";
const sans =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', system-ui, sans-serif";

/* ---------------------------------------------------------------- colour of light */
const bump = (x: number, y: number) => Math.min(1, Math.max(0, 1 - x * x - y));
function spectral(nm: number): [number, number, number] {
  const x = Math.min(1, Math.max(0, (nm - 400) / 300));
  const c1 = [3.54585104, 2.93225262, 2.41593945],
    x1 = [0.69549072, 0.49228336, 0.2769988],
    y1 = [0.02312639, 0.15225084, 0.52607955];
  const c2 = [3.9030714, 3.21182957, 3.96587128],
    x2 = [0.11748627, 0.86755042, 0.6607786],
    y2 = [0.8489713, 0.88445281, 0.73949448];
  return [0, 1, 2].map(
    (i) => bump(c1[i] * (x - x1[i]), y1[i]) + bump(c2[i] * (x - x2[i]), y2[i]),
  ) as [number, number, number];
}
function colourOf(nm: number) {
  const s = spectral(nm);
  const m = Math.max(...s, 1e-4);
  const c = s.map((v) => Math.min(1, v / m));
  const [r, g, b] = c;
  const mx = Math.max(r, g, b),
    mn = Math.min(r, g, b);
  let h = 0;
  if (mx !== mn) {
    const d = mx - mn;
    h =
      mx === r
        ? ((g - b) / d) % 6
        : mx === g
          ? (b - r) / d + 2
          : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return {
    hex:
      "#" +
      c
        .map((v) =>
          Math.round(v * 255)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")
        .toUpperCase(),
    hue: Math.round(h),
  };
}

/* ---------------------------------------------------------------- the optics: Snell's law with dispersion */
type V2 = [number, number];
const sub = (a: V2, b: V2): V2 => [a[0] - b[0], a[1] - b[1]];
const dot = (a: V2, b: V2) => a[0] * b[0] + a[1] * b[1];
const unit = (a: V2): V2 => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};
const index = (nm: number) => 1.5 + (2.3 * 0.012) / (nm / 1000) ** 2; // Cauchy, dispersion exaggerated so the colours part on screen
const prismAt = (C: V2, R: number, phi: number): V2[] =>
  [90, 210, 330].map((d) => [
    C[0] + R * Math.cos((d * Math.PI) / 180 + phi),
    C[1] + R * Math.sin((d * Math.PI) / 180 + phi),
  ]);
function edgeHit(o: V2, d: V2, V: V2[], skip: number) {
  let best: { t: number; p: V2; edge: number; n: V2 } | null = null;
  const c: V2 = [
    (V[0][0] + V[1][0] + V[2][0]) / 3,
    (V[0][1] + V[1][1] + V[2][1]) / 3,
  ];
  for (let i = 0; i < 3; i++) {
    if (i === skip) continue;
    const a = V[i],
      e = sub(V[(i + 1) % 3], a);
    const den = d[0] * e[1] - d[1] * e[0];
    if (Math.abs(den) < 1e-9) continue;
    const w = sub(a, o);
    const t = (w[0] * e[1] - w[1] * e[0]) / den;
    const s = (w[0] * d[1] - w[1] * d[0]) / den;
    if (t > 1e-6 && s >= 0 && s <= 1 && (!best || t < best.t)) {
      const p: V2 = [o[0] + d[0] * t, o[1] + d[1] * t];
      let n = unit([e[1], -e[0]]);
      if (dot(n, sub(p, c)) < 0) n = [-n[0], -n[1]];
      best = { t, p, edge: i, n };
    }
  }
  return best;
}
function refract(d: V2, n: V2, eta: number): V2 | null {
  let cosi = -dot(d, n);
  let nn = n;
  if (cosi < 0) {
    cosi = -cosi;
    nn = [-n[0], -n[1]];
  }
  const k = 1 - eta * eta * (1 - cosi * cosi);
  if (k < 0) return null;
  const f = eta * cosi - Math.sqrt(k);
  return unit([eta * d[0] + f * nn[0], eta * d[1] + f * nn[1]]);
}
const reflect = (d: V2, n: V2): V2 => {
  const k = 2 * dot(d, n);
  return [d[0] - k * n[0], d[1] - k * n[1]];
};
function trace(o: V2, d: V2, V: V2[], nm: number) {
  const n = index(nm);
  const h1 = edgeHit(o, d, V, -1);
  if (!h1) return null;
  const d1 = refract(d, h1.n, 1 / n);
  if (!d1) return null;
  const h2 = edgeHit(h1.p, d1, V, h1.edge);
  if (!h2) return null;
  const out = refract(d1, [-h2.n[0], -h2.n[1]], n);
  if (!out) return null;
  const r1 = reflect(d1, h2.n);
  const h3 = edgeHit(h2.p, r1, V, h2.edge);
  const rout = h3 ? refract(r1, [-h3.n[0], -h3.n[1]], n) : null;
  return {
    E: h1.p,
    X: h2.p,
    out,
    ext: reflect(d, h1.n),
    R: h3 ? h3.p : h2.p,
    rout: rout ?? r1,
    inc: Math.acos(Math.min(1, Math.abs(dot(d, h1.n)))),
  };
}

/* ---------------------------------------------------------------- the picture */
const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FS = `precision highp float;
uniform vec2 uRes;uniform float uDpr,uT,uK;
uniform vec2 uV0,uV1,uV2,uDep,uIn,uE,uXm,uExt,uR,uS,uDm,uSel3;
uniform vec2 uX[${N}];uniform vec2 uD[${N}];uniform vec2 uRo[3];
uniform vec3 uNorm,uSel;uniform vec3 uC[${N}];
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 bump3(vec3 x,vec3 y){return clamp(1.-x*x-y,0.,1.);}
vec3 spec(float w){float x=clamp((w-400.)/300.,0.,1.);
 return bump3(vec3(3.54585104,2.93225262,2.41593945)*(x-vec3(.69549072,.49228336,.2769988)),vec3(.02312639,.15225084,.52607955))
  +bump3(vec3(3.9030714,3.21182957,3.96587128)*(x-vec3(.11748627,.86755042,.6607786)),vec3(.8489713,.88445281,.73949448));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){return .55*vn(p)+.3*vn(p*2.03+7.1)+.15*vn(p*4.1+3.3);}
float seg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float t=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*t);}
float tri(vec2 p,vec2 p0,vec2 p1,vec2 p2){vec2 e0=p1-p0,e1=p2-p1,e2=p0-p2,v0=p-p0,v1=p-p1,v2=p-p2;
 vec2 q0=v0-e0*clamp(dot(v0,e0)/dot(e0,e0),0.,1.),q1=v1-e1*clamp(dot(v1,e1)/dot(e1,e1),0.,1.),q2=v2-e2*clamp(dot(v2,e2)/dot(e2,e2),0.,1.);
 float s=sign(e0.x*e2.y-e0.y*e2.x);
 vec2 d=min(min(vec2(dot(q0,q0),s*(v0.x*e0.y-v0.y*e0.x)),vec2(dot(q1,q1),s*(v1.x*e1.y-v1.y*e1.x))),vec2(dot(q2,q2),s*(v2.x*e2.y-v2.y*e2.x)));
 return -sqrt(d.x)*sign(d.y);}
// a ray of light: a hot core, a soft body and a wide halo
float ray(vec2 p,vec2 o,vec2 d,float w,float len,out float along){vec2 v=p-o;along=dot(v,d);float perp=abs(v.x*d.y-v.y*d.x);
 float on=smoothstep(-2.,2.,along)*smoothstep(len+2.,len-12.,along);
 return on*(exp(-perp*perp/(w*w))+.32*exp(-perp*perp/(w*w*7.))+.1*exp(-perp/(w*5.)));}
void main(){
 vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr;
 float K=uK;
 vec3 col=vec3(0.);
 vec2 c=(uV0+uV1+uV2)/3.;
 float dP=tri(p,uV0,uV1,uV2);
 float dB=tri(p,uV0+uDep,uV1+uDep,uV2+uDep);
 bool inP=dP<0.;
 float a;
 // the air is never perfectly clear: a slow drifting haze the light scatters in
 vec2 dIn0=normalize(uE-uIn);
 float nearIn=abs((p-uIn).x*dIn0.y-(p-uIn).y*dIn0.x);
 vec2 vq=p-uXm;vec2 dq=uD[${N / 2}];float nearOut=abs(vq.x*dq.y-vq.y*dq.x)-max(0.,dot(vq,dq))*.35;
 float haze=min(nearIn,nearOut)<90.*K?.55+.9*fbm(p/(70.*K)+vec2(uT*.035,-uT*.02)):1.;
 float flick=1.+.012*sin(uT*7.3)+.008*sin(uT*13.7);
 // white light in, with a wide soft bloom
 vec2 dIn=normalize(uE-uIn);
 float bIn=ray(p,uIn,dIn,3.4*K,length(uE-uIn),a)*flick;
 float pIn=abs((p-uIn).x*dIn.y-(p-uIn).y*dIn.x);
 float volIn=exp(-pIn/(14.*K))*haze*smoothstep(uE.x+20.*K,uE.x-30.*K,p.x);
 col+=vec3(.92,.95,1.)*volIn*.1;
 col+=vec3(1.,.99,.97)*bIn*1.25+vec3(.9,.93,1.)*.06*exp(-abs(p.y-uE.y)/(60.*K))*smoothstep(uE.x+30.*K,uE.x-40.*K,p.x);
 // a little of it bounces off the first face
 if(!inP)col+=vec3(.85,.88,1.)*ray(p,uE,uExt,2.6*K,900.,a)*.1*exp(-a/(140.*K));
 // inside the glass
 if(inP){
  col+=vec3(1.)*ray(p,uE,normalize(uXm-uE),3.*K,length(uXm-uE),a)*.95*flick;
  // the glass itself glows a little around the light running through it
  float dI=seg(p,uE,uXm);
  col+=vec3(.85,.9,1.)*.09*exp(-dI/(16.*K));
  // just before the far face the colours already begin to part
  vec2 di=normalize(uXm-uE);float pi=(p-uXm).x*di.y-(p-uXm).y*di.x;
  col+=spec(mix(700.,400.,smoothstep(-9.*K,9.*K,pi)))*.3*exp(-length(p-uXm)/(16.*K))*exp(-abs(pi)/(10.*K));
  col+=vec3(.9,.95,1.)*ray(p,uXm,normalize(uR-uXm),1.6*K,length(uR-uXm),a)*.22;
 }
 // the spectrum: every wavelength leaves the glass on its own line and the colours pull apart with distance
 vec3 sp=vec3(0.);
 float beyond=dot(p-uS,uDm);
 if(!inP){
  // skip the sum entirely for pixels nowhere near the fan
  vec2 vm=p-uXm;vec2 dm=uD[${N / 2}];float alm=dot(vm,dm);float pm=abs(vm.x*dm.y-vm.y*dm.x);
  bool nearFan=alm>-4.*K&&pm<(40.+alm*.35)*K;
  if(nearFan)for(int i=0;i<${N};i++){
   vec2 v=p-uX[i];float al=dot(v,uD[i]);
   if(al>0.){
    float perp=v.x*uD[i].y-v.y*uD[i].x;
    float w=(3.+al*.009)*K;
    float g=exp(-perp*perp/(w*w));
    float halo=exp(-abs(perp)/((9.+al*.06)*K));
    sp+=uC[i]*(g+.16*halo*haze)*smoothstep(0.,6.,al);
   }
  }
  sp/=uNorm;
  sp*=1.6;
  vec2 tg0=vec2(-uDm.y,uDm.x);
  float onBar=1.-smoothstep(46.*K,70.*K,abs(dot(p-uS,tg0)));
  float stop=1.-smoothstep(-1.*K,2.*K,beyond)*onBar*.94;
  col+=sp*stop*flick;
  // the warm edge of the beam glows, as red light does on a dark wall
  vec2 vr=p-uX[${N - 1}];float ar=dot(vr,uD[${N - 1}]);
  if(ar>0.){float pr=vr.x*uD[${N - 1}].y-vr.y*uD[${N - 1}].x;col+=vec3(1.,.45,.12)*.16*exp(-abs(pr)/((16.+ar*.12)*K))*smoothstep(0.,60.,ar)*stop;}
  // a faint rainbow from light that bounced once inside the glass
  for(int j=0;j<3;j++){vec3 rc=j==0?vec3(1.,.25,.2):j==1?vec3(.3,1.,.4):vec3(.35,.4,1.);col+=rc*ray(p,uR,uRo[j],1.8*K,700.,a)*.09*exp(-a/(260.*K));}
 }
 // the glass prism: a darkened body, bevelled rims lit from above, and the faces running back
 vec2 n0=normalize(vec2(uV1.y-uV0.y,uV0.x-uV1.x));if(dot(n0,(uV0+uV1)*.5-c)<0.)n0=-n0;
 vec2 n1=normalize(vec2(uV2.y-uV1.y,uV1.x-uV2.x));if(dot(n1,(uV1+uV2)*.5-c)<0.)n1=-n1;
 vec2 n2=normalize(vec2(uV0.y-uV2.y,uV2.x-uV0.x));if(dot(n2,(uV2+uV0)*.5-c)<0.)n2=-n2;
 float e0=seg(p,uV0,uV1),e1=seg(p,uV1,uV2),e2=seg(p,uV2,uV0);
 vec2 nn=e0<e1&&e0<e2?n0:e1<e2?n1:n2;
 float lit=max(0.,dot(nn,normalize(vec2(-.35,-1.))));
 if(inP){
  float gl=dot(p-c,normalize(vec2(-.6,-.8)))/(90.*K);
  col=col*.7+vec3(.028,.03,.035)+vec3(.07,.072,.08)*smoothstep(-.6,1.,gl);
  // a bevelled edge: a lit ledge, then a thin dark line where it meets the face
  float ledge=smoothstep(-6.5*K,-1.2*K,dP);
  col+=vec3(.2,.21,.24)*ledge*(.15+lit);
  col*=1.-.55*exp(-abs(dP+6.5*K)/(.7*K));
  col+=vec3(.06,.062,.07)*exp(dP/(12.*K))*(.4+lit);
 }else if(dB<0.){col=col*.8+vec3(.03,.031,.036)+vec3(.05)*exp(dB/(5.*K));}
 col+=vec3(.92,.94,1.)*(exp(-abs(dP)/(.6*K))*(.3+.85*lit)+.08*exp(-abs(dP)/(3.*K))*lit);
 // glass edges split light a touch, warm on the outside and cool on the inside
 col+=vec3(.14,.03,0.)*exp(-abs(dP-.9*K)/(.6*K))*(.3+lit)+vec3(0.,.04,.16)*exp(-abs(dP+.9*K)/(.6*K))*(.3+lit);
 col+=vec3(.7,.72,.8)*exp(-abs(dB)/(.6*K))*.14;
 float sideE=min(min(seg(p,uV0,uV0+uDep),seg(p,uV1,uV1+uDep)),seg(p,uV2,uV2+uDep));
 col+=vec3(.75,.78,.85)*exp(-sideE/(.6*K))*.22;
 // light caught where the beam goes in and comes out
 col+=vec3(1.)*(1.1*exp(-length(p-uE)/(4.*K))+.3*exp(-length(p-uE)/(20.*K)));
 col+=vec3(1.,.99,.96)*(.9*exp(-length(p-uXm)/(5.*K))+.28*exp(-length(p-uXm)/(26.*K)));
 // the slit: a thin glass bar across the beam that lets one colour through
 vec2 tg=vec2(-uDm.y,uDm.x);
 vec2 q=p-uS;float across=dot(q,uDm),alongBar=dot(q,tg);
 float bar=step(abs(alongBar),46.*K)*smoothstep(2.6*K,1.6*K,abs(across));
 float gap=smoothstep(1.2*K,2.4*K,abs(alongBar));
 col=mix(col,vec3(.11,.115,.125)+sp*1.3,bar*gap);
 col+=vec3(.6,.62,.68)*step(abs(alongBar),46.*K)*exp(-abs(abs(across)-2.6*K)/(.5*K))*.5;
 // light landing on the bar spreads a little into the glass around it
 col+=sp*.4*exp(-abs(across)/(5.*K))*step(abs(alongBar),46.*K)*step(across,0.);
 // the colour that made it through
 float ds=length(q);
 col+=uSel*(1.6*exp(-ds/(3.*K))+.6*exp(-ds/(13.*K))+.18*exp(-ds/(40.*K)));
 if(beyond>0.)col+=uSel*ray(p,uS,uSel3,1.7*K,800.,a)*.75*exp(-a/(160.*K));
 // dust drifting through the light, only visible where a beam catches it
 float lum=bIn*.6+volIn*1.5+dot(sp,vec3(.3))*(inP?0.:1.);
 vec2 mp=p/(5.*K)+vec2(uT*.9,-uT*.45);vec2 ce=floor(mp);float rh=h(ce);
 vec2 fo=fract(mp)-.5-(vec2(h(ce+1.3),h(ce+2.7))-.5)*.6;
 float mote=step(.982,rh)*smoothstep(.16,0.,length(fo))*(.55+.45*sin(uT*2.3+rh*60.));
 col+=vec3(1.,.98,.95)*mote*clamp(lum,0.,1.)*1.3;
 // grain, and a gentle tone curve so bright light rolls off instead of clipping
 col+=(h(p*uDpr+fract(uT*.37)*91.)-.5)*.018;
 col=1.-exp(-col*1.15);
 gl_FragColor=vec4(col,1.);
}`;

const TICKS = Array.from({ length: 180 }, (_, i) => i * 2);

/**
 * A colour picker that works like a real prism. White light goes into a glass prism and comes out split into its
 * colours; a thin slit lets just one of them through. Turn the prism by dragging around it and the spectrum swings
 * across the slit, so the colour that gets through changes, with its hex code, wavelength and hue read out live.
 * The arrow keys turn the prism a fraction of a degree, and the copy button puts the hex on your clipboard.
 */
export default function SpectrumPicker({
  wavelength = 470,
  onChange,
  sound = true,
  volume = 0.6,
  autoplay = false,
  className = "",
}: SpectrumPickerProps) {
  const sfx = useSound(sound, volume);
  const sfxRef = useRef(sfx);
  sfxRef.current = sfx;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ringG = useRef<SVGGElement>(null);
  const marks = useRef<SVGGElement>(null);
  const hexEl = useRef<HTMLSpanElement>(null);
  const swatch = useRef<HTMLSpanElement>(null);
  const nmEl = useRef<HTMLSpanElement>(null);
  const hueEl = useRef<HTMLSpanElement>(null);
  const angEl = useRef<HTMLSpanElement>(null);
  const touched = useRef(false);
  const [copied, setCopied] = useState(false);
  const [noGl, setNoGl] = useState(false);
  const [size, setSize] = useState({ w: 480, k: 1, C: [206, 165] as V2 });

  const st = useRef({
    phi: 0,
    target: 0,
    v: 0,
    min: -0.5,
    max: 0.1,
    drag: false,
    reduce: false,
    nm: wavelength,
    lastTick: wavelength,
    reported: "",
    kick: () => {},
    toPhi: (_nm: number): number => 0,
    C: [206, 165] as V2,
  });

  useEffect(() => {
    const cv = canvas.current!;
    const el = box.current!;
    const s = st.current;
    s.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false });
    let prog: WebGLProgram | null = null;
    const U: Record<string, WebGLUniformLocation | null> = {};
    if (gl) {
      const sh = (t: number, src: string) => {
        const o = gl.createShader(t)!;
        gl.shaderSource(o, src);
        gl.compileShader(o);
        return o;
      };
      prog = gl.createProgram()!;
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) prog = null;
      else {
        gl.useProgram(prog);
        const b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
          gl.STATIC_DRAW,
        );
        const loc = gl.getAttribLocation(prog, "p");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        for (const n of [
          "uRes",
          "uDpr",
          "uT",
          "uK",
          "uV0",
          "uV1",
          "uV2",
          "uDep",
          "uIn",
          "uE",
          "uXm",
          "uExt",
          "uR",
          "uS",
          "uDm",
          "uSel3",
          "uNorm",
          "uSel",
          "uX",
          "uD",
          "uRo",
          "uC",
        ])
          U[n] = gl.getUniformLocation(prog, n);
      }
    }
    if (!prog) setNoGl(true);
    const norm = NMS.reduce<number[]>(
      (acc, nm) => spectral(nm).map((v, i) => acc[i] + v),
      [0, 0, 0],
    );
    const cols = NMS.flatMap((nm) => spectral(nm));
    let colsSent = false;

    let W = 480;
    let dpr = 1;
    let k = 1;
    let C: V2 = [206, 165];
    let R = 86;
    let y0 = 128;
    let slit: V2 = [0, 0];
    let slitDir: V2 = [0, 1];
    const PHI0 = (-16 * Math.PI) / 180;
    const rays = (phi: number) =>
      NMS.map((nm) => trace([-10, y0], [1, 0], prismAt(C, R, phi), nm));
    /** which wavelength lands on the slit for a given turn of the prism */
    const nmAt = (
      phi: number,
      given?: ReturnType<typeof rays>,
    ): number | null => {
      const rs = given ?? rays(phi);
      const tg: V2 = [-slitDir[1], slitDir[0]];
      const off = rs.map((r) => {
        if (!r) return null;
        const t = dot(sub(slit, r.X), slitDir) / dot(r.out, slitDir);
        return dot(
          sub([r.X[0] + r.out[0] * t, r.X[1] + r.out[1] * t], slit),
          tg,
        );
      });
      for (let i = 0; i < N - 1; i++) {
        const a = off[i],
          b = off[i + 1];
        if (a === null || b === null) continue;
        if ((a <= 0 && b >= 0) || (a >= 0 && b <= 0)) {
          const f = a === b ? 0 : a / (a - b);
          return NMS[i] + f * (NMS[i + 1] - NMS[i]);
        }
      }
      return null;
    };
    const setup = () => {
      W = el.clientWidth;
      k = Math.min(1, W / 480);
      // soft light needs no more than this; it keeps every frame cheap on retina screens
      dpr = Math.min(1.25, window.devicePixelRatio || 1);
      colsSent = false;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      C = [W * 0.43, 165 * k + (1 - k) * 30];
      R = 86 * k;
      y0 = C[1] - 37 * k;
      // the slit sits on the green ray at the middle of the prism's travel
      const mid = trace([-10, y0], [1, 0], prismAt(C, R, PHI0), 550)!;
      slitDir = mid.out;
      slit = [mid.X[0] + mid.out[0] * 262 * k, mid.X[1] + mid.out[1] * 262 * k];
      // how far the prism can turn while some colour still reaches the slit
      let lo = 0,
        hi = 0;
      for (let d = 0; d > -30; d -= 0.1) {
        if (nmAt((d * Math.PI) / 180 + PHI0) === null) break;
        lo = d;
      }
      for (let d = 0; d < 30; d += 0.1) {
        if (nmAt((d * Math.PI) / 180 + PHI0) === null) break;
        hi = d;
      }
      s.min = ((lo + 0.3) * Math.PI) / 180 + PHI0;
      s.max = ((hi - 0.3) * Math.PI) / 180 + PHI0;
      s.C = C;
      setSize({ w: W, k, C });
    };
    s.toPhi = (nm: number) => {
      let best = s.phi,
        bd = 1e9;
      for (let p = s.min; p <= s.max; p += 0.0004) {
        const n = nmAt(p);
        if (n !== null && Math.abs(n - nm) < bd) {
          bd = Math.abs(n - nm);
          best = p;
        }
      }
      return best;
    };
    setup();
    s.phi = s.target = s.toPhi(wavelength);
    const ro = new ResizeObserver(() => {
      if (Math.abs(el.clientWidth - W) < 1) return;
      const nm = s.nm;
      setup();
      s.phi = s.target = s.toPhi(nm);
      s.kick();
    });
    ro.observe(el);

    let raf = 0;
    let visible = true;
    let last = performance.now();
    const t0 = last;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) s.kick();
    });
    io.observe(el);

    const shown = { hex: "", nm: "", ang: "", rn: -1 };
    let idleSkip = false;
    const frame = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // the prism follows the hand on a soft spring and gives a little at the ends of its travel
      const tgt =
        s.target < s.min
          ? s.min - (s.min - s.target) * 0.25
          : s.target > s.max
            ? s.max + (s.target - s.max) * 0.25
            : s.target;
      if (s.reduce) {
        s.phi = tgt;
        s.v = 0;
      } else {
        // small fixed steps, so the spring stays steady even when frames are slow
        for (let left = dt; left > 1e-6; left -= 1 / 240) {
          const h = Math.min(1 / 240, left);
          // stiff and critically damped under the hand, so the glass keeps up with you; softer for keys and autoplay
          const kk = s.drag ? 1400 : 320,
            cc = s.drag ? 75 : 34;
          s.v += (kk * (tgt - s.phi) - cc * s.v) * h;
          s.phi += s.v * h;
        }
      }
      const still =
        !s.drag && Math.abs(tgt - s.phi) < 1e-5 && Math.abs(s.v) < 1e-4;
      if (still && (idleSkip = !idleSkip)) {
        if (visible) raf = requestAnimationFrame(frame);
        return;
      }
      const phi = s.phi;
      const V = prismAt(C, R, phi);
      const rs = rays(phi);
      const mid = rs[Math.floor(N / 2)] ?? rs.find((r) => r);
      const inRange = phi >= s.min && phi <= s.max;
      const nm =
        (inRange
          ? nmAt(phi, rs)
          : nmAt(Math.min(s.max, Math.max(s.min, phi)))) ?? s.nm;
      s.nm = nm;
      const c = colourOf(nm);

      if (gl && prog && mid) {
        gl.viewport(0, 0, cv.width, cv.height);
        gl.uniform2f(U.uRes, cv.width, cv.height);
        gl.uniform1f(U.uDpr, dpr);
        gl.uniform1f(U.uT, (now - t0) / 1000);
        gl.uniform1f(U.uK, k);
        gl.uniform2f(U.uV0, V[0][0], V[0][1]);
        gl.uniform2f(U.uV1, V[1][0], V[1][1]);
        gl.uniform2f(U.uV2, V[2][0], V[2][1]);
        gl.uniform2f(U.uDep, -10 * k, -8 * k);
        gl.uniform2f(U.uIn, -10, y0);
        gl.uniform2f(U.uE, mid.E[0], mid.E[1]);
        gl.uniform2f(U.uXm, mid.X[0], mid.X[1]);
        gl.uniform2f(U.uExt, mid.ext[0], mid.ext[1]);
        gl.uniform2f(U.uR, mid.R[0], mid.R[1]);
        gl.uniform2f(U.uS, slit[0], slit[1]);
        gl.uniform2f(U.uDm, slitDir[0], slitDir[1]);
        const xs: number[] = [],
          ds: number[] = [];
        rs.forEach((r) => {
          const q = r ?? mid;
          xs.push(q.X[0], q.X[1]);
          ds.push(q.out[0], q.out[1]);
        });
        gl.uniform2fv(U.uX, xs);
        gl.uniform2fv(U.uD, ds);
        gl.uniform2fv(
          U.uRo,
          [rs[N - 1], rs[Math.floor(N / 2)], rs[0]].flatMap((r) =>
            r ? [r.rout[0], r.rout[1]] : [mid.rout[0], mid.rout[1]],
          ),
        );
        gl.uniform3f(U.uNorm, norm[0], norm[1], norm[2]);
        if (!colsSent) {
          gl.uniform3fv(U.uC, cols);
          colsSent = true;
        }
        const sp = spectral(nm);
        const m = Math.max(...sp);
        gl.uniform3f(
          U.uSel,
          (sp[0] / m) * 0.9,
          (sp[1] / m) * 0.9,
          (sp[2] / m) * 0.9,
        );
        // the colour that passes the slit carries on along its own ray
        let best = { d: slitDir, e: 1e9 };
        rs.forEach((r, i) => {
          if (r && Math.abs(NMS[i] - nm) < best.e)
            best = { d: r.out, e: Math.abs(NMS[i] - nm) };
        });
        gl.uniform2f(U.uSel3, best.d[0], best.d[1]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      // the scale: three bright ticks follow the prism's corners
      marks.current?.setAttribute(
        "transform",
        `rotate(${((phi * 180) / Math.PI).toFixed(3)} ${C[0]} ${C[1]})`,
      );

      // the readout, written straight into the page
      // only touch the page when a value actually changes
      if (c.hex !== shown.hex) {
        shown.hex = c.hex;
        if (hexEl.current) hexEl.current.textContent = c.hex;
        if (swatch.current) {
          swatch.current.style.background = c.hex;
          swatch.current.style.boxShadow = `0 0 24px -4px ${c.hex}aa`;
        }
        if (hueEl.current) hueEl.current.textContent = `${c.hue}°`;
      }
      const nmTxt = String(Math.round(nm));
      if (nmTxt !== shown.nm && nmEl.current)
        nmEl.current.textContent = shown.nm = nmTxt;
      const angTxt = mid
        ? `${((mid.inc * 180) / Math.PI).toFixed(1)}°`
        : shown.ang;
      if (angTxt !== shown.ang && angEl.current)
        angEl.current.textContent = shown.ang = angTxt;
      const rn = Math.round(nm);
      if (Math.abs(rn - s.lastTick) >= 6) {
        sfxRef.current.tick({
          freq: 1500 + ((rn - 400) / 300) * 1500,
          gain: 0.01,
        });
        s.lastTick = rn;
      }
      if (rn !== shown.rn) {
        shown.rn = rn;
        el.setAttribute("aria-valuenow", String(rn));
        el.setAttribute("aria-valuetext", `${rn} nanometres, ${c.hex}`);
      }
      const moving =
        s.drag || Math.abs(tgt - s.phi) > 1e-5 || Math.abs(s.v) > 1e-4;
      if (!moving && s.reported !== c.hex) {
        s.reported = c.hex;
        onChangeRef.current?.({ hex: c.hex, wavelength: rn, hue: c.hue });
      }
      if (visible && (!s.reduce || moving)) raf = requestAnimationFrame(frame);
    };
    s.kick = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    s.kick();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      // Release the GPU context only when the canvas is really gone. React StrictMode runs this cleanup and then
      // mounts again on the same canvas, and a context that was lost on purpose cannot be reused.
      setTimeout(() => {
        if (!cv.isConnected) gl?.getExtension("WEBGL_lose_context")?.loseContext();
      }, 0);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const drag = useRef({ a: 0 });
  const angleOf = (e: RPointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    const [cx, cy] = st.current.C;
    return Math.atan2(e.clientY - r.top - cy, e.clientX - r.left - cx);
  };
  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    touched.current = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    st.current.drag = true;
    drag.current.a = angleOf(e);
    (e.currentTarget as HTMLElement).style.cursor = "grabbing";
    st.current.kick();
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const s = st.current;
    if (!s.drag) return;
    const a = angleOf(e);
    let d = a - drag.current.a;
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    drag.current.a = a;
    // geared down a little, so a sweep of the hand is a fine turn of the glass
    s.target += d * 0.5;
    s.kick();
  };
  const onUp = (e: RPointerEvent<HTMLDivElement>) => {
    const s = st.current;
    if (!s.drag) return;
    s.drag = false;
    s.target = Math.min(s.max, Math.max(s.min, s.target));
    (e.currentTarget as HTMLElement).style.cursor = "grab";
    s.kick();
  };
  const onKey = (e: RKeyboardEvent) => {
    const s = st.current;
    const step = ((e.shiftKey ? 1 : 0.15) * Math.PI) / 180;
    let d = 0;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") d = -step;
    else if (e.key === "ArrowRight" || e.key === "ArrowUp") d = step;
    else if (e.key === "Home") d = s.min - s.target;
    else if (e.key === "End") d = s.max - s.target;
    else return;
    e.preventDefault();
    touched.current = true;
    s.target = Math.min(s.max, Math.max(s.min, s.target + d));
    s.kick();
  };
  const copy = () => {
    const hex = hexEl.current?.textContent ?? "";
    try {
      void navigator.clipboard?.writeText(hex);
    } catch {
      /* not allowed here */
    }
    setCopied(true);
    sfx.note(1318, { dur: 0.12, gain: 0.03 });
    setTimeout(() => setCopied(false), 1500);
  };

  useEffect(() => {
    if (!autoplay) return;
    let alive = true;
    const ok = () => alive && !touched.current;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      const seq = [530, 600, 445, 575, 470];
      let i = 0;
      await wait(1500);
      while (ok()) {
        st.current.target = st.current.toPhi(seq[i % seq.length]);
        st.current.kick();
        i++;
        await wait(2600);
      }
    })();
    return () => {
      alive = false;
    };
  }, [autoplay]);

  const { k, C } = size;
  const ringR = 140 * k;
  const row = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    padding: "11px 0",
    borderTop: "1px solid rgba(255,255,255,0.12)",
    fontSize: 13,
  } as const;

  return (
    <div
      className={`w-full ${className}`}
      style={{ maxWidth: 480, fontFamily: sans }}
    >
      <div
        style={{
          position: "relative",
          height: H,
          borderRadius: 32,
          overflow: "hidden",
          background: "#000",
          boxShadow:
            "inset 0 0 0 1px rgba(255,255,255,0.09), 0 30px 60px -34px rgba(0,0,0,0.7)",
          color: "#f5f5f7",
        }}
      >
        <div
          ref={box}
          role="slider"
          tabIndex={0}
          aria-label="Colour. Turn the prism to change which colour reaches the slit"
          aria-valuemin={405}
          aria-valuemax={695}
          aria-valuenow={wavelength}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={onKey}
          className="outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/40"
          style={{
            position: "absolute",
            inset: 0,
            touchAction: "none",
            userSelect: "none",
            cursor: "grab",
            borderRadius: 32,
          }}
        >
          <canvas
            ref={canvas}
            aria-hidden="true"
            style={{ display: "block" }}
          />
          {noGl && (
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                right: 30,
                top: 60,
                bottom: 220,
                width: 14,
                borderRadius: 7,
                background:
                  "linear-gradient(#ff1d00,#ffb000,#e6ff00,#2bff00,#00f0ff,#003cff,#7a00ff)",
              }}
            />
          )}
          <svg
            aria-hidden="true"
            width="100%"
            height={H}
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              overflow: "visible",
            }}
          >
            <g ref={ringG} transform={`translate(${C[0]} ${C[1]})`}>
              {TICKS.map((d) => {
                const major = d % 10 === 0;
                const a = (d * Math.PI) / 180;
                const r0 = ringR - (major ? 9 : 5) * k;
                return (
                  <line
                    key={d}
                    x1={Math.cos(a) * r0}
                    y1={Math.sin(a) * r0}
                    x2={Math.cos(a) * ringR}
                    y2={Math.sin(a) * ringR}
                    stroke="#fff"
                    strokeOpacity={major ? 0.42 : 0.2}
                    strokeWidth={major ? 1.1 : 0.8}
                  />
                );
              })}
              {Array.from({ length: 12 }, (_, i) => i * 30).map((d) => {
                const a = (d * Math.PI) / 180;
                const r = ringR + 16 * k;
                return (
                  <text
                    key={d}
                    x={Math.cos(a) * r}
                    y={Math.sin(a) * r}
                    fill="#fff"
                    fillOpacity={0.36}
                    fontSize={10.5 * Math.max(0.85, k)}
                    fontFamily={mono}
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {d % 120}
                  </text>
                );
              })}
              <circle
                r={ringR * 0.42}
                fill="none"
                stroke="#fff"
                strokeOpacity={0.1}
              />
              <path
                d="M-5 0H5M0 -5V5"
                stroke="#fff"
                strokeOpacity={0.45}
                strokeWidth={1}
              />
            </g>
            <g ref={marks}>
              {[90, 210, 330].map((d) => {
                const a = (d * Math.PI) / 180;
                const r0 = ringR - 14 * k;
                return (
                  <line
                    key={d}
                    x1={C[0] + Math.cos(a) * r0}
                    y1={C[1] + Math.sin(a) * r0}
                    x2={C[0] + Math.cos(a) * (ringR - 2 * k)}
                    y2={C[1] + Math.sin(a) * (ringR - 2 * k)}
                    stroke="#fff"
                    strokeOpacity={0.9}
                    strokeWidth={1.6}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          </svg>
        </div>

        <div
          style={{
            position: "absolute",
            left: 28 * Math.max(0.8, k),
            bottom: 24,
            width: Math.min(236, size.w * 0.52),
            pointerEvents: "none",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span
              ref={swatch}
              aria-hidden="true"
              style={{ width: 34, height: 34, borderRadius: 8, flex: "none" }}
            />
            <span
              ref={hexEl}
              aria-live="polite"
              style={{
                fontFamily: mono,
                fontSize: Math.round(31 * Math.max(0.82, k)),
                fontWeight: 500,
                letterSpacing: "-0.02em",
                fontVariantNumeric: "tabular-nums",
                flex: 1,
              }}
            >
              #000000
            </span>
            <button
              type="button"
              aria-label={copied ? "Copied" : "Copy hex"}
              onClick={() => {
                touched.current = true;
                copy();
              }}
              className="outline-none focus-visible:ring-2 focus-visible:ring-white/50 hover:bg-white/15"
              style={{
                pointerEvents: "auto",
                width: 30,
                height: 30,
                borderRadius: 999,
                border: 0,
                background: "rgba(255,255,255,0.08)",
                color: "#f5f5f7",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
                flex: "none",
              }}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={copied ? "y" : "n"}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.15 }}
                  style={{ display: "grid" }}
                >
                  <Ico d={copied ? I.check : I.copy} size={13} />
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
          <div
            style={{
              marginTop: 18,
              borderBottom: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            <div style={row}>
              <span style={{ color: "rgba(235,235,245,0.6)" }}>Wavelength</span>
              <span
                style={{ fontFamily: mono, fontVariantNumeric: "tabular-nums" }}
              >
                <span ref={nmEl} />
                <span style={{ color: "rgba(235,235,245,0.45)" }}> nm</span>
              </span>
            </div>
            <div style={row}>
              <span style={{ color: "rgba(235,235,245,0.6)" }}>Hue</span>
              <span
                ref={hueEl}
                style={{ fontFamily: mono, fontVariantNumeric: "tabular-nums" }}
              />
            </div>
            <div style={row}>
              <span style={{ color: "rgba(235,235,245,0.6)" }}>Angle</span>
              <span
                ref={angEl}
                style={{ fontFamily: mono, fontVariantNumeric: "tabular-nums" }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
