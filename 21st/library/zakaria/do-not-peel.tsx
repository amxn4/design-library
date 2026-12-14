"use client";

import * as React from "react";

type Frame = { peel: number; x: number; y: number; lid: number };
const initial:Frame={peel:0,x:0,y:0,lid:1};
const limit=(n:number,a=0,b=1)=>Math.max(a,Math.min(b,n));
const smooth=(n:number)=>{const a=limit(n);return a*a*(3-2*a)};
const card="M-157-100H157Q170-100 170-87V87Q170 100 157 100H-157Q-170 100-170 87V-87Q-170-100-157-100Z";

function Artwork({frame,id}:{frame:Frame;id:string}){
  const {peel,x,y,lid}=frame;
  const cut=155-385*peel;
  const url=(part:string)=>`url(#${id}-${part})`;
  const squint=.16+.84*smooth((peel-.19)/.48);
  return <svg viewBox="0 0 600 480" width="100%" height="100%" role="img" aria-label="Un autocollant orange se décolle et révèle un œil qui suit le pointeur.">
    <defs>
      <clipPath id={id+"-flat"}><rect x="-620" y="-430" width={620+cut} height="860"/></clipPath>
      <clipPath id={id+"-loose"}><rect x={cut} y="-430" width="700" height="860"/></clipPath>
      <clipPath id={id+"-stock"}><path d={card}/></clipPath>
      <clipPath id={id+"-eye"}><path d="M-113 0Q-3-108 113 0Q3 108-113 0Z"/></clipPath>
      <linearGradient id={id+"-face"} x2=".78" y2="1"><stop stopColor="#ff8b23"/><stop offset=".55" stopColor="#ff670a"/><stop offset="1" stopColor="#f0520a"/></linearGradient>
      <linearGradient id={id+"-back"} gradientUnits="userSpaceOnUse" x1={cut} y1="0" x2={cut+65} y2="0"><stop stopColor="#fff8dc"/><stop offset=".14" stopColor="#fffef2"/><stop offset=".43" stopColor="#d1bda1"/><stop offset="1" stopColor="#ad9980"/></linearGradient>
      <radialGradient id={id+"-iris"} cx=".32" cy=".29" r=".83"><stop stopColor="#ffcc74"/><stop offset=".56" stopColor="#d86718"/><stop offset=".93" stopColor="#823708"/><stop offset="1" stopColor="#1e1914"/></radialGradient>
      <pattern id={id+"-print"} width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#361a0b" opacity=".23"/></pattern>
    </defs>
    <rect width="600" height="480" fill="#fff9e8"/>
    <g transform="translate(300 240) rotate(-7)">
      <g transform={`scale(1 ${squint*lid})`}>
        <path d="M-118 0Q-4-119 118 0Q4 119-118 0Z" fill="#171612"/>
        <g clipPath={url("eye")}>
          <rect x="-118" y="-59" width="236" height="118" fill="#fffdf2"/>
          <g transform={`translate(${x*30} ${y*16})`}>
            <circle r="46" fill={url("iris")}/>
            {Array.from({length:72},(_,i)=><path key={i} transform={`rotate(${i*5})`} d={`M0 ${24+i%7}q${i%3-1} 7 1 ${15-i%5}`} fill="none" stroke={i%3?"#5b2d14":"#ffe8b2"} opacity=".42" strokeWidth="1.15"/>)}
            <circle r="21" fill="#151411"/><ellipse cx="-10" cy="-14" rx="7" ry="5" fill="#fffdf2"/><circle cx="12" cy="11" r="2.5" fill="#ffe2b3"/>
          </g>
        </g>
      </g>
      <g transform={`translate(${-90*smooth((peel-.70)/.30)} ${-160*smooth((peel-.70)/.30)})`} opacity={1-smooth((peel-.82)/.18)}>
        <g transform="rotate(29)">
          <g clipPath={url("flat")}><g transform="rotate(-29)">
            <path d={card} fill={url("face")} stroke="#bc510e" strokeWidth="1.3"/>
            <g clipPath={url("stock")}><rect x="-169" y="-99" width="338" height="198" fill={url("print")}/>
              <g fill="#181710" fontFamily="Arial Black, Arial, sans-serif" fontWeight="900">
                <text x="-148" y="-10" fontSize="56" textLength="196" lengthAdjust="spacingAndGlyphs">NE PAS</text>
                <text x="-150" y="43" fontSize="48" letterSpacing="-1.8">DÉCOLLER.</text>
              </g>
              <path d="M-147-66H90" stroke="#181710" strokeWidth="2"/>
              <g transform="translate(113 -59)" fill="none" stroke="#181710" strokeWidth="3"><path d="M-20 0Q0-23 20 0Q0 23-20 0Z"/><circle r="5" fill="#181710"/></g>
              <path d="M100 77h27m-8-8 9 8-9 8" transform="rotate(-145 114 77)" stroke="#171612" fill="none" strokeWidth="2.5"/>
            </g>
          </g></g>
          <g transform={`translate(${cut*1.72} 0) scale(-.72 1)`}><g clipPath={url("loose")}><g transform="rotate(-29)"><path d={card} fill="#c7b69c" stroke="#997e61" strokeWidth="1"/><g clipPath={url("stock")}><g transform="rotate(29)"><rect x={cut} y="-430" width="650" height="860" fill={url("back")}/></g></g></g></g></g>
        </g>
      </g>
    </g>
  </svg>;
}

export default function DoNotPeel(){
  const id=React.useId();
  const button=React.useRef<HTMLButtonElement>(null);
  const [frame,setFrame]=React.useState(initial);
  const [open,setOpen]=React.useState(false);
  const state=React.useRef({p:0,target:0,v:0,x:0,y:0,gx:0,gy:0,hold:0,visible:false,reduce:false,raf:0,last:0,drag:null as null|{id:number;x:number;y:number;start:number;distance:number}});
  const run=React.useRef<()=>void>(()=>{});
  React.useEffect(()=>{
    const s=state.current,media=matchMedia("(prefers-reduced-motion: reduce)");
    function tick(now:number){
      s.raf=0;
      const dt=Math.min(.032,(now-(s.last||now-16))/1000);s.last=now;
      if(s.reduce){s.p=s.target;s.v=0;s.x=s.gx;s.y=s.gy}
      else {
        s.v+=((s.target-s.p)*240-s.v*27)*dt;s.p=limit(s.p+s.v*dt);
        s.x+=(s.gx-s.x)*(1-Math.exp(-14*dt));s.y+=(s.gy-s.y)*(1-Math.exp(-14*dt));
      }
      const watching=s.target===1&&s.p>.995&&!s.drag;
      if(watching)s.hold+=dt;
      const blink=watching&&!s.reduce?1-.94*Math.pow(Math.sin(Math.PI*limit((s.hold-.32)/.22)),2):1;
      setFrame({peel:s.p,x:s.x,y:s.y,lid:blink});
      if(watching&&s.hold>1.6){s.target=0;s.hold=0;setOpen(false)}
      if(watching||Math.abs(s.target-s.p)>.0002||Math.abs(s.v)>.002||Math.abs(s.gx-s.x)+Math.abs(s.gy-s.y)>.004)wake();
    }
    function wake(){if(s.visible&&!document.hidden&&!s.raf)s.raf=requestAnimationFrame(tick)}
    function sync(){cancelAnimationFrame(s.raf);s.raf=0;s.last=0;s.reduce=media.matches;wake()}
    const io=new IntersectionObserver(([e])=>{s.visible=e.isIntersecting;sync()});io.observe(button.current!);
    media.addEventListener("change",sync);document.addEventListener("visibilitychange",sync);s.reduce=media.matches;run.current=wake;
    return ()=>{io.disconnect();cancelAnimationFrame(s.raf);s.raf=0;media.removeEventListener("change",sync);document.removeEventListener("visibilitychange",sync);run.current=()=>{}};
  },[]);
  function finish(value:boolean){const s=state.current;s.target=value?1:0;s.hold=0;setOpen(value);run.current()}
  return <button ref={button} type="button" className="rl-peel" aria-label={open?"Recoller l’autocollant":"Décoller l’autocollant"} aria-pressed={open}
    onPointerDown={e=>{if(e.button!==0||!e.isPrimary)return;const s=state.current;s.drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:s.p,distance:0};e.currentTarget.setPointerCapture(e.pointerId)}}
    onPointerMove={e=>{const s=state.current,r=e.currentTarget.getBoundingClientRect();s.gx=limit((e.clientX-r.left)/r.width*2-1,-1,1);s.gy=limit((e.clientY-r.top)/r.height*2-1,-1,1);const d=s.drag;if(d&&d.id===e.pointerId){const dx=d.x-e.clientX,dy=d.y-e.clientY;d.distance=Math.max(d.distance,Math.hypot(dx,dy));s.target=limit(d.start+(dx*.87+dy*.5)/(r.width*.34))}run.current()}}
    onPointerUp={e=>{const s=state.current,d=s.drag;if(!d||d.id!==e.pointerId)return;s.drag=null;finish(d.distance<6?d.start<.5:s.target>.48)}}
    onLostPointerCapture={()=>{if(state.current.drag){state.current.drag=null;finish(false)}}}
    onClick={e=>{if(e.detail===0)finish(!open)}} onPointerLeave={()=>{const s=state.current;if(!s.drag){s.gx=0;s.gy=0;run.current()}}}
    style={{display:"block",width:"100%",aspectRatio:"5/4",padding:0,border:0,background:"#fff9e8",cursor:"grab",touchAction:"none",userSelect:"none"}}>
    <style>{".rl-peel:active{cursor:grabbing!important}.rl-peel:focus-visible{outline:2px solid #ff6600;outline-offset:-4px}"}</style>
    <Artwork frame={frame} id={id}/>
  </button>;
}

