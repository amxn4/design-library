"use client";

import * as React from "react";

export interface GlassfieldProps {
 className?: string;
 style?: React.CSSProperties;
 showLogo?: boolean;
}

export function Component({className,style,showLogo=true}: GlassfieldProps) {
 const hostRef=React.useRef<HTMLDivElement>(null);
 const canvasRef=React.useRef<HTMLCanvasElement>(null);
 React.useEffect(()=>{

const canvas = canvasRef.current!;
const host = hostRef.current!;
const context = canvas.getContext('webgl', {alpha:false, antialias:false, powerPreference:'low-power'});
if (!context) return;
const gl: WebGLRenderingContext = context;
const controller = new AbortController();
const shaders: WebGLShader[] = [];
let disposed = false;
const vertex='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';const fragment=`precision highp float;
uniform vec2 resolution;uniform vec2 center;uniform float scale;
vec3 background(vec2 p){
 vec2 v=(p-center)/scale;float d=length(v*vec2(.96,1.));
 float blob=1.-smoothstep(155.,218.,d);
 float light=smoothstep(-165.,140.,v.x*.62-v.y*.82);
 vec3 pigment=mix(vec3(.3,.05,.15),vec3(1.,.1,.6),light);
 float lemon=exp(-dot((v-vec2(65.,-66.))/170.,(v-vec2(65.,-66.))/170.));
 pigment=mix(pigment,vec3(1.,.2,.7),lemon*.64);
 return mix(vec3(.812),pigment,blob);
}
void main(){vec2 p=vec2(gl_FragCoord.x,resolution.y-gl_FragCoord.y);float cell=132.*scale;vec2 q=mod(p-vec2(-3.,54.)*scale,cell)-cell*.5;vec2 tileCenter=p-q;
 float distanceToCenter=length((tileCenter-center)/scale);
 float reveal=1.-smoothstep(175.,315.,distanceToCenter);
 float halfSize=cell*.497,corner=cell*.19;vec2 b=abs(q)-vec2(halfSize-corner);
 float sdf=length(max(b,0.))+min(max(b.x,b.y),0.)-corner;float depth=max(-sdf,0.);
 float coverage=1.-smoothstep(-.65*scale,.65*scale,sdf);
 vec2 normal=normalize(max(b,vec2(.001)))*sign(q);
 if(b.x<0.&&b.y<0.)normal=abs(q.x)>abs(q.y)?vec2(sign(q.x),0.):vec2(0.,sign(q.y));
 float bevel=exp(-depth/(cell*.085));
 // Broad, frosted lens faces and a narrow refractive shoulder.
 vec2 refracted=tileCenter+q*.78-normal*bevel*cell*.13;
 vec3 frosted=vec3(0.);float weight=0.;
 for(int i=0;i<40;i++){float t=(float(i)+.5)/40.,angle=float(i)*2.39996323;
 float w=exp(-t*2.8);vec2 disk=vec2(cos(angle),sin(angle))*sqrt(t)*cell*.44;
 frosted+=background(refracted+disk)*w;weight+=w;}
 frosted/=weight;
 vec2 light=normalize(vec2(-.7,-1.));float highlight=max(0.,dot(normal,light)),shadow=max(0.,dot(normal,-light));
 float satin=exp(-pow((q.y/cell+.30)*3.2,2.))*.12+exp(-pow((q.x/cell+.34)*4.,2.))*.065;
 frosted=mix(frosted,vec3(.86),.035+satin);
 frosted+=highlight*bevel*.085;frosted*=1.-shadow*bevel*.15;
 // Restrained edge, no continuous bright outline or floating-button shadow.
 frosted+=exp(-abs(sdf+1.0*scale)/(1.0*scale))*.022;
 vec3 base=background(p);float contact=exp(-abs(sdf-.8*scale)/(1.5*scale))*.018*reveal;base*=1.-contact;
 vec3 color=mix(base,frosted,coverage*reveal);gl_FragColor=vec4(color,1.);

}`;
function shader(type: number,source: string){const s=gl.createShader(type)!;shaders.push(s);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}const program=gl.createProgram()!;gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const attr=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);const res=gl.getUniformLocation(program,'resolution'),pos=gl.getUniformLocation(program,'center'),size=gl.getUniformLocation(program,'scale');const reduced=matchMedia('(prefers-reduced-motion: reduce)');let x=.64,y=.36,tx=x,ty=y,raf=0,last=0,lost=false;
function draw(now: number){raf=0;if(disposed||document.hidden||lost)return;const innerWidth=host.clientWidth,innerHeight=host.clientHeight;if(!innerWidth||!innerHeight)return;const dt=Math.min(50,now-(last||now));last=now;const ease=reduced.matches?1:1-Math.exp(-dt/185);x+=(tx-x)*ease;y+=(ty-y)*ease;const ratio=Math.min(devicePixelRatio,2),w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}gl.uniform2f(res,w,h);gl.uniform2f(pos,x*w,y*h);gl.uniform1f(size,Math.max(innerWidth/1280,innerHeight/720)*ratio);gl.drawArrays(gl.TRIANGLES,0,6);if(Math.abs(tx-x)+Math.abs(ty-y)>.00005)raf=requestAnimationFrame(draw)}
function schedule(){if(!disposed&&!raf&&!document.hidden&&!lost)raf=requestAnimationFrame(draw)}function move(e: PointerEvent) {
 const box = host.getBoundingClientRect();
 if (!box.width || !box.height) return;
 tx = (e.clientX-box.left)/box.width; ty=(e.clientY-box.top)/box.height;
 schedule();
}
const options = {passive:true, signal:controller.signal};
host.addEventListener('pointermove',move,options);
host.addEventListener('pointerdown',move,options);
const observer = new ResizeObserver(schedule); observer.observe(host);
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(raf);raf=0}else schedule()},options);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;cancelAnimationFrame(raf);raf=0},{signal:controller.signal});
reduced.addEventListener('change',schedule,options);
schedule();
return () => {
 disposed=true;cancelAnimationFrame(raf);controller.abort();observer.disconnect();
 shaders.forEach(shader=>gl.deleteShader(shader));gl.deleteBuffer(buffer);gl.deleteProgram(program);
};
 },[]);
 return (
  <div ref={hostRef} className={className} aria-label="Interactive frosted glass" style={{position:"relative",width:"100%",height:"100svh",minHeight:320,overflow:"hidden",isolation:"isolate",background:"#cfcfcf",touchAction:"pan-y",...style}}>
   <canvas ref={canvasRef} aria-hidden="true" style={{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none"}} />
   {showLogo && <div style={{position:"absolute",inset:0,zIndex:2,pointerEvents:"none"}} dangerouslySetInnerHTML={{__html:"<svg style=\"position:absolute;inset:0;width:100%;height:100%;pointer-events:none\" viewBox=\"0 0 1280 720\" preserveAspectRatio=\"xMidYMid slice\" role=\"img\" aria-label=\"Jaleed\"><defs><filter id=\"logo-shadow\" x=\"-35%\" y=\"-35%\" width=\"180%\" height=\"190%\"><feGaussianBlur stdDeviation=\"9\"/></filter><linearGradient id=\"logo-face\" x1=\"0\" y1=\"0\" x2=\".7\" y2=\"1\"><stop stop-color=\"#fff\"/><stop offset=\"1\" stop-color=\"#f7f7f7\"/></linearGradient></defs><g class=\"glass-brand\" transform=\"translate(470 60) scale(.56)\"><path d=\"M627.19 302.54 L530.55 376.70 L618.92 617.03 L455.53 427.22 L351.83 466.84 L353.17 570.80 L603.13 624.02 L353.81 674.74 L351.79 775.75 L451.41 814.68 L622.24 630.02 L528.80 859.12 L626.34 939.47 L724.03 859.86 L631.30 629.82 L801.90 815.67 L901.00 774.37 L901.00 673.52 L646.25 624.58 L901.48 569.28 L902.60 465.68 L798.71 427.06 L631.68 620.46 L723.48 376.82 Z\" fill=\"#777\" opacity=\".16\" transform=\"translate(8 28)\" filter=\"url(#logo-shadow)\"/><path d=\"M627.19 302.54 L530.55 376.70 L618.92 617.03 L455.53 427.22 L351.83 466.84 L353.17 570.80 L603.13 624.02 L353.81 674.74 L351.79 775.75 L451.41 814.68 L622.24 630.02 L528.80 859.12 L626.34 939.47 L724.03 859.86 L631.30 629.82 L801.90 815.67 L901.00 774.37 L901.00 673.52 L646.25 624.58 L901.48 569.28 L902.60 465.68 L798.71 427.06 L631.68 620.46 L723.48 376.82 Z\" fill=\"#e8e8e8\" transform=\"translate(0 5)\"/><path d=\"M627.19 302.54 L530.55 376.70 L618.92 617.03 L455.53 427.22 L351.83 466.84 L353.17 570.80 L603.13 624.02 L353.81 674.74 L351.79 775.75 L451.41 814.68 L622.24 630.02 L528.80 859.12 L626.34 939.47 L724.03 859.86 L631.30 629.82 L801.90 815.67 L901.00 774.37 L901.00 673.52 L646.25 624.58 L901.48 569.28 L902.60 465.68 L798.71 427.06 L631.68 620.46 L723.48 376.82 Z\" fill=\"url(#logo-face)\"/></g></svg>"}} />}
  </div>
 );
}

export { Component as Glassfield };
export default Component;
