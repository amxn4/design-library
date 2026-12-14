"use client";
import * as React from "react";

export interface EditorialCalendarProps {
  initialMonth?:Date;
  initialSelectedDate?:string;
  theme?:"cream"|"dark";
  weekStartsOn?:0|1;
  accentColor?:string;
  onDateSelect?:(date:string)=>void;
  className?:string;
}
const months=["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
const week=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
export function dateKey(date:Date){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;}
function fromKey(key:string){const [y,m,d]=key.split("-").map(Number);return new Date(y,m-1,d,12);}
function monthOf(date:Date){return new Date(date.getFullYear(),date.getMonth(),1,12);}
function shiftMonth(date:Date,amount:number){return new Date(date.getFullYear(),date.getMonth()+amount,1,12);}
function Arrow({right=false}:{right?:boolean}){return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d={right?"m9 5 7 7-7 7":"m15 5-7 7 7 7"}/></svg>;}

/** A compact calendar. Today uses the accent circle; hover and selection use mint. */
export default function EditorialCalendar({initialMonth=new Date(),initialSelectedDate,theme="cream",weekStartsOn=0,accentColor,onDateSelect,className=""}:EditorialCalendarProps){
  const [month,setMonth]=React.useState(()=>monthOf(initialMonth));
  const [selected,setSelected]=React.useState(()=>initialSelectedDate||dateKey(initialMonth));
  const [focusDate,setFocusDate]=React.useState(()=>initialSelectedDate||dateKey(initialMonth));
  const [today,setToday]=React.useState(()=>dateKey(new Date()));
  const buttons=React.useRef(new Map<string,HTMLButtonElement>());
  const pendingFocus=React.useRef<string|null>(null);
  const headingId=React.useId();
  const year=month.getFullYear(), m=month.getMonth();
  const total=new Date(year,m+1,0).getDate();
  const offset=(month.getDay()-weekStartsOn+7)%7;
  const label=month.toLocaleDateString("en-GB",{month:"long",year:"numeric"});
  const rows=Math.ceil((total+offset)/7);
  const days=Array.from({length:rows*7},(_,i)=>i-offset+1);
  const tabDate=focusDate.startsWith(`${year}-${String(m+1).padStart(2,"0")}-`)?focusDate:dateKey(month);
  React.useEffect(()=>{const update=()=>setToday(dateKey(new Date())); const timer=setInterval(update,60000);document.addEventListener("visibilitychange",update);return()=>{clearInterval(timer);document.removeEventListener("visibilitychange",update);};},[]);
  React.useEffect(()=>{if(pendingFocus.current){buttons.current.get(pendingFocus.current)?.focus();pendingFocus.current=null;}},[month,focusDate]);
  function select(key:string){setSelected(key);setFocusDate(key);onDateSelect?.(key);}
  function navigate(amount:number){const next=shiftMonth(month,amount);setMonth(next);setFocusDate(dateKey(next));}
  function goToday(){const now=new Date();const key=dateKey(now);setMonth(monthOf(now));select(key);}
  function keyboard(event:React.KeyboardEvent,key:string){
    const date=fromKey(key);let target:Date|undefined;
    if(event.key==="ArrowRight")target=new Date(date.getFullYear(),date.getMonth(),date.getDate()+1,12);
    if(event.key==="ArrowLeft")target=new Date(date.getFullYear(),date.getMonth(),date.getDate()-1,12);
    if(event.key==="ArrowDown")target=new Date(date.getFullYear(),date.getMonth(),date.getDate()+7,12);
    if(event.key==="ArrowUp")target=new Date(date.getFullYear(),date.getMonth(),date.getDate()-7,12);
    if(event.key==="Home")target=new Date(year,m,Math.max(1,date.getDate()-((date.getDay()-weekStartsOn+7)%7)),12);
    if(event.key==="End")target=new Date(year,m,Math.min(total,date.getDate()+6-((date.getDay()-weekStartsOn+7)%7)),12);
    if(event.key==="PageUp"||event.key==="PageDown"){
      const next=shiftMonth(date,event.key==="PageUp"?-1:1);
      target=new Date(next.getFullYear(),next.getMonth(),Math.min(date.getDate(),new Date(next.getFullYear(),next.getMonth()+1,0).getDate()),12);
    }
    if(!target)return;event.preventDefault();const nextKey=dateKey(target);pendingFocus.current=nextKey;setFocusDate(nextKey);setMonth(monthOf(target));
  }
  return <section className={`ec-calendar ${className}`} data-theme={theme} aria-label="Editorial calendar" style={{"--ec-accent":accentColor||(theme==="dark"?"#ff20b0":"#dfa4ef")} as React.CSSProperties}>
    <style>{styles}</style>
    <h2 className="ec-title" id={headingId} aria-label={label}>{months[m]}</h2>
    <nav className="ec-navigation" aria-label="Calendar months">
      <button type="button" aria-label="Previous month" onClick={()=>navigate(-1)}><Arrow/></button>
      <button type="button" className="ec-month-label" aria-label={`${label}. Return to current month`} onClick={goToday}><span aria-live="polite">{label}</span></button>
      <button type="button" aria-label="Next month" onClick={()=>navigate(1)}><Arrow right/></button>
    </nav>
    <div className="ec-grid" role="grid" aria-labelledby={headingId}>
      <div className="ec-week" role="row">{Array.from({length:7},(_,i)=>week[(i+weekStartsOn)%7]).map(day=><span role="columnheader" aria-label={day} key={day}>{day[0]}</span>)}</div>
      {Array.from({length:rows},(_,row)=><div className="ec-dates" role="row" key={row}>{days.slice(row*7,row*7+7).map((day,col)=>{
        if(day<1||day>total)return <div role="gridcell" className="ec-empty" key={col}/>;
        const date=new Date(year,m,day,12),key=dateKey(date),isSelected=selected===key;
        return <div role="gridcell" aria-selected={isSelected} key={col}><button ref={el=>{if(el)buttons.current.set(key,el);else buttons.current.delete(key);}} type="button" className="ec-day" tabIndex={key===tabDate?0:-1} data-selected={isSelected} aria-current={key===today?"date":undefined} aria-label={date.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"})} onFocus={()=>setFocusDate(key)} onKeyDown={e=>keyboard(e,key)} onClick={()=>select(key)}><span>{day}</span></button></div>;
      })}</div>)}
    </div>
  </section>;
}

const styles=String.raw`
.ec-calendar{--ec-paper:#fffaf4;--ec-ink:#11110f;--ec-hover:#9fe9d0;width:440px;padding:20px 28px 34px;border-radius:26px;overflow:hidden;background:var(--ec-paper);color:var(--ec-ink);font-family:Arial,Helvetica,sans-serif;box-sizing:border-box;box-shadow:0 2px 4px #1917130a,0 14px 40px #19171312;text-align:left}.ec-calendar *{box-sizing:border-box}.ec-calendar button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}.ec-calendar button:focus-visible{outline:2px solid currentColor;outline-offset:2px;z-index:3}.ec-title{font-size:169px;line-height:1;font-weight:900;letter-spacing:-14px;margin:0 -4px;text-align:center;transform:scaleX(1.015);transform-origin:center}.ec-navigation{display:flex;align-items:center;justify-content:center;gap:12px;margin:3px 0 17px}.ec-navigation button{border:0;background:transparent;min-width:40px;height:40px;padding:9px;display:grid;place-items:center;border-radius:8px}.ec-navigation svg{width:15px;height:15px}.ec-navigation .ec-month-label{font-size:12px;letter-spacing:.2px;min-width:116px}.ec-grid{position:relative}.ec-week,.ec-dates{display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}.ec-week span{text-align:center;font-size:43px;line-height:1;font-weight:800;letter-spacing:-2px;padding-bottom:13px}.ec-dates>div{height:45px;display:grid;place-items:center;position:relative}.ec-day{position:relative;width:49px;height:45px;display:grid;place-items:center;background:transparent;border:0;padding:0;isolation:isolate;border-radius:7px;font-weight:750!important;font-size:38px!important;letter-spacing:-3px;line-height:1!important}.ec-day>span{position:relative;left:-1px;z-index:1}.ec-day[aria-current=date]::before{content:"";position:absolute;width:43px;height:43px;border-radius:50%;background:var(--ec-accent);z-index:0}.ec-day[data-selected=true]:not([aria-current=date])::before{content:"";position:absolute;width:43px;height:43px;border-radius:50%;background:var(--ec-hover);z-index:0}.ec-day[data-selected=true]:not([aria-current=date]){color:#11110f}.ec-calendar[data-theme=dark]{--ec-paper:#242120;--ec-ink:#f4f1e8}.ec-calendar[data-theme=dark] .ec-title{font-weight:500;letter-spacing:-15px}.ec-calendar[data-theme=dark] .ec-week span{font-weight:500}.ec-calendar[data-theme=dark] .ec-day{font-weight:500!important}.ec-calendar[data-theme=dark] .ec-day[aria-current=date]{color:#242120}
@media(hover:hover) and (pointer:fine){.ec-day:not([aria-current=date]):hover::before{content:"";position:absolute;width:43px;height:43px;border-radius:50%;background:var(--ec-hover);z-index:0}.ec-day:not([aria-current=date]):hover{color:#11110f}.ec-navigation button:hover{opacity:.55}}
`;
