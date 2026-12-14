"use client";
import { useEffect, useId, type RefObject, useState, useRef, type CSSProperties, type ReactNode, type MouseEvent } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
/**
 * Liquid Glass Zoom Navigation. MIT. Troy Lorents / Automate Flows.
 * Liquid-glass navigation that expands the selected icon into its destination panel with a GSAP transition. The demo includes working local pages and a create-project form. Configure content, routes, zoom distance, material, ripples and timing. Restores heading focus and respects reduced motion.
 * Content is supplied through items (id, label, href, ReactNode icon, optional badge).
 * activeId and onNavigate integrate with your router; omit onNavigate for native links.
 * glass: blur 0..40px, opacity .04...95, saturation .5..2, edge 0..1,
 * distortion 0..60px, tint optional six-digit hex. Omitted tint inherits --color-card.
 * effects: ripple 0..1.5, pointerLight 0..1.5, speed .5..2. Set light/ripple to 0 to disable.
 * effectIntensity: 0..1. motion=false disables spatial motion; reduced motion is always respected.
 * theme omitted inherits host semantic variables. light/dark and accent are optional presets.
 * SVG backdrop refraction runs in Chromium. Other engines retain CSS glass and WebGL lighting.
 * Reduced transparency and missing backdrop-filter use solid readable fallbacks.
 * No network or service calls. Animation and GPU resources are cleaned up on unmount.
 * targetRef points to the destination panel. Include a focusable [data-page-heading] and [data-page-body].
 * Dependencies: React, gsap, @gsap/react.
 */
const componentStyles=".lg-zoom{--g-ink: var(--color-foreground, CanvasText);--g-muted: color-mix(in srgb, var(--g-ink) 80%, transparent);--g-solid: var(--color-card, Canvas);--g-legibility: transparent;--glass-accent: var(--color-primary, #24775b);color:var(--g-ink);font:inherit;isolation:isolate}.lg-zoom[data-theme=light]{color-scheme:light;--g-ink:#17261d;--g-muted:#2b3b30;--g-solid:#f2f2e9;--g-legibility:transparent}.lg-zoom[data-theme=dark]{color-scheme:dark;--g-ink:#f4f6ec;--g-muted:#d8dfd2;--g-solid:#202921;--g-legibility:transparent}.lg-zoom *,.lg-zoom *:before,.lg-zoom *:after{box-sizing:border-box}.lg-zoom a{color:inherit;text-decoration:none}.lg-zoom button,.lg-zoom input{font:inherit;color:inherit}.lg-zoom button{cursor:pointer}.lg-zoom button:disabled,.lg-zoom input:disabled{cursor:wait;opacity:.55}.lg-zoom svg{width:20px;height:20px;stroke-width:1.65;flex-shrink:0}.lg-zoom :focus-visible{outline:2px solid var(--glass-accent);outline-offset:5px}.lg-zoom ::selection{background:var(--glass-accent);color:var(--g-solid)}.lg-zoom input{caret-color:var(--glass-accent)}.lg-zoom .g-material{position:relative;background:linear-gradient(var(--glass-support,transparent),var(--glass-support,transparent)),linear-gradient(145deg,rgb(255 255 255 / .1),transparent 36%,rgb(255 255 255 / .015) 67%,rgb(255 255 255 / .07)),color-mix(in srgb,var(--glass-tint) calc(var(--glass-opacity) * 100%),transparent);-webkit-backdrop-filter:blur(var(--glass-blur)) saturate(var(--glass-saturation));backdrop-filter:blur(var(--glass-blur)) saturate(var(--glass-saturation)) var(--glass-refraction,blur(0px));box-shadow:inset 0 1px 1px rgb(255 255 255 / calc(var(--glass-edge) * .8)),inset 1px 0 2px rgb(255 255 255 / calc(var(--glass-edge) * .25)),inset -1px -1px 2px rgb(255 255 255 / calc(var(--glass-edge) * .55)),inset 0 -5px 8px #0d120f1f,0 12px 22px -16px #110c087a}.lg-zoom .g-liquid-light{position:absolute;inset:0;display:block;width:100%;height:100%;border-radius:inherit;pointer-events:none;z-index:0}.lg-zoom .g-notch-token>svg{position:relative;z-index:1}.lg-zoom .g-visually-hidden{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}.lg-zoom .g-nav{position:relative;width:100%;min-width:0;height:82px}.lg-zoom .g-nav-surface{position:absolute;inset:0;border-radius:999px;pointer-events:none}.lg-zoom .g-nav-links{position:relative;display:flex;height:100%;padding:0 12px;z-index:3}.lg-zoom .g-nav-links a{position:relative;flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:5px;-webkit-tap-highlight-color:transparent;outline-offset:-5px;border-radius:24px}.lg-zoom .g-nav-icon{display:grid;place-items:center;width:40px;height:36px;position:relative}.lg-zoom .g-nav-icon svg{width:22px;height:22px;transition:color .2s,transform .3s}.lg-zoom .g-nav-label{font-size:11px;line-height:1.2;font-weight:650;letter-spacing:.01em}.lg-zoom .g-nav-links a[aria-current=page]{color:var(--g-ink);font-weight:800}.lg-zoom .g-nav-links a:hover .g-nav-icon svg{transform:translateY(-2px)}.lg-zoom .g-nav-links a:hover{background:#ffffff0f}.lg-zoom .g-nav-badge{width:5px;height:5px;position:absolute;top:21px;left:calc(50% + 10px);border-radius:50%;background:var(--glass-accent)}.lg-zoom .g-nav-indicator{position:absolute;inset:0 auto 0 0;width:0;pointer-events:none;z-index:2}.lg-zoom .g-contour,.lg-zoom .g-nav-geometry{position:absolute;inset:0;width:100%!important;height:100%!important;pointer-events:none;overflow:visible;z-index:2}.lg-zoom .g-contour path{fill:none;stroke:color-mix(in srgb,var(--glass-accent) 70%,white);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}.lg-zoom .g-contour .g-contour-halo{stroke-width:5;opacity:.26;filter:blur(3px)}.lg-zoom .g-nav--contour .g-nav-label{margin-top:0}.lg-zoom .g-nav--contour .g-nav-icon svg{width:22px;height:22px}.lg-zoom .g-nav--contour .g-nav-links a[aria-current=page] .g-nav-icon{transform:translateY(-2px)}.lg-zoom .g-nav--spotlight{height:68px;max-width:560px;margin-inline:auto}.lg-zoom .g-nav--spotlight .g-nav-surface{overflow:hidden}.lg-zoom .g-light-source{position:absolute;width:34px;height:3px;border-radius:4px;top:0;left:-17px;background:var(--glass-accent);box-shadow:0 3px 8px color-mix(in srgb,var(--glass-accent) 55%,transparent)}.lg-zoom .g-light-cone{position:absolute;top:2px;left:-40px;width:80px;height:56px;background:linear-gradient(to bottom,color-mix(in srgb,var(--glass-accent) 36%,transparent),transparent);clip-path:polygon(30% 0,70% 0,100% 100%,0 100%)}.lg-zoom .g-nav--notched{height:88px;max-width:560px;margin-inline:auto}.lg-zoom .g-nav--notched .g-nav-surface{border-radius:0}.lg-zoom .g-notch-rim{fill:none;stroke:rgb(255 255 255 / calc(var(--glass-edge) * .8));stroke-width:1.1}.lg-zoom .g-notch-token{display:grid;place-items:center;position:absolute;top:0;left:-28px;width:56px;height:56px;--glass-tint:var(--glass-accent);--glass-opacity:.22;color:var(--g-ink);border-radius:50%}.lg-zoom .g-nav--notched .g-notch-token svg{width:26px;height:26px;stroke-width:1.75}.lg-zoom .g-nav--notched .g-nav-links{padding-top:25px}.lg-zoom .g-nav--notched .g-nav-links a{gap:0;justify-content:flex-start;padding-top:8px;border-radius:20px}.lg-zoom .g-nav--notched .g-nav-links a[aria-current=page] .g-nav-icon{visibility:hidden}.lg-zoom .g-nav--notched .g-nav-links a[aria-current=page] .g-nav-label{color:var(--g-ink)}.lg-zoom .g-dock-grip{position:absolute;width:46px;height:3px;border-radius:4px;background:currentColor;opacity:.22;bottom:7px;left:calc(50% - 23px)}.lg-zoom .g-nav--zoom{height:82px}.lg-zoom .g-zoom-selection{position:absolute;width:68px;height:64px;top:9px;left:-34px;border-radius:20px;background:color-mix(in srgb,var(--glass-accent) 12%,transparent);box-shadow:inset 0 1px 1px #ffffff73,0 5px 12px #1a261614}.lg-zoom .g-nav--zoom .g-nav-links a[aria-current=page]{color:var(--g-ink)}@media(max-width:600px){.lg-zoom .g-nav-label{font-size:10px}.lg-zoom .g-nav-links{padding-inline:12px}.lg-zoom .g-nav-icon{width:34px;height:32px}.lg-zoom .g-nav-icon svg{width:20px;height:20px}.lg-zoom .g-nav--contour{height:66px}.lg-zoom .g-nav--contour .g-nav-links a{gap:3px}.lg-zoom .g-nav--contour .g-nav-icon{height:28px}.lg-zoom .g-nav--contour .g-nav-label{font-weight:600}.lg-zoom .g-nav--contour .g-nav-links a[aria-current=page] .g-nav-label{font-weight:700}.lg-zoom .g-nav--contour .g-contour path{stroke-width:1.5}.lg-zoom .g-nav--contour .g-contour .g-contour-halo{stroke-width:4;filter:blur(2px)}.lg-zoom .g-nav--contour .g-nav-badge{top:14px}.lg-zoom .g-nav--zoom .g-zoom-selection{width:48px;height:68px;left:-24px}}@media(prefers-reduced-motion:reduce){.lg-zoom *,.lg-zoom *:before,.lg-zoom *:after{transition-duration:0s!important;animation-duration:0s!important;scroll-behavior:auto!important}}@media(prefers-reduced-transparency:reduce){.lg-zoom .g-material{background:var(--g-solid);backdrop-filter:none;-webkit-backdrop-filter:none}.lg-zoom .g-liquid-light{display:none}}@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.lg-zoom .g-material{background:var(--g-solid)}}.lg-zoom[data-theme=light] .g-nav{--g-ink:#fffdf8;--g-muted:#fffdf8;--g-solid:#27312d;color:var(--g-ink)}.lg-zoom[data-theme=light] .g-nav-surface{--glass-support:rgb(23 19 15 / .2)}.lg-zoom[data-theme=dark] .g-nav-surface{--glass-support:rgb(10 17 14 / .12)}.lg-zoom .g-nav-label{text-shadow:0 1px 3px #0008}.lg-zoom .g-nav-icon{filter:drop-shadow(0 1px 1px #0005)}.lg-zoom .g-nav--spotlight .g-nav-label,.lg-zoom .g-nav--notched .g-nav-label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.lg-zoom .g-nav--spotlight .g-nav-icon,.lg-zoom .g-nav--notched .g-nav-icon{width:40px;height:44px}.lg-zoom .g-nav--spotlight .g-nav-icon svg,.lg-zoom .g-nav--notched .g-nav-icon svg{width:26px;height:26px;stroke-width:1.75}.lg-zoom .g-nav--notched .g-dock-grip{width:100px;left:calc(50% - 50px);opacity:.45}.lg-zoom .g-nav--notched .g-notch-rim{stroke-width:1.7px;filter:drop-shadow(0 1px 2px #fffa)}@media(max-width:600px){.lg-zoom .g-nav--spotlight{height:60px}.lg-zoom .g-nav--spotlight .g-nav-icon svg{width:24px;height:24px}.lg-zoom .g-nav--spotlight .g-light-source{width:30px;left:-15px}.lg-zoom .g-nav--spotlight .g-light-cone{width:72px;left:-36px;height:48px}.lg-zoom .g-nav--spotlight .g-nav-badge{top:16px}}.lg-zoom .g-nav--contour .g-contour{border-radius:999px;overflow:hidden}.lg-zoom .g-nav{max-width:560px;margin-inline:auto}.lg-zoom .g-nav--contour,.lg-zoom .g-nav--zoom{height:68px}.lg-zoom .g-nav--contour .g-nav-links a,.lg-zoom .g-nav--zoom .g-nav-links a{gap:2px}.lg-zoom .g-nav--contour .g-nav-icon,.lg-zoom .g-nav--zoom .g-nav-icon{height:28px}.lg-zoom .g-nav--contour .g-nav-label,.lg-zoom .g-nav--zoom .g-nav-label{font-size:10px;font-weight:600}.lg-zoom .g-nav--contour .g-nav-icon svg,.lg-zoom .g-nav--zoom .g-nav-icon svg{width:20px;height:20px}.lg-zoom .g-nav--contour .g-nav-links a[aria-current] .g-nav-icon{transform:none}.lg-zoom .g-nav--contour .g-contour path{stroke-width:1.3}.lg-zoom .g-nav--contour .g-contour .g-contour-halo{stroke-width:4;opacity:.23;filter:blur(2px)}.lg-zoom .g-nav-links a{touch-action:manipulation}.lg-zoom .g-nav-links a:hover .g-nav-icon svg{transform:scale(1.08)}.lg-zoom .g-nav-badge{top:15px}.lg-zoom .g-nav--spotlight{height:60px}.lg-zoom .g-nav--spotlight .g-nav-icon svg{width:24px;height:24px}.lg-zoom .g-light-source{width:30px;left:-15px;opacity:clamp(0,var(--glass-effect,1),1)}.lg-zoom .g-light-cone{width:78px;left:-39px;height:54px;opacity:var(--glass-effect,1);background:linear-gradient(180deg,color-mix(in srgb,var(--glass-accent) 45%,transparent),color-mix(in srgb,var(--glass-accent) 10%,transparent) 60%,transparent)}.lg-zoom .g-nav--notched{height:80px}.lg-zoom .g-nav--notched .g-nav-links{padding-top:24px;padding-bottom:2px}.lg-zoom .g-nav--notched .g-nav-links a{justify-content:center;padding-top:0}.lg-zoom .g-notch-token{width:48px;height:48px;left:-24px;top:var(--notch-token-top,0);--glass-opacity:.12;--glass-blur:1px}.lg-zoom .g-nav--notched .g-notch-token svg,.lg-zoom .g-nav--notched .g-nav-icon svg{width:23px;height:23px}.lg-zoom .g-nav--notched .g-notch-rim{stroke-width:1.15;filter:drop-shadow(0 1px 1px #fff5)}.lg-zoom .g-nav--notched .g-dock-grip{width:78px;left:calc(50% - 39px);height:2px;bottom:7px;opacity:.32}.lg-zoom .g-nav--notched .g-nav-badge{top:14px}.lg-zoom .g-nav--zoom .g-zoom-selection{top:6px;height:56px;width:64px;left:-32px;border-radius:23px;background:linear-gradient(150deg,#fff3,#fff0 70%),color-mix(in srgb,var(--glass-accent) 8%,transparent);box-shadow:inset 0 1px 1px #fffa,inset 0 -1px 1px #fff5,0 5px 9px #121c1724}.lg-zoom .g-nav--zoom .g-nav-links a[aria-current] .g-nav-label{font-weight:750}@media(max-width:600px){.lg-zoom .g-nav--contour,.lg-zoom .g-nav--zoom{height:62px}.lg-zoom .g-nav--contour .g-nav-icon,.lg-zoom .g-nav--zoom .g-nav-icon{height:24px}.lg-zoom .g-nav--contour .g-nav-icon svg,.lg-zoom .g-nav--zoom .g-nav-icon svg{width:19px;height:19px}.lg-zoom .g-nav--contour .g-nav-label,.lg-zoom .g-nav--zoom .g-nav-label{font-size:9px}.lg-zoom .g-nav--spotlight{height:56px}.lg-zoom .g-nav--spotlight .g-light-cone{height:50px;width:72px;left:-36px}.lg-zoom .g-nav--spotlight .g-nav-icon svg{width:22px;height:22px}.lg-zoom .g-nav--zoom .g-zoom-selection{width:48px;height:50px;left:-24px;border-radius:20px}}@media(prefers-reduced-transparency:reduce){.lg-zoom .g-nav .g-material{background:var(--g-solid);backdrop-filter:none;-webkit-backdrop-filter:none}}@media(forced-colors:active){.lg-zoom .g-nav-surface,.lg-zoom .g-notch-token{background:Canvas;outline:1px solid CanvasText}.lg-zoom .g-nav-links a{color:LinkText}.lg-zoom .g-nav-links a[aria-current]{outline:2px solid Highlight;outline-offset:-4px}.lg-zoom .g-contour,.lg-zoom .g-light-cone,.lg-zoom .g-light-source,.lg-zoom .g-liquid-light{display:none}}.lg-zoom .g-nav-label{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}";

/** Shared geometry keeps the clipped glass, specular light and refraction aligned. */
const notchGeometry = { top: 24, bottom: 78, middle: 51, radius: 27 };
const clampEffect = (value = 1) => Number.isFinite(value) ? Math.max(0, Math.min(1.5, value)) : 1;
const notchDepth = (intensity = 1) => 26 + clampEffect(intensity) * 6;
function notchScoop(width: number, count: number, center: number) {
  return Math.max(1, Math.min(48, (width - 24) / Math.max(1, count) * 0.72, center - 4, width - center - 4));
}
function notchedPath(width: number, count: number, center: number, depth: number) {
  const { top, bottom, middle, radius } = notchGeometry;
  const scoop = notchScoop(width, count, center);
  const start = Math.min(radius, center - scoop), end = Math.max(width - radius, center + scoop);
  let path = `M${start} ${top} H${center - scoop}`;
  for (let step = 1; step <= 48; step++) {
    const t = step / 24 - 1;
    path += ` L${(center + t * scoop).toFixed(2)} ${(top + depth * (1 - t*t)**2).toFixed(2)}`;
  }
  return `${path} H${end} Q${width} ${top} ${width} ${middle} Q${width} ${bottom} ${width-radius} ${bottom} H${radius} Q0 ${bottom} 0 ${middle} Q0 ${top} ${start} ${top} Z`;
}

/**
 * Original surface-lighting layer for the glass kit.
 * Reference: gughigug's Liquid Glass Navbar on 21st, studied for material behavior.
 * This shader is independently authored; backdrop refraction lives in GlassOptics.
 */
function mountLiquidSurface(surface: HTMLElement, scope: HTMLElement) {
  const canvas = document.createElement("canvas");
  canvas.className = "g-liquid-light";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "low-power" });
  if (!gl) return null;

  const vertex = `attribute vec2 aPosition; varying vec2 vUV;
void main(){ vUV=vec2(aPosition.x*.5+.5,.5-aPosition.y*.5); gl_Position=vec4(aPosition,0.,1.); }`;
  const fragment = `precision mediump float;
varying vec2 vUV;
uniform vec2 uSize, uPointer, uOrigin;
uniform float uRadius, uHover, uAge, uEdge, uStrength, uNotch, uCenter, uScoop, uDepth, uRipple;
float roundRect(vec2 p,vec2 halfSize,float r){
 vec2 q=abs(p)-halfSize+r;
 return length(max(q,0.))+min(max(q.x,q.y),0.)-r;
}
float boundary(vec2 p){
 if(uNotch<.5) return roundRect(p-uSize*.5,uSize*.5,uRadius);
 float body=roundRect(p-vec2(uSize.x*.5,${notchGeometry.middle.toFixed(1)}),vec2(uSize.x*.5,${notchGeometry.radius.toFixed(1)}),${notchGeometry.radius.toFixed(1)});
 // The animated SVG clip remains authoritative. This field lights its concave lip.
 float bowl=(1.-pow(clamp(abs(p.x-uCenter)/max(uScoop,1.),0.,1.),2.));
 return max(body,${notchGeometry.top.toFixed(1)}+uDepth*bowl*bowl-p.y);
}
float heightAt(vec2 p){
 float depth=max(-boundary(p),0.);
 float bevel=exp(-depth/7.);
 float cursor=exp(-dot(p-uPointer,p-uPointer)/2200.)*uHover;
 float wave=0.;
 if(uAge>=0.&&uAge<1.35){
  float r=length(p-uOrigin);
  float envelope=exp(-pow((r-uAge*170.)/24.,2.))*(1.-uAge/1.35);
  wave=sin(r*.16-uAge*24.)*envelope*.16*uRipple;
 }
 return bevel*.65+cursor*.2+wave;
}
void main(){
 vec2 p=vUV*uSize;
 float d=boundary(p);
 float inside=1.-smoothstep(-.6,.6,d);
 if(inside<.01){gl_FragColor=vec4(0.);return;}
 vec2 grad=vec2(heightAt(p+vec2(1.,0.))-heightAt(p-vec2(1.,0.)),
                 heightAt(p+vec2(0.,1.))-heightAt(p-vec2(0.,1.)))*.5;
 vec3 n=normalize(vec3(-grad*9.,1.));
 vec3 light=normalize(vec3(-.45,-.7,.7));
 float spec=pow(max(dot(n,light),0.),32.);
 float edge=exp(-abs(d+1.4)*1.8);
 float underside=pow(max(dot(n,normalize(vec3(.3,.8,.48))),0.),32.);
 float fresnel=pow(1.-n.z,2.);
 float alpha=(spec*.64+edge*.22+underside*.17+fresnel*.15)*uEdge;
 alpha*=inside*clamp(uStrength*.35+.65,0.,1.3);
 vec3 color=mix(vec3(1.,.985,.95),vec3(.78,.96,1.),fresnel*.25);
 gl_FragColor=vec4(color*alpha,alpha);
}`;
  function compile(type: number, source: string) {
    const shader = gl!.createShader(type);
    if (!shader) return null;
    gl!.shaderSource(shader, source); gl!.compileShader(shader);
    if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) { gl!.deleteShader(shader); return null; }
    return shader;
  }
  const vs = compile(gl.VERTEX_SHADER, vertex), fs = compile(gl.FRAGMENT_SHADER, fragment);
  if (!vs || !fs) { if (vs) gl.deleteShader(vs); if (fs) gl.deleteShader(fs); return null; }
  const program = gl.createProgram();
  if (!program) { gl.deleteShader(vs); gl.deleteShader(fs); return null; }
  gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
  gl.deleteShader(vs); gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl.deleteProgram(program); return null; }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
  gl.useProgram(program);
  const position = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = Object.fromEntries(["uSize","uPointer","uOrigin","uRadius","uHover","uAge","uEdge","uStrength","uNotch","uCenter","uScoop","uDepth","uRipple"].map(name => [name, uniform(name)]));
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const reducedTransparency = matchMedia("(prefers-reduced-transparency: reduce)");
  const nav = surface.closest< HTMLElement>(".g-nav");
  const notched = !!nav?.classList.contains("g-nav--notched") && surface.classList.contains("g-nav-surface");
  let width = 0, height = 0, radius = 26, edge = .8, strength = 1;
  let ripple = 1, pointerLight = 1, speed = 1, depth = 32;
  let frame = 0, last = 0, pulse = -10000, visible = true, disposed = false, lost = false;
  let x = -200, y = -200, targetX = x, targetY = y, hover = 0, targetHover = 0, originX = 0, originY = 0;
  let settleUntil = 0;
  const animated = () => !reducedMotion.matches && scope.dataset.motion !== "off";
  const request = () => {
    if (!frame && !disposed && !lost && visible && !document.hidden && !reducedTransparency.matches) frame = requestAnimationFrame(render);
  };
  function render(now: number) {
    frame = 0;
    if (disposed || lost || !visible || document.hidden || reducedTransparency.matches) return;
    const dt = Math.min((now - (last || now - 16)) / 1000, .05); last = now;
    const blend = 1 - Math.exp(-dt * 18);
    x += (targetX - x) * blend; y += (targetY - y) * blend; hover += (targetHover - hover) * blend;
    const age = animated() ? (now - pulse) / 1000 * speed : 10;
    const indicator = nav?.querySelector< HTMLElement>(".g-nav-indicator");
    const center = indicator ? new DOMMatrixReadOnly(getComputedStyle(indicator).transform).m41 : width / 2;
    const cells = nav?.querySelectorAll(".g-nav-links>a").length || 5;
    const scoop = notchScoop(width, cells, center);
    gl!.useProgram(program);
    gl!.uniform2f(uniforms.uSize, width, height);
    gl!.uniform2f(uniforms.uPointer, x, y);
    gl!.uniform2f(uniforms.uOrigin, originX, originY);
    gl!.uniform1f(uniforms.uRadius, radius); gl!.uniform1f(uniforms.uHover, animated() ? hover*pointerLight : 0);
    gl!.uniform1f(uniforms.uRipple, ripple); gl!.uniform1f(uniforms.uDepth, depth);
    gl!.uniform1f(uniforms.uAge, age); gl!.uniform1f(uniforms.uEdge, edge);
    gl!.uniform1f(uniforms.uStrength, strength);
    gl!.uniform1f(uniforms.uNotch, notched ? 1 : 0);
    gl!.uniform1f(uniforms.uCenter, center); gl!.uniform1f(uniforms.uScoop, scoop);
    gl!.drawArrays(gl!.TRIANGLES, 0, 6);
    const moving = animated() && (Math.abs(targetX-x)+Math.abs(targetY-y) > .2 || Math.abs(hover-targetHover) > .003 || age < 1.35 || now < settleUntil);
    surface.dataset.liquidState = moving ? "active" : "idle";
    if (moving) request();
  }
  function refresh() {
    const style = getComputedStyle(surface);
    width = surface.offsetWidth; height = surface.offsetHeight;
    radius = Math.min(parseFloat(style.borderTopLeftRadius) || 26, width/2, height/2);
    edge = parseFloat(style.getPropertyValue("--glass-edge")) || 0;
    strength = (parseFloat(style.getPropertyValue("--glass-distortion")) || 0) / 36;
    const number = (name: string, fallback: number) => { const value = parseFloat(style.getPropertyValue(name)); return Number.isFinite(value) ? value : fallback; };
    ripple = number("--glass-ripple",1); pointerLight = number("--glass-pointer-light",1); speed = number("--glass-speed",1); depth = number("--notch-depth",32);
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(width*dpr)); canvas.height = Math.max(1, Math.round(height*dpr));
    gl!.viewport(0,0,canvas.width,canvas.height);
    canvas.hidden = reducedTransparency.matches;
    if (!animated()) { targetHover = 0; pulse = -10000; }
    request();
  }
  function point(event: PointerEvent) {
    const box = surface.getBoundingClientRect();
    return { x: (event.clientX-box.left)*width/box.width, y: (event.clientY-box.top)*height/box.height };
  }
  function move(event: PointerEvent) {
    if (!animated() || pointerLight === 0 || event.pointerType === "touch") return;
    const p = point(event);
    targetHover = p.x>=0 && p.x<=width && p.y>=0 && p.y<=height ? 1 : 0;
    targetX = p.x; targetY = p.y; request();
  }
  function leave() { targetHover = 0; request(); }
  function down(event: PointerEvent) {
    if (!animated() || ripple === 0) return;
    const p = point(event);
    if (p.x<0 || p.x>width || p.y<0 || p.y>height) return;
    originX = p.x; originY = p.y; pulse = performance.now(); request();
  }
  function visibility() { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else request(); }
  function contextLost(event: Event) { event.preventDefault(); lost = true; cancelAnimationFrame(frame); frame = 0; canvas.hidden = true; surface.dataset.liquid = "css-fallback"; }
  // A lost context falls back to the still-functional CSS/SVG surface until remount.
  canvas.addEventListener("webglcontextlost", contextLost);
  const events = nav || surface;
  events.addEventListener("pointermove", move, { passive: true });
  events.addEventListener("pointerleave", leave, { passive: true });
  events.addEventListener("pointerdown", down, { passive: true });
  const attributes = new MutationObserver(() => { refresh(); settleUntil = performance.now()+650/speed; request(); });
  attributes.observe(scope, { attributes: true, attributeFilter: ["style","data-theme","data-motion"] });
  if (nav) attributes.observe(nav, { attributes: true, attributeFilter: ["data-active","style"] });
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) request(); else { cancelAnimationFrame(frame); frame = 0; }
  });
  intersection.observe(surface);
  reducedMotion.addEventListener("change", refresh); reducedTransparency.addEventListener("change", refresh);
  document.addEventListener("visibilitychange", visibility);
  surface.append(canvas); surface.dataset.liquid = "webgl";
  refresh();
  return {
    resize: refresh,
    dispose() {
      disposed = true; cancelAnimationFrame(frame); attributes.disconnect(); intersection.disconnect();
      events.removeEventListener("pointermove",move); events.removeEventListener("pointerleave",leave); events.removeEventListener("pointerdown",down);
      reducedMotion.removeEventListener("change",refresh); reducedTransparency.removeEventListener("change",refresh);
      document.removeEventListener("visibilitychange",visibility);
      canvas.removeEventListener("webglcontextlost",contextLost);
      gl!.deleteBuffer(buffer); gl!.deleteProgram(program); gl!.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove(); delete surface.dataset.liquid; delete surface.dataset.liquidState;
    }
  };
}

/** The displacement map samples the actual DOM backdrop in Chromium.
 * Other engines keep CSS glass plus WebGL lighting. All layers leave text crisp.
 * Normal maps rebuild on layout changes; no permanent animation loop runs.
 */
function useGlassOptics(scope: RefObject< HTMLDivElement | null>) {
  const key = useId().replace(/[^a-zA-Z0-9]/g, "");
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const supportsSVGBackdrop = /Chrome|Chromium|Edg/.test(navigator.userAgent) && !/CriOS/.test(navigator.userAgent);
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.setAttribute("aria-hidden", "true");
    svg.style.position = "absolute"; svg.style.pointerEvents = "none";
    const defs = document.createElementNS(ns, "defs"); svg.append(defs); root.append(svg);
    const surfaces = Array.from(root.querySelectorAll< HTMLElement>('.g-material:not([data-glass-optics="elastic"])'));
    const lights = surfaces.map(el => el.classList.contains("g-footer-pointer-lens") || el.dataset.glassLight === "static" ? null : mountLiquidSurface(el, root));
    const sizes = new Map< HTMLElement, string>();
    const timers = new Map< HTMLElement, ReturnType< typeof setTimeout>>();
    const build = (el: HTMLElement) => {
      if (!supportsSVGBackdrop) return;
      const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
      if (!w || !h) return;
      const style = getComputedStyle(el);
      const strength = parseFloat(style.getPropertyValue("--glass-distortion")) || 0;
      const index = surfaces.indexOf(el), id = `glass-optics-${key}-${index}`;
      const nav = el.closest< HTMLElement>(".g-nav--notched");
      const isNotched = !!nav && el.classList.contains("g-nav-surface");
      const marker = nav?.querySelector< HTMLElement>(".g-nav-indicator");
      const center = marker ? new DOMMatrixReadOnly(getComputedStyle(marker).transform).m41 : w/2;
      const count = nav?.querySelectorAll(".g-nav-links>a").length || 5;
      const scoop = notchScoop(w, count, center);
      const depth = parseFloat(style.getPropertyValue("--notch-depth")) || 32;
      const signature = [w,h,strength,isNotched ? center : 0,depth].join(":");
      if (sizes.get(el) === signature) return;
      sizes.set(el, signature);
      defs.querySelector(`[id="${id}"]`)?.remove();
      const radius = Math.min(parseFloat(style.borderTopLeftRadius) || 26, w/2, h/2);
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(w*.5); canvas.height = Math.ceil(h*.5);
      const ctx = canvas.getContext("2d"); if (!ctx) return;
      const pixels = ctx.createImageData(canvas.width,canvas.height), data = pixels.data;
      const rect = (x: number, y: number, hw: number, hh: number, r: number) => {
        const qx=Math.abs(x)-hw+r, qy=Math.abs(y)-hh+r;
        return Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-r;
      };
      const distance = (x: number, y: number) => {
        if (!isNotched) return rect(x-w/2,y-h/2,w/2,h/2,radius);
        const bowl=1-Math.min(Math.abs(x-center)/Math.max(scoop,1),1)**2;
        return Math.max(rect(x-w/2,y-notchGeometry.middle,w/2,notchGeometry.radius,notchGeometry.radius),notchGeometry.top+depth*bowl*bowl-y);
      };
      const bevel = Math.min(18,h*.25);
      for (let py=0;py<canvas.height;py++) for(let px=0;px<canvas.width;px++) {
        const x=(px+.5)*w/canvas.width, y=(py+.5)*h/canvas.height, d=distance(x,y);
        const bend=d<0 ? Math.sin(Math.min(1,-d/bevel)*Math.PI) : 0;
        const nx=(distance(x+1,y)-distance(x-1,y))*.5, ny=(distance(x,y+1)-distance(x,y-1))*.5;
        const len=Math.hypot(nx,ny)||1, i=(py*canvas.width+px)*4;
        data[i]=128+nx/len*bend*110; data[i+1]=128+ny/len*bend*110; data[i+2]=128; data[i+3]=255;
      }
      ctx.putImageData(pixels,0,0);
      const filter=document.createElementNS(ns,"filter");
      Object.entries({id,x:"0",y:"0",width:"100%",height:"100%","color-interpolation-filters":"sRGB"}).forEach(([k,v])=>filter.setAttribute(k,v));
      const map=document.createElementNS(ns,"feImage");
      Object.entries({href:canvas.toDataURL(),width:"100%",height:"100%",preserveAspectRatio:"none",result:"lens"}).forEach(([k,v])=>map.setAttribute(k,v));
      const displacement=document.createElementNS(ns,"feDisplacementMap");
      Object.entries({in:"SourceGraphic",in2:"lens",scale:String(strength),xChannelSelector:"R",yChannelSelector:"G"}).forEach(([k,v])=>displacement.setAttribute(k,v));
      filter.append(map,displacement); defs.append(filter);
      el.style.setProperty("--glass-refraction",`url(#${id})`); el.dataset.refraction = "rim";
    };
    const queue = (el: HTMLElement, delay=80) => {
      clearTimeout(timers.get(el)); timers.set(el,setTimeout(()=>build(el),delay));
    };
    const resize = new ResizeObserver(entries => entries.forEach(entry => {
      const el=entry.target as HTMLElement; lights[surfaces.indexOf(el)]?.resize(); queue(el);
    }));
    surfaces.forEach(el=>{build(el);resize.observe(el);});
    const changes = new MutationObserver(records => {
      const active=records.some(record=>record.attributeName==="data-active");
      surfaces.forEach(el=>queue(el,active?520:0));
    });
    changes.observe(root,{attributes:true,attributeFilter:["style","data-theme"]});
    root.querySelectorAll(".g-nav").forEach(nav=>changes.observe(nav,{attributes:true,attributeFilter:["data-active","style"]}));
    const settled = () => surfaces.forEach(el=>queue(el,0));
    root.addEventListener("glass:settled",settled);
    return () => {
      resize.disconnect(); changes.disconnect(); timers.forEach(clearTimeout);
      root.removeEventListener("glass:settled",settled);
      lights.forEach(light=>light?.dispose()); svg.remove();
      surfaces.forEach(el=>{el.style.removeProperty("--glass-refraction");delete el.dataset.refraction;});
    };
  }, [scope,key]);
}

type GlassSettings = {
  blur: number;
  opacity: number;
  saturation: number;
  tint: string;
  edge: number;
  distortion: number;
};

const defaultGlass: GlassSettings = {
  blur: 2,
  opacity: 0.12,
  saturation: 1.3,
  tint: "#e9dcc9",
  edge: 0.8,
  distortion: 36,
};

type GlassProps = {
  glass?: Partial< GlassSettings>;
  theme?: "light" | "dark";
  accent?: string;
  motion?: boolean;
  /** Ripple and pointer light: 0..1.5. Speed: 0.5..2, with 1 as the authored timing. */
  effects?: Partial< GlassEffects>;
  className?: string;
  style?: CSSProperties;
};

type GlassEffects = { ripple: number; pointerLight: number; speed: number };
const defaultGlassEffects: GlassEffects = { ripple: 0.8, pointerLight: 0.85, speed: 1 };
function resolveGlassEffects(effects: Partial< GlassEffects> = {}): GlassEffects {
  return {
    ripple: finiteRange(effects.ripple, 0.8, 0, 1.5),
    pointerLight: finiteRange(effects.pointerLight, 0.85, 0, 1.5),
    speed: finiteRange(effects.speed, 1, 0.5, 2),
  };
}

const finiteRange = (value: number | undefined, fallback: number, min: number, max: number) =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

function glassStyle(glass: Partial< GlassSettings> = {}, accent?: string): CSSProperties {
  const tint = glass.tint === undefined ? "var(--color-card, Canvas)" : /^#[0-9a-f]{6}$/i.test(glass.tint) ? glass.tint : defaultGlass.tint;
  const accentLight = accent && /^#[0-9a-f]{6}$/i.test(accent) && (parseInt(accent.slice(1, 3), 16) * 0.299 + parseInt(accent.slice(3, 5), 16) * 0.587 + parseInt(accent.slice(5, 7), 16) * 0.114) > 170;
  return {
    "--glass-blur": `${finiteRange(glass.blur, 2, 0, 40)}px`,
    "--glass-opacity": finiteRange(glass.opacity, 0.12, 0.04, 0.95),
    "--glass-saturation": finiteRange(glass.saturation, 1.3, 0.5, 2),
    "--glass-tint": tint,
    "--glass-edge": finiteRange(glass.edge, 0.8, 0, 1),
    "--glass-distortion": finiteRange(glass.distortion, 36, 0, 60),
    ...(accent ? { "--glass-accent": accent, "--g-accent-ink": accentLight ? "#183022" : "#f4fff5" } : {}),
  } as CSSProperties;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

function GlassScope({ children, glass, theme, accent, effects, className = "", style, motion = true }: GlassProps & { children: ReactNode }) {
  const root = useRef< HTMLDivElement>(null);
  const fx = resolveGlassEffects(effects);
  useGlassOptics(root);
  return <div ref={root} className={`lg-zoom ${className}`} data-theme={theme} data-motion={motion ? "on" : "off"} style={{ ...glassStyle(glass, accent), ...(effects ? { "--glass-ripple": fx.ripple, "--glass-pointer-light": fx.pointerLight, "--glass-speed": fx.speed } : {}), ...style } as CSSProperties}><style>{componentStyles}</style>{children}</div>;
}

gsap.registerPlugin(useGSAP);

type GlassNavItem = { id: string; label: string; href: string; icon: ReactNode; badge?: string };
type GlassNavProps = GlassProps & {
  items: GlassNavItem[];
  activeId?: string;
  label?: string;
  /** Shape/light emphasis, 0..1.5. Never changes navigation hit targets. */
  effectIntensity?: number;
  onNavigate?: (item: GlassNavItem, event: MouseEvent< HTMLAnchorElement>) => void;
};

function isPlainNavigation(event: MouseEvent< HTMLAnchorElement>) {
  return event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && event.currentTarget.target !== "_blank";
}

function GlassNavBase({
  items, activeId, onNavigate, variant, label = "Main navigation", motion = true, effectIntensity = 1, ...glassProps
}: GlassNavProps & { variant: "contour" | "spotlight" | "notched" | "zoom" }) {
  const root = useRef< HTMLElement>(null);
  const indicator = useRef< HTMLDivElement>(null);
  const [width, setWidth] = useState(560);
  const [height, setHeight] = useState(68);
  const clipId = `glass-notch-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const reduced = useReducedMotion() || !motion;
  const effect = clampEffect(effectIntensity);
  const speed = resolveGlassEffects(glassProps.effects).speed;
  const index = Math.max(0, items.findIndex(item => item.id === activeId));
  const cell = (width - 24) / Math.max(items.length, 1);
  const center = 12 + cell * (index + 0.5);
  const notchPath = (x: number) => notchedPath(width, items.length, x, notchDepth(effect));
  const contourPath = (x: number) => {
    const baseline = height - 4;
    const crest = Math.max(5, baseline - (height - 12) * Math.min(effect, 1));
    const radius = Math.min(46, cell * 0.58);
    const start = Math.max(7, x - radius), end = Math.min(width - 7, x + radius);
    const left = x-start, right = end-x;
    return `M7 ${baseline} H${start} C${x-left*.52} ${baseline} ${x-left*.64} ${crest} ${x} ${crest} C${x+right*.64} ${crest} ${x+right*.52} ${baseline} ${end} ${baseline} H${width-7}`;
  };
  const initialX = useRef(center);

  useEffect(() => {
    if (!root.current) return;
    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width);
      setHeight(entry.contentRect.height);
    });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  useGSAP(() => {
    const duration = reduced ? 0 : 0.48 / speed;
    const pose = { x: indicator.current ? new DOMMatrixReadOnly(getComputedStyle(indicator.current).transform).m41 : center };
    // One centre drives all three surfaces. The shader reads the same centre.
    gsap.killTweensOf(indicator.current);
    const tween = gsap.to(pose, { x: center, duration, ease: "expo.out", onUpdate: () => {
      if (indicator.current) indicator.current.style.transform = `translateX(${pose.x}px)`;
      root.current?.querySelectorAll("[data-notch]").forEach(path => path.setAttribute("d", notchPath(pose.x)));
      root.current?.querySelectorAll("[data-contour]").forEach(path => path.setAttribute("d", contourPath(pose.x)));
    }, onComplete: () => root.current?.dispatchEvent(new Event("glass:settled", { bubbles: true })) });
    if (reduced && indicator.current) { indicator.current.style.transform = `translateX(${center}px)`; root.current?.querySelectorAll("[data-notch]").forEach(path => path.setAttribute("d", notchPath(center))); root.current?.querySelectorAll("[data-contour]").forEach(path => path.setAttribute("d", contourPath(center))); }
    return () => { tween.kill(); };
  }, { scope: root, dependencies: [center, width, height, reduced, effect, speed], revertOnUpdate: true });

  if (!items.length) return null;
  return <GlassScope {...glassProps} motion={motion}>
    <nav className={`g-nav g-nav--${variant}`} ref={root} aria-label={label} data-active={items[index]?.id} style={{ "--glass-effect": effect, "--notch-depth": notchDepth(effect), "--notch-token-top": `${notchDepth(effect)-32}px` } as CSSProperties}>
      {variant === "notched" ? <>
        <svg className="g-nav-geometry" width={width} height="80" aria-hidden="true">
          <defs><clipPath id={clipId}><path data-notch d={notchPath(initialX.current)} /></clipPath></defs>
          <path className="g-notch-rim" data-notch d={notchPath(initialX.current)} />
        </svg>
        <div className="g-nav-surface g-material" style={{ clipPath: `url(#${clipId})` }} />
      </> : <div className="g-nav-surface g-material" />}
      {variant === "contour" && <svg className="g-contour" width={width} height={height} aria-hidden="true">
        <path className="g-contour-halo" data-contour d={contourPath(initialX.current)} />
        <path data-contour d={contourPath(initialX.current)} />
      </svg>}
      <div className="g-nav-indicator" ref={indicator} style={{ transform: `translateX(${initialX.current}px)` }} aria-hidden="true">
        {variant === "spotlight" && <><span className="g-light-source" /><span className="g-light-cone" /></>}
        {variant === "notched" && <span className="g-notch-token g-material">{items[index]?.icon}</span>}
        {variant === "zoom" && <span className="g-zoom-selection" />}
      </div>
      <div className="g-nav-links" onKeyDown={event => {
        const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
        if (!keys.includes(event.key)) return;
        const links = Array.from(event.currentTarget.querySelectorAll< HTMLAnchorElement>("a"));
        const focused = links.indexOf(document.activeElement as HTMLAnchorElement);
        const next = event.key === "Home" ? 0 : event.key === "End" ? links.length - 1 : (focused + (event.key === "ArrowRight" ? 1 : -1) + links.length) % links.length;
        event.preventDefault();
        links[next]?.focus();
      }}>
        {items.map((item, i) => <a href={item.href} key={item.id} aria-current={i === index ? "page" : undefined}
          onClick={event => { if (onNavigate && isPlainNavigation(event)) onNavigate(item, event); }}>
          <span className="g-nav-icon" aria-hidden="true">{item.icon}</span>
          <span className="g-nav-label">{item.label}</span>
          {item.badge && <><span className="g-nav-badge" aria-hidden="true" /><span className="g-visually-hidden">{item.badge}</span></>}
        </a>)}
      </div>
      {variant === "notched" && <span className="g-dock-grip" aria-hidden="true" />}
    </nav>
  </GlassScope>;
}

export function LiquidGlassZoomNavigation({ targetRef, onNavigate, activeId, motion = true, ...props }: GlassNavProps & { targetRef: RefObject< HTMLElement | null> }) {
  const origin = useRef< DOMRect | null>(null);
  const reduced = useReducedMotion() || !motion;
  const speed = resolveGlassEffects(props.effects).speed;
  const amount = Math.min(1, clampEffect(props.effectIntensity));
  useGSAP(() => {
    const panel = targetRef.current;
    const from = origin.current;
    if (!panel || !from) return;
    origin.current = null;
    const destination = panel.getBoundingClientRect();
    const focus = () => panel.querySelector< HTMLElement>("[data-page-heading]")?.focus({ preventScroll: true });
    if (reduced || !amount) { focus(); return; }
    gsap.fromTo(panel, {
      x: (from.x + from.width / 2 - destination.x - destination.width / 2) * amount,
      y: (from.y + from.height / 2 - destination.y - destination.height / 2) * amount,
      scaleX: 1 - amount * (1 - from.width / destination.width),
      scaleY: 1 - amount * (1 - from.height / destination.height),
      opacity: 0.55,
      transformOrigin: "50% 50%",
    }, { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1, duration: 0.62/speed, ease: "expo.out", onComplete: focus, clearProps: "transform,opacity" });
    gsap.fromTo(panel.querySelector("[data-page-body]"), { opacity: 0 }, { opacity: 1, duration: 0.28/speed, delay: 0.2/speed, clearProps: "opacity" });
  }, { dependencies: [activeId, reduced, amount, speed], revertOnUpdate: true });
  return <GlassNavBase {...props} motion={motion} activeId={activeId} variant="zoom" onNavigate={onNavigate ? (item, event) => {
    origin.current = item.id === activeId ? null : event.currentTarget.querySelector(".g-nav-icon")!.getBoundingClientRect();
    onNavigate(item, event);
  } : undefined} />;
}

export type { GlassSettings, GlassEffects, GlassProps, GlassNavItem, GlassNavProps };
