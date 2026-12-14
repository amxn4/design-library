"use client";import{jsx as H,jsxs as oe}from"react/jsx-runtime";import{forwardRef as Q,useEffect as V,useImperativeHandle as X,useLayoutEffect as $,useRef as N,useState as J}from"react";const Z=Q(function({palette:v="white",presentation:d="copy",initialOptions:i={},callbacks:f={},preview:E=!1,resetKey:P=0,onReady:z,onError:t,className:_,style:e,...n},b){const h=Object.hasOwn(K,d)?d:"copy",x=N("white"),a=N("white");$(()=>{const g=["white","black","blue"].includes(v)?v:"white";x.current=g,p.current&&a.current!==g&&(te(p.current,h,g),a.current=g)},[v,h]);const p=N(null),m=N(null),s=N({callbacks:f,onReady:z,onError:t}),o=N(i),[u,c]=J(0),[L,l]=J("pending");$(()=>{s.current={callbacks:f,onReady:z,onError:t},o.current=i});const C=Object.keys(f).sort().join("\0");return X(b,()=>({reset(){typeof m.current?.reset=="function"?m.current.reset():c(g=>g+1)},cancel(){m.current?.cancel?.()},get state(){const g=m.current?.state;return g===void 0?void 0:structuredClone(g)},get controller(){return m.current}}),[]),V(()=>{let g=!0;l("pending");const q=C?C.split("\0"):[],w=Object.fromEntries(q.map(y=>[y,(...M)=>{const S=s.current.callbacks[y];if(typeof S!="function")throw new TypeError(`Missing callback: ${y}`);return S(...M)}]));try{const{mountInto:y}=K[h](()=>x.current),M=y(p.current,{...o.current,...w},{preview:E});m.current=M,a.current=x.current,l("ready"),s.current.onReady?.(M)}catch(y){g&&(l("error"),s.current.onError?.(y))}return()=>{g=!1;const y=m.current;m.current=null,y?.destroy()}},[C,E,P,u,h]),oe("div",{...n,className:_,style:e,"data-sl-react":h,"aria-busy":L==="pending",children:[H("div",{ref:p}),L==="pending"&&H("span",{role:"status",children:"Loading component\u2026"}),L==="error"&&H("span",{role:"alert",children:"Component could not start. Check its required callbacks."})]})});var ae=Z;const Y="https://cdn.21st.dev/assets/mirror/aa/aa72922aafcc0dc18f36ec1d805b0212057dabe8b9d5b8b57f67035aea1b826d.woff2",ee={copy:[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-copy { --copy-unit: 1px; --copy-ink: rgb(248 249 251 / 1); --copy-hover: rgb(245 246 248 / 1); --copy-feedback: rgb(241 242 244 / 1); --copy-text: rgb(51 63 77 / 1); --copy-focus: rgb(234 235 237 / 1); --copy-ease: cubic-bezier(.22, 1, .36, 1); position: relative; display: block; width: calc(184 * var(--copy-unit)); height: calc(52 * var(--copy-unit)); padding: 0px; border: 0px; border-radius: calc(13 * var(--copy-unit)); appearance: none; background: transparent; color: var(--copy-text); font: 550 calc(19 * var(--copy-unit))/1.1 'Instrument Sans', sans-serif; letter-spacing: -0.02em; font-synthesis: none; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-tap-highlight-color: transparent; }
.sl-copy *, .sl-copy ::before, .sl-copy ::after { box-sizing: border-box; }
.sl-copy:focus-visible { outline: 2px solid var(--copy-focus); outline-offset: 6px; }
.sl-copy[aria-disabled="true"] { cursor: wait; }
.sl-copy:disabled { cursor: not-allowed; opacity: 0.5; }
.sl-copy__surface { position: absolute; inset: 0px; display: grid; place-items: center; overflow: hidden; isolation: isolate; border-radius: inherit; background-color: var(--copy-ink); background-image: linear-gradient(155deg, rgba(255, 255, 255, 0.024), transparent 68%); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; transition: transform 350ms var(--copy-ease), background-color 350ms ease, box-shadow 350ms ease; }
@media (hover: hover) {
  .sl-copy:not(:disabled):not([aria-disabled="true"]):hover .sl-copy__surface { transform: translateY(-2px); background-color: var(--copy-hover); box-shadow: rgba(255, 255, 255, 0.09) 0px 1px inset, rgba(0, 0, 0, 0.28) 0px 6px 12px -8px; }
}
.sl-copy:not(:disabled):not([aria-disabled="true"]):active .sl-copy__surface { transform: translateY(1px) scale(0.98); transition-duration: 120ms; }
.sl-copy__wash { position: absolute; inset: 0px; z-index: -1; background: var(--copy-feedback); opacity: 0; transition: opacity 650ms cubic-bezier(0.4, 0, 0.2, 1); }
.sl-copy[data-state="copied"] .sl-copy__wash { opacity: 1; }
.sl-copy__label { position: relative; display: block; white-space: nowrap; }
.sl-copy__icon { position: absolute; left: calc(25 * var(--copy-unit)); top: 50%; width: calc(21 * var(--copy-unit)); height: calc(24 * var(--copy-unit)); transform: translateY(-50%); }
.sl-copy__icon svg { position: absolute; inset: 0px; display: block; width: 100%; height: 100%; fill: none; stroke: currentcolor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.sl-copy__sheets { opacity: 1; transition: opacity 240ms 240ms; }
.sl-copy__back { transition: transform 460ms var(--copy-ease); }
.sl-copy__front { fill: var(--copy-ink); transition: transform 460ms var(--copy-ease), fill 350ms ease; }
@media (hover: hover) {
  .sl-copy:hover .sl-copy__front { fill: var(--copy-hover); }
}
.sl-copy__check { opacity: 0; transition: opacity 200ms; }
.sl-copy__check path { stroke-width: 2.5; stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset 400ms var(--copy-ease); }
.sl-copy[data-state="copied"] .sl-copy__back { transform: translate(2.5px, 2px); }
.sl-copy[data-state="copied"] .sl-copy__front { transform: translate(-2.5px, -2px); fill: var(--copy-feedback); }
.sl-copy[data-state="copied"] .sl-copy__sheets { opacity: 0; transition-delay: 200ms; }
.sl-copy[data-state="copied"] .sl-copy__check { opacity: 1; transition-delay: 440ms; }
.sl-copy[data-state="copied"] .sl-copy__check path { stroke-dashoffset: 0; transition-delay: 440ms; }
.sl-copy[data-state="idle"] .sl-copy__check path { transition-delay: 0ms; }
@media (prefers-reduced-motion: reduce) {
  .sl-copy .sl-copy__surface, .sl-copy:hover .sl-copy__surface, .sl-copy:active .sl-copy__surface { transform: none; }
  .sl-copy *, .sl-copy svg, .sl-copy path, .sl-copy rect { transition: none !important; animation: auto ease 0s 1 normal none running none !important; }
  .sl-copy:active .sl-copy__surface { opacity: 0.9; }
}
@media (forced-colors: active) {
  .sl-copy__surface { border: 1px solid buttontext; background: buttonface; color: buttontext; }
  .sl-copy__wash { display: none; }
  .sl-copy__front { fill: buttonface !important; }
  .sl-copy:focus-visible { outline-color: highlight; }
}
.copy-feedback { margin: 0px; color: rgb(84, 84, 84); font-size: 12px; line-height: 1.5; text-align: center; }

@media(forced-colors:none){.sl-copy__surface{outline:1px solid #b9c5d3;outline-offset:-1px}}
`,black:[216,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,27,-2,1,"3",1,-2,"57 ",1,"3",1,-4,27,-3,"70",1,-1,"7",1,-1,1,-3,"80",24,"2",1,-1,"5",1,-2,"255",1,-2,"255",25,-3,"97",1,-3,"101",1,-2,"10",4188,-94],blue:[216,-2,1,"5",1,-3,"116",1,-2,1,"54",25,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,28,-2,"80 ",1,"11",1,-1,"1",1,-1,"9",1,-4,23,"2",1,-1,"5",1,-2,"255",1,-2,"255",25,-6,"7",2,-3,"106",1,"144 ",4215,"button-kit .bk-button--cancel .bk-label:i",1,"(.bk-",1,"abel",1,"idle,.bk-label-",1,"ancelled){c",1,-1,`lor:#34404e}
.check-da`,1,-3," inp",1,"t:checked + span,.sl-slide",1,-1," .dist",1,"n",2,-1,"-bubble,.sl-slider .speed-value,.fb-dem",1," .fb-b",2,-1,"ton--qu",1,`et{color:#34404e}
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
`]}],"copy-text":[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-copy { --copy-unit: 1px; --copy-ink: rgb(248 249 251 / 1); --copy-hover: rgb(245 246 248 / 1); --copy-feedback: rgb(241 242 244 / 1); --copy-text: rgb(51 63 77 / 1); --copy-focus: rgb(234 235 237 / 1); --copy-ease: cubic-bezier(.22, 1, .36, 1); position: relative; display: block; width: calc(184 * var(--copy-unit)); height: calc(52 * var(--copy-unit)); padding: 0px; border: 0px; border-radius: calc(13 * var(--copy-unit)); appearance: none; background: transparent; color: var(--copy-text); font: 550 calc(19 * var(--copy-unit))/1.1 'Instrument Sans', sans-serif; letter-spacing: -0.02em; font-synthesis: none; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-tap-highlight-color: transparent; }
.sl-copy *, .sl-copy ::before, .sl-copy ::after { box-sizing: border-box; }
.sl-copy:focus-visible { outline: 2px solid var(--copy-focus); outline-offset: 6px; }
.sl-copy[aria-disabled="true"] { cursor: wait; }
.sl-copy:disabled { cursor: not-allowed; opacity: 0.5; }
.sl-copy__surface { position: absolute; inset: 0px; display: grid; place-items: center; overflow: hidden; isolation: isolate; border-radius: inherit; background-color: var(--copy-ink); background-image: linear-gradient(155deg, rgba(255, 255, 255, 0.024), transparent 68%); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; transition: transform 350ms var(--copy-ease), background-color 350ms ease, box-shadow 350ms ease; }
@media (hover: hover) {
  .sl-copy:not(:disabled):not([aria-disabled="true"]):hover .sl-copy__surface { transform: translateY(-2px); background-color: var(--copy-hover); box-shadow: rgba(255, 255, 255, 0.09) 0px 1px inset, rgba(0, 0, 0, 0.28) 0px 6px 12px -8px; }
}
.sl-copy:not(:disabled):not([aria-disabled="true"]):active .sl-copy__surface { transform: translateY(1px) scale(0.98); transition-duration: 120ms; }
.sl-copy__wash { position: absolute; inset: 0px; z-index: -1; background: var(--copy-feedback); opacity: 0; transition: opacity 650ms cubic-bezier(0.4, 0, 0.2, 1); }
.sl-copy[data-state="copied"] .sl-copy__wash { opacity: 1; }
.sl-copy__label { position: relative; display: block; white-space: nowrap; }
.sl-copy__icon { position: absolute; left: calc(25 * var(--copy-unit)); top: 50%; width: calc(21 * var(--copy-unit)); height: calc(24 * var(--copy-unit)); transform: translateY(-50%); }
.sl-copy__icon svg { position: absolute; inset: 0px; display: block; width: 100%; height: 100%; fill: none; stroke: currentcolor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.sl-copy__sheets { opacity: 1; transition: opacity 240ms 240ms; }
.sl-copy__back { transition: transform 460ms var(--copy-ease); }
.sl-copy__front { fill: var(--copy-ink); transition: transform 460ms var(--copy-ease), fill 350ms ease; }
@media (hover: hover) {
  .sl-copy:hover .sl-copy__front { fill: var(--copy-hover); }
}
.sl-copy__check { opacity: 0; transition: opacity 200ms; }
.sl-copy__check path { stroke-width: 2.5; stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset 400ms var(--copy-ease); }
.sl-copy[data-state="copied"] .sl-copy__back { transform: translate(2.5px, 2px); }
.sl-copy[data-state="copied"] .sl-copy__front { transform: translate(-2.5px, -2px); fill: var(--copy-feedback); }
.sl-copy[data-state="copied"] .sl-copy__sheets { opacity: 0; transition-delay: 200ms; }
.sl-copy[data-state="copied"] .sl-copy__check { opacity: 1; transition-delay: 440ms; }
.sl-copy[data-state="copied"] .sl-copy__check path { stroke-dashoffset: 0; transition-delay: 440ms; }
.sl-copy[data-state="idle"] .sl-copy__check path { transition-delay: 0ms; }
@media (prefers-reduced-motion: reduce) {
  .sl-copy .sl-copy__surface, .sl-copy:hover .sl-copy__surface, .sl-copy:active .sl-copy__surface { transform: none; }
  .sl-copy *, .sl-copy svg, .sl-copy path, .sl-copy rect { transition: none !important; animation: auto ease 0s 1 normal none running none !important; }
  .sl-copy:active .sl-copy__surface { opacity: 0.9; }
}
@media (forced-colors: active) {
  .sl-copy__surface { border: 1px solid buttontext; background: buttonface; color: buttontext; }
  .sl-copy__wash { display: none; }
  .sl-copy__front { fill: buttonface !important; }
  .sl-copy:focus-visible { outline-color: highlight; }
}
.copy-feedback { margin: 0px; color: rgb(84, 84, 84); font-size: 12px; line-height: 1.5; text-align: center; }
.sl-copy.copy-text .sl-copy__icon { display: none; }
.sl-copy.copy-icon { width: calc(52 * var(--copy-unit)); height: calc(52 * var(--copy-unit)); }
.sl-copy.copy-icon .sl-copy__icon { left: 50%; transform: translate(-50%, -50%); }
.sl-copy.copy-icon .sl-copy__label { position: absolute; width: 1px; height: 1px; padding: 0px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.sl-copy.copy-icon .sl-copy__surface, .sl-copy.copy-icon:hover .sl-copy__surface, .sl-copy.copy-icon:active .sl-copy__surface { transform: none; }
.sl-copy.copy-icon:active .sl-copy__surface { opacity: 0.9; }
.sl-copy.copy-icon[data-state="error"] .sl-copy__surface { outline: currentcolor solid 2px; outline-offset: 2px; }

@media(forced-colors:none){.sl-copy__surface{outline:1px solid #b9c5d3;outline-offset:-1px}}
`,black:[216,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,27,-2,1,"3",1,-2,"57 ",1,"3",1,-4,27,-3,"70",1,-1,"7",1,-1,1,-3,"80",24,"2",1,-1,"5",1,-2,"255",1,-2,"255",25,-3,"97",1,-3,"101",1,-2,"10",4918,-94],blue:[216,-2,1,"5",1,-3,"116",1,-2,1,"54",25,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,28,-2,"80 ",1,"11",1,-1,"1",1,-1,"9",1,-4,23,"2",1,-1,"5",1,-2,"255",1,-2,"255",25,-6,"7",2,-3,"106",1,"144 ",4945,"button-kit .bk-button--cancel .bk-label:i",1,"(.bk-",1,"abel",1,"idle,.bk-label-",1,"ancelled){c",1,-1,`lor:#34404e}
.check-da`,1,-3," inp",1,"t:checked + span,.sl-slide",1,-1," .dist",1,"n",2,-1,"-bubble,.sl-slider .speed-value,.fb-dem",1," .fb-b",2,-1,"ton--qu",1,`et{color:#34404e}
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
`]}],"copy-icon":[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-copy { --copy-unit: 1px; --copy-ink: rgb(248 249 251 / 1); --copy-hover: rgb(245 246 248 / 1); --copy-feedback: rgb(241 242 244 / 1); --copy-text: rgb(51 63 77 / 1); --copy-focus: rgb(234 235 237 / 1); --copy-ease: cubic-bezier(.22, 1, .36, 1); position: relative; display: block; width: calc(184 * var(--copy-unit)); height: calc(52 * var(--copy-unit)); padding: 0px; border: 0px; border-radius: calc(13 * var(--copy-unit)); appearance: none; background: transparent; color: var(--copy-text); font: 550 calc(19 * var(--copy-unit))/1.1 'Instrument Sans', sans-serif; letter-spacing: -0.02em; font-synthesis: none; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-tap-highlight-color: transparent; }
.sl-copy *, .sl-copy ::before, .sl-copy ::after { box-sizing: border-box; }
.sl-copy:focus-visible { outline: 2px solid var(--copy-focus); outline-offset: 6px; }
.sl-copy[aria-disabled="true"] { cursor: wait; }
.sl-copy:disabled { cursor: not-allowed; opacity: 0.5; }
.sl-copy__surface { position: absolute; inset: 0px; display: grid; place-items: center; overflow: hidden; isolation: isolate; border-radius: inherit; background-color: var(--copy-ink); background-image: linear-gradient(155deg, rgba(255, 255, 255, 0.024), transparent 68%); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; transition: transform 350ms var(--copy-ease), background-color 350ms ease, box-shadow 350ms ease; }
@media (hover: hover) {
  .sl-copy:not(:disabled):not([aria-disabled="true"]):hover .sl-copy__surface { transform: translateY(-2px); background-color: var(--copy-hover); box-shadow: rgba(255, 255, 255, 0.09) 0px 1px inset, rgba(0, 0, 0, 0.28) 0px 6px 12px -8px; }
}
.sl-copy:not(:disabled):not([aria-disabled="true"]):active .sl-copy__surface { transform: translateY(1px) scale(0.98); transition-duration: 120ms; }
.sl-copy__wash { position: absolute; inset: 0px; z-index: -1; background: var(--copy-feedback); opacity: 0; transition: opacity 650ms cubic-bezier(0.4, 0, 0.2, 1); }
.sl-copy[data-state="copied"] .sl-copy__wash { opacity: 1; }
.sl-copy__label { position: relative; display: block; white-space: nowrap; }
.sl-copy__icon { position: absolute; left: calc(25 * var(--copy-unit)); top: 50%; width: calc(21 * var(--copy-unit)); height: calc(24 * var(--copy-unit)); transform: translateY(-50%); }
.sl-copy__icon svg { position: absolute; inset: 0px; display: block; width: 100%; height: 100%; fill: none; stroke: currentcolor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.sl-copy__sheets { opacity: 1; transition: opacity 240ms 240ms; }
.sl-copy__back { transition: transform 460ms var(--copy-ease); }
.sl-copy__front { fill: var(--copy-ink); transition: transform 460ms var(--copy-ease), fill 350ms ease; }
@media (hover: hover) {
  .sl-copy:hover .sl-copy__front { fill: var(--copy-hover); }
}
.sl-copy__check { opacity: 0; transition: opacity 200ms; }
.sl-copy__check path { stroke-width: 2.5; stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset 400ms var(--copy-ease); }
.sl-copy[data-state="copied"] .sl-copy__back { transform: translate(2.5px, 2px); }
.sl-copy[data-state="copied"] .sl-copy__front { transform: translate(-2.5px, -2px); fill: var(--copy-feedback); }
.sl-copy[data-state="copied"] .sl-copy__sheets { opacity: 0; transition-delay: 200ms; }
.sl-copy[data-state="copied"] .sl-copy__check { opacity: 1; transition-delay: 440ms; }
.sl-copy[data-state="copied"] .sl-copy__check path { stroke-dashoffset: 0; transition-delay: 440ms; }
.sl-copy[data-state="idle"] .sl-copy__check path { transition-delay: 0ms; }
@media (prefers-reduced-motion: reduce) {
  .sl-copy .sl-copy__surface, .sl-copy:hover .sl-copy__surface, .sl-copy:active .sl-copy__surface { transform: none; }
  .sl-copy *, .sl-copy svg, .sl-copy path, .sl-copy rect { transition: none !important; animation: auto ease 0s 1 normal none running none !important; }
  .sl-copy:active .sl-copy__surface { opacity: 0.9; }
}
@media (forced-colors: active) {
  .sl-copy__surface { border: 1px solid buttontext; background: buttonface; color: buttontext; }
  .sl-copy__wash { display: none; }
  .sl-copy__front { fill: buttonface !important; }
  .sl-copy:focus-visible { outline-color: highlight; }
}
.copy-feedback { margin: 0px; color: rgb(84, 84, 84); font-size: 12px; line-height: 1.5; text-align: center; }
.sl-copy.copy-text .sl-copy__icon { display: none; }
.sl-copy.copy-icon { width: calc(52 * var(--copy-unit)); height: calc(52 * var(--copy-unit)); }
.sl-copy.copy-icon .sl-copy__icon { left: 50%; transform: translate(-50%, -50%); }
.sl-copy.copy-icon .sl-copy__label { position: absolute; width: 1px; height: 1px; padding: 0px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.sl-copy.copy-icon .sl-copy__surface, .sl-copy.copy-icon:hover .sl-copy__surface, .sl-copy.copy-icon:active .sl-copy__surface { transform: none; }
.sl-copy.copy-icon:active .sl-copy__surface { opacity: 0.9; }
.sl-copy.copy-icon[data-state="error"] .sl-copy__surface { outline: currentcolor solid 2px; outline-offset: 2px; }

@media(forced-colors:none){.sl-copy__surface{outline:1px solid #b9c5d3;outline-offset:-1px}}
`,black:[216,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,27,-2,1,"3",1,-2,"57 ",1,"3",1,-4,27,-3,"70",1,-1,"7",1,-1,1,-3,"80",24,"2",1,-1,"5",1,-2,"255",1,-2,"255",25,-3,"97",1,-3,"101",1,-2,"10",4918,-94],blue:[216,-2,1,"5",1,-3,"116",1,-2,1,"54",25,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,28,-2,"80 ",1,"11",1,-1,"1",1,-1,"9",1,-4,23,"2",1,-1,"5",1,-2,"255",1,-2,"255",25,-6,"7",2,-3,"106",1,"144 ",4945,"button-kit .bk-button--cancel .bk-label:i",1,"(.bk-",1,"abel",1,"idle,.bk-label-",1,"ancelled){c",1,-1,`lor:#34404e}
.check-da`,1,-3," inp",1,"t:checked + span,.sl-slide",1,-1," .dist",1,"n",2,-1,"-bubble,.sl-slider .speed-value,.fb-dem",1," .fb-b",2,-1,"ton--qu",1,`et{color:#34404e}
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
`]}]};function G(T,v){let d=0,i="";for(const f of v)typeof f=="string"?i+=f:f>0?(i+=T.slice(d,d+f),d+=f):d-=f;return i}const j=Object.fromEntries(Object.entries(ee).map(([T,v])=>[T,v.map(d=>({white:d.white,black:G(d.white,d.black),blue:G(d.white,d.blue)}))])),B=T=>T.replaceAll("./instrument-sans-variable.woff2",Y);function W(T,v){const d=T.head;if(!d)throw new Error("A document head is required for the bundled font");let i=[...d.querySelectorAll("style[data-sl-ui-font]")].find(E=>E.dataset.slUiFont===v);i||(i=T.createElement("style"),i.dataset.slUiFont=v,i.dataset.slUiFontUsers="0",i.textContent=`@font-face{font-family:'Instrument Sans';src:url(${JSON.stringify(v)}) format('woff2');font-weight:400 700;font-style:normal;font-display:swap}`,d.append(i)),i.dataset.slUiFontUsers=String(Number(i.dataset.slUiFontUsers)+1);let f=!1;return()=>{if(f)return;f=!0;const E=Number(i.dataset.slUiFontUsers)-1;E<=0?i.remove():i.dataset.slUiFontUsers=String(E)}}const K={copy:T=>{const v=W,d=(t,_=[])=>B(j.copy[t][T()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(e,n)=>String(_[n])),i="copy",f=`<button class="sl-copy" id="copy-button" type="button" aria-label="Copy text" data-state="idle" disabled>
          <span class="sl-copy__surface" aria-hidden="true">
            <span class="sl-copy__wash"></span>
            <span class="sl-copy__icon">
              <svg class="sl-copy__sheets" viewBox="0 0 24 24" fill="none" focusable="false"><rect class="sl-copy__back" x="3.5" y="3.5" width="12" height="14" rx="3"/><rect class="sl-copy__front" x="8.5" y="7.5" width="12" height="14" rx="3"/></svg>
              <svg class="sl-copy__check" viewBox="0 0 24 24" fill="none" focusable="false"><path d="M4 12.5 9.2 17.5 20 6.5" pathLength="1"/></svg>
            </span>
            <span class="sl-copy__label">Copy</span>
          </span>
        </button>
  <p class="copy-feedback" role="status" aria-live="polite" aria-atomic="true"></p>`,E=d(0,[]);function P(){return(()=>{const t=new WeakMap;function _(e,{getText:n,feedback:b,holdMs:h=1700,writeText:x}={}){if(t.has(e))return t.get(e);if(!e||typeof n!="function")throw new TypeError("A button and getText callback are required.");const a=e.querySelector(".sl-copy__label");if(!a)throw new TypeError("The button needs a .sl-copy__label element.");const p=matchMedia("(prefers-reduced-motion: reduce)"),m=x||(r=>{if(!navigator.clipboard?.writeText)throw new Error("Clipboard access is unavailable.");return navigator.clipboard.writeText(r)}),s=Number.isFinite(h)?Math.max(800,h):1700;let o=0,u=0,c,L=!1,l=!1,C,g,q="Copy";function w(r){b&&(b.textContent=r)}function y(){L=!1,e.removeAttribute("aria-busy"),e.removeAttribute("aria-disabled")}function M(){clearTimeout(C),clearTimeout(g)}function S(){u++,c?.cancel(),c=null,a.textContent=q,a.style.removeProperty("opacity")}async function A(r){if(r===q)return;q=r;const k=++u,D=c?getComputedStyle(a).opacity:1;if(c?.cancel(),p.matches||!a.animate){S();return}try{if(c=a.animate([{opacity:D},{opacity:0}],{duration:240,easing:"cubic-bezier(.4,0,.2,1)",fill:"forwards"}),await c.finished,k!==u||l||(a.style.opacity="0",c.cancel(),a.textContent=r,c=a.animate([{opacity:0},{opacity:1}],{duration:360,easing:"cubic-bezier(.4,0,.2,1)",fill:"forwards"}),await c.finished,k!==u||l))return;a.style.removeProperty("opacity"),c.cancel(),c=null}catch(O){O.name!=="AbortError"&&k===u&&S()}}function U(){l||(o++,M(),y(),e.dataset.state="idle",A("Copy"),w(""))}async function R(){if(l||L||e.disabled||e.getAttribute("aria-disabled")==="true")return;const r=++o;M(),L=!0,e.setAttribute("aria-busy","true"),e.setAttribute("aria-disabled","true"),w(""),C=setTimeout(()=>{r===o&&!l&&(A("Copying"),w("Waiting for clipboard permission."))},700);try{const k=n();if(typeof k!="string")throw new TypeError("getText must return a string.");if(await m(k),r!==o||l)return;clearTimeout(C),y(),e.dataset.state="copied",A("Copied"),w("Copied to clipboard."),g=setTimeout(()=>{r!==o||l||(e.dataset.state="idle",A("Copy"))},s)}catch{if(r!==o||l)return;clearTimeout(C),y(),e.dataset.state="error",A("Try again"),w("Clipboard access was blocked. Select the text and copy it manually, or try again.")}}function F(){p.matches&&S()}e.addEventListener("click",R),p.addEventListener("change",F),e.disabled=!1;const I={reset:U,destroy(){l||(l=!0,o++,M(),q="Copy",S(),y(),e.dataset.state="idle",e.disabled=!0,e.removeEventListener("click",R),p.removeEventListener("change",F),t.delete(e))}};return t.set(e,I),I}return{mount:_}})()}function z(t,_={},{preview:e=!1}={}){if(!t||typeof t.attachShadow!="function")throw new TypeError("A DOM host is required");const n=t.shadowRoot||t.attachShadow({mode:"open"});n.innerHTML=f;const b=t.ownerDocument.createElement("style"),h=Y;b.textContent=E.replaceAll("./instrument-sans-variable.woff2",h)+d(1,[]),n.prepend(b);const x=n.querySelector(".sl-copy");if(!x)throw n.replaceChildren(),new Error("Missing component root");const a=v(t.ownerDocument,h);let p,m=!1;try{const s=P(),o={};if(i==="upload"&&(o.input=n.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(i)&&(o.feedback=n.querySelector("."+i+"-feedback")),e&&typeof s.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(p=(e?s.mountPreview:s.mount)(x,{...o,..._}),typeof p?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(s){throw a(),n.replaceChildren(),s}return new Proxy(p,{get(s,o){if(o==="destroy")return()=>{if(!m){m=!0;try{s.destroy()}finally{a(),n.replaceChildren()}}};const u=Reflect.get(s,o,s);return typeof u=="function"?u.bind(s):u}})}return{mountInto:z,variant:i}},"copy-text":T=>{const v=W,d=(t,_=[])=>B(j["copy-text"][t][T()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(e,n)=>String(_[n])),i="copy-text",f=`<button class="sl-copy copy-text" id="copy-button" type="button" aria-label="Copy text" data-state="idle" disabled>
          <span class="sl-copy__surface" aria-hidden="true">
            <span class="sl-copy__wash"></span>
            <span class="sl-copy__icon">
              <svg class="sl-copy__sheets" viewBox="0 0 24 24" fill="none" focusable="false"><rect class="sl-copy__back" x="3.5" y="3.5" width="12" height="14" rx="3"/><rect class="sl-copy__front" x="8.5" y="7.5" width="12" height="14" rx="3"/></svg>
              <svg class="sl-copy__check" viewBox="0 0 24 24" fill="none" focusable="false"><path d="M4 12.5 9.2 17.5 20 6.5" pathLength="1"/></svg>
            </span>
            <span class="sl-copy__label">Copy</span>
          </span>
        </button>`,E=d(0,[]);function P(){return(()=>{const t=new WeakMap;function _(e,{getText:n,feedback:b,holdMs:h=1700,writeText:x}={}){if(t.has(e))return t.get(e);if(!e||typeof n!="function")throw new TypeError("A button and getText callback are required.");const a=e.querySelector(".sl-copy__label");if(!a)throw new TypeError("The button needs a .sl-copy__label element.");const p=matchMedia("(prefers-reduced-motion: reduce)"),m=x||(r=>{if(!navigator.clipboard?.writeText)throw new Error("Clipboard access is unavailable.");return navigator.clipboard.writeText(r)}),s=Number.isFinite(h)?Math.max(800,h):1700;let o=0,u=0,c,L=!1,l=!1,C,g,q="Copy";function w(r){b&&(b.textContent=r)}function y(){L=!1,e.removeAttribute("aria-busy"),e.removeAttribute("aria-disabled")}function M(){clearTimeout(C),clearTimeout(g)}function S(){u++,c?.cancel(),c=null,a.textContent=q,a.style.removeProperty("opacity")}async function A(r){if(r===q)return;q=r;const k=++u,D=c?getComputedStyle(a).opacity:1;if(c?.cancel(),p.matches||!a.animate){S();return}try{if(c=a.animate([{opacity:D},{opacity:0}],{duration:240,easing:"cubic-bezier(.4,0,.2,1)",fill:"forwards"}),await c.finished,k!==u||l||(a.style.opacity="0",c.cancel(),a.textContent=r,c=a.animate([{opacity:0},{opacity:1}],{duration:360,easing:"cubic-bezier(.4,0,.2,1)",fill:"forwards"}),await c.finished,k!==u||l))return;a.style.removeProperty("opacity"),c.cancel(),c=null}catch(O){O.name!=="AbortError"&&k===u&&S()}}function U(){l||(o++,M(),y(),e.dataset.state="idle",A("Copy"),w(""))}async function R(){if(l||L||e.disabled||e.getAttribute("aria-disabled")==="true")return;const r=++o;M(),L=!0,e.setAttribute("aria-busy","true"),e.setAttribute("aria-disabled","true"),w(""),C=setTimeout(()=>{r===o&&!l&&(A("Copying"),w("Waiting for clipboard permission."))},700);try{const k=n();if(typeof k!="string")throw new TypeError("getText must return a string.");if(await m(k),r!==o||l)return;clearTimeout(C),y(),e.dataset.state="copied",A("Copied"),w("Copied to clipboard."),g=setTimeout(()=>{r!==o||l||(e.dataset.state="idle",A("Copy"))},s)}catch{if(r!==o||l)return;clearTimeout(C),y(),e.dataset.state="error",A("Try again"),w("Clipboard access was blocked. Select the text and copy it manually, or try again.")}}function F(){p.matches&&S()}e.addEventListener("click",R),p.addEventListener("change",F),e.disabled=!1;const I={reset:U,destroy(){l||(l=!0,o++,M(),q="Copy",S(),y(),e.dataset.state="idle",e.disabled=!0,e.removeEventListener("click",R),p.removeEventListener("change",F),t.delete(e))}};return t.set(e,I),I}return{mount:_}})()}function z(t,_={},{preview:e=!1}={}){if(!t||typeof t.attachShadow!="function")throw new TypeError("A DOM host is required");const n=t.shadowRoot||t.attachShadow({mode:"open"});n.innerHTML=f;const b=t.ownerDocument.createElement("style"),h=Y;b.textContent=E.replaceAll("./instrument-sans-variable.woff2",h)+d(1,[]),n.prepend(b);const x=n.querySelector(".sl-copy");if(!x)throw n.replaceChildren(),new Error("Missing component root");const a=v(t.ownerDocument,h);let p,m=!1;try{const s=P(),o={};if(i==="upload"&&(o.input=n.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(i)&&(o.feedback=n.querySelector("."+i+"-feedback")),e&&typeof s.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(p=(e?s.mountPreview:s.mount)(x,{...o,..._}),typeof p?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(s){throw a(),n.replaceChildren(),s}return new Proxy(p,{get(s,o){if(o==="destroy")return()=>{if(!m){m=!0;try{s.destroy()}finally{a(),n.replaceChildren()}}};const u=Reflect.get(s,o,s);return typeof u=="function"?u.bind(s):u}})}return{mountInto:z,variant:i}},"copy-icon":T=>{const v=W,d=(t,_=[])=>B(j["copy-icon"][t][T()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(e,n)=>String(_[n])),i="copy-icon",f=`<button class="sl-copy copy-icon" id="copy-button" type="button" aria-label="Copy text" data-state="idle" disabled>
          <span class="sl-copy__surface" aria-hidden="true">
            <span class="sl-copy__wash"></span>
            <span class="sl-copy__icon">
              <svg class="sl-copy__sheets" viewBox="0 0 24 24" fill="none" focusable="false"><rect class="sl-copy__back" x="3.5" y="3.5" width="12" height="14" rx="3"/><rect class="sl-copy__front" x="8.5" y="7.5" width="12" height="14" rx="3"/></svg>
              <svg class="sl-copy__check" viewBox="0 0 24 24" fill="none" focusable="false"><path d="M4 12.5 9.2 17.5 20 6.5" pathLength="1"/></svg>
            </span>
            <span class="sl-copy__label">Copy</span>
          </span>
        </button>`,E=d(0,[]);function P(){return(()=>{const t=new WeakMap;function _(e,{getText:n,feedback:b,holdMs:h=1700,writeText:x}={}){if(t.has(e))return t.get(e);if(!e||typeof n!="function")throw new TypeError("A button and getText callback are required.");const a=e.querySelector(".sl-copy__label");if(!a)throw new TypeError("The button needs a .sl-copy__label element.");const p=matchMedia("(prefers-reduced-motion: reduce)"),m=x||(r=>{if(!navigator.clipboard?.writeText)throw new Error("Clipboard access is unavailable.");return navigator.clipboard.writeText(r)}),s=Number.isFinite(h)?Math.max(800,h):1700;let o=0,u=0,c,L=!1,l=!1,C,g,q="Copy";function w(r){b&&(b.textContent=r)}function y(){L=!1,e.removeAttribute("aria-busy"),e.removeAttribute("aria-disabled")}function M(){clearTimeout(C),clearTimeout(g)}function S(){u++,c?.cancel(),c=null,a.textContent=q,a.style.removeProperty("opacity")}async function A(r){if(r===q)return;q=r;const k=++u,D=c?getComputedStyle(a).opacity:1;if(c?.cancel(),p.matches||!a.animate){S();return}try{if(c=a.animate([{opacity:D},{opacity:0}],{duration:240,easing:"cubic-bezier(.4,0,.2,1)",fill:"forwards"}),await c.finished,k!==u||l||(a.style.opacity="0",c.cancel(),a.textContent=r,c=a.animate([{opacity:0},{opacity:1}],{duration:360,easing:"cubic-bezier(.4,0,.2,1)",fill:"forwards"}),await c.finished,k!==u||l))return;a.style.removeProperty("opacity"),c.cancel(),c=null}catch(O){O.name!=="AbortError"&&k===u&&S()}}function U(){l||(o++,M(),y(),e.dataset.state="idle",A("Copy"),w(""))}async function R(){if(l||L||e.disabled||e.getAttribute("aria-disabled")==="true")return;const r=++o;M(),L=!0,e.setAttribute("aria-busy","true"),e.setAttribute("aria-disabled","true"),w(""),C=setTimeout(()=>{r===o&&!l&&(A("Copying"),w("Waiting for clipboard permission."))},700);try{const k=n();if(typeof k!="string")throw new TypeError("getText must return a string.");if(await m(k),r!==o||l)return;clearTimeout(C),y(),e.dataset.state="copied",A("Copied"),w("Copied to clipboard."),g=setTimeout(()=>{r!==o||l||(e.dataset.state="idle",A("Copy"))},s)}catch{if(r!==o||l)return;clearTimeout(C),y(),e.dataset.state="error",A("Try again"),w("Clipboard access was blocked. Select the text and copy it manually, or try again.")}}function F(){p.matches&&S()}e.addEventListener("click",R),p.addEventListener("change",F),e.disabled=!1;const I={reset:U,destroy(){l||(l=!0,o++,M(),q="Copy",S(),y(),e.dataset.state="idle",e.disabled=!0,e.removeEventListener("click",R),p.removeEventListener("change",F),t.delete(e))}};return t.set(e,I),I}return{mount:_}})()}function z(t,_={},{preview:e=!1}={}){if(!t||typeof t.attachShadow!="function")throw new TypeError("A DOM host is required");const n=t.shadowRoot||t.attachShadow({mode:"open"});n.innerHTML=f;const b=t.ownerDocument.createElement("style"),h=Y;b.textContent=E.replaceAll("./instrument-sans-variable.woff2",h)+d(1,[]),n.prepend(b);const x=n.querySelector(".sl-copy");if(!x)throw n.replaceChildren(),new Error("Missing component root");const a=v(t.ownerDocument,h);let p,m=!1;try{const s=P(),o={};if(i==="upload"&&(o.input=n.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(i)&&(o.feedback=n.querySelector("."+i+"-feedback")),e&&typeof s.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(p=(e?s.mountPreview:s.mount)(x,{...o,..._}),typeof p?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(s){throw a(),n.replaceChildren(),s}return new Proxy(p,{get(s,o){if(o==="destroy")return()=>{if(!m){m=!0;try{s.destroy()}finally{a(),n.replaceChildren()}}};const u=Reflect.get(s,o,s);return typeof u=="function"?u.bind(s):u}})}return{mountInto:z,variant:i}}};function te(T,v,d){const i=j[v];if(!i)return;const f=[T.shadowRoot].filter(Boolean);for(let E=0;E<f.length;E++){const P=f[E];for(const z of P.querySelectorAll("style")){let t=z.textContent;for(const _ of i){const e=B(_[d]);for(const n of["white","black","blue"]){const b=B(_[n]);if(b!==e&&t.includes(b)){t=t.replaceAll(b,e);break}}}t!==z.textContent&&(z.textContent=t)}for(const z of P.querySelectorAll("*"))z.shadowRoot&&f.push(z.shadowRoot)}}/*! Bundled Instrument Sans font license (unchanged):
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

*/export{ae as default};
