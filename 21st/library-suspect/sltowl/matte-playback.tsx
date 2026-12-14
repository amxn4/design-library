"use client";import{jsx as O,jsxs as K}from"react/jsx-runtime";import{forwardRef as H,useEffect as V,useImperativeHandle as W,useLayoutEffect as I,useRef as z,useState as D}from"react";const $=H(function({palette:h="white",presentation:s="playback",initialOptions:l={},callbacks:d={},preview:P=!1,resetKey:q=0,onReady:E,onError:b,className:i,style:v,...t},e){const y=Object.hasOwn(B,s)?s:"playback",r=z("white"),c=z("white");I(()=>{const f=["white","black","blue"].includes(h)?h:"white";r.current=f,m.current&&c.current!==f&&(G(m.current,y,f),c.current=f)},[h,y]);const m=z(null),p=z(null),n=z({callbacks:d,onReady:E,onError:b}),a=z(l),[o,u]=D(0),[g,w]=D("pending");I(()=>{n.current={callbacks:d,onReady:E,onError:b},a.current=l});const A=Object.keys(d).sort().join("\0");return W(e,()=>({reset(){typeof p.current?.reset=="function"?p.current.reset():u(f=>f+1)},cancel(){p.current?.cancel?.()},get state(){const f=p.current?.state;return f===void 0?void 0:structuredClone(f)},get controller(){return p.current}}),[]),V(()=>{let f=!0;w("pending");const N=A?A.split("\0"):[],R=Object.fromEntries(N.map(C=>[C,(..._)=>{const k=n.current.callbacks[C];if(typeof k!="function")throw new TypeError(`Missing callback: ${C}`);return k(..._)}]));try{const{mountInto:C}=B[y](()=>r.current),_=C(m.current,{...a.current,...R},{preview:P});p.current=_,c.current=r.current,w("ready"),n.current.onReady?.(_)}catch(C){f&&(w("error"),n.current.onError?.(C))}return()=>{f=!1;const C=p.current;p.current=null,C?.destroy()}},[A,P,q,o,y]),K("div",{...t,className:i,style:v,"data-sl-react":y,"aria-busy":g==="pending",children:[O("div",{ref:m}),g==="pending"&&O("span",{role:"status",children:"Loading component\u2026"}),g==="error"&&O("span",{role:"alert",children:"Component could not start. Check its required callbacks."})]})});var X=$;const L="https://cdn.21st.dev/assets/mirror/aa/aa72922aafcc0dc18f36ec1d805b0212057dabe8b9d5b8b57f67035aea1b826d.woff2",J={playback:[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-playback { --playback-unit: 1px; --playback-ink: rgb(248 249 251 / 1); --playback-hover: rgb(245 246 248 / 1); --playback-active: rgb(241 242 244 / 1); --playback-text: rgb(51 63 77 / 1); --playback-focus: rgb(234 235 237 / 1); --playback-ease: cubic-bezier(.22, 1, .36, 1); box-sizing: border-box; display: block; position: relative; width: calc(184 * var(--playback-unit)); height: calc(52 * var(--playback-unit)); padding: 0px; border: 0px; border-radius: calc(13 * var(--playback-unit)); appearance: none; background: transparent; color: var(--playback-text); font: 550 calc(19 * var(--playback-unit))/1.1 'Instrument Sans', sans-serif; letter-spacing: -0.02em; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-tap-highlight-color: transparent; }
.sl-playback *, .sl-playback ::before, .sl-playback ::after { box-sizing: border-box; }
.sl-playback:disabled, .sl-playback[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }
.sl-playback:focus-visible { outline: 2px solid var(--playback-focus); outline-offset: 6px; }
.sl-playback__surface { position: absolute; inset: 0px; display: grid; place-items: center; overflow: hidden; border-radius: inherit; background: var(--playback-ink); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; transition: transform 350ms var(--playback-ease), background-color 350ms ease, box-shadow 350ms ease; }
.sl-playback[data-playing="true"] .sl-playback__surface { background-color: var(--playback-active); }
@media (hover: hover) {
  .sl-playback:not(:disabled):not([aria-disabled="true"]):hover .sl-playback__surface { transform: translateY(-2px); box-shadow: rgba(255, 255, 255, 0.09) 0px 1px inset, rgba(0, 0, 0, 0.28) 0px 6px 12px -8px; }
  .sl-playback:not(:disabled):not([aria-disabled="true"]):not([data-playing="true"]):hover .sl-playback__surface { background-color: var(--playback-hover); }
}
.sl-playback:not(:disabled):not([aria-disabled="true"]):active .sl-playback__surface { transform: translateY(1px) scale(0.98); transition-duration: 120ms; }
.sl-playback__label { position: relative; display: block; text-align: center; white-space: nowrap; }
.sl-playback__icon { position: absolute; left: calc(25 * var(--playback-unit)); top: 50%; width: calc(24 * var(--playback-unit)); height: calc(24 * var(--playback-unit)); transform: translateY(-50%); }
.sl-playback__piece { position: absolute; inset: 0px; display: block; background: currentcolor; transition: clip-path 420ms cubic-bezier(0.4, 0, 0.2, 1); }
.sl-playback__piece--left { clip-path: polygon(29.1667% 20.8333%, 46% 31.5455%, 46% 68.4545%, 29.1667% 79.1667%); }
.sl-playback__piece--right { clip-path: polygon(45.8333% 31.4394%, 75% 50%, 75% 50%, 45.8333% 68.5606%); }
.sl-playback[data-playing="true"] .sl-playback__piece--left { clip-path: polygon(25% 20.8333%, 41.6667% 20.8333%, 41.6667% 79.1667%, 25% 79.1667%); }
.sl-playback[data-playing="true"] .sl-playback__piece--right { clip-path: polygon(58.3333% 20.8333%, 75% 20.8333%, 75% 79.1667%, 58.3333% 79.1667%); }
@media (prefers-reduced-motion: reduce) {
  .sl-playback * { transition: none !important; animation: auto ease 0s 1 normal none running none !important; }
  .sl-playback .sl-playback__surface { transform: none !important; }
  .sl-playback:active .sl-playback__surface { opacity: 0.9; }
}
@media (forced-colors: active) {
  .sl-playback .sl-playback__surface { border: 1px solid buttontext; color: buttontext; background: buttonface !important; box-shadow: none !important; }
  .sl-playback__piece { forced-color-adjust: none; background: buttontext; }
  .sl-playback:focus-visible { outline-color: highlight; }
}
.playback-feedback { margin: 0px; color: rgb(84, 84, 84); font-size: 12px; line-height: 1.5; text-align: center; }

@media(forced-colors:none){.sl-playback__surface{outline:1px solid #b9c5d3;outline-offset:-1px}}
`,black:[228,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,31,-2,1,"3",1,-2,"57 ",1,"3",1,-4,29,-3,"70",1,-1,"7",1,-1,1,-3,"80",28,"2",1,-1,"5",1,-2,"255",1,-2,"255",29,-3,"97",1,-3,"101",1,-2,"10",3555,-98],blue:[228,-2,1,"5",1,-3,"116",1,-2,1,"54",29,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,30,-2,"80 ",1,"11",1,-1,"1",1,-1,"9",1,-4,27,"2",1,-1,"5",1,-2,"255",1,-2,"255",29,-6,"7",2,-3,"106",1,"144 ",3582,"button-kit .bk-button--cancel .bk-label:i",1,"(.bk-",1,"abel",1,-1,"id",1,"e,.bk-l",1,-1,1,"el-c",1,"n",1,`elled){color:#34404e}
.chec`,1,-3,"-day inp",1,"t:checked + span,.sl-slide",1,-1," .dist",1,"n",2,-1,"-bubble,.sl-slider .speed-value,.fb-dem",1," .fb-b",2,-1,"ton--qu",1,`et{color:#34404e}
.me`,1,"u-d",1,"mo .menu-badge{background",1,-3,`#405b7c;color:#fff}
.menu-demo`,1,".menu-item:i",1,"(:h",1,"ver,:focus,:focus-visib",1,"e,[ar",1,"a-selecte",1,-2,"=true]){",1,-1,"a",1,-1,"kgroun",1,-2,`:#48668b}
.sl-c`,1,"mponent .acco",1,"n",1,"-contro",1," :",1,"s(.as-choice-butto",1,",.as-r",1,"cord)[aria",1,"pressed=true]{backgr",1,"und:#476487;color:#",2,`f}
.check-exclu`,1,"ions .sl-ch",1,-1,"ck",1,"has(:checked) .sl",1,-1,"check__title{o",1,-1,"acity:.96",3]},{white:`:host { display: block; min-width: 0px; max-width: 100%; font-family: "Instrument Sans", sans-serif; }
[hidden] { display: none !important; }
`,black:[142],blue:[142,`
@media(forced-colors:none){.button-kit .bk-button--cancel .bk-label:is(.bk-label-idle,.bk-label-cancelled){color:#34404e}
.check-day input:checked + span,.sl-slider .distance-bubble,.sl-slider .speed-value,.fb-demo .fb-button--quiet{color:#34404e}
.menu-demo .menu-badge{background:#405b7c;color:#fff}
.menu-demo .menu-item:is(:hover,:focus,:focus-visible,[aria-selected=true]){background:#48668b}
.sl-component .account-control :is(.as-choice-button,.as-record)[aria-pressed=true]{background:#476487;color:#fff}
.check-exclusions .sl-check:has(:checked) .sl-check__title{opacity:.96}}
`]}],"playback-icon":[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-playback { --playback-unit: 1px; --playback-ink: rgb(248 249 251 / 1); --playback-hover: rgb(245 246 248 / 1); --playback-active: rgb(241 242 244 / 1); --playback-text: rgb(51 63 77 / 1); --playback-focus: rgb(234 235 237 / 1); --playback-ease: cubic-bezier(.22, 1, .36, 1); box-sizing: border-box; display: block; position: relative; width: calc(184 * var(--playback-unit)); height: calc(52 * var(--playback-unit)); padding: 0px; border: 0px; border-radius: calc(13 * var(--playback-unit)); appearance: none; background: transparent; color: var(--playback-text); font: 550 calc(19 * var(--playback-unit))/1.1 'Instrument Sans', sans-serif; letter-spacing: -0.02em; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-tap-highlight-color: transparent; }
.sl-playback *, .sl-playback ::before, .sl-playback ::after { box-sizing: border-box; }
.sl-playback:disabled, .sl-playback[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }
.sl-playback:focus-visible { outline: 2px solid var(--playback-focus); outline-offset: 6px; }
.sl-playback__surface { position: absolute; inset: 0px; display: grid; place-items: center; overflow: hidden; border-radius: inherit; background: var(--playback-ink); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; transition: transform 350ms var(--playback-ease), background-color 350ms ease, box-shadow 350ms ease; }
.sl-playback[data-playing="true"] .sl-playback__surface { background-color: var(--playback-active); }
@media (hover: hover) {
  .sl-playback:not(:disabled):not([aria-disabled="true"]):hover .sl-playback__surface { transform: translateY(-2px); box-shadow: rgba(255, 255, 255, 0.09) 0px 1px inset, rgba(0, 0, 0, 0.28) 0px 6px 12px -8px; }
  .sl-playback:not(:disabled):not([aria-disabled="true"]):not([data-playing="true"]):hover .sl-playback__surface { background-color: var(--playback-hover); }
}
.sl-playback:not(:disabled):not([aria-disabled="true"]):active .sl-playback__surface { transform: translateY(1px) scale(0.98); transition-duration: 120ms; }
.sl-playback__label { position: relative; display: block; text-align: center; white-space: nowrap; }
.sl-playback__icon { position: absolute; left: calc(25 * var(--playback-unit)); top: 50%; width: calc(24 * var(--playback-unit)); height: calc(24 * var(--playback-unit)); transform: translateY(-50%); }
.sl-playback__piece { position: absolute; inset: 0px; display: block; background: currentcolor; transition: clip-path 420ms cubic-bezier(0.4, 0, 0.2, 1); }
.sl-playback__piece--left { clip-path: polygon(29.1667% 20.8333%, 46% 31.5455%, 46% 68.4545%, 29.1667% 79.1667%); }
.sl-playback__piece--right { clip-path: polygon(45.8333% 31.4394%, 75% 50%, 75% 50%, 45.8333% 68.5606%); }
.sl-playback[data-playing="true"] .sl-playback__piece--left { clip-path: polygon(25% 20.8333%, 41.6667% 20.8333%, 41.6667% 79.1667%, 25% 79.1667%); }
.sl-playback[data-playing="true"] .sl-playback__piece--right { clip-path: polygon(58.3333% 20.8333%, 75% 20.8333%, 75% 79.1667%, 58.3333% 79.1667%); }
@media (prefers-reduced-motion: reduce) {
  .sl-playback * { transition: none !important; animation: auto ease 0s 1 normal none running none !important; }
  .sl-playback .sl-playback__surface { transform: none !important; }
  .sl-playback:active .sl-playback__surface { opacity: 0.9; }
}
@media (forced-colors: active) {
  .sl-playback .sl-playback__surface { border: 1px solid buttontext; color: buttontext; background: buttonface !important; box-shadow: none !important; }
  .sl-playback__piece { forced-color-adjust: none; background: buttontext; }
  .sl-playback:focus-visible { outline-color: highlight; }
}
.playback-feedback { margin: 0px; color: rgb(84, 84, 84); font-size: 12px; line-height: 1.5; text-align: center; }
.sl-playback.sl-variant-icon { width: calc(52 * var(--playback-unit)); height: calc(52 * var(--playback-unit)); }
.sl-playback.sl-variant-icon .sl-playback__icon { left: 50%; transform: translate(-50%, -50%); }
.sl-playback.sl-variant-icon .sl-playback__label { position: absolute; inset: auto; width: 1px; height: 1px; padding: 0px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.sl-playback.sl-variant-icon .sl-playback__surface, .sl-playback.sl-variant-icon:not(:disabled):not([aria-disabled="true"]):is(:hover, :active) .sl-playback__surface { transform: none; }
.sl-playback.sl-variant-icon:not(:disabled):not([aria-disabled="true"]):active .sl-playback__surface { opacity: 0.9; }

@media(forced-colors:none){.sl-playback__surface{outline:1px solid #b9c5d3;outline-offset:-1px}}
`,black:[228,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,31,-2,1,"3",1,-2,"57 ",1,"3",1,-4,29,-3,"70",1,-1,"7",1,-1,1,-3,"80",28,"2",1,-1,"5",1,-2,"255",1,-2,"255",29,-3,"97",1,-3,"101",1,-2,"10",4273,-98],blue:[228,-2,1,"5",1,-3,"116",1,-2,1,"54",29,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,30,-2,"80 ",1,"11",1,-1,"1",1,-1,"9",1,-4,27,"2",1,-1,"5",1,-2,"255",1,-2,"255",29,-6,"7",2,-3,"106",1,"144 ",4300,"button-kit .bk-button--cancel .bk-label:i",1,"(.bk-",1,"abel",1,-1,"id",1,"e,.bk-l",1,-1,1,"el-c",1,"n",1,`elled){color:#34404e}
.chec`,1,-3,"-day inp",1,"t:checked + span,.sl-slide",1,-1," .dist",1,"n",2,-1,"-bubble,.sl-slider .speed-value,.fb-dem",1," .fb-b",2,-1,"ton--qu",1,`et{color:#34404e}
.me`,1,"u-d",1,"mo .menu-badge{background",1,-3,`#405b7c;color:#fff}
.menu-demo`,1,".menu-item:i",1,"(:h",1,"ver,:focus,:focus-visib",1,"e,[ar",1,"a-selecte",1,-2,"=true]){",1,-1,"a",1,-1,"kgroun",1,-2,`:#48668b}
.sl-c`,1,"mponent .acco",1,"n",1,"-contro",1," :",1,"s(.as-choice-butto",1,",.as-r",1,"cord)[aria",1,"pressed=true]{backgr",1,"und:#476487;color:#",2,`f}
.check-exclu`,1,"ions .sl-ch",1,-1,"ck",1,"has(:checked) .sl",1,-1,"check__title{o",1,-1,"acity:.96",3]},{white:`:host { display: block; min-width: 0px; max-width: 100%; font-family: "Instrument Sans", sans-serif; }
[hidden] { display: none !important; }
`,black:[142],blue:[142,`
@media(forced-colors:none){.button-kit .bk-button--cancel .bk-label:is(.bk-label-idle,.bk-label-cancelled){color:#34404e}
.check-day input:checked + span,.sl-slider .distance-bubble,.sl-slider .speed-value,.fb-demo .fb-button--quiet{color:#34404e}
.menu-demo .menu-badge{background:#405b7c;color:#fff}
.menu-demo .menu-item:is(:hover,:focus,:focus-visible,[aria-selected=true]){background:#48668b}
.sl-component .account-control :is(.as-choice-button,.as-record)[aria-pressed=true]{background:#476487;color:#fff}
.check-exclusions .sl-check:has(:checked) .sl-check__title{opacity:.96}}
`]}]};function j(x,h){let s=0,l="";for(const d of h)typeof d=="string"?l+=d:d>0?(l+=x.slice(s,s+d),s+=d):s-=d;return l}const M=Object.fromEntries(Object.entries(J).map(([x,h])=>[x,h.map(s=>({white:s.white,black:j(s.white,s.black),blue:j(s.white,s.blue)}))])),F=x=>x.replaceAll("./instrument-sans-variable.woff2",L);function Y(x,h){const s=x.head;if(!s)throw new Error("A document head is required for the bundled font");let l=[...s.querySelectorAll("style[data-sl-ui-font]")].find(P=>P.dataset.slUiFont===h);l||(l=x.createElement("style"),l.dataset.slUiFont=h,l.dataset.slUiFontUsers="0",l.textContent=`@font-face{font-family:'Instrument Sans';src:url(${JSON.stringify(h)}) format('woff2');font-weight:400 700;font-style:normal;font-display:swap}`,s.append(l)),l.dataset.slUiFontUsers=String(Number(l.dataset.slUiFontUsers)+1);let d=!1;return()=>{if(d)return;d=!0;const P=Number(l.dataset.slUiFontUsers)-1;P<=0?l.remove():l.dataset.slUiFontUsers=String(P)}}const B={playback:x=>{const h=Y,s=(b,i=[])=>F(M.playback[b][x()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(v,t)=>String(i[t])),l="playback",d=`<button class="sl-playback" id="playback-button" type="button" data-playing="false" aria-label="Play" disabled>
          <span class="sl-playback__surface" aria-hidden="true">
            <span class="sl-playback__icon">
              <span class="sl-playback__piece sl-playback__piece--left"></span>
              <span class="sl-playback__piece sl-playback__piece--right"></span>
            </span>
            <span class="sl-playback__label">Play</span>
          </span>
        </button>
  <p class="playback-feedback" role="status" aria-live="polite" aria-atomic="true"></p>`,P=s(0,[]);function q(){return(()=>{const b=new WeakMap,i="Try Play, then Pause. This preview does not play media.";function v(t,{feedback:e,onChange:y}={}){if(!t||t.tagName!=="BUTTON")throw new TypeError("A Play / Pause button is required.");if(b.has(t))return b.get(t);const r=t.querySelector(".sl-playback__label"),c=t.querySelector(".sl-playback__icon");if(!r||!c)throw new TypeError("The Play / Pause button needs its label and icon elements.");if(y!==void 0&&typeof y!="function")throw new TypeError("onChange must be a function.");const m=t.ownerDocument.defaultView,p=m.matchMedia("(prefers-reduced-motion: reduce)");let n=t.dataset.playing==="true",a=n?"Pause":"Play",o=null,u=0,g=!1;function w(){u++,o?.cancel(),o=null,r.textContent=a,r.style.removeProperty("opacity")}async function A(_){if(_===a)return;const k=o?Number(m.getComputedStyle(r).opacity):1,T=++u;if(a=_,o?.cancel(),o=null,p.matches||!r.animate){w();return}r.style.opacity=String(k);try{if(r.textContent!==_){if(k>.001&&(o=r.animate([{opacity:k},{opacity:0}],{duration:140*k,easing:"cubic-bezier(.4, 0, .2, 1)",fill:"forwards"}),await o.finished,T!==u||g))return;r.style.opacity="0",o?.cancel(),r.textContent=_}const S=Number(r.style.opacity);if(o=r.animate([{opacity:S},{opacity:1}],{duration:240*(1-S),easing:"cubic-bezier(.4, 0, .2, 1)",fill:"forwards"}),await o.finished,T!==u||g)return;r.style.removeProperty("opacity"),o.cancel(),o=null}catch(S){S.name!=="AbortError"&&T===u&&!g&&w()}}function f(_,k=!1){const T=!!_;if(!(g||T===n)&&(n=T,t.dataset.playing=String(n),t.setAttribute("aria-label",n?"Pause":"Play"),A(n?"Pause":"Play"),e&&(e.textContent=n?"Preview set to playing. Choose Pause to switch back. No media is playing.":"Preview paused. Choose Play to switch back."),k)){const S={playing:n};t.dispatchEvent(new m.CustomEvent("playbackchange",{bubbles:!0,detail:S})),y?.(S)}}function N(){!t.disabled&&t.getAttribute("aria-disabled")!=="true"&&f(!n,!0)}function R(){p.matches&&w()}t.type="button",t.removeAttribute("aria-pressed"),t.dataset.playing=String(n),t.setAttribute("aria-label",a),r.textContent=a,t.disabled=!1,t.addEventListener("click",N),p.addEventListener("change",R);const C={setPlaying:_=>f(_),reset(){g||(f(!1),w(),e&&(e.textContent=i))},destroy(){g||(g=!0,w(),t.disabled=!0,t.removeEventListener("click",N),p.removeEventListener("change",R),b.delete(t))}};return b.set(t,C),C}return{mount:v}})()}function E(b,i={},{preview:v=!1}={}){if(!b||typeof b.attachShadow!="function")throw new TypeError("A DOM host is required");const t=b.shadowRoot||b.attachShadow({mode:"open"});t.innerHTML=d;const e=b.ownerDocument.createElement("style"),y=L;e.textContent=P.replaceAll("./instrument-sans-variable.woff2",y)+s(1,[]),t.prepend(e);const r=t.querySelector(".sl-playback");if(!r)throw t.replaceChildren(),new Error("Missing component root");const c=h(b.ownerDocument,y);let m,p=!1;try{const n=q(),a={};if(l==="upload"&&(a.input=t.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(l)&&(a.feedback=t.querySelector("."+l+"-feedback")),v&&typeof n.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(m=(v?n.mountPreview:n.mount)(r,{...a,...i}),typeof m?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(n){throw c(),t.replaceChildren(),n}return new Proxy(m,{get(n,a){if(a==="destroy")return()=>{if(!p){p=!0;try{n.destroy()}finally{c(),t.replaceChildren()}}};const o=Reflect.get(n,a,n);return typeof o=="function"?o.bind(n):o}})}return{mountInto:E,variant:l}},"playback-icon":x=>{const h=Y,s=(i,v=[])=>F(M["playback-icon"][i][x()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(t,e)=>String(v[e])),l="playback",d=`<button class="sl-playback sl-variant-icon" id="playback-button" type="button" data-playing="false" aria-label="Play" disabled>
          <span class="sl-playback__surface" aria-hidden="true">
            <span class="sl-playback__icon">
              <span class="sl-playback__piece sl-playback__piece--left"></span>
              <span class="sl-playback__piece sl-playback__piece--right"></span>
            </span>
            <span class="sl-playback__label">Play</span>
          </span>
        </button>
  <p class="playback-feedback" role="status" aria-live="polite" aria-atomic="true"></p>`,P=s(0,[]);function q(){return(()=>{const i=new WeakMap,v="Try Play, then Pause. This preview does not play media.";function t(e,{feedback:y,onChange:r}={}){if(!e||e.tagName!=="BUTTON")throw new TypeError("A Play / Pause button is required.");if(i.has(e))return i.get(e);const c=e.querySelector(".sl-playback__label"),m=e.querySelector(".sl-playback__icon");if(!c||!m)throw new TypeError("The Play / Pause button needs its label and icon elements.");if(r!==void 0&&typeof r!="function")throw new TypeError("onChange must be a function.");const p=e.ownerDocument.defaultView,n=p.matchMedia("(prefers-reduced-motion: reduce)");let a=e.dataset.playing==="true",o=a?"Pause":"Play",u=null,g=0,w=!1;function A(){g++,u?.cancel(),u=null,c.textContent=o,c.style.removeProperty("opacity")}async function f(k){if(k===o)return;const T=u?Number(p.getComputedStyle(c).opacity):1,S=++g;if(o=k,u?.cancel(),u=null,n.matches||!c.animate){A();return}c.style.opacity=String(T);try{if(c.textContent!==k){if(T>.001&&(u=c.animate([{opacity:T},{opacity:0}],{duration:140*T,easing:"cubic-bezier(.4, 0, .2, 1)",fill:"forwards"}),await u.finished,S!==g||w))return;c.style.opacity="0",u?.cancel(),c.textContent=k}const U=Number(c.style.opacity);if(u=c.animate([{opacity:U},{opacity:1}],{duration:240*(1-U),easing:"cubic-bezier(.4, 0, .2, 1)",fill:"forwards"}),await u.finished,S!==g||w)return;c.style.removeProperty("opacity"),u.cancel(),u=null}catch(U){U.name!=="AbortError"&&S===g&&!w&&A()}}function N(k,T=!1){const S=!!k;if(!(w||S===a)&&(a=S,e.dataset.playing=String(a),e.setAttribute("aria-label",a?"Pause":"Play"),f(a?"Pause":"Play"),y&&(y.textContent=a?"Preview set to playing. Choose Pause to switch back. No media is playing.":"Preview paused. Choose Play to switch back."),T)){const U={playing:a};e.dispatchEvent(new p.CustomEvent("playbackchange",{bubbles:!0,detail:U})),r?.(U)}}function R(){!e.disabled&&e.getAttribute("aria-disabled")!=="true"&&N(!a,!0)}function C(){n.matches&&A()}e.type="button",e.removeAttribute("aria-pressed"),e.dataset.playing=String(a),e.setAttribute("aria-label",o),c.textContent=o,e.disabled=!1,e.addEventListener("click",R),n.addEventListener("change",C);const _={setPlaying:k=>N(k),reset(){w||(N(!1),A(),y&&(y.textContent=v))},destroy(){w||(w=!0,A(),e.disabled=!0,e.removeEventListener("click",R),n.removeEventListener("change",C),i.delete(e))}};return i.set(e,_),_}return{mount:t}})()}function E(i,v={},{preview:t=!1}={}){if(!i||typeof i.attachShadow!="function")throw new TypeError("A DOM host is required");const e=i.shadowRoot||i.attachShadow({mode:"open"});e.innerHTML=d;const y=i.ownerDocument.createElement("style"),r=L;y.textContent=P.replaceAll("./instrument-sans-variable.woff2",r)+s(1,[]),e.prepend(y);const c=e.querySelector(".sl-playback");if(!c)throw e.replaceChildren(),new Error("Missing component root");const m=h(i.ownerDocument,r);let p,n=!1;try{const a=q(),o={};if(l==="upload"&&(o.input=e.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(l)&&(o.feedback=e.querySelector("."+l+"-feedback")),t&&typeof a.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(p=(t?a.mountPreview:a.mount)(c,{...o,...v}),typeof p?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(a){throw m(),e.replaceChildren(),a}return new Proxy(p,{get(a,o){if(o==="destroy")return()=>{if(!n){n=!0;try{a.destroy()}finally{m(),e.replaceChildren()}}};const u=Reflect.get(a,o,a);return typeof u=="function"?u.bind(a):u}})}return{mountInto:E,variant:"playback-icon"}}};function G(x,h,s){const l=M[h];if(!l)return;const d=[x.shadowRoot].filter(Boolean);for(let P=0;P<d.length;P++){const q=d[P];for(const E of q.querySelectorAll("style")){let b=E.textContent;for(const i of l){const v=F(i[s]);for(const t of["white","black","blue"]){const e=F(i[t]);if(e!==v&&b.includes(e)){b=b.replaceAll(e,v);break}}}b!==E.textContent&&(E.textContent=b)}for(const E of q.querySelectorAll("*"))E.shadowRoot&&d.push(E.shadowRoot)}}/*! Bundled Instrument Sans font license (unchanged):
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

*/export{X as default};
