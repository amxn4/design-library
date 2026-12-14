"use client";import{jsx as V,jsxs as ae}from"react/jsx-runtime";import{forwardRef as te,useEffect as ne,useImperativeHandle as oe,useLayoutEffect as Y,useRef as I,useState as G}from"react";const re=te(function({palette:d="white",presentation:s="inputs-duration-v11",initialOptions:n={},callbacks:a={},preview:m=!1,resetKey:R=0,onReady:x,onError:i,className:w,style:r,...l},y){const p=Object.hasOwn(X,s)?s:"inputs-duration-v11",E=I("white"),g=I("white");Y(()=>{const f=["white","black","blue"].includes(d)?d:"white";E.current=f,h.current&&g.current!==f&&(ie(h.current,p,f),g.current=f)},[d,p]);const h=I(null),c=I(null),o=I({callbacks:a,onReady:x,onError:i}),u=I(n),[U,T]=G(0),[O,D]=G("pending");Y(()=>{o.current={callbacks:a,onReady:x,onError:i},u.current=n});const q=Object.keys(a).sort().join("\0");return oe(y,()=>({reset(){typeof c.current?.reset=="function"?c.current.reset():T(f=>f+1)},cancel(){c.current?.cancel?.()},get state(){const f=c.current?.state;return f===void 0?void 0:structuredClone(f)},get controller(){return c.current}}),[]),ne(()=>{let f=!0;D("pending");const B=q?q.split("\0"):[],P=Object.fromEntries(B.map(v=>[v,(...N)=>{const M=o.current.callbacks[v];if(typeof M!="function")throw new TypeError(`Missing callback: ${v}`);return M(...N)}]));try{const{mountInto:v}=X[p](()=>E.current),N=v(h.current,{...u.current,...P},{preview:m});c.current=N,g.current=E.current,D("ready"),o.current.onReady?.(N)}catch(v){f&&(D("error"),o.current.onError?.(v))}return()=>{f=!1;const v=c.current;c.current=null,v?.destroy()}},[q,m,R,U,p]),ae("div",{...l,className:w,style:r,"data-sl-react":p,"aria-busy":O==="pending",children:[V("div",{ref:h}),O==="pending"&&V("span",{role:"status",children:"Loading component\u2026"}),O==="error"&&V("span",{role:"alert",children:"Component could not start. Check its required callbacks."})]})});var ue=re;const K="https://cdn.21st.dev/assets/mirror/aa/aa72922aafcc0dc18f36ec1d805b0212057dabe8b9d5b8b57f67035aea1b826d.woff2",se={"inputs-duration-v11":[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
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
.sl-component .sl-number-field { position: relative; flex: 1 1 0%; min-width: 0px; }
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
`,black:[208,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,28,-2,1,"3",1,-2,"57 ",1,"3",1,-4,26,-3,"73",1,-3,"77",1,-2,"8",26,"2",1,-1,"5",1,-2,"255",1,-2,"255",26,-2,"201",1,-2,"201",1,"20",1,-2,27,-2,"238",1,-2,"238",1,-2,"238",27,-3,"97",1,-3,"101",1,-2,"10",23,-17,"#e0e0e0",17,-2,"#f0",1,-14,"fad",5223],blue:[208,"5",1,-2,1,-1,"6",1,-1,1,-3,"78",26,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,27,-3,"79",1,-2,1,"10",1,-1,"1",1,-1,"8",25,"2",1,-1,"5",1,-2,"255",1,-2,"255",26,-2,"255",1,-2,"255",1,-3,"255",27,-1,"2",1,"5",1,-2,"255",1,-2,"255",27,-6,"7",2,-3,"106",1,"144 ",21,-17,"#e0e0e0",21,-2,"255",1,-1,"2",1,"5",1,-2,"255",5228,`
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
`]}]};function Q(b,d){let s=0,n="";for(const a of d)typeof a=="string"?n+=a:a>0?(n+=b.slice(s,s+a),s+=a):s-=a;return n}const W=Object.fromEntries(Object.entries(se).map(([b,d])=>[b,d.map(s=>({white:s.white,black:Q(s.white,s.black),blue:Q(s.white,s.blue)}))])),L=b=>b.replaceAll("./instrument-sans-variable.woff2",K);function le(b,d){const s=b.head;if(!s)throw new Error("A document head is required for the bundled font");let n=[...s.querySelectorAll("style[data-sl-ui-font]")].find(m=>m.dataset.slUiFont===d);n||(n=b.createElement("style"),n.dataset.slUiFont=d,n.dataset.slUiFontUsers="0",n.textContent=`@font-face{font-family:'Instrument Sans';src:url(${JSON.stringify(d)}) format('woff2');font-weight:400 700;font-style:normal;font-display:swap}`,s.append(n)),n.dataset.slUiFontUsers=String(Number(n.dataset.slUiFontUsers)+1);let a=!1;return()=>{if(a)return;a=!0;const m=Number(n.dataset.slUiFontUsers)-1;m<=0?n.remove():n.dataset.slUiFontUsers=String(m)}}const X={"inputs-duration-v11":b=>{const d=le,s=(i,w=[])=>L(W["inputs-duration-v11"][i][b()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(r,l)=>String(w[l])),n="inputs-duration-v11",a=`<section class="sl-component" data-kind="inputs-duration-v11" aria-label="Duration input">
    <h2 class="sl-heading"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2h6m-3 0v3m6 1 2 2"/><circle cx="12" cy="14" r="8"/><path d="M12 9v5l3 2"/></svg>Duration input</h2>
    <fieldset><legend>Session length</legend><div class="sl-row"><div class="sl-number-field"><label><span>Hours</span><input class="sl-hours" type="number" min="0" max="23" step="1" value="1" aria-describedby="duration-help"></label><div class="sl-number-steps"><button class="sl-number-step" type="button" data-field=".sl-hours" data-delta="1" aria-label="Increase hours"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 14 5-5 5 5"/></svg></button><button class="sl-number-step" type="button" data-field=".sl-hours" data-delta="-1" aria-label="Decrease hours"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button></div></div><div class="sl-number-field"><label><span>Minutes</span><input class="sl-minutes" type="number" min="0" max="59" step="1" value="30" aria-describedby="duration-help"></label><div class="sl-number-steps"><button class="sl-number-step" type="button" data-field=".sl-minutes" data-delta="1" aria-label="Increase minutes"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 14 5-5 5 5"/></svg></button><button class="sl-number-step" type="button" data-field=".sl-minutes" data-delta="-1" aria-label="Decrease minutes"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button></div></div></div></fieldset>
    <div class="sl-actions"><button type="button" data-step="-15">\u221215 min</button><button type="button" data-step="15">+15 min</button></div>
    <output>90 minutes total</output>
    <p class="sl-status" id="duration-help" role="status">Up to 23 hours and 59 minutes.</p>
  </section>`,m=s(0,[]);function R(){return(()=>{"use strict";function i(r,l={}){if(!r||!r.matches(".sl-component"))throw new TypeError("A .sl-component root is required.");const y=r.ownerDocument,p=y.defaultView;r.dispatchEvent(new p.Event("sl:inputs-remount"));const E=new p.AbortController;let g=!1,h=!1;const c=e=>r.querySelector(e),o=e=>[...r.querySelectorAll(e)],u=(e,t,k)=>e.addEventListener(t,k,{signal:E.signal}),U=()=>r.getRootNode().activeElement,T=e=>!g&&!l.disabled&&!e?.disabled&&!e?.readOnly,O=o("input, select, button").map(e=>[e,e.disabled]),D=o("input, select").map(e=>[e,e.validity.customError?e.validationMessage:""]),q=new Map;o("[id]").forEach(e=>{const t=e.dataset.slId||e.id;e.dataset.slId=t;const k=t+"-"+p.crypto.randomUUID();q.set(e.id,k),e.id=k}),o("[for], [aria-describedby], [aria-controls], [aria-labelledby]").forEach(e=>{["for","aria-describedby","aria-controls","aria-labelledby"].forEach(t=>{e.hasAttribute(t)&&e.setAttribute(t,e.getAttribute(t).split(" ").map(k=>q.get(k)||k).join(" "))})});const f=c(".sl-status");function B(e,t=!1){f.textContent=e,r.dataset.invalid=String(t)}let P,v;function N(){const e=z();P=JSON.stringify(e),v=e.file}function M(){const e=z(),t=JSON.stringify(e);t===P&&e.file===v||(P=t,v=e.file,r.dispatchEvent(new p.CustomEvent("sl:change",{bubbles:!0,composed:!0,detail:e})),typeof l.onChange=="function"&&l.onChange(e))}function Z(e,t=()=>{}){function k(){g||(g=!0,E.abort(),t(),D.forEach(([A,H])=>A.setCustomValidity(H)),O.forEach(([A,H])=>{A.disabled=H}))}u(r,"sl:inputs-remount",k),u(r,"compositionstart",()=>{h=!0}),u(r,"compositionend",()=>{h=!1});const $=r.closest("form");return $&&u($,"reset",A=>p.queueMicrotask(()=>{!g&&!A.defaultPrevented&&(h=!1,e(),N())})),e(),N(),l.disabled&&o("input, select, button").forEach(A=>{A.disabled=!0}),{reset(){g||(h=!1,e(),N(),l.disabled&&o("input, select, button").forEach(A=>{A.disabled=!0}))},destroy:k,get state(){return z()}}}const S=c(".sl-hours"),C=c(".sl-minutes"),ee=c("output"),_=l.value??90;if(!Number.isInteger(_)||_<0||_>1439)throw new TypeError("value must be integer minutes from 0 to 1439.");function F(e,t){return/^\d+$/.test(e.value)&&Number(e.value)<=t?Number(e.value):null}function z(){const e=F(S,23),t=F(C,59);return{value:e!==null&&t!==null?e*60+t:null,valid:e!==null&&t!==null,hours:S.value,minutes:C.value}}function j(){const e=z();S.setAttribute("aria-invalid",String(F(S,23)===null)),C.setAttribute("aria-invalid",String(F(C,59)===null)),S.setCustomValidity(F(S,23)===null?"Enter whole hours from 0 to 23.":""),C.setCustomValidity(F(C,59)===null?"Enter whole minutes from 0 to 59.":""),ee.textContent=e.valid?e.value+(e.value===1?" minute total":" minutes total"):"Enter a valid duration",o("[data-step]").forEach(t=>{t.disabled=!!l.disabled||!e.valid||(Number(t.dataset.step)<0?e.value===0:e.value===1439)}),B(e.valid?"Up to 23 hours and 59 minutes.":"Hours: 0\u201323. Minutes: 0\u201359. Use whole numbers.",!e.valid)}function J(e){S.value=String(Math.floor(e/60)),C.value=String(e%60),j()}return[S,C].forEach(e=>u(e,"input",()=>{j(),M()})),o(".sl-number-step").forEach(e=>u(e,"click",()=>{const t=c(e.dataset.field);T(t)&&(Number(e.dataset.delta)>0?t.stepUp():t.stepDown(),j(),M())})),o("[data-step]").forEach(e=>u(e,"click",()=>{const t=z();!T(S)||!T(C)||!t.valid||(J(Math.min(1439,Math.max(0,t.value+Number(e.dataset.step)))),M())})),Z(()=>J(_))}function w(r){return i(r)}return{mount:i,mountPreview:w}})()}function x(i,w={},{preview:r=!1}={}){if(!i||typeof i.attachShadow!="function")throw new TypeError("A DOM host is required");const l=i.shadowRoot||i.attachShadow({mode:"open"});l.innerHTML=a;const y=i.ownerDocument.createElement("style"),p=K;y.textContent=m.replaceAll("./instrument-sans-variable.woff2",p)+s(1,[]),l.prepend(y);const E=l.querySelector(".sl-component");if(!E)throw l.replaceChildren(),new Error("Missing component root");const g=d(i.ownerDocument,p);let h,c=!1;try{const o=R(),u={};if(n==="upload"&&(u.input=l.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(n)&&(u.feedback=l.querySelector("."+n+"-feedback")),r&&typeof o.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(h=(r?o.mountPreview:o.mount)(E,{...u,...w}),typeof h?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(o){throw g(),l.replaceChildren(),o}return new Proxy(h,{get(o,u){if(u==="destroy")return()=>{if(!c){c=!0;try{o.destroy()}finally{g(),l.replaceChildren()}}};const U=Reflect.get(o,u,o);return typeof U=="function"?U.bind(o):U}})}return{mountInto:x,variant:n}}};function ie(b,d,s){const n=W[d];if(!n)return;const a=[b.shadowRoot].filter(Boolean);for(let m=0;m<a.length;m++){const R=a[m];for(const x of R.querySelectorAll("style")){let i=x.textContent;for(const w of n){const r=L(w[s]);for(const l of["white","black","blue"]){const y=L(w[l]);if(y!==r&&i.includes(y)){i=i.replaceAll(y,r);break}}}i!==x.textContent&&(x.textContent=i)}for(const x of R.querySelectorAll("*"))x.shadowRoot&&a.push(x.shadowRoot)}}/*! Bundled Instrument Sans font license (unchanged):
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

*/export{ue as default};
