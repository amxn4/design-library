"use client";

import * as React from "react";

const styles = `
.rl-site-panel{--paper:#FFF9E8;--ink:#0B0B0A;--accent:#FF6600;width:100%;aspect-ratio:5/4;display:grid;place-items:center;container-type:inline-size;background:var(--paper);color:var(--ink);font-family:Arial,sans-serif}
@media(prefers-color-scheme:dark){.rl-site-panel{--paper:#0B0B0A;--ink:#FFF9E8}}
:is(.dark,[data-theme=dark]) .rl-site-panel{--paper:#0B0B0A;--ink:#FFF9E8}
:is(.light,[data-theme=light]) .rl-site-panel{--paper:#FFF9E8;--ink:#0B0B0A}
.rl-site-panel *{box-sizing:border-box}
.rl-site-window{position:relative;isolation:isolate;width:84%;border:1px solid;border-radius:10px;background:var(--paper)}
.rl-site-window:before{content:"";position:absolute;inset:4px -4px -5px 4px;border:1px solid;border-radius:10px;background:var(--paper);z-index:-1}
.rl-site-bar{display:flex;align-items:center;min-height:clamp(40px,7cqw,56px);padding:0 2.4%;border-radius:10px;background:var(--paper)}
.rl-site-tabs{align-self:stretch;display:flex}
.rl-site-bar button{font:clamp(11px,1.6cqw,14px) ui-monospace,monospace;color:inherit;background:none;border:0;cursor:pointer}
.rl-site-bar button:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
.rl-site-tab{position:relative;padding:0 1.7cqw}
.rl-site-tab[aria-selected=true]:after{content:"";position:absolute;height:3px;bottom:5px;left:1.7cqw;right:1.7cqw;background:var(--accent);border-radius:2px}
.rl-site-toggle{margin-left:auto;width:38px;height:36px;display:grid;place-items:center}
.rl-site-toggle svg{width:16px;transition:transform .28s}
.rl-site-toggle[aria-expanded=true] svg{transform:rotate(180deg)}
.rl-site-viewport{overflow:hidden;transition:height .43s cubic-bezier(.2,.75,.2,1)}
.rl-site-body{padding:3.2cqw;border-top:1px solid;border-radius:0 0 10px 10px;background:var(--paper)}
.rl-site-page{position:relative;height:34cqw;perspective:650px}
.rl-site-panel[data-preview=true] .rl-site-page{height:40cqw}
.rl-site-grid{position:absolute;inset:0;width:100%;height:100%;opacity:.40}
.rl-site-panel[data-preview=true] .rl-site-grid{opacity:.08}
.rl-site-part{position:absolute;background:var(--paper);transition:transform .5s cubic-bezier(.2,.75,.2,1)}
.rl-site-panel[data-intro=true] .rl-site-part{animation:rl-site-in .55s both;animation-delay:var(--delay)}
.rl-site-panel[data-running=false] .rl-site-part{animation-play-state:paused}
@keyframes rl-site-in{from{opacity:0;translate:0 10px}to{opacity:1;translate:0 0}}
.rl-site-nav{--delay:.12s;inset:0 0 auto;height:5.6cqw;display:flex;align-items:center;justify-content:space-between;padding:0 1.3cqw;border:1px solid}
.rl-site-brand{font:bold 1.85cqw Arial;letter-spacing:-.08em}
.rl-site-marks{display:flex;gap:1.3cqw}.rl-site-marks i{width:3.7cqw;height:2px;background:var(--ink)}
.rl-site-title{--delay:.44s;left:0;top:27%;width:50%;height:37%}
.rl-site-lines,.rl-site-final{position:absolute;inset:0;transition:opacity .4s,transform .5s}
.rl-site-lines i{display:block;background:var(--ink);opacity:.48;height:2.5cqw;margin:.8cqw 0 1.2cqw;width:88%}
.rl-site-lines i+i{width:62%}
.rl-site-final{opacity:0;transform:translateY(4px);font:5.8cqw/.88 Georgia,serif;letter-spacing:-.065em}
.rl-site-final em{display:block}
.rl-site-panel[data-preview=true] .rl-site-lines{opacity:0;transform:translateY(-3px)}
.rl-site-panel[data-preview=true] .rl-site-final{opacity:1;transform:none}
.rl-site-image{--delay:.76s;right:0;top:23%;width:44%;height:73%;overflow:hidden;border:1px solid}
.rl-site-image svg{width:100%;height:100%;display:block}
.rl-site-print{opacity:0;transition:opacity .6s}
.rl-site-panel[data-preview=true] .rl-site-print{opacity:1}
.rl-site-cta{--delay:1.08s;left:0;bottom:6%;display:flex;align-items:center;gap:2.4cqw;border:1px solid var(--ink);background:var(--accent);color:#0B0B0A;padding:1.1cqw 1.5cqw;font:bold 1.45cqw Arial}
@media(hover:hover) and (pointer:fine){.rl-site-page:hover .rl-site-nav{transform:translateZ(5px)}.rl-site-page:hover .rl-site-title{transform:translate3d(2px,-2px,11px)}.rl-site-page:hover .rl-site-image{transform:translate3d(3px,-3px,18px) rotateY(-2deg)}.rl-site-page:hover .rl-site-cta{transform:translate3d(4px,-4px,23px)}}
@media(prefers-reduced-motion:reduce){.rl-site-panel *{animation:none!important;transition:none!important;transform:none!important}}
`;

export default function SitePanel(){
  const root=React.useRef<HTMLDivElement>(null);
  const body=React.useRef<HTMLDivElement>(null);
  const tabs=React.useRef<(HTMLButtonElement|null)[]>([]);
  const uid=React.useId();
  const [shown,show]=React.useState(0);
  const [open,setOpen]=React.useState(true);
  const [intro,setIntro]=React.useState(true);
  const [visible,setVisible]=React.useState(false);
  const [height,measure]=React.useState<number>();
  const remaining=React.useRef(2100);

  React.useEffect(()=>{
    const element=root.current, content=body.current;
    if(!element||!content)return;
    let intersecting=false;
    const sync=()=>setVisible(intersecting&&!document.hidden);
    const io=new IntersectionObserver(([entry])=>{intersecting=entry.isIntersecting;sync()});
    const ro=new ResizeObserver(()=>measure(content.getBoundingClientRect().height));
    io.observe(element);
    ro.observe(content);
    document.addEventListener("visibilitychange",sync);
    return ()=>{io.disconnect();ro.disconnect();document.removeEventListener("visibilitychange",sync)};
  },[]);

  React.useEffect(()=>{
    if(!intro||!visible)return;
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    const finish=()=>{setIntro(false);show(1)};
    const onMotion=()=>{if(motion.matches)finish()};
    if(motion.matches){finish();return}
    const start=performance.now();
    const timer=setTimeout(finish,remaining.current);
    motion.addEventListener("change",onMotion);
    return ()=>{
      clearTimeout(timer);
      remaining.current=Math.max(0,remaining.current-(performance.now()-start));
      motion.removeEventListener("change",onMotion);
    };
  },[intro,visible]);

  function choose(i:number,collapse=true){
    setIntro(false);setOpen(!(collapse&&open&&shown===i));show(i);
  }
  return <div ref={root} className="rl-site-panel" data-preview={shown===1} data-intro={intro} data-running={visible}>
    <style>{styles}</style>
    <div className="rl-site-window">
      <div className="rl-site-bar">
        <div className="rl-site-tabs" role="tablist" aria-label="Vue du site">
          {["Structure","Aperçu"].map((name,i)=><button key={name} type="button" role="tab" className="rl-site-tab"
            id={uid+"-tab"+i} aria-controls={uid+"-panel"} aria-selected={open&&shown===i}
            ref={el=>{tabs.current[i]=el}} tabIndex={shown===i?0:-1} onClick={()=>choose(i)}
            onKeyDown={event=>{
              const keys:Record<string,number>={ArrowLeft:1-i,ArrowRight:1-i,Home:0,End:1};
              if(!(event.key in keys))return;
              event.preventDefault();const target=keys[event.key];choose(target,false);tabs.current[target]?.focus();
            }}>{name}</button>)}
        </div>
        <button type="button" className="rl-site-toggle" aria-expanded={open} aria-controls={uid+"-panel"}
          aria-label={open?"Replier la fenêtre":"Rouvrir la fenêtre"} onClick={()=>{setIntro(false);setOpen(!open)}}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3 6 5 5 5-5" stroke="currentColor" strokeWidth="1.4"/></svg>
        </button>
      </div>
      <div className="rl-site-viewport" id={uid+"-panel"} role="tabpanel" aria-hidden={!open}
        aria-labelledby={uid+"-tab"+shown} style={{height:open?height:0}}>
        <div className="rl-site-body" ref={body}><div className="rl-site-page" role="img" aria-label="Une page web qui se construit bloc par bloc">
          <svg className="rl-site-grid" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">
            <path d="M0 0H100V100H0ZM0 20H100M0 50H100M0 80H100M25 0V100M50 0V100M75 0V100" stroke="currentColor" strokeWidth=".8" strokeDasharray="2 4" vectorEffect="non-scaling-stroke"/>
          </svg>
          <div className="rl-site-part rl-site-nav"><span className="rl-site-brand">Forme.</span><span className="rl-site-marks"><i/><i/><i/></span></div>
          <div className="rl-site-part rl-site-title"><div className="rl-site-lines"><i/><i/></div><div className="rl-site-final">Études de<em>formes.</em></div></div>
          <div className="rl-site-part rl-site-image"><svg viewBox="0 0 180 180" preserveAspectRatio="xMidYMid slice">
            <defs><pattern id={uid+"-hatch"} width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="m-2 2 4-4M0 8l8-8m-2 10 4-4" fill="none" stroke="currentColor" strokeWidth=".8"/>
            </pattern></defs>
            <rect width="180" height="180" fill={"url(#"+uid+"-hatch)"}/>
            <g className="rl-site-print" fill="var(--ink)"><rect width="180" height="180"/>
              {Array.from({length:33},(_,i)=>{
                const a=i*Math.PI/32,x=90+60*Math.cos(a),y=90-19*Math.cos(a);
                return <ellipse key={i} cx={x} cy={y} rx={13+17*Math.sin(a)} ry={38+19*Math.sin(a)}
                  transform={`rotate(31 ${x} ${y})`} stroke="var(--paper)" strokeWidth=".95"/>;
              })}
            </g>
          </svg></div>
          <div className="rl-site-part rl-site-cta">Collection <svg width="1.8cqw" height="1.8cqw" viewBox="0 0 16 16" fill="none"><path d="M3 13 13 3M5 3h8v8" stroke="currentColor" strokeWidth="1.5"/></svg></div>
        </div></div>
      </div>
    </div>
  </div>;
}
