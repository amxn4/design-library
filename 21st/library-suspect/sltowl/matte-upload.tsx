"use client";import{jsx as ae,jsxs as be}from"react/jsx-runtime";import{forwardRef as ie,useEffect as de,useImperativeHandle as ce,useLayoutEffect as ne,useRef as Q,useState as re}from"react";const ue=ie(function({palette:S="white",presentation:y="upload",initialOptions:m={},callbacks:C={},preview:L=!1,resetKey:B=0,onReady:P,onError:k,className:p,style:l,...e},o){const s=Object.hasOwn(se,y)?y:"upload",r=Q("white"),f=Q("white");ne(()=>{const b=["white","black","blue"].includes(S)?S:"white";r.current=b,v.current&&f.current!==b&&(fe(v.current,s,b),f.current=b)},[S,s]);const v=Q(null),h=Q(null),n=Q({callbacks:C,onReady:P,onError:k}),a=Q(m),[i,d]=re(0),[_,U]=re("pending");ne(()=>{n.current={callbacks:C,onReady:P,onError:k},a.current=m});const w=Object.keys(C).sort().join("\0");return ce(o,()=>({reset(){typeof h.current?.reset=="function"?h.current.reset():d(b=>b+1)},cancel(){h.current?.cancel?.()},get state(){const b=h.current?.state;return b===void 0?void 0:structuredClone(b)},get controller(){return h.current}}),[]),de(()=>{let b=!0;U("pending");const I=w?w.split("\0"):[],F=Object.fromEntries(I.map(x=>[x,(...E)=>{const T=n.current.callbacks[x];if(typeof T!="function")throw new TypeError(`Missing callback: ${x}`);return T(...E)}]));try{const{mountInto:x}=se[s](()=>r.current),E=x(v.current,{...a.current,...F},{preview:L});h.current=E,f.current=r.current,U("ready"),n.current.onReady?.(E)}catch(x){b&&(U("error"),n.current.onError?.(x))}return()=>{b=!1;const x=h.current;h.current=null,x?.destroy()}},[w,L,B,i,s]),be("div",{...e,className:p,style:l,"data-sl-react":s,"aria-busy":_==="pending",children:[ae("div",{ref:v}),_==="pending"&&ae("span",{role:"status",children:"Loading component\u2026"}),_==="error"&&ae("span",{role:"alert",children:"Component could not start. Check its required callbacks."})]})});var he=ue;const ee="https://cdn.21st.dev/assets/mirror/aa/aa72922aafcc0dc18f36ec1d805b0212057dabe8b9d5b8b57f67035aea1b826d.woff2",pe={upload:[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-upload { --upload-unit: 1px; --upload-ink: rgb(248 249 251 / 1); --upload-hover: rgb(245 246 248 / 1); --upload-active: rgb(241 242 244 / 1); --upload-text: rgb(51 63 77 / 1); --upload-focus: rgb(234 235 237 / 1); --upload-ease: cubic-bezier(.22,1,.36,1); display: block; position: relative; width: calc(224 * var(--upload-unit)); height: calc(52 * var(--upload-unit)); padding: 0px; border: 0px; border-radius: calc(13 * var(--upload-unit)); appearance: none; background: transparent; color: var(--upload-text); font: 550 calc(19 * var(--upload-unit))/1.1 'Instrument Sans', sans-serif; letter-spacing: -0.02em; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-tap-highlight-color: transparent; }
.sl-upload *, .sl-upload ::before, .sl-upload ::after { box-sizing: border-box; }
.sl-upload:disabled { opacity: 0.5; cursor: not-allowed; }
.sl-upload[aria-disabled="true"] { cursor: wait; }
.sl-upload:focus-visible { outline: 2px solid var(--upload-focus); outline-offset: 6px; }
.sl-upload__surface { position: absolute; inset: 0px; display: grid; place-items: center; overflow: hidden; isolation: isolate; border-radius: inherit; background: var(--upload-ink); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; transition: transform 350ms var(--upload-ease),background-color 350ms ease,box-shadow 350ms ease; }
@media (hover: hover) {
  .sl-upload:not(:disabled):not([aria-disabled="true"]):hover .sl-upload__surface { transform: translateY(-2px); background: var(--upload-hover); box-shadow: rgba(255, 255, 255, 0.09) 0px 1px inset, rgba(0, 0, 0, 0.28) 0px 6px 12px -8px; }
}
.sl-upload:not(:disabled):not([aria-disabled="true"]):active .sl-upload__surface { transform: translateY(1px) scale(0.98); transition-duration: 120ms; }
.sl-upload__wash { position: absolute; inset: 0px; z-index: -1; background: var(--upload-active); opacity: 0; transition: opacity 550ms cubic-bezier(0.4, 0, 0.2, 1); }
.sl-upload[data-upload-state="complete"] .sl-upload__wash { opacity: 1; }
.sl-upload__label { display: block; position: relative; white-space: nowrap; }
.sl-upload__icon { position: absolute; left: calc(24 * var(--upload-unit)); top: 50%; width: calc(24 * var(--upload-unit)); height: calc(24 * var(--upload-unit)); transform: translateY(-50%); }
.sl-upload__icon svg { display: block; width: 100%; height: 100%; overflow: visible; fill: none; stroke: currentcolor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.sl-upload__arrow { transform-box: view-box; transform-origin: 12px 12px; transition: transform 500ms cubic-bezier(0.32, 0, 0.16, 1) 180ms, opacity 280ms 180ms; }
.sl-upload__tray { transform-box: view-box; transform-origin: 12px 20px; transition: transform 480ms var(--upload-ease),opacity 260ms ease; }
.sl-upload__progress { transform-box: view-box; transform-origin: 4.5px 20.5px; transform: scaleX(var(--upload-progress,0)); opacity: 0; transition: transform 180ms, opacity 180ms; }
.sl-upload__check { transform-box: view-box; transform-origin: 12px 12px; transform: translateY(3px) scale(0.85); opacity: 0; stroke-dasharray: 1; stroke-dashoffset: 1; transition: transform 500ms var(--upload-ease),opacity 180ms ease,stroke-dashoffset 400ms ease; }
.sl-upload[data-upload-icon="pending"] .sl-upload__arrow, .sl-upload[data-upload-icon="complete"] .sl-upload__arrow { transform: translateY(-8px) scale(0.82); opacity: 0; transition-delay: 0ms, 100ms; }
.sl-upload[data-upload-state="pending"][data-upload-progress] .sl-upload__tray { opacity: 0.35; }
.sl-upload[data-upload-state="pending"][data-upload-progress] .sl-upload__progress { opacity: 1; }
.sl-upload[data-upload-icon="complete"] .sl-upload__tray { transform: translateY(-3px) scaleX(0.35); opacity: 0; }
.sl-upload[data-upload-icon="complete"] .sl-upload__check { transform: translateY(0px) scale(1); opacity: 1; stroke-dashoffset: 0; transition-delay: 140ms, 140ms, 140ms; }
.sl-upload[data-upload-static] .sl-upload__icon * { transition: none !important; }
@media (prefers-reduced-motion: reduce) {
  .sl-upload *, .sl-upload svg, .sl-upload path { transition: none !important; animation: auto ease 0s 1 normal none running none !important; }
  .sl-upload .sl-upload__surface, .sl-upload:hover .sl-upload__surface, .sl-upload:active .sl-upload__surface { transform: none; }
  .sl-upload:active .sl-upload__surface { opacity: 0.9; }
}
@media (forced-colors: active) {
  .sl-upload__surface { border: 1px solid buttontext; background: buttonface; color: buttontext; }
  .sl-upload__wash { display: none; }
  .sl-upload:focus-visible { outline-color: highlight; }
}
.upload-feedback { margin: 0px; color: rgb(84, 84, 84); font-size: 12px; line-height: 1.5; text-align: center; }

@media(forced-colors:none){.sl-upload__surface{outline:1px solid #b9c5d3;outline-offset:-1px}}
`,black:[222,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,29,-2,1,"3",1,-2,"57 ",1,"3",1,-4,27,-3,"70",1,-1,"7",1,-1,1,-3,"80",26,"2",1,-1,"5",1,-2,"255",1,-2,"255",27,-3,"97",1,-3,"101",1,-2,"10",4531,-96],blue:[222,-2,1,"5",1,-3,"116",1,-2,1,"54",27,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,28,-2,"80 ",1,"11",1,-1,"1",1,-1,"9",1,-4,25,"2",1,-1,"5",1,-2,"255",1,-2,"255",27,-6,"7",2,-3,"106",1,"144 ",4558,"button-kit .bk-button--cancel .bk-label:i",1,"(.bk-",1,"abel",1,-2,"id",1,"e,.bk-label-cancelled){c",1,`lor:#34404e}
.check-d`,1,"y input:checke",1,-2," + ",1,-1,"pan,.sl-slide",1,-1," .dist",1,"n",2,-1,"-bubble,.sl-slider .speed-value,.fb-dem",1," .fb-b",2,-1,"ton--qu",1,`et{color:#34404e}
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
`]}],"upload-text":[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-upload { --upload-unit: 1px; --upload-ink: rgb(248 249 251 / 1); --upload-hover: rgb(245 246 248 / 1); --upload-active: rgb(241 242 244 / 1); --upload-text: rgb(51 63 77 / 1); --upload-focus: rgb(234 235 237 / 1); --upload-ease: cubic-bezier(.22,1,.36,1); display: block; position: relative; width: calc(224 * var(--upload-unit)); height: calc(52 * var(--upload-unit)); padding: 0px; border: 0px; border-radius: calc(13 * var(--upload-unit)); appearance: none; background: transparent; color: var(--upload-text); font: 550 calc(19 * var(--upload-unit))/1.1 'Instrument Sans', sans-serif; letter-spacing: -0.02em; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-tap-highlight-color: transparent; }
.sl-upload *, .sl-upload ::before, .sl-upload ::after { box-sizing: border-box; }
.sl-upload:disabled { opacity: 0.5; cursor: not-allowed; }
.sl-upload[aria-disabled="true"] { cursor: wait; }
.sl-upload:focus-visible { outline: 2px solid var(--upload-focus); outline-offset: 6px; }
.sl-upload__surface { position: absolute; inset: 0px; display: grid; place-items: center; overflow: hidden; isolation: isolate; border-radius: inherit; background: var(--upload-ink); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; transition: transform 350ms var(--upload-ease),background-color 350ms ease,box-shadow 350ms ease; }
@media (hover: hover) {
  .sl-upload:not(:disabled):not([aria-disabled="true"]):hover .sl-upload__surface { transform: translateY(-2px); background: var(--upload-hover); box-shadow: rgba(255, 255, 255, 0.09) 0px 1px inset, rgba(0, 0, 0, 0.28) 0px 6px 12px -8px; }
}
.sl-upload:not(:disabled):not([aria-disabled="true"]):active .sl-upload__surface { transform: translateY(1px) scale(0.98); transition-duration: 120ms; }
.sl-upload__wash { position: absolute; inset: 0px; z-index: -1; background: var(--upload-active); opacity: 0; transition: opacity 550ms cubic-bezier(0.4, 0, 0.2, 1); }
.sl-upload[data-upload-state="complete"] .sl-upload__wash { opacity: 1; }
.sl-upload__label { display: block; position: relative; white-space: nowrap; }
.sl-upload__icon { position: absolute; left: calc(24 * var(--upload-unit)); top: 50%; width: calc(24 * var(--upload-unit)); height: calc(24 * var(--upload-unit)); transform: translateY(-50%); }
.sl-upload__icon svg { display: block; width: 100%; height: 100%; overflow: visible; fill: none; stroke: currentcolor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.sl-upload__arrow { transform-box: view-box; transform-origin: 12px 12px; transition: transform 500ms cubic-bezier(0.32, 0, 0.16, 1) 180ms, opacity 280ms 180ms; }
.sl-upload__tray { transform-box: view-box; transform-origin: 12px 20px; transition: transform 480ms var(--upload-ease),opacity 260ms ease; }
.sl-upload__progress { transform-box: view-box; transform-origin: 4.5px 20.5px; transform: scaleX(var(--upload-progress,0)); opacity: 0; transition: transform 180ms, opacity 180ms; }
.sl-upload__check { transform-box: view-box; transform-origin: 12px 12px; transform: translateY(3px) scale(0.85); opacity: 0; stroke-dasharray: 1; stroke-dashoffset: 1; transition: transform 500ms var(--upload-ease),opacity 180ms ease,stroke-dashoffset 400ms ease; }
.sl-upload[data-upload-icon="pending"] .sl-upload__arrow, .sl-upload[data-upload-icon="complete"] .sl-upload__arrow { transform: translateY(-8px) scale(0.82); opacity: 0; transition-delay: 0ms, 100ms; }
.sl-upload[data-upload-state="pending"][data-upload-progress] .sl-upload__tray { opacity: 0.35; }
.sl-upload[data-upload-state="pending"][data-upload-progress] .sl-upload__progress { opacity: 1; }
.sl-upload[data-upload-icon="complete"] .sl-upload__tray { transform: translateY(-3px) scaleX(0.35); opacity: 0; }
.sl-upload[data-upload-icon="complete"] .sl-upload__check { transform: translateY(0px) scale(1); opacity: 1; stroke-dashoffset: 0; transition-delay: 140ms, 140ms, 140ms; }
.sl-upload[data-upload-static] .sl-upload__icon * { transition: none !important; }
@media (prefers-reduced-motion: reduce) {
  .sl-upload *, .sl-upload svg, .sl-upload path { transition: none !important; animation: auto ease 0s 1 normal none running none !important; }
  .sl-upload .sl-upload__surface, .sl-upload:hover .sl-upload__surface, .sl-upload:active .sl-upload__surface { transform: none; }
  .sl-upload:active .sl-upload__surface { opacity: 0.9; }
}
@media (forced-colors: active) {
  .sl-upload__surface { border: 1px solid buttontext; background: buttonface; color: buttontext; }
  .sl-upload__wash { display: none; }
  .sl-upload:focus-visible { outline-color: highlight; }
}
.upload-feedback { margin: 0px; color: rgb(84, 84, 84); font-size: 12px; line-height: 1.5; text-align: center; }
.sl-upload.sl-variant-text .sl-upload__icon { display: none; }
.sl-upload.sl-variant-text .sl-upload__label { inset-inline: 0px; }

@media(forced-colors:none){.sl-upload__surface{outline:1px solid #b9c5d3;outline-offset:-1px}}
`,black:[222,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,29,-2,1,"3",1,-2,"57 ",1,"3",1,-4,27,-3,"70",1,-1,"7",1,-1,1,-3,"80",26,"2",1,-1,"5",1,-2,"255",1,-2,"255",27,-3,"97",1,-3,"101",1,-2,"10",4662,-96],blue:[222,-2,1,"5",1,-3,"116",1,-2,1,"54",27,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,28,-2,"80 ",1,"11",1,-1,"1",1,-1,"9",1,-4,25,"2",1,-1,"5",1,-2,"255",1,-2,"255",27,-6,"7",2,-3,"106",1,"144 ",4689,"button-kit .bk-button--cancel .bk-label:i",1,"(.bk-",1,"abel",1,-2,"id",1,"e,.bk-label-cancelled){c",1,`lor:#34404e}
.check-d`,1,"y input:checke",1,-2," + ",1,-1,"pan,.sl-slide",1,-1," .dist",1,"n",2,-1,"-bubble,.sl-slider .speed-value,.fb-dem",1," .fb-b",2,-1,"ton--qu",1,`et{color:#34404e}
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
`]}],"upload-icon":[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-upload { --upload-unit: 1px; --upload-ink: rgb(248 249 251 / 1); --upload-hover: rgb(245 246 248 / 1); --upload-active: rgb(241 242 244 / 1); --upload-text: rgb(51 63 77 / 1); --upload-focus: rgb(234 235 237 / 1); --upload-ease: cubic-bezier(.22,1,.36,1); display: block; position: relative; width: calc(224 * var(--upload-unit)); height: calc(52 * var(--upload-unit)); padding: 0px; border: 0px; border-radius: calc(13 * var(--upload-unit)); appearance: none; background: transparent; color: var(--upload-text); font: 550 calc(19 * var(--upload-unit))/1.1 'Instrument Sans', sans-serif; letter-spacing: -0.02em; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-tap-highlight-color: transparent; }
.sl-upload *, .sl-upload ::before, .sl-upload ::after { box-sizing: border-box; }
.sl-upload:disabled { opacity: 0.5; cursor: not-allowed; }
.sl-upload[aria-disabled="true"] { cursor: wait; }
.sl-upload:focus-visible { outline: 2px solid var(--upload-focus); outline-offset: 6px; }
.sl-upload__surface { position: absolute; inset: 0px; display: grid; place-items: center; overflow: hidden; isolation: isolate; border-radius: inherit; background: var(--upload-ink); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; transition: transform 350ms var(--upload-ease),background-color 350ms ease,box-shadow 350ms ease; }
@media (hover: hover) {
  .sl-upload:not(:disabled):not([aria-disabled="true"]):hover .sl-upload__surface { transform: translateY(-2px); background: var(--upload-hover); box-shadow: rgba(255, 255, 255, 0.09) 0px 1px inset, rgba(0, 0, 0, 0.28) 0px 6px 12px -8px; }
}
.sl-upload:not(:disabled):not([aria-disabled="true"]):active .sl-upload__surface { transform: translateY(1px) scale(0.98); transition-duration: 120ms; }
.sl-upload__wash { position: absolute; inset: 0px; z-index: -1; background: var(--upload-active); opacity: 0; transition: opacity 550ms cubic-bezier(0.4, 0, 0.2, 1); }
.sl-upload[data-upload-state="complete"] .sl-upload__wash { opacity: 1; }
.sl-upload__label { display: block; position: relative; white-space: nowrap; }
.sl-upload__icon { position: absolute; left: calc(24 * var(--upload-unit)); top: 50%; width: calc(24 * var(--upload-unit)); height: calc(24 * var(--upload-unit)); transform: translateY(-50%); }
.sl-upload__icon svg { display: block; width: 100%; height: 100%; overflow: visible; fill: none; stroke: currentcolor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.sl-upload__arrow { transform-box: view-box; transform-origin: 12px 12px; transition: transform 500ms cubic-bezier(0.32, 0, 0.16, 1) 180ms, opacity 280ms 180ms; }
.sl-upload__tray { transform-box: view-box; transform-origin: 12px 20px; transition: transform 480ms var(--upload-ease),opacity 260ms ease; }
.sl-upload__progress { transform-box: view-box; transform-origin: 4.5px 20.5px; transform: scaleX(var(--upload-progress,0)); opacity: 0; transition: transform 180ms, opacity 180ms; }
.sl-upload__check { transform-box: view-box; transform-origin: 12px 12px; transform: translateY(3px) scale(0.85); opacity: 0; stroke-dasharray: 1; stroke-dashoffset: 1; transition: transform 500ms var(--upload-ease),opacity 180ms ease,stroke-dashoffset 400ms ease; }
.sl-upload[data-upload-icon="pending"] .sl-upload__arrow, .sl-upload[data-upload-icon="complete"] .sl-upload__arrow { transform: translateY(-8px) scale(0.82); opacity: 0; transition-delay: 0ms, 100ms; }
.sl-upload[data-upload-state="pending"][data-upload-progress] .sl-upload__tray { opacity: 0.35; }
.sl-upload[data-upload-state="pending"][data-upload-progress] .sl-upload__progress { opacity: 1; }
.sl-upload[data-upload-icon="complete"] .sl-upload__tray { transform: translateY(-3px) scaleX(0.35); opacity: 0; }
.sl-upload[data-upload-icon="complete"] .sl-upload__check { transform: translateY(0px) scale(1); opacity: 1; stroke-dashoffset: 0; transition-delay: 140ms, 140ms, 140ms; }
.sl-upload[data-upload-static] .sl-upload__icon * { transition: none !important; }
@media (prefers-reduced-motion: reduce) {
  .sl-upload *, .sl-upload svg, .sl-upload path { transition: none !important; animation: auto ease 0s 1 normal none running none !important; }
  .sl-upload .sl-upload__surface, .sl-upload:hover .sl-upload__surface, .sl-upload:active .sl-upload__surface { transform: none; }
  .sl-upload:active .sl-upload__surface { opacity: 0.9; }
}
@media (forced-colors: active) {
  .sl-upload__surface { border: 1px solid buttontext; background: buttonface; color: buttontext; }
  .sl-upload__wash { display: none; }
  .sl-upload:focus-visible { outline-color: highlight; }
}
.upload-feedback { margin: 0px; color: rgb(84, 84, 84); font-size: 12px; line-height: 1.5; text-align: center; }
.sl-upload.sl-variant-icon { width: calc(52 * var(--upload-unit)); height: calc(52 * var(--upload-unit)); }
.sl-upload.sl-variant-icon .sl-upload__icon { left: 50%; transform: translate(-50%, -50%); }
.sl-upload.sl-variant-icon .sl-upload__label { position: absolute; inset: auto; width: 1px; height: 1px; padding: 0px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.sl-upload.sl-variant-icon .sl-upload__surface, .sl-upload.sl-variant-icon:not(:disabled):not([aria-disabled="true"]):is(:hover, :active) .sl-upload__surface { transform: none; }
.sl-upload.sl-variant-icon:not(:disabled):not([aria-disabled="true"]):active .sl-upload__surface { opacity: 0.9; }

@media(forced-colors:none){.sl-upload__surface{outline:1px solid #b9c5d3;outline-offset:-1px}}
`,black:[222,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,29,-2,1,"3",1,-2,"57 ",1,"3",1,-4,27,-3,"70",1,-1,"7",1,-1,1,-3,"80",26,"2",1,-1,"5",1,-2,"255",1,-2,"255",27,-3,"97",1,-3,"101",1,-2,"10",5223,-96],blue:[222,-2,1,"5",1,-3,"116",1,-2,1,"54",27,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,28,-2,"80 ",1,"11",1,-1,"1",1,-1,"9",1,-4,25,"2",1,-1,"5",1,-2,"255",1,-2,"255",27,-6,"7",2,-3,"106",1,"144 ",5250,"button-kit .bk-button--cancel .bk-label:i",1,"(.bk-",1,"abel",1,-2,"id",1,"e,.bk-label-cancelled){c",1,`lor:#34404e}
.check-d`,1,"y input:checke",1,-2," + ",1,-1,"pan,.sl-slide",1,-1," .dist",1,"n",2,-1,"-bubble,.sl-slider .speed-value,.fb-dem",1," .fb-b",2,-1,"ton--qu",1,`et{color:#34404e}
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
`]}]};function le(A,S){let y=0,m="";for(const C of S)typeof C=="string"?m+=C:C>0?(m+=A.slice(y,y+C),y+=C):y-=C;return m}const te=Object.fromEntries(Object.entries(pe).map(([A,S])=>[A,S.map(y=>({white:y.white,black:le(y.white,y.black),blue:le(y.white,y.blue)}))])),Z=A=>A.replaceAll("./instrument-sans-variable.woff2",ee);function oe(A,S){const y=A.head;if(!y)throw new Error("A document head is required for the bundled font");let m=[...y.querySelectorAll("style[data-sl-ui-font]")].find(L=>L.dataset.slUiFont===S);m||(m=A.createElement("style"),m.dataset.slUiFont=S,m.dataset.slUiFontUsers="0",m.textContent=`@font-face{font-family:'Instrument Sans';src:url(${JSON.stringify(S)}) format('woff2');font-weight:400 700;font-style:normal;font-display:swap}`,y.append(m)),m.dataset.slUiFontUsers=String(Number(m.dataset.slUiFontUsers)+1);let C=!1;return()=>{if(C)return;C=!0;const L=Number(m.dataset.slUiFontUsers)-1;L<=0?m.remove():m.dataset.slUiFontUsers=String(L)}}const se={upload:A=>{const S=oe,y=(k,p=[])=>Z(te.upload[k][A()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(l,e)=>String(p[e])),m="upload",C=`<button class="sl-upload" id="upload-button" type="button" aria-label="Upload file" data-upload-state="idle" disabled>
          <span class="sl-upload__surface" aria-hidden="true">
            <span class="sl-upload__wash"></span>
            <span class="sl-upload__icon">
              <svg viewBox="0 0 24 24" fill="none" focusable="false">
                <path class="sl-upload__arrow" d="M12 15.5V4m-4 4 4-4 4 4"/>
                <path class="sl-upload__tray" d="M4.5 16.5v4h15v-4"/>
                <path class="sl-upload__progress" d="M4.5 20.5h15"/>
                <path class="sl-upload__check" d="m4 12.5 5 5L20 6.5" pathLength="1"/>
              </svg>
            </span>
            <span class="sl-upload__label">Upload</span>
          </span>
        </button>
  <input id="upload-input" type="file" hidden aria-label="Choose a file">
  <p class="upload-feedback" role="status" aria-live="polite" aria-atomic="true"></p>`,L=y(0,[]);function B(){return(()=>{const k=new WeakMap;function p(l,{input:e,onUpload:o,feedback:s}={}){if(k.has(l))return k.get(l);if(l?.tagName!=="BUTTON"||e?.tagName!=="INPUT"||e.type!=="file")throw new TypeError("Upload needs a button and a file input.");if(o!==void 0&&typeof o!="function")throw new TypeError("onUpload must be a function.");const r=l.querySelector(".sl-upload__label");if(!r||!l.querySelector(".sl-upload__icon"))throw new TypeError("The Upload button needs its label and icon.");const f=matchMedia("(prefers-reduced-motion: reduce)"),v=s?.textContent||(o?"Choose a file to upload.":"Choose a file. Its contents stay on your device.");let h="idle",n=0,a=0,i=!1,d=!1,_=!1,U,w,b,I,F="Upload";function x(u){h=u,l.dataset.uploadState=u,l.setAttribute("aria-label",u==="complete"?"Complete. Choose another file":u==="pending"?"Uploading file":"Upload file"),l.setAttribute("aria-busy",String(u==="pending")),u==="pending"?l.setAttribute("aria-disabled","true"):l.removeAttribute("aria-disabled")}function E(u,t=!1){l.toggleAttribute("data-upload-static",t),l.dataset.uploadIcon=u}function T(u=F){a++,w?.cancel(),w=null,r.textContent=F=u,r.style.removeProperty("opacity")}async function M(u){if(u===F)return;const t=w?getComputedStyle(r).opacity:1,c=++a;if(F=u,w?.cancel(),f.matches||!r.animate){T();return}try{if(w=r.animate([{opacity:t},{opacity:0}],{duration:160,easing:"ease",fill:"forwards"}),await w.finished,c!==a||i)return;r.style.opacity="0",w.cancel(),r.textContent=u,w=r.animate([{opacity:0},{opacity:1}],{duration:280,easing:"ease",fill:"forwards"}),await w.finished,c===a&&!i&&T()}catch(g){g.name!=="AbortError"&&c===a&&T()}}function R(){clearTimeout(b),clearTimeout(I)}function D(){l.removeAttribute("data-upload-progress"),l.style.removeProperty("--upload-progress")}function z(u){const t=e.accept.toLowerCase().split(",").map(c=>c.trim()).filter(Boolean);return!t.length||t.some(c=>c.startsWith(".")?u.name.toLowerCase().endsWith(c):c.endsWith("/*")?u.type.toLowerCase().startsWith(c.slice(0,-1)):u.type.toLowerCase()===c)}function J(u,t){x(u?.name==="AbortError"?"idle":"error"),E("idle"),M("Upload"),s&&(s.textContent=t),l.dispatchEvent(new CustomEvent("uploaderror",{bubbles:!0,detail:{error:u}}))}async function V(u){if(i||l.disabled||h==="pending"||l.getAttribute("aria-disabled")==="true"||d)return!1;R(),D();const t=++n,c=e.ownerDocument.defaultView?.File||File;if(!(u instanceof c)||!z(u))return J(new TypeError("Unsupported file selection."),"Choose a file of an allowed type and try again."),!1;const g=performance.now();U=new AbortController;let Y=0,$=-1;x("pending"),E("pending"),M("Uploading"),s&&(s.textContent=o?`Uploading ${u.name}\u2026`:`Selecting ${u.name}\u2026`);try{return o&&await o(u,{signal:U.signal,onProgress(O){if(i||t!==n||h!=="pending"||!Number.isFinite(O))return;Y=Math.max(Y,Math.min(1,Math.max(0,O))),l.setAttribute("data-upload-progress",""),l.style.setProperty("--upload-progress",String(Y));const N=Math.floor(Y*10)*10;s&&N!==$&&(s.textContent=`Uploading ${u.name}. ${N}%.`,$=N)}}),i||t!==n?!1:(U=null,x("complete"),s&&(s.textContent=o?`${u.name}: upload complete.`:`${u.name} selected. This demo does not read or upload your file.`),b=setTimeout(()=>{i||t!==n||(E("complete"),M("Complete"))},f.matches?0:Math.max(0,420-(performance.now()-g))),I=setTimeout(()=>{i||t!==n||(x("idle"),E("idle"),M("Upload"),D())},2400),l.dispatchEvent(new CustomEvent("uploadcomplete",{bubbles:!0,detail:{file:u,uploaded:!!o}})),!0)}catch(O){return i||t!==n||(U=null,D(),J(O,O?.name==="AbortError"?"Upload canceled. Choose a file to try again.":"The upload could not complete. Choose the file to try again.")),!1}}function H(){if(i||d||l.disabled||e.disabled||h==="pending"||l.getAttribute("aria-disabled")==="true")return!1;d=!0,e.value="";try{return e.click(),!0}catch(u){return d=!1,W(),J(u,"The file chooser could not open. Try again."),!1}}function X(){const u=e.files?.[0];if(d=!1,e.value="",_){_=!1;return}u?V(u):G()}function G(){if(d=!1,_){_=!1;return}h!=="pending"&&(W(),s&&(s.textContent="No file selected. Nothing was uploaded."))}function j(){f.matches&&(clearTimeout(b),E(h==="complete"?"complete":h==="pending"?"pending":"idle"),T(h==="complete"?"Complete":h==="pending"?"Uploading":"Upload"))}function W(){i||(n++,U?.abort(),U=null,d&&(_=!0),e.value="",R(),D(),x("idle"),E("idle",!0),T("Upload"),s&&(s.textContent=v))}W(),l.disabled=!1,l.addEventListener("click",H),e.addEventListener("change",X),e.addEventListener("cancel",G),f.addEventListener("change",j);const q={chooseFile:H,select:V,reset:W,get state(){return h},destroy(){i||(W(),i=!0,l.disabled=!0,l.removeEventListener("click",H),e.removeEventListener("change",X),e.removeEventListener("cancel",G),f.removeEventListener("change",j),k.delete(l))}};return k.set(l,q),q}return{mount:p}})()}function P(k,p={},{preview:l=!1}={}){if(!k||typeof k.attachShadow!="function")throw new TypeError("A DOM host is required");const e=k.shadowRoot||k.attachShadow({mode:"open"});e.innerHTML=C;const o=k.ownerDocument.createElement("style"),s=ee;o.textContent=L.replaceAll("./instrument-sans-variable.woff2",s)+y(1,[]),e.prepend(o);const r=e.querySelector(".sl-upload");if(!r)throw e.replaceChildren(),new Error("Missing component root");const f=S(k.ownerDocument,s);let v,h=!1;try{const n=B(),a={};if(m==="upload"&&(a.input=e.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(m)&&(a.feedback=e.querySelector("."+m+"-feedback")),l&&typeof n.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(v=(l?n.mountPreview:n.mount)(r,{...a,...p}),typeof v?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(n){throw f(),e.replaceChildren(),n}return new Proxy(v,{get(n,a){if(a==="destroy")return()=>{if(!h){h=!0;try{n.destroy()}finally{f(),e.replaceChildren()}}};const i=Reflect.get(n,a,n);return typeof i=="function"?i.bind(n):i}})}return{mountInto:P,variant:m}},"upload-text":A=>{const S=oe,y=(p,l=[])=>Z(te["upload-text"][p][A()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(e,o)=>String(l[o])),m="upload",C=`<button class="sl-upload sl-variant-text" id="upload-button" type="button" aria-label="Upload file" data-upload-state="idle" disabled>
          <span class="sl-upload__surface" aria-hidden="true">
            <span class="sl-upload__wash"></span>
            <span class="sl-upload__icon">
              <svg viewBox="0 0 24 24" fill="none" focusable="false">
                <path class="sl-upload__arrow" d="M12 15.5V4m-4 4 4-4 4 4"/>
                <path class="sl-upload__tray" d="M4.5 16.5v4h15v-4"/>
                <path class="sl-upload__progress" d="M4.5 20.5h15"/>
                <path class="sl-upload__check" d="m4 12.5 5 5L20 6.5" pathLength="1"/>
              </svg>
            </span>
            <span class="sl-upload__label">Upload</span>
          </span>
        </button>
  <input id="upload-input" type="file" hidden aria-label="Choose a file">
  <p class="upload-feedback" role="status" aria-live="polite" aria-atomic="true"></p>`,L=y(0,[]);function B(){return(()=>{const p=new WeakMap;function l(e,{input:o,onUpload:s,feedback:r}={}){if(p.has(e))return p.get(e);if(e?.tagName!=="BUTTON"||o?.tagName!=="INPUT"||o.type!=="file")throw new TypeError("Upload needs a button and a file input.");if(s!==void 0&&typeof s!="function")throw new TypeError("onUpload must be a function.");const f=e.querySelector(".sl-upload__label");if(!f||!e.querySelector(".sl-upload__icon"))throw new TypeError("The Upload button needs its label and icon.");const v=matchMedia("(prefers-reduced-motion: reduce)"),h=r?.textContent||(s?"Choose a file to upload.":"Choose a file. Its contents stay on your device.");let n="idle",a=0,i=0,d=!1,_=!1,U=!1,w,b,I,F,x="Upload";function E(t){n=t,e.dataset.uploadState=t,e.setAttribute("aria-label",t==="complete"?"Complete. Choose another file":t==="pending"?"Uploading file":"Upload file"),e.setAttribute("aria-busy",String(t==="pending")),t==="pending"?e.setAttribute("aria-disabled","true"):e.removeAttribute("aria-disabled")}function T(t,c=!1){e.toggleAttribute("data-upload-static",c),e.dataset.uploadIcon=t}function M(t=x){i++,b?.cancel(),b=null,f.textContent=x=t,f.style.removeProperty("opacity")}async function R(t){if(t===x)return;const c=b?getComputedStyle(f).opacity:1,g=++i;if(x=t,b?.cancel(),v.matches||!f.animate){M();return}try{if(b=f.animate([{opacity:c},{opacity:0}],{duration:160,easing:"ease",fill:"forwards"}),await b.finished,g!==i||d)return;f.style.opacity="0",b.cancel(),f.textContent=t,b=f.animate([{opacity:0},{opacity:1}],{duration:280,easing:"ease",fill:"forwards"}),await b.finished,g===i&&!d&&M()}catch(Y){Y.name!=="AbortError"&&g===i&&M()}}function D(){clearTimeout(I),clearTimeout(F)}function z(){e.removeAttribute("data-upload-progress"),e.style.removeProperty("--upload-progress")}function J(t){const c=o.accept.toLowerCase().split(",").map(g=>g.trim()).filter(Boolean);return!c.length||c.some(g=>g.startsWith(".")?t.name.toLowerCase().endsWith(g):g.endsWith("/*")?t.type.toLowerCase().startsWith(g.slice(0,-1)):t.type.toLowerCase()===g)}function V(t,c){E(t?.name==="AbortError"?"idle":"error"),T("idle"),R("Upload"),r&&(r.textContent=c),e.dispatchEvent(new CustomEvent("uploaderror",{bubbles:!0,detail:{error:t}}))}async function H(t){if(d||e.disabled||n==="pending"||e.getAttribute("aria-disabled")==="true"||_)return!1;D(),z();const c=++a,g=o.ownerDocument.defaultView?.File||File;if(!(t instanceof g)||!J(t))return V(new TypeError("Unsupported file selection."),"Choose a file of an allowed type and try again."),!1;const Y=performance.now();w=new AbortController;let $=0,O=-1;E("pending"),T("pending"),R("Uploading"),r&&(r.textContent=s?`Uploading ${t.name}\u2026`:`Selecting ${t.name}\u2026`);try{return s&&await s(t,{signal:w.signal,onProgress(N){if(d||c!==a||n!=="pending"||!Number.isFinite(N))return;$=Math.max($,Math.min(1,Math.max(0,N))),e.setAttribute("data-upload-progress",""),e.style.setProperty("--upload-progress",String($));const K=Math.floor($*10)*10;r&&K!==O&&(r.textContent=`Uploading ${t.name}. ${K}%.`,O=K)}}),d||c!==a?!1:(w=null,E("complete"),r&&(r.textContent=s?`${t.name}: upload complete.`:`${t.name} selected. This demo does not read or upload your file.`),I=setTimeout(()=>{d||c!==a||(T("complete"),R("Complete"))},v.matches?0:Math.max(0,420-(performance.now()-Y))),F=setTimeout(()=>{d||c!==a||(E("idle"),T("idle"),R("Upload"),z())},2400),e.dispatchEvent(new CustomEvent("uploadcomplete",{bubbles:!0,detail:{file:t,uploaded:!!s}})),!0)}catch(N){return d||c!==a||(w=null,z(),V(N,N?.name==="AbortError"?"Upload canceled. Choose a file to try again.":"The upload could not complete. Choose the file to try again.")),!1}}function X(){if(d||_||e.disabled||o.disabled||n==="pending"||e.getAttribute("aria-disabled")==="true")return!1;_=!0,o.value="";try{return o.click(),!0}catch(t){return _=!1,q(),V(t,"The file chooser could not open. Try again."),!1}}function G(){const t=o.files?.[0];if(_=!1,o.value="",U){U=!1;return}t?H(t):j()}function j(){if(_=!1,U){U=!1;return}n!=="pending"&&(q(),r&&(r.textContent="No file selected. Nothing was uploaded."))}function W(){v.matches&&(clearTimeout(I),T(n==="complete"?"complete":n==="pending"?"pending":"idle"),M(n==="complete"?"Complete":n==="pending"?"Uploading":"Upload"))}function q(){d||(a++,w?.abort(),w=null,_&&(U=!0),o.value="",D(),z(),E("idle"),T("idle",!0),M("Upload"),r&&(r.textContent=h))}q(),e.disabled=!1,e.addEventListener("click",X),o.addEventListener("change",G),o.addEventListener("cancel",j),v.addEventListener("change",W);const u={chooseFile:X,select:H,reset:q,get state(){return n},destroy(){d||(q(),d=!0,e.disabled=!0,e.removeEventListener("click",X),o.removeEventListener("change",G),o.removeEventListener("cancel",j),v.removeEventListener("change",W),p.delete(e))}};return p.set(e,u),u}return{mount:l}})()}function P(p,l={},{preview:e=!1}={}){if(!p||typeof p.attachShadow!="function")throw new TypeError("A DOM host is required");const o=p.shadowRoot||p.attachShadow({mode:"open"});o.innerHTML=C;const s=p.ownerDocument.createElement("style"),r=ee;s.textContent=L.replaceAll("./instrument-sans-variable.woff2",r)+y(1,[]),o.prepend(s);const f=o.querySelector(".sl-upload");if(!f)throw o.replaceChildren(),new Error("Missing component root");const v=S(p.ownerDocument,r);let h,n=!1;try{const a=B(),i={};if(m==="upload"&&(i.input=o.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(m)&&(i.feedback=o.querySelector("."+m+"-feedback")),e&&typeof a.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(h=(e?a.mountPreview:a.mount)(f,{...i,...l}),typeof h?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(a){throw v(),o.replaceChildren(),a}return new Proxy(h,{get(a,i){if(i==="destroy")return()=>{if(!n){n=!0;try{a.destroy()}finally{v(),o.replaceChildren()}}};const d=Reflect.get(a,i,a);return typeof d=="function"?d.bind(a):d}})}return{mountInto:P,variant:"upload-text"}},"upload-icon":A=>{const S=oe,y=(p,l=[])=>Z(te["upload-icon"][p][A()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(e,o)=>String(l[o])),m="upload",C=`<button class="sl-upload sl-variant-icon" id="upload-button" type="button" aria-label="Upload file" data-upload-state="idle" disabled>
          <span class="sl-upload__surface" aria-hidden="true">
            <span class="sl-upload__wash"></span>
            <span class="sl-upload__icon">
              <svg viewBox="0 0 24 24" fill="none" focusable="false">
                <path class="sl-upload__arrow" d="M12 15.5V4m-4 4 4-4 4 4"/>
                <path class="sl-upload__tray" d="M4.5 16.5v4h15v-4"/>
                <path class="sl-upload__progress" d="M4.5 20.5h15"/>
                <path class="sl-upload__check" d="m4 12.5 5 5L20 6.5" pathLength="1"/>
              </svg>
            </span>
            <span class="sl-upload__label">Upload</span>
          </span>
        </button>
  <input id="upload-input" type="file" hidden aria-label="Choose a file">
  <p class="upload-feedback" role="status" aria-live="polite" aria-atomic="true"></p>`,L=y(0,[]);function B(){return(()=>{const p=new WeakMap;function l(e,{input:o,onUpload:s,feedback:r}={}){if(p.has(e))return p.get(e);if(e?.tagName!=="BUTTON"||o?.tagName!=="INPUT"||o.type!=="file")throw new TypeError("Upload needs a button and a file input.");if(s!==void 0&&typeof s!="function")throw new TypeError("onUpload must be a function.");const f=e.querySelector(".sl-upload__label");if(!f||!e.querySelector(".sl-upload__icon"))throw new TypeError("The Upload button needs its label and icon.");const v=matchMedia("(prefers-reduced-motion: reduce)"),h=r?.textContent||(s?"Choose a file to upload.":"Choose a file. Its contents stay on your device.");let n="idle",a=0,i=0,d=!1,_=!1,U=!1,w,b,I,F,x="Upload";function E(t){n=t,e.dataset.uploadState=t,e.setAttribute("aria-label",t==="complete"?"Complete. Choose another file":t==="pending"?"Uploading file":"Upload file"),e.setAttribute("aria-busy",String(t==="pending")),t==="pending"?e.setAttribute("aria-disabled","true"):e.removeAttribute("aria-disabled")}function T(t,c=!1){e.toggleAttribute("data-upload-static",c),e.dataset.uploadIcon=t}function M(t=x){i++,b?.cancel(),b=null,f.textContent=x=t,f.style.removeProperty("opacity")}async function R(t){if(t===x)return;const c=b?getComputedStyle(f).opacity:1,g=++i;if(x=t,b?.cancel(),v.matches||!f.animate){M();return}try{if(b=f.animate([{opacity:c},{opacity:0}],{duration:160,easing:"ease",fill:"forwards"}),await b.finished,g!==i||d)return;f.style.opacity="0",b.cancel(),f.textContent=t,b=f.animate([{opacity:0},{opacity:1}],{duration:280,easing:"ease",fill:"forwards"}),await b.finished,g===i&&!d&&M()}catch(Y){Y.name!=="AbortError"&&g===i&&M()}}function D(){clearTimeout(I),clearTimeout(F)}function z(){e.removeAttribute("data-upload-progress"),e.style.removeProperty("--upload-progress")}function J(t){const c=o.accept.toLowerCase().split(",").map(g=>g.trim()).filter(Boolean);return!c.length||c.some(g=>g.startsWith(".")?t.name.toLowerCase().endsWith(g):g.endsWith("/*")?t.type.toLowerCase().startsWith(g.slice(0,-1)):t.type.toLowerCase()===g)}function V(t,c){E(t?.name==="AbortError"?"idle":"error"),T("idle"),R("Upload"),r&&(r.textContent=c),e.dispatchEvent(new CustomEvent("uploaderror",{bubbles:!0,detail:{error:t}}))}async function H(t){if(d||e.disabled||n==="pending"||e.getAttribute("aria-disabled")==="true"||_)return!1;D(),z();const c=++a,g=o.ownerDocument.defaultView?.File||File;if(!(t instanceof g)||!J(t))return V(new TypeError("Unsupported file selection."),"Choose a file of an allowed type and try again."),!1;const Y=performance.now();w=new AbortController;let $=0,O=-1;E("pending"),T("pending"),R("Uploading"),r&&(r.textContent=s?`Uploading ${t.name}\u2026`:`Selecting ${t.name}\u2026`);try{return s&&await s(t,{signal:w.signal,onProgress(N){if(d||c!==a||n!=="pending"||!Number.isFinite(N))return;$=Math.max($,Math.min(1,Math.max(0,N))),e.setAttribute("data-upload-progress",""),e.style.setProperty("--upload-progress",String($));const K=Math.floor($*10)*10;r&&K!==O&&(r.textContent=`Uploading ${t.name}. ${K}%.`,O=K)}}),d||c!==a?!1:(w=null,E("complete"),r&&(r.textContent=s?`${t.name}: upload complete.`:`${t.name} selected. This demo does not read or upload your file.`),I=setTimeout(()=>{d||c!==a||(T("complete"),R("Complete"))},v.matches?0:Math.max(0,420-(performance.now()-Y))),F=setTimeout(()=>{d||c!==a||(E("idle"),T("idle"),R("Upload"),z())},2400),e.dispatchEvent(new CustomEvent("uploadcomplete",{bubbles:!0,detail:{file:t,uploaded:!!s}})),!0)}catch(N){return d||c!==a||(w=null,z(),V(N,N?.name==="AbortError"?"Upload canceled. Choose a file to try again.":"The upload could not complete. Choose the file to try again.")),!1}}function X(){if(d||_||e.disabled||o.disabled||n==="pending"||e.getAttribute("aria-disabled")==="true")return!1;_=!0,o.value="";try{return o.click(),!0}catch(t){return _=!1,q(),V(t,"The file chooser could not open. Try again."),!1}}function G(){const t=o.files?.[0];if(_=!1,o.value="",U){U=!1;return}t?H(t):j()}function j(){if(_=!1,U){U=!1;return}n!=="pending"&&(q(),r&&(r.textContent="No file selected. Nothing was uploaded."))}function W(){v.matches&&(clearTimeout(I),T(n==="complete"?"complete":n==="pending"?"pending":"idle"),M(n==="complete"?"Complete":n==="pending"?"Uploading":"Upload"))}function q(){d||(a++,w?.abort(),w=null,_&&(U=!0),o.value="",D(),z(),E("idle"),T("idle",!0),M("Upload"),r&&(r.textContent=h))}q(),e.disabled=!1,e.addEventListener("click",X),o.addEventListener("change",G),o.addEventListener("cancel",j),v.addEventListener("change",W);const u={chooseFile:X,select:H,reset:q,get state(){return n},destroy(){d||(q(),d=!0,e.disabled=!0,e.removeEventListener("click",X),o.removeEventListener("change",G),o.removeEventListener("cancel",j),v.removeEventListener("change",W),p.delete(e))}};return p.set(e,u),u}return{mount:l}})()}function P(p,l={},{preview:e=!1}={}){if(!p||typeof p.attachShadow!="function")throw new TypeError("A DOM host is required");const o=p.shadowRoot||p.attachShadow({mode:"open"});o.innerHTML=C;const s=p.ownerDocument.createElement("style"),r=ee;s.textContent=L.replaceAll("./instrument-sans-variable.woff2",r)+y(1,[]),o.prepend(s);const f=o.querySelector(".sl-upload");if(!f)throw o.replaceChildren(),new Error("Missing component root");const v=S(p.ownerDocument,r);let h,n=!1;try{const a=B(),i={};if(m==="upload"&&(i.input=o.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(m)&&(i.feedback=o.querySelector("."+m+"-feedback")),e&&typeof a.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(h=(e?a.mountPreview:a.mount)(f,{...i,...l}),typeof h?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(a){throw v(),o.replaceChildren(),a}return new Proxy(h,{get(a,i){if(i==="destroy")return()=>{if(!n){n=!0;try{a.destroy()}finally{v(),o.replaceChildren()}}};const d=Reflect.get(a,i,a);return typeof d=="function"?d.bind(a):d}})}return{mountInto:P,variant:"upload-icon"}}};function fe(A,S,y){const m=te[S];if(!m)return;const C=[A.shadowRoot].filter(Boolean);for(let L=0;L<C.length;L++){const B=C[L];for(const P of B.querySelectorAll("style")){let k=P.textContent;for(const p of m){const l=Z(p[y]);for(const e of["white","black","blue"]){const o=Z(p[e]);if(o!==l&&k.includes(o)){k=k.replaceAll(o,l);break}}}k!==P.textContent&&(P.textContent=k)}for(const P of B.querySelectorAll("*"))P.shadowRoot&&C.push(P.shadowRoot)}}/*! Bundled Instrument Sans font license (unchanged):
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

*/export{he as default};
