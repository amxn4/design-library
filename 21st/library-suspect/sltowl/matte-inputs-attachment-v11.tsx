"use client";import{jsx as Q,jsxs as he}from"react/jsx-runtime";import{forwardRef as ce,useEffect as de,useImperativeHandle as pe,useLayoutEffect as oe,useRef as V,useState as re}from"react";const ue=ce(function({palette:y="white",presentation:i="inputs-attachment-v11",initialOptions:l={},callbacks:u={},preview:C=!1,resetKey:O=0,onReady:R,onError:f,className:D,style:M,...t},a){const b=Object.hasOwn(ae,i)?i:"inputs-attachment-v11",w=V("white"),h=V("white");oe(()=>{const x=["white","black","blue"].includes(y)?y:"white";w.current=x,n.current&&h.current!==x&&(be(n.current,b,x),h.current=x)},[y,b]);const n=V(null),c=V(null),r=V({callbacks:u,onReady:R,onError:f}),s=V(l),[d,B]=re(0),[A,T]=re("pending");oe(()=>{r.current={callbacks:u,onReady:R,onError:f},s.current=l});const P=Object.keys(u).sort().join("\0");return pe(a,()=>({reset(){typeof c.current?.reset=="function"?c.current.reset():B(x=>x+1)},cancel(){c.current?.cancel?.()},get state(){const x=c.current?.state;return x===void 0?void 0:structuredClone(x)},get controller(){return c.current}}),[]),de(()=>{let x=!0;T("pending");const U=P?P.split("\0"):[],q=Object.fromEntries(U.map(k=>[k,(...o)=>{const E=r.current.callbacks[k];if(typeof E!="function")throw new TypeError(`Missing callback: ${k}`);return E(...o)}]));try{const{mountInto:k}=ae[b](()=>w.current),o=k(n.current,{...s.current,...q},{preview:C});c.current=o,h.current=w.current,T("ready"),r.current.onReady?.(o)}catch(k){x&&(T("error"),r.current.onError?.(k))}return()=>{x=!1;const k=c.current;c.current=null,k?.destroy()}},[P,C,O,d,b]),he("div",{...t,className:D,style:M,"data-sl-react":b,"aria-busy":A==="pending",children:[Q("div",{ref:n}),A==="pending"&&Q("span",{role:"status",children:"Loading component\u2026"}),A==="error"&&Q("span",{role:"alert",children:"Component could not start. Check its required callbacks."})]})});var ge=ue;const le="https://cdn.21st.dev/assets/mirror/aa/aa72922aafcc0dc18f36ec1d805b0212057dabe8b9d5b8b57f67035aea1b826d.woff2",fe={"inputs-attachment-v11":[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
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
.sl-component .sl-file-control { position: relative; display: block; min-height: 44px; padding: 10px; margin: 0px; border: 1px solid var(--field-border); border-radius: 8px; background: var(--field-hover); color: var(--field-text); font-size: 14px; }
.sl-component .sl-file-control:has(input:focus-visible) { outline: 2px solid var(--field-focus); outline-offset: -2px; }
.sl-component .sl-file-control:has(input:disabled) { opacity: 0.55; }
.sl-component .sl-file-control input[type="file"] { position: absolute; inset: 0px; width: 100%; height: 100%; padding: 0px; opacity: 0; cursor: pointer; }
.sl-component .sl-file-detail { margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--field-border); }
.sl-component .sl-file-name { color: var(--field-accent); margin: 0px; overflow-wrap: anywhere; }
.sl-component .sl-file-size { margin: 4px 0px 0px; color: var(--field-muted); font-size: 12px; }
.sl-component .sl-file-name { max-height: 126px; overflow-y: auto; }
.sl-component .sl-demo-file > span { display: block; margin-bottom: 6px; color: var(--field-muted); font-size: 12px; }
.sl-component .sl-demo-choose { display: block; width: 100%; min-height: 44px; padding: 10px; background: var(--field-hover); text-align: left; }
.sl-component .sl-demo-files { display: grid; gap: 8px; }
.sl-component .sl-demo-files button { text-align: left; padding: 10px; width: 100%; }
.sl-component .sl-demo-files span { display: block; font-size: 12px; overflow-wrap: anywhere; }
.sl-component .sl-demo-files small { display: block; font-size: 10px; margin-top: 4px; color: var(--field-muted); }
`,black:[2321,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,28,-2,1,"3",1,-2,"57 ",1,"3",1,-4,26,-3,"73",1,-3,"77",1,-2,"8",26,"2",1,-1,"5",1,-2,"255",1,-2,"255",26,-2,"201",1,-2,"201",1,"20",1,-2,27,-2,"238",1,-2,"238",1,-2,"238",27,-3,"97",1,-3,"101",1,-2,"10",23,-17,"#e0e0e0",17,-2,"#f0",1,-14,"fad",5755],blue:[2321,"5",1,-2,1,-1,"6",1,-1,1,-3,"78",26,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,27,-3,"79",1,-2,1,"10",1,-1,"1",1,-1,"8",25,"2",1,-1,"5",1,-2,"255",1,-2,"255",26,-2,"255",1,-2,"255",1,-3,"255",27,-1,"2",1,"5",1,-2,"255",1,-2,"255",27,-6,"7",2,-3,"106",1,"144 ",21,-17,"#e0e0e0",21,-2,"255",1,-1,"2",1,"5",1,-2,"255",5760,`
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
`]}]};function se(S,y){let i=0,l="";for(const u of y)typeof u=="string"?l+=u:u>0?(l+=S.slice(i,i+u),i+=u):i-=u;return l}const ie=Object.fromEntries(Object.entries(fe).map(([S,y])=>[S,y.map(i=>({white:i.white,black:se(i.white,i.black),blue:se(i.white,i.blue)}))])),W=S=>S.replaceAll("./instrument-sans-variable.woff2",le);function me(S,y){const i=S.head;if(!i)throw new Error("A document head is required for the bundled font");let l=[...i.querySelectorAll("style[data-sl-ui-font]")].find(C=>C.dataset.slUiFont===y);l||(l=S.createElement("style"),l.dataset.slUiFont=y,l.dataset.slUiFontUsers="0",l.textContent=`@font-face{font-family:'Instrument Sans';src:url(${JSON.stringify(y)}) format('woff2');font-weight:400 700;font-style:normal;font-display:swap}`,i.append(l)),l.dataset.slUiFontUsers=String(Number(l.dataset.slUiFontUsers)+1);let u=!1;return()=>{if(u)return;u=!0;const C=Number(l.dataset.slUiFontUsers)-1;C<=0?l.remove():l.dataset.slUiFontUsers=String(C)}}const ae={"inputs-attachment-v11":S=>{const y=me,i=(f,D=[])=>W(ie["inputs-attachment-v11"][f][S()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(M,t)=>String(D[t])),l="inputs-attachment-v11",u=`<section class="sl-component" data-kind="inputs-attachment-v11" aria-label="Attachment input">
    <h2 class="sl-heading"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h7l4 4v12H5V4Zm6 0v5h5M8 13h8m-8 4h5"/></svg>Attachment input</h2>
    <label class="sl-real-file"><span>Project document</span><span class="sl-file-control"><span aria-hidden="true">Choose file</span><input class="sl-file" type="file" accept=".pdf,.txt,.md" aria-label="Project document" aria-describedby="file-help"></span></label>
    <div class="sl-demo-file" hidden><span>Sample document</span><button class="sl-demo-choose" type="button">Choose demo file</button></div>
    <div class="sl-file-detail"><p class="sl-file-name">No file selected</p><p class="sl-file-size">PDF, TXT or MD \xB7 up to 5 MiB</p></div>
    <div class="sl-actions"><button class="sl-remove-file" type="button" disabled>Remove file</button></div><p class="sl-status" id="file-help" role="status">Local selection only. Nothing is uploaded or read.</p>
  </section>`,C=i(0,[]);function O(){return(()=>{"use strict";function f(t,a,b,w){const h=t.ownerDocument,n=h.createElement("div"),c=h.createElement("div"),r=h.createElement("strong"),s=h.createElement("button");n.className="sl-picker-panel",n.id="picker-"+h.defaultView.crypto.randomUUID(),n.setAttribute("role","dialog"),n.setAttribute("aria-label",a),n.setAttribute("aria-hidden","true"),n.inert=!0,c.className="sl-picker-header",r.textContent=a,s.type="button",s.textContent="\xD7",s.setAttribute("aria-label","Close picker"),c.append(r,s);const d=h.createElement("div"),B=h.createElement("div");d.className="sl-picker-body",B.className="sl-picker-footer",n.append(c,d,B),t.append(n);let A=!1,T=null,P=[];const x=new Set;function U(o=!0){A&&(A=!1,n.dataset.open="false",n.inert=!0,n.setAttribute("aria-hidden","true"),P.forEach(([E,v])=>{E.inert=v}),P=[],T?.setAttribute("aria-expanded","false"),o&&T?.isConnected&&!T.disabled&&T.focus())}function q(o){x.add(o),o.setAttribute("aria-haspopup","dialog"),o.setAttribute("aria-expanded","false"),o.setAttribute("aria-controls",n.id)}function k(o,E){w||o.disabled||(U(!1),T=o,q(o),A=!0,n.dataset.open="true",n.inert=!1,n.setAttribute("aria-hidden","false"),o.setAttribute("aria-expanded","true"),(E||s).focus({preventScroll:!0}),P=[...t.children].filter(v=>v!==n).map(v=>[v,v.inert]),P.forEach(([v])=>{v.inert=!0}))}return b(s,"click",()=>U()),b(n,"keydown",o=>{if(o.key==="Escape"&&(o.preventDefault(),o.stopPropagation(),U()),o.key!=="Tab")return;const E=[...n.querySelectorAll("button, input, [tabindex]")].filter(F=>!F.disabled&&F.tabIndex>=0&&F.checkVisibility()),v=E[0],J=E[E.length-1],N=t.getRootNode().activeElement;o.shiftKey&&N===v?(o.preventDefault(),J?.focus()):!o.shiftKey&&N===J&&(o.preventDefault(),v?.focus())}),b(h,"pointerdown",o=>{A&&!o.composedPath().includes(t)&&U(!1)}),{body:d,footer:B,panel:n,heading:r,bind:q,open:k,close:U,get isOpen(){return A},destroy(){U(),x.forEach(o=>{o.removeAttribute("aria-controls"),o.setAttribute("aria-expanded","false")}),n.remove()}}}function D(t,a={}){if(!t||!t.matches(".sl-component"))throw new TypeError("A .sl-component root is required.");const b=t.ownerDocument,w=b.defaultView;t.dispatchEvent(new w.Event("sl:inputs-remount"));const h=new w.AbortController;let n=!1,c=!1;const r=e=>t.querySelector(e),s=e=>[...t.querySelectorAll(e)],d=(e,p,m)=>e.addEventListener(p,m,{signal:h.signal}),B=()=>t.getRootNode().activeElement,A=e=>!n&&!a.disabled&&!e?.disabled&&!e?.readOnly,T=s("input, select, button").map(e=>[e,e.disabled]),P=s("input, select").map(e=>[e,e.validity.customError?e.validationMessage:""]),x=new Map;s("[id]").forEach(e=>{const p=e.dataset.slId||e.id;e.dataset.slId=p;const m=p+"-"+w.crypto.randomUUID();x.set(e.id,m),e.id=m}),s("[for], [aria-describedby], [aria-controls], [aria-labelledby]").forEach(e=>{["for","aria-describedby","aria-controls","aria-labelledby"].forEach(p=>{e.hasAttribute(p)&&e.setAttribute(p,e.getAttribute(p).split(" ").map(m=>x.get(m)||m).join(" "))})});const U=r(".sl-status");function q(e,p=!1){U.textContent=e,t.dataset.invalid=String(p)}let k,o;function E(){const e=K();k=JSON.stringify(e),o=e.file}function v(){const e=K(),p=JSON.stringify(e);p===k&&e.file===o||(k=p,o=e.file,t.dispatchEvent(new w.CustomEvent("sl:change",{bubbles:!0,composed:!0,detail:e})),typeof a.onChange=="function"&&a.onChange(e))}function J(e,p=()=>{}){function m(){n||(n=!0,h.abort(),p(),P.forEach(([z,G])=>z.setCustomValidity(G)),T.forEach(([z,G])=>{z.disabled=G}))}d(t,"sl:inputs-remount",m),d(t,"compositionstart",()=>{c=!0}),d(t,"compositionend",()=>{c=!1});const X=t.closest("form");return X&&d(X,"reset",z=>w.queueMicrotask(()=>{!n&&!z.defaultPrevented&&(c=!1,e(),E())})),e(),E(),a.disabled&&s("input, select, button").forEach(z=>{z.disabled=!0}),{reset(){n||(c=!1,e(),E(),a.disabled&&s("input, select, button").forEach(z=>{z.disabled=!0}))},destroy:m,get state(){return K()}}}const N=r("input"),F=r(".sl-remove-file"),Y=r(".sl-file-name"),$=r(".sl-file-size"),j=a.demo===!0,L=r(".sl-demo-choose"),ee=r(".sl-real-file"),te=r(".sl-demo-file");ee.hidden=j,te.hidden=!j;const _=f(t,"Demo files",d,a.disabled);_.bind(L);const ne=[{name:"Project brief.txt",type:"text/plain",content:"Sample project brief. This document exists only in memory."},{name:"Research notes.md",type:"text/markdown",content:`# Sample research notes

No files from your computer are used.`},{name:"Release checklist.txt",type:"text/plain",content:`Sample checklist
Review components
Check keyboard controls`}],H=b.createElement("div");H.className="sl-demo-files",ne.forEach((e,p)=>{const m=b.createElement("button"),X=b.createElement("span"),z=b.createElement("small");m.type="button",m.dataset.sample=String(p),X.textContent=e.name,z.textContent="Sample \xB7 stored in memory",m.append(X,z),H.append(m)}),_.body.append(H);let g=null,I=!0;function K(){return{file:g,valid:I,value:g?{name:g.name,size:g.size,type:g.type,lastModified:g.lastModified}:null}}function Z(e=!1){N.value="",g=null,I=!0,N.removeAttribute("aria-invalid"),N.setCustomValidity(""),F.disabled=!0,Y.textContent="No file selected",$.textContent=j?"Built-in samples. No computer files.":"PDF, TXT or MD \xB7 up to 5 MiB",q(j?"Demo only. Choose a sample document.":"Local selection only. Nothing is uploaded or read."),e&&(j?L:N).focus()}return d(N,"change",()=>{if(g=N.files[0]??null,!g){Z(),v();return}I=/\.(pdf|txt|md)$/i.test(g.name)&&g.size<=5*1024*1024,N.setAttribute("aria-invalid",String(!I)),N.setCustomValidity(I?"":"Choose a PDF, TXT or MD file no larger than 5 MiB."),Y.textContent=g.name,$.textContent=g.size.toLocaleString("en-US")+" bytes",F.disabled=!!a.disabled,q(I?"Selected locally. Nothing is uploaded or read.":"Choose a PDF, TXT or MD file no larger than 5 MiB.",!I),v()}),d(F,"click",()=>{A(N)&&(Z(!0),v())}),d(L,"click",()=>{j&&A(L)&&_.open(L,H.querySelector("button"))}),d(H,"click",e=>{const p=e.target.closest("[data-sample]");if(!j||!p||!A(L))return;const m=ne[Number(p.dataset.sample)];g=new w.File([m.content],m.name,{type:m.type,lastModified:0}),I=!0,Y.textContent=g.name,$.textContent=g.size.toLocaleString("en-US")+" bytes",F.disabled=!!a.disabled,q("Demo file selected. Nothing is read or uploaded."),v(),_.close()}),d(N,"click",e=>{j&&e.preventDefault()}),J(()=>{_.close(),Z()},()=>{g=null,_.destroy(),ee.hidden=!1,te.hidden=!0})}function M(t){return D(t,{demo:!0})}return{mount:D,mountPreview:M}})()}function R(f,D={},{preview:M=!1}={}){if(!f||typeof f.attachShadow!="function")throw new TypeError("A DOM host is required");const t=f.shadowRoot||f.attachShadow({mode:"open"});t.innerHTML=u;const a=f.ownerDocument.createElement("style"),b=le;a.textContent=C.replaceAll("./instrument-sans-variable.woff2",b)+i(1,[]),t.prepend(a);const w=t.querySelector(".sl-component");if(!w)throw t.replaceChildren(),new Error("Missing component root");const h=y(f.ownerDocument,b);let n,c=!1;try{const r=O(),s={};if(l==="upload"&&(s.input=t.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(l)&&(s.feedback=t.querySelector("."+l+"-feedback")),M&&typeof r.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(n=(M?r.mountPreview:r.mount)(w,{...s,...D}),typeof n?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(r){throw h(),t.replaceChildren(),r}return new Proxy(n,{get(r,s){if(s==="destroy")return()=>{if(!c){c=!0;try{r.destroy()}finally{h(),t.replaceChildren()}}};const d=Reflect.get(r,s,r);return typeof d=="function"?d.bind(r):d}})}return{mountInto:R,variant:l}}};function be(S,y,i){const l=ie[y];if(!l)return;const u=[S.shadowRoot].filter(Boolean);for(let C=0;C<u.length;C++){const O=u[C];for(const R of O.querySelectorAll("style")){let f=R.textContent;for(const D of l){const M=W(D[i]);for(const t of["white","black","blue"]){const a=W(D[t]);if(a!==M&&f.includes(a)){f=f.replaceAll(a,M);break}}}f!==R.textContent&&(R.textContent=f)}for(const R of O.querySelectorAll("*"))R.shadowRoot&&u.push(R.shadowRoot)}}/*! Bundled Instrument Sans font license (unchanged):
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

*/export{ge as default};
