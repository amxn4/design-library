"use client";import{jsx as W,jsxs as he}from"react/jsx-runtime";import{forwardRef as ce,useEffect as de,useImperativeHandle as pe,useLayoutEffect as ne,useRef as H,useState as oe}from"react";const ue=ce(function({palette:x="white",presentation:a="inputs-measurement-v11",initialOptions:i={},callbacks:f={},preview:S=!1,resetKey:j=0,onReady:R,onError:m,className:U,style:F,...n},d){const g=Object.hasOwn(le,a)?a:"inputs-measurement-v11",v=H("white"),b=H("white");ne(()=>{const h=["white","black","blue"].includes(x)?x:"white";v.current=h,o.current&&b.current!==h&&(be(o.current,g,h),b.current=h)},[x,g]);const o=H(null),u=H(null),s=H({callbacks:f,onReady:R,onError:m}),l=H(i),[c,P]=oe(0),[k,D]=oe("pending");ne(()=>{s.current={callbacks:f,onReady:R,onError:m},l.current=i});const I=Object.keys(f).sort().join("\0");return pe(d,()=>({reset(){typeof u.current?.reset=="function"?u.current.reset():P(h=>h+1)},cancel(){u.current?.cancel?.()},get state(){const h=u.current?.state;return h===void 0?void 0:structuredClone(h)},get controller(){return u.current}}),[]),de(()=>{let h=!0;D("pending");const z=I?I.split("\0"):[],_=Object.fromEntries(z.map(y=>[y,(...r)=>{const E=s.current.callbacks[y];if(typeof E!="function")throw new TypeError(`Missing callback: ${y}`);return E(...r)}]));try{const{mountInto:y}=le[g](()=>v.current),r=y(o.current,{...l.current,..._},{preview:S});u.current=r,b.current=v.current,D("ready"),s.current.onReady?.(r)}catch(y){h&&(D("error"),s.current.onError?.(y))}return()=>{h=!1;const y=u.current;u.current=null,y?.destroy()}},[I,S,j,c,g]),he("div",{...n,className:U,style:F,"data-sl-react":g,"aria-busy":k==="pending",children:[W("div",{ref:o}),k==="pending"&&W("span",{role:"status",children:"Loading component\u2026"}),k==="error"&&W("span",{role:"alert",children:"Component could not start. Check its required callbacks."})]})});var xe=ue;const re="https://cdn.21st.dev/assets/mirror/aa/aa72922aafcc0dc18f36ec1d805b0212057dabe8b9d5b8b57f67035aea1b826d.woff2",fe={"inputs-measurement-v11":[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-component { position: relative; }
.sl-component .sl-field-control { display: flex; align-items: stretch; gap: 6px; }
.sl-component .sl-field-control input { flex: 1 1 0%; width: 0px; }
.sl-component .sl-icon-button { display: grid; place-items: center; flex: 0 0 38px; padding: 6px; min-height: 44px; background: var(--field-hover); }
.sl-component .sl-icon-button svg { width: 18px; height: 18px; }
.sl-component .sl-picker-panel { position: absolute; z-index: 3; inset: 8px; display: flex; flex-direction: column; gap: 12px; min-width: 0px; padding: 12px; border: 1px solid var(--field-border); border-radius: 12px; background: var(--field-surface); box-shadow: rgba(0, 0, 0, 0.2) 0px 6px 18px; visibility: hidden; opacity: 0; transform: translateY(4px) scale(0.985); pointer-events: none; transition: opacity 180ms var(--field-ease), transform 180ms var(--field-ease), visibility 0s 180ms; }
.sl-component .sl-picker-panel[data-open="true"] { visibility: visible; opacity: 1; transform: none; pointer-events: auto; transition-delay: 0s; }
.sl-component .sl-picker-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex: 0 0 auto; }
.sl-component .sl-picker-header strong { font-size: 14px; font-weight: 550; }
.sl-component .sl-picker-header button { flex: 0 0 30px; min-height: 30px; padding: 0px; font-size: 22px; line-height: 1; border-color: transparent; }
.sl-component .sl-picker-body { min-height: 0px; flex: 1 1 0%; overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--field-border) transparent; }
.sl-component .sl-picker-footer { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex: 0 0 auto; }
.sl-component .sl-picker-footer:empty { display: none; }
.sl-component .sl-picker-panel button[aria-pressed="true"], .sl-component .sl-picker-panel button[aria-selected="true"] { background: var(--field-accent); color: var(--field-surface); border-color: var(--field-accent); }
@media (prefers-reduced-motion: reduce) {
  .sl-component .sl-picker-panel { transition: none; transform: none; }
}
.sl-component { --field-surface: rgb(248 249 251 / 1); --field-hover: rgb(245 246 248 / 1); --field-active: rgb(240 241 243 / 1); --field-text: rgb(51 63 77 / 1); --field-muted: rgb(83 97 111 / 1); --field-accent: rgb(65 77 91 / 1); --field-border: rgb(234 235 237 / 1); --field-focus: rgb(65 77 91 / 1); --field-error: rgb(94 75 68 / 1); --field-ease: cubic-bezier(.4, 0, .2, 1); box-sizing: border-box; width: min(320px, 100%); min-width: 0px; padding: 20px; background: var(--field-surface); color: var(--field-text); border: 1px solid var(--field-border); border-radius: 16px; box-shadow: rgba(0, 0, 0, 0.05) 0px 2px 5px; text-align: left; font: 400 14px / 1.5 "Instrument Sans", sans-serif; color-scheme: dark; }
.sl-component *, .sl-component ::before, .sl-component ::after { box-sizing: border-box; }
.sl-component [hidden] { display: none !important; }
.sl-component .sl-heading { display: flex; align-items: center; gap: 10px; margin: 0px 0px 20px; font-size: 15px; font-weight: 550; }
.sl-component svg { width: 22px; height: 22px; flex: 0 0 auto; fill: none; stroke: currentcolor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.sl-component .sl-heading svg { color: var(--field-accent); }
.sl-component label, .sl-component legend { display: block; padding: 0px; color: var(--field-muted); font-size: 12px; }
.sl-component label > span { display: block; margin-bottom: 6px; }
.sl-component fieldset { min-width: 0px; margin: 0px; padding: 0px; border: 0px; }
.sl-component legend { margin-bottom: 10px; }
.sl-component input, .sl-component select, .sl-component button { font: inherit; }
.sl-component input:not([type="color"]), .sl-component select { display: block; width: 100%; min-width: 0px; min-height: 44px; margin: 0px; padding: 10px; border: 1px solid var(--field-border); border-radius: 8px; outline: none; background: var(--field-hover); color: var(--field-text); caret-color: var(--field-text); transition: border-color 180ms, background-color 180ms; }
.sl-component input::placeholder { color: var(--field-muted); opacity: 1; }
.sl-component input:focus-visible, .sl-component select:focus-visible { border-color: var(--field-focus); }
.sl-component input[aria-invalid="true"] { border-color: var(--field-error); }
.sl-component button { min-height: 36px; padding: 7px 12px; border: 1px solid var(--field-border); border-radius: 8px; color: var(--field-text); background: transparent; cursor: pointer; touch-action: manipulation; transition: background-color 180ms ease, color 180ms ease, transform 180ms var(--field-ease); }
.sl-component button:hover { background: var(--field-active); }
.sl-component button:active { transform: translateY(1px); }
.sl-component button:focus-visible, .sl-component input[type="color"]:focus-visible { outline: 2px solid var(--field-focus); outline-offset: -2px; }
.sl-component :is(input, select, button):disabled { opacity: 0.55; cursor: not-allowed; }
.sl-component .sl-primary { background: var(--field-accent); color: var(--field-surface); border-color: var(--field-accent); }
.sl-component .sl-primary:hover { background: var(--field-text); }
.sl-component .sl-row { display: flex; align-items: end; gap: 8px; }
.sl-component .sl-row > label { flex: 1 1 0%; min-width: 0px; }
.sl-component .sl-number-field { position: relative; min-width: 0px; }
.sl-component .sl-number-field input { min-height: 50px; padding-right: 38px; appearance: textfield; }
.sl-component .sl-number-field input::-webkit-inner-spin-button, .sl-component .sl-number-field input::-webkit-outer-spin-button { appearance: none; margin: 0px; }
.sl-component .sl-number-steps { position: absolute; right: 1px; bottom: 1px; display: grid; width: 32px; height: 48px; grid-template-rows: 1fr 1fr; }
.sl-component .sl-number-step { display: grid; place-items: center; min-height: 0px; padding: 0px; border-top: 0px; border-right: 0px; border-bottom: 0px; border-image: none; border-left: 1px solid var(--field-border); border-radius: 0px; color: var(--field-text); background: var(--field-active); }
.sl-component .sl-number-step:first-child { border-radius: 0px 7px 0px 0px; border-bottom: 1px solid var(--field-border); }
.sl-component .sl-number-step:last-child { border-radius: 0px 0px 7px; }
.sl-component .sl-number-step svg { width: 18px; height: 18px; }
.sl-component .sl-stack { display: grid; gap: 12px; }
.sl-component .sl-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 12px; }
.sl-component .sl-note { margin: 12px 0px 0px; color: var(--field-muted); font-size: 12px; overflow-wrap: anywhere; }
.sl-component .sl-status { min-height: 36px; margin: 14px 0px 0px; font-size: 12px; color: var(--field-muted); overflow-wrap: anywhere; }
.sl-component[data-invalid="true"] .sl-status { color: var(--field-error); }
.sl-component output { display: block; margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--field-border); color: var(--field-accent); font-size: 14px; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
@media (prefers-reduced-motion: reduce) {
  .sl-component *, .sl-component ::before, .sl-component ::after { animation: auto ease 0s 1 normal none running none !important; transition: none !important; scroll-behavior: auto !important; }
}
@media (forced-colors: active) {
  .sl-component { border-color: canvastext; }
  .sl-component button, .sl-component input, .sl-component select { border: 1px solid buttontext; }
  .sl-component :focus-visible { outline: highlight solid 2px; outline-offset: -2px; }
}
.sl-component input[type="hidden"] { display: none; }
.sl-component .sl-unit-label { display: block; font-size: 12px; color: var(--field-muted); margin-bottom: 6px; }
.sl-component .sl-unit-trigger { display: flex; align-items: center; justify-content: space-between; gap: 6px; width: 100%; min-height: 44px; background: var(--field-hover); padding: 10px; text-align: left; font-size: 12px; }
.sl-component .sl-unit-trigger svg { width: 16px; height: 16px; }
.sl-component .sl-unit-list { display: grid; gap: 8px; }
.sl-component .sl-unit-list button { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; padding: 12px 8px; text-align: left; font-size: 12px; }
.sl-component .sl-unit-list [aria-selected="true"]::after { content: "\u2713"; }
.sl-component .sl-picker-panel { top: auto; bottom: 8px; }
`,black:[2321,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,28,-2,1,"3",1,-2,"57 ",1,"3",1,-4,26,-3,"73",1,-3,"77",1,-2,"8",26,"2",1,-1,"5",1,-2,"255",1,-2,"255",26,-2,"201",1,-2,"201",1,"20",1,-2,27,-2,"238",1,-2,"238",1,-2,"238",27,-3,"97",1,-3,"101",1,-2,"10",23,-17,"#e0e0e0",17,-2,"#f0",1,-14,"fad",6044],blue:[2321,"5",1,-2,1,-1,"6",1,-1,1,-3,"78",26,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,27,-3,"79",1,-2,1,"10",1,-1,"1",1,-1,"8",25,"2",1,-1,"5",1,-2,"255",1,-2,"255",26,-2,"255",1,-2,"255",1,-3,"255",27,-1,"2",1,"5",1,-2,"255",1,-2,"255",27,-6,"7",2,-3,"106",1,"144 ",21,-17,"#e0e0e0",21,-2,"255",1,-1,"2",1,"5",1,-2,"255",6049,`
@media(forced-colors:none){.button-kit .bk-button--cancel .bk-label:is(.bk-label-idle,.bk-label-cancelled){color:#34404e}
.check-day input:checked + span,.sl-slider .distance-bubble,.sl-slider .speed-value,.fb-demo .fb-button--quiet{color:#34404e}
.menu-demo .menu-badge{background:#405b7c;color:#fff}
.menu-demo .menu-item:is(:hover,:focus,:focus-visible,[aria-selected=true]){background:#48668b}
.sl-component .account-control :is(.as-choice-button,.as-record)[aria-pressed=true]{background:#476487;color:#fff}
.check-exclusions .sl-check:has(:checked) .sl-check__title{opacity:.96}}
`]},{white:`:host { display: block; min-width: 0px; max-width: 100%; font-family: "Instrument Sans", sans-serif; }
[hidden] { display: none !important; }
`,black:[142],blue:[142,`
@media(forced-colors:none){.button-kit .bk-button--cancel .bk-label:is(.bk-label-idle,.bk-label-cancelled){color:#34404e}
.check-day input:checked + span,.sl-slider .distance-bubble,.sl-slider .speed-value,.fb-demo .fb-button--quiet{color:#34404e}
.menu-demo .menu-badge{background:#405b7c;color:#fff}
.menu-demo .menu-item:is(:hover,:focus,:focus-visible,[aria-selected=true]){background:#48668b}
.sl-component .account-control :is(.as-choice-button,.as-record)[aria-pressed=true]{background:#476487;color:#fff}
.check-exclusions .sl-check:has(:checked) .sl-check__title{opacity:.96}}
`]}]};function ie(A,x){let a=0,i="";for(const f of x)typeof f=="string"?i+=f:f>0?(i+=A.slice(a,a+f),a+=f):a-=f;return i}const se=Object.fromEntries(Object.entries(fe).map(([A,x])=>[A,x.map(a=>({white:a.white,black:ie(a.white,a.black),blue:ie(a.white,a.blue)}))])),Q=A=>A.replaceAll("./instrument-sans-variable.woff2",re);function me(A,x){const a=A.head;if(!a)throw new Error("A document head is required for the bundled font");let i=[...a.querySelectorAll("style[data-sl-ui-font]")].find(S=>S.dataset.slUiFont===x);i||(i=A.createElement("style"),i.dataset.slUiFont=x,i.dataset.slUiFontUsers="0",i.textContent=`@font-face{font-family:'Instrument Sans';src:url(${JSON.stringify(x)}) format('woff2');font-weight:400 700;font-style:normal;font-display:swap}`,a.append(i)),i.dataset.slUiFontUsers=String(Number(i.dataset.slUiFontUsers)+1);let f=!1;return()=>{if(f)return;f=!0;const S=Number(i.dataset.slUiFontUsers)-1;S<=0?i.remove():i.dataset.slUiFontUsers=String(S)}}const le={"inputs-measurement-v11":A=>{const x=me,a=(m,U=[])=>Q(se["inputs-measurement-v11"][m][A()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(F,n)=>String(U[n])),i="inputs-measurement-v11",f=`<section class="sl-component" data-kind="inputs-measurement-v11" aria-label="Measurement input">
    <h2 class="sl-heading"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 16 13-13 5 5L8 21Zm4-4 2 2m1-5 2 2m1-5 2 2"/></svg>Measurement input</h2>
    <div class="sl-stack"><div class="sl-number-field"><label><span>Print width</span><input class="sl-measure" type="number" min="0" max="1000" step="any" value="21" aria-describedby="measure-help"></label><div class="sl-number-steps"><button class="sl-number-step" type="button" data-delta="1" aria-label="Increase print width"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 14 5-5 5 5"/></svg></button><button class="sl-number-step" type="button" data-delta="-1" aria-label="Decrease print width"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button></div></div><div><span class="sl-unit-label" id="unit-label">Display unit</span><input class="sl-unit" type="hidden" value="cm"><button class="sl-unit-trigger" type="button" aria-labelledby="unit-label unit-value"><span id="unit-value">Centimetres (cm)</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button></div></div>
    <output>210 mm</output><p class="sl-status" id="measure-help" role="status">Range: 0\u201310,000 mm. Unit changes keep the same length.</p>
  </section>`,S=a(0,[]);function j(){return(()=>{"use strict";function m(n,d,g,v){const b=n.ownerDocument,o=b.createElement("div"),u=b.createElement("div"),s=b.createElement("strong"),l=b.createElement("button");o.className="sl-picker-panel",o.id="picker-"+b.defaultView.crypto.randomUUID(),o.setAttribute("role","dialog"),o.setAttribute("aria-label",d),o.setAttribute("aria-hidden","true"),o.inert=!0,u.className="sl-picker-header",s.textContent=d,l.type="button",l.textContent="\xD7",l.setAttribute("aria-label","Close picker"),u.append(s,l);const c=b.createElement("div"),P=b.createElement("div");c.className="sl-picker-body",P.className="sl-picker-footer",o.append(u,c,P),n.append(o);let k=!1,D=null,I=[];const h=new Set;function z(r=!0){k&&(k=!1,o.dataset.open="false",o.inert=!0,o.setAttribute("aria-hidden","true"),I.forEach(([E,w])=>{E.inert=w}),I=[],D?.setAttribute("aria-expanded","false"),r&&D?.isConnected&&!D.disabled&&D.focus())}function _(r){h.add(r),r.setAttribute("aria-haspopup","dialog"),r.setAttribute("aria-expanded","false"),r.setAttribute("aria-controls",o.id)}function y(r,E){v||r.disabled||(z(!1),D=r,_(r),k=!0,o.dataset.open="true",o.inert=!1,o.setAttribute("aria-hidden","false"),r.setAttribute("aria-expanded","true"),(E||l).focus({preventScroll:!0}),I=[...n.children].filter(w=>w!==o).map(w=>[w,w.inert]),I.forEach(([w])=>{w.inert=!0}))}return g(l,"click",()=>z()),g(o,"keydown",r=>{if(r.key==="Escape"&&(r.preventDefault(),r.stopPropagation(),z()),r.key!=="Tab")return;const E=[...o.querySelectorAll("button, input, [tabindex]")].filter(C=>!C.disabled&&C.tabIndex>=0&&C.checkVisibility()),w=E[0],Z=E[E.length-1],p=n.getRootNode().activeElement;r.shiftKey&&p===w?(r.preventDefault(),Z?.focus()):!r.shiftKey&&p===Z&&(r.preventDefault(),w?.focus())}),g(b,"pointerdown",r=>{k&&!r.composedPath().includes(n)&&z(!1)}),{body:c,footer:P,panel:o,heading:s,bind:_,open:y,close:z,get isOpen(){return k},destroy(){z(),h.forEach(r=>{r.removeAttribute("aria-controls"),r.setAttribute("aria-expanded","false")}),o.remove()}}}function U(n,d={}){if(!n||!n.matches(".sl-component"))throw new TypeError("A .sl-component root is required.");const g=n.ownerDocument,v=g.defaultView;n.dispatchEvent(new v.Event("sl:inputs-remount"));const b=new v.AbortController;let o=!1,u=!1;const s=e=>n.querySelector(e),l=e=>[...n.querySelectorAll(e)],c=(e,t,N)=>e.addEventListener(t,N,{signal:b.signal}),P=()=>n.getRootNode().activeElement,k=e=>!o&&!d.disabled&&!e?.disabled&&!e?.readOnly,D=l("input, select, button").map(e=>[e,e.disabled]),I=l("input, select").map(e=>[e,e.validity.customError?e.validationMessage:""]),h=new Map;l("[id]").forEach(e=>{const t=e.dataset.slId||e.id;e.dataset.slId=t;const N=t+"-"+v.crypto.randomUUID();h.set(e.id,N),e.id=N}),l("[for], [aria-describedby], [aria-controls], [aria-labelledby]").forEach(e=>{["for","aria-describedby","aria-controls","aria-labelledby"].forEach(t=>{e.hasAttribute(t)&&e.setAttribute(t,e.getAttribute(t).split(" ").map(N=>h.get(N)||N).join(" "))})});const z=s(".sl-status");function _(e,t=!1){z.textContent=e,n.dataset.invalid=String(t)}let y,r;function E(){const e=G();y=JSON.stringify(e),r=e.file}function w(){const e=G(),t=JSON.stringify(e);t===y&&e.file===r||(y=t,r=e.file,n.dispatchEvent(new v.CustomEvent("sl:change",{bubbles:!0,composed:!0,detail:e})),typeof d.onChange=="function"&&d.onChange(e))}function Z(e,t=()=>{}){function N(){o||(o=!0,b.abort(),t(),I.forEach(([q,K])=>q.setCustomValidity(K)),D.forEach(([q,K])=>{q.disabled=K}))}c(n,"sl:inputs-remount",N),c(n,"compositionstart",()=>{u=!0}),c(n,"compositionend",()=>{u=!1});const Y=n.closest("form");return Y&&c(Y,"reset",q=>v.queueMicrotask(()=>{!o&&!q.defaultPrevented&&(u=!1,e(),E())})),e(),E(),d.disabled&&l("input, select, button").forEach(q=>{q.disabled=!0}),{reset(){o||(u=!1,e(),E(),d.disabled&&l("input, select, button").forEach(q=>{q.disabled=!0}))},destroy:N,get state(){return G()}}}const p=s(".sl-measure"),C=s(".sl-unit"),ae=s("output"),T=s(".sl-unit-trigger"),B=m(n,"Display unit",c,d.disabled);B.bind(T);const X=[{value:"cm",label:"Centimetres (cm)"},{value:"in",label:"Inches (in)"}],O=g.createElement("div");O.className="sl-unit-list",O.setAttribute("role","listbox"),O.setAttribute("aria-label","Display unit"),X.forEach(e=>{const t=g.createElement("button");t.type="button",t.dataset.unit=e.value,t.setAttribute("role","option"),t.textContent=e.label,O.append(t)}),B.body.append(O);const L=d.value??210,ee=d.unit??"cm";if(!Number.isFinite(L)||L<0||L>1e4||!["cm","in"].includes(ee))throw new TypeError("value must be millimetres from 0 to 10000; unit is cm or in.");let M=L;const V=()=>C.value==="cm"?10:25.4,J=e=>String(Number(e.toFixed(8)));function G(){return{value:M,unit:C.value,draft:p.value,valid:M!==null}}function $(){const e=M!==null;p.setAttribute("aria-invalid",String(!e)),p.setCustomValidity(e?"":"Enter a length from 0 to 10,000 mm."),p.max=String(1e4/V()),C.disabled=T.disabled=!!d.disabled||!e,T.querySelector("span").textContent=X.find(t=>t.value===C.value).label,[...O.children].forEach(t=>{t.setAttribute("aria-selected",String(t.dataset.unit===C.value)),t.tabIndex=t.dataset.unit===C.value?0:-1}),ae.textContent=e?J(M)+" mm":"Enter a valid length",_(e?"Range: 0\u201310,000 mm. Unit changes keep the same length.":"Enter a number within the range before switching units.",!e)}c(p,"input",()=>{const e=p.value.trim()===""?NaN:Number(p.value)*V();M=Number.isFinite(e)&&e>=0&&e<=1e4?e:null,$(),w()}),l(".sl-number-step").forEach(e=>c(e,"click",()=>{if(!k(p))return;const t=Number(p.value);Number.isFinite(t)&&(p.value=J(Math.min(Number(p.max),Math.max(Number(p.min),t+Number(e.dataset.delta)))),p.dispatchEvent(new v.Event("input",{bubbles:!0})))})),c(C,"change",()=>{!k(p)||M===null||(p.value=J(M/V()),$(),w())});function te(){k(T)&&B.open(T,O.querySelector('[aria-selected="true"]'))}return c(T,"click",te),c(T,"keydown",e=>{(e.key==="ArrowDown"||e.key==="ArrowUp")&&(e.preventDefault(),te())}),c(O,"click",e=>{const t=e.target.closest("[data-unit]");!t||!k(p)||M===null||(C.value=t.dataset.unit,p.value=J(M/V()),$(),w(),B.close())}),c(O,"keydown",e=>{const t=[...O.children],N=t.indexOf(e.target);if(N<0||!["ArrowDown","ArrowUp","Home","End"].includes(e.key))return;e.preventDefault();const Y=e.key==="Home"?0:e.key==="End"?t.length-1:(N+(e.key==="ArrowDown"?1:t.length-1))%t.length;t.forEach((q,K)=>{q.tabIndex=Y===K?0:-1}),t[Y].focus()}),Z(()=>{B.close(),M=L,C.value=ee,p.value=J(L/V()),$()},()=>B.destroy())}function F(n){return U(n)}return{mount:U,mountPreview:F}})()}function R(m,U={},{preview:F=!1}={}){if(!m||typeof m.attachShadow!="function")throw new TypeError("A DOM host is required");const n=m.shadowRoot||m.attachShadow({mode:"open"});n.innerHTML=f;const d=m.ownerDocument.createElement("style"),g=re;d.textContent=S.replaceAll("./instrument-sans-variable.woff2",g)+a(1,[]),n.prepend(d);const v=n.querySelector(".sl-component");if(!v)throw n.replaceChildren(),new Error("Missing component root");const b=x(m.ownerDocument,g);let o,u=!1;try{const s=j(),l={};if(i==="upload"&&(l.input=n.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(i)&&(l.feedback=n.querySelector("."+i+"-feedback")),F&&typeof s.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(o=(F?s.mountPreview:s.mount)(v,{...l,...U}),typeof o?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(s){throw b(),n.replaceChildren(),s}return new Proxy(o,{get(s,l){if(l==="destroy")return()=>{if(!u){u=!0;try{s.destroy()}finally{b(),n.replaceChildren()}}};const c=Reflect.get(s,l,s);return typeof c=="function"?c.bind(s):c}})}return{mountInto:R,variant:i}}};function be(A,x,a){const i=se[x];if(!i)return;const f=[A.shadowRoot].filter(Boolean);for(let S=0;S<f.length;S++){const j=f[S];for(const R of j.querySelectorAll("style")){let m=R.textContent;for(const U of i){const F=Q(U[a]);for(const n of["white","black","blue"]){const d=Q(U[n]);if(d!==F&&m.includes(d)){m=m.replaceAll(d,F);break}}}m!==R.textContent&&(R.textContent=m)}for(const R of j.querySelectorAll("*"))R.shadowRoot&&f.push(R.shadowRoot)}}/*! Bundled Instrument Sans font license (unchanged):
Copyright 2022 The Instrument Sans Project Authors (https://github.com/Instrument/instrument-sans)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.

*/export{xe as default};
