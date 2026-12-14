"use client";import{jsx as X,jsxs as ie}from"react/jsx-runtime";import{forwardRef as te,useEffect as ae,useImperativeHandle as re,useLayoutEffect as Z,useRef as $,useState as ee}from"react";const le=te(function({palette:A="white",presentation:m="download",initialOptions:c={},callbacks:S={},preview:R=!1,resetKey:B=0,onReady:F,onError:E,className:s,style:t,...e},l){const i=Object.hasOwn(ne,m)?m:"download",u=$("white"),T=$("white");Z(()=>{const n=["white","black","blue"].includes(A)?A:"white";u.current=n,C.current&&T.current!==n&&(de(C.current,i,n),T.current=n)},[A,i]);const C=$(null),f=$(null),a=$({callbacks:S,onReady:F,onError:E}),d=$(c),[p,b]=ee(0),[h,g]=ee("pending");Z(()=>{a.current={callbacks:S,onReady:F,onError:E},d.current=c});const y=Object.keys(S).sort().join("\0");return re(l,()=>({reset(){typeof f.current?.reset=="function"?f.current.reset():b(n=>n+1)},cancel(){f.current?.cancel?.()},get state(){const n=f.current?.state;return n===void 0?void 0:structuredClone(n)},get controller(){return f.current}}),[]),ae(()=>{let n=!0;g("pending");const _=y?y.split("\0"):[],k=Object.fromEntries(_.map(D=>[D,(...O)=>{const M=a.current.callbacks[D];if(typeof M!="function")throw new TypeError(`Missing callback: ${D}`);return M(...O)}]));try{const{mountInto:D}=ne[i](()=>u.current),O=D(C.current,{...d.current,...k},{preview:R});f.current=O,T.current=u.current,g("ready"),a.current.onReady?.(O)}catch(D){n&&(g("error"),a.current.onError?.(D))}return()=>{n=!1;const D=f.current;f.current=null,D?.destroy()}},[y,R,B,p,i]),ie("div",{...e,className:s,style:t,"data-sl-react":i,"aria-busy":h==="pending",children:[X("div",{ref:C}),h==="pending"&&X("span",{role:"status",children:"Loading component\u2026"}),h==="error"&&X("span",{role:"alert",children:"Component could not start. Check its required callbacks."})]})});var ue=le;const G="https://cdn.21st.dev/assets/mirror/aa/aa72922aafcc0dc18f36ec1d805b0212057dabe8b9d5b8b57f67035aea1b826d.woff2",se={download:[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-download { --download-unit: 1px; --download-ink: rgb(248 249 251 / 1); --download-hover: rgb(245 246 248 / 1); --download-active: rgb(241 242 244 / 1); --download-text: rgb(51 63 77 / 1); --download-focus: rgb(234 235 237 / 1); --download-ease: cubic-bezier(.22,1,.36,1); display: block; position: relative; width: calc(208 * var(--download-unit)); height: calc(52 * var(--download-unit)); padding: 0px; border: 0px; border-radius: calc(13 * var(--download-unit)); appearance: none; background: transparent; color: var(--download-text); font: 550 calc(19 * var(--download-unit))/1.1 'Instrument Sans', sans-serif; letter-spacing: -0.02em; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-tap-highlight-color: transparent; }
.sl-download *, .sl-download ::before, .sl-download ::after { box-sizing: border-box; }
.sl-download:disabled { opacity: 0.5; cursor: not-allowed; }
.sl-download[aria-disabled="true"] { cursor: wait; }
.sl-download:focus-visible { outline: 2px solid var(--download-focus); outline-offset: 6px; }
.sl-download__surface { position: absolute; inset: 0px; display: grid; place-items: center; overflow: hidden; isolation: isolate; border-radius: inherit; background: var(--download-ink); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; transition: transform 350ms var(--download-ease),background-color 350ms ease,box-shadow 350ms ease; }
@media (hover: hover) {
  .sl-download:not(:disabled):not([aria-disabled="true"]):hover .sl-download__surface { transform: translateY(-2px); background: var(--download-hover); box-shadow: rgba(255, 255, 255, 0.09) 0px 1px inset, rgba(0, 0, 0, 0.28) 0px 6px 12px -8px; }
}
.sl-download:not(:disabled):not([aria-disabled="true"]):active .sl-download__surface { transform: translateY(1px) scale(0.98); transition-duration: 120ms; }
.sl-download__wash { position: absolute; inset: 0px; z-index: -1; background: var(--download-active); opacity: 0; transition: opacity 550ms cubic-bezier(0.4, 0, 0.2, 1); }
.sl-download[data-download-state="ready"] .sl-download__wash { opacity: 1; }
.sl-download__label { display: block; position: relative; white-space: nowrap; }
.sl-download__icon { position: absolute; left: calc(23 * var(--download-unit)); top: 50%; width: calc(23 * var(--download-unit)); height: calc(24 * var(--download-unit)); transform: translateY(-50%); }
.sl-download__icon svg { display: block; width: 100%; height: 100%; overflow: visible; fill: none; stroke: currentcolor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.sl-download__arrow { transform-box: view-box; transform-origin: 12px 17px; transition: transform 420ms cubic-bezier(0.32, 0, 0.16, 1) 180ms, opacity 220ms 220ms; }
.sl-download__tray { transform-box: view-box; transform-origin: 12px 17px; transform: translate(0px, 0px) scale(1); transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1); }
.sl-download__tray-left, .sl-download__tray-right { transform-box: view-box; transform-origin: 9px 20.5px; transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1); }
.sl-download__rim-left, .sl-download__rim-right { transform-box: view-box; transition: transform 260ms, opacity 180ms; }
.sl-download__rim-left { transform-origin: 4.5px 20.5px; }
.sl-download__rim-right { transform-origin: 19.5px 20.5px; }
.sl-download[data-download-icon="pending"] .sl-download__arrow, .sl-download[data-download-icon="ready"] .sl-download__arrow { transform: translateY(3.5px) scale(0.18); opacity: 0; transition-delay: 0ms, 130ms; }
.sl-download[data-download-icon="ready"] .sl-download__tray { transform: translate(1.5px, -4.7px) scale(1.5); transition-delay: 60ms; }
.sl-download[data-download-icon="ready"] .sl-download__tray-left { transform: rotate(45deg); transition-delay: 60ms; }
.sl-download[data-download-icon="ready"] .sl-download__tray-right { transform: rotate(-45deg); transition-delay: 60ms; }
.sl-download[data-download-icon="ready"] .sl-download__rim-left, .sl-download[data-download-icon="ready"] .sl-download__rim-right { transform: scaleY(0.15); opacity: 0; }
.sl-download[data-download-static] .sl-download__icon * { transition: none !important; }
@media (prefers-reduced-motion: reduce) {
  .sl-download *, .sl-download svg, .sl-download path { transition: none !important; animation: auto ease 0s 1 normal none running none !important; }
  .sl-download .sl-download__surface, .sl-download:hover .sl-download__surface, .sl-download:active .sl-download__surface { transform: none; }
  .sl-download:active .sl-download__surface { opacity: 0.9; }
}
@media (forced-colors: active) {
  .sl-download__surface { border: 1px solid buttontext; background: buttonface; color: buttontext; }
  .sl-download__wash { display: none; }
  .sl-download:focus-visible { outline-color: highlight; }
}
.download-feedback { margin: 0px; color: rgb(84, 84, 84); font-size: 12px; line-height: 1.5; text-align: center; }

@media(forced-colors:none){.sl-download__surface{outline:1px solid #b9c5d3;outline-offset:-1px}}
`,black:[228,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,31,-2,1,"3",1,-2,"57 ",1,"3",1,-4,29,-3,"70",1,-1,"7",1,-1,1,-3,"80",28,"2",1,-1,"5",1,-2,"255",1,-2,"255",29,-3,"97",1,-3,"101",1,-2,"10",4699,-98],blue:[228,-2,1,"5",1,-3,"116",1,-2,1,"54",29,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,30,-2,"80 ",1,"11",1,-1,"1",1,-1,"9",1,-4,27,"2",1,-1,"5",1,-2,"255",1,-2,"255",29,-6,"7",2,-3,"106",1,"144 ",4726,"button-kit .bk-button--cancel .bk-label:i",1,"(.bk-",1,"abel",1,"i",1,-2,"le,.bk-label-ca",1,"ce",1,"led){c",1,`lor:#34404e}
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
`]}],"download-text":[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-download { --download-unit: 1px; --download-ink: rgb(248 249 251 / 1); --download-hover: rgb(245 246 248 / 1); --download-active: rgb(241 242 244 / 1); --download-text: rgb(51 63 77 / 1); --download-focus: rgb(234 235 237 / 1); --download-ease: cubic-bezier(.22,1,.36,1); display: block; position: relative; width: calc(208 * var(--download-unit)); height: calc(52 * var(--download-unit)); padding: 0px; border: 0px; border-radius: calc(13 * var(--download-unit)); appearance: none; background: transparent; color: var(--download-text); font: 550 calc(19 * var(--download-unit))/1.1 'Instrument Sans', sans-serif; letter-spacing: -0.02em; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-tap-highlight-color: transparent; }
.sl-download *, .sl-download ::before, .sl-download ::after { box-sizing: border-box; }
.sl-download:disabled { opacity: 0.5; cursor: not-allowed; }
.sl-download[aria-disabled="true"] { cursor: wait; }
.sl-download:focus-visible { outline: 2px solid var(--download-focus); outline-offset: 6px; }
.sl-download__surface { position: absolute; inset: 0px; display: grid; place-items: center; overflow: hidden; isolation: isolate; border-radius: inherit; background: var(--download-ink); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; transition: transform 350ms var(--download-ease),background-color 350ms ease,box-shadow 350ms ease; }
@media (hover: hover) {
  .sl-download:not(:disabled):not([aria-disabled="true"]):hover .sl-download__surface { transform: translateY(-2px); background: var(--download-hover); box-shadow: rgba(255, 255, 255, 0.09) 0px 1px inset, rgba(0, 0, 0, 0.28) 0px 6px 12px -8px; }
}
.sl-download:not(:disabled):not([aria-disabled="true"]):active .sl-download__surface { transform: translateY(1px) scale(0.98); transition-duration: 120ms; }
.sl-download__wash { position: absolute; inset: 0px; z-index: -1; background: var(--download-active); opacity: 0; transition: opacity 550ms cubic-bezier(0.4, 0, 0.2, 1); }
.sl-download[data-download-state="ready"] .sl-download__wash { opacity: 1; }
.sl-download__label { display: block; position: relative; white-space: nowrap; }
.sl-download__icon { position: absolute; left: calc(23 * var(--download-unit)); top: 50%; width: calc(23 * var(--download-unit)); height: calc(24 * var(--download-unit)); transform: translateY(-50%); }
.sl-download__icon svg { display: block; width: 100%; height: 100%; overflow: visible; fill: none; stroke: currentcolor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.sl-download__arrow { transform-box: view-box; transform-origin: 12px 17px; transition: transform 420ms cubic-bezier(0.32, 0, 0.16, 1) 180ms, opacity 220ms 220ms; }
.sl-download__tray { transform-box: view-box; transform-origin: 12px 17px; transform: translate(0px, 0px) scale(1); transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1); }
.sl-download__tray-left, .sl-download__tray-right { transform-box: view-box; transform-origin: 9px 20.5px; transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1); }
.sl-download__rim-left, .sl-download__rim-right { transform-box: view-box; transition: transform 260ms, opacity 180ms; }
.sl-download__rim-left { transform-origin: 4.5px 20.5px; }
.sl-download__rim-right { transform-origin: 19.5px 20.5px; }
.sl-download[data-download-icon="pending"] .sl-download__arrow, .sl-download[data-download-icon="ready"] .sl-download__arrow { transform: translateY(3.5px) scale(0.18); opacity: 0; transition-delay: 0ms, 130ms; }
.sl-download[data-download-icon="ready"] .sl-download__tray { transform: translate(1.5px, -4.7px) scale(1.5); transition-delay: 60ms; }
.sl-download[data-download-icon="ready"] .sl-download__tray-left { transform: rotate(45deg); transition-delay: 60ms; }
.sl-download[data-download-icon="ready"] .sl-download__tray-right { transform: rotate(-45deg); transition-delay: 60ms; }
.sl-download[data-download-icon="ready"] .sl-download__rim-left, .sl-download[data-download-icon="ready"] .sl-download__rim-right { transform: scaleY(0.15); opacity: 0; }
.sl-download[data-download-static] .sl-download__icon * { transition: none !important; }
@media (prefers-reduced-motion: reduce) {
  .sl-download *, .sl-download svg, .sl-download path { transition: none !important; animation: auto ease 0s 1 normal none running none !important; }
  .sl-download .sl-download__surface, .sl-download:hover .sl-download__surface, .sl-download:active .sl-download__surface { transform: none; }
  .sl-download:active .sl-download__surface { opacity: 0.9; }
}
@media (forced-colors: active) {
  .sl-download__surface { border: 1px solid buttontext; background: buttonface; color: buttontext; }
  .sl-download__wash { display: none; }
  .sl-download:focus-visible { outline-color: highlight; }
}
.download-feedback { margin: 0px; color: rgb(84, 84, 84); font-size: 12px; line-height: 1.5; text-align: center; }
.sl-download.sl-variant-text .sl-download__icon { display: none; }
.sl-download.sl-variant-text .sl-download__label { inset-inline: 0px; }

@media(forced-colors:none){.sl-download__surface{outline:1px solid #b9c5d3;outline-offset:-1px}}
`,black:[228,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,31,-2,1,"3",1,-2,"57 ",1,"3",1,-4,29,-3,"70",1,-1,"7",1,-1,1,-3,"80",28,"2",1,-1,"5",1,-2,"255",1,-2,"255",29,-3,"97",1,-3,"101",1,-2,"10",4838,-98],blue:[228,-2,1,"5",1,-3,"116",1,-2,1,"54",29,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,30,-2,"80 ",1,"11",1,-1,"1",1,-1,"9",1,-4,27,"2",1,-1,"5",1,-2,"255",1,-2,"255",29,-6,"7",2,-3,"106",1,"144 ",4865,"button-kit .bk-button--cancel .bk-label:i",1,"(.bk-",1,"abel",1,"i",1,-2,"le,.bk-label-ca",1,"ce",1,"led){c",1,`lor:#34404e}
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
`]}],"download-icon":[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-download { --download-unit: 1px; --download-ink: rgb(248 249 251 / 1); --download-hover: rgb(245 246 248 / 1); --download-active: rgb(241 242 244 / 1); --download-text: rgb(51 63 77 / 1); --download-focus: rgb(234 235 237 / 1); --download-ease: cubic-bezier(.22,1,.36,1); display: block; position: relative; width: calc(208 * var(--download-unit)); height: calc(52 * var(--download-unit)); padding: 0px; border: 0px; border-radius: calc(13 * var(--download-unit)); appearance: none; background: transparent; color: var(--download-text); font: 550 calc(19 * var(--download-unit))/1.1 'Instrument Sans', sans-serif; letter-spacing: -0.02em; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-tap-highlight-color: transparent; }
.sl-download *, .sl-download ::before, .sl-download ::after { box-sizing: border-box; }
.sl-download:disabled { opacity: 0.5; cursor: not-allowed; }
.sl-download[aria-disabled="true"] { cursor: wait; }
.sl-download:focus-visible { outline: 2px solid var(--download-focus); outline-offset: 6px; }
.sl-download__surface { position: absolute; inset: 0px; display: grid; place-items: center; overflow: hidden; isolation: isolate; border-radius: inherit; background: var(--download-ink); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; transition: transform 350ms var(--download-ease),background-color 350ms ease,box-shadow 350ms ease; }
@media (hover: hover) {
  .sl-download:not(:disabled):not([aria-disabled="true"]):hover .sl-download__surface { transform: translateY(-2px); background: var(--download-hover); box-shadow: rgba(255, 255, 255, 0.09) 0px 1px inset, rgba(0, 0, 0, 0.28) 0px 6px 12px -8px; }
}
.sl-download:not(:disabled):not([aria-disabled="true"]):active .sl-download__surface { transform: translateY(1px) scale(0.98); transition-duration: 120ms; }
.sl-download__wash { position: absolute; inset: 0px; z-index: -1; background: var(--download-active); opacity: 0; transition: opacity 550ms cubic-bezier(0.4, 0, 0.2, 1); }
.sl-download[data-download-state="ready"] .sl-download__wash { opacity: 1; }
.sl-download__label { display: block; position: relative; white-space: nowrap; }
.sl-download__icon { position: absolute; left: calc(23 * var(--download-unit)); top: 50%; width: calc(23 * var(--download-unit)); height: calc(24 * var(--download-unit)); transform: translateY(-50%); }
.sl-download__icon svg { display: block; width: 100%; height: 100%; overflow: visible; fill: none; stroke: currentcolor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.sl-download__arrow { transform-box: view-box; transform-origin: 12px 17px; transition: transform 420ms cubic-bezier(0.32, 0, 0.16, 1) 180ms, opacity 220ms 220ms; }
.sl-download__tray { transform-box: view-box; transform-origin: 12px 17px; transform: translate(0px, 0px) scale(1); transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1); }
.sl-download__tray-left, .sl-download__tray-right { transform-box: view-box; transform-origin: 9px 20.5px; transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1); }
.sl-download__rim-left, .sl-download__rim-right { transform-box: view-box; transition: transform 260ms, opacity 180ms; }
.sl-download__rim-left { transform-origin: 4.5px 20.5px; }
.sl-download__rim-right { transform-origin: 19.5px 20.5px; }
.sl-download[data-download-icon="pending"] .sl-download__arrow, .sl-download[data-download-icon="ready"] .sl-download__arrow { transform: translateY(3.5px) scale(0.18); opacity: 0; transition-delay: 0ms, 130ms; }
.sl-download[data-download-icon="ready"] .sl-download__tray { transform: translate(1.5px, -4.7px) scale(1.5); transition-delay: 60ms; }
.sl-download[data-download-icon="ready"] .sl-download__tray-left { transform: rotate(45deg); transition-delay: 60ms; }
.sl-download[data-download-icon="ready"] .sl-download__tray-right { transform: rotate(-45deg); transition-delay: 60ms; }
.sl-download[data-download-icon="ready"] .sl-download__rim-left, .sl-download[data-download-icon="ready"] .sl-download__rim-right { transform: scaleY(0.15); opacity: 0; }
.sl-download[data-download-static] .sl-download__icon * { transition: none !important; }
@media (prefers-reduced-motion: reduce) {
  .sl-download *, .sl-download svg, .sl-download path { transition: none !important; animation: auto ease 0s 1 normal none running none !important; }
  .sl-download .sl-download__surface, .sl-download:hover .sl-download__surface, .sl-download:active .sl-download__surface { transform: none; }
  .sl-download:active .sl-download__surface { opacity: 0.9; }
}
@media (forced-colors: active) {
  .sl-download__surface { border: 1px solid buttontext; background: buttonface; color: buttontext; }
  .sl-download__wash { display: none; }
  .sl-download:focus-visible { outline-color: highlight; }
}
.download-feedback { margin: 0px; color: rgb(84, 84, 84); font-size: 12px; line-height: 1.5; text-align: center; }
.sl-download.sl-variant-icon { width: calc(52 * var(--download-unit)); height: calc(52 * var(--download-unit)); }
.sl-download.sl-variant-icon .sl-download__icon { left: 50%; transform: translate(-50%, -50%); }
.sl-download.sl-variant-icon .sl-download__label { position: absolute; inset: auto; width: 1px; height: 1px; padding: 0px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.sl-download.sl-variant-icon .sl-download__surface, .sl-download.sl-variant-icon:not(:disabled):not([aria-disabled="true"]):is(:hover, :active) .sl-download__surface { transform: none; }
.sl-download.sl-variant-icon:not(:disabled):not([aria-disabled="true"]):active .sl-download__surface { opacity: 0.9; }

@media(forced-colors:none){.sl-download__surface{outline:1px solid #b9c5d3;outline-offset:-1px}}
`,black:[228,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,31,-2,1,"3",1,-2,"57 ",1,"3",1,-4,29,-3,"70",1,-1,"7",1,-1,1,-3,"80",28,"2",1,-1,"5",1,-2,"255",1,-2,"255",29,-3,"97",1,-3,"101",1,-2,"10",5417,-98],blue:[228,-2,1,"5",1,-3,"116",1,-2,1,"54",29,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,30,-2,"80 ",1,"11",1,-1,"1",1,-1,"9",1,-4,27,"2",1,-1,"5",1,-2,"255",1,-2,"255",29,-6,"7",2,-3,"106",1,"144 ",5444,"button-kit .bk-button--cancel .bk-label:i",1,"(.bk-",1,"abel",1,"i",1,-2,"le,.bk-label-ca",1,"ce",1,"led){c",1,`lor:#34404e}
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
`]}]};function oe(q,A){let m=0,c="";for(const S of A)typeof S=="string"?c+=S:S>0?(c+=q.slice(m,m+S),m+=S):m-=S;return c}const K=Object.fromEntries(Object.entries(se).map(([q,A])=>[q,A.map(m=>({white:m.white,black:oe(m.white,m.black),blue:oe(m.white,m.blue)}))])),J=q=>q.replaceAll("./instrument-sans-variable.woff2",G);function Q(q,A){const m=q.head;if(!m)throw new Error("A document head is required for the bundled font");let c=[...m.querySelectorAll("style[data-sl-ui-font]")].find(R=>R.dataset.slUiFont===A);c||(c=q.createElement("style"),c.dataset.slUiFont=A,c.dataset.slUiFontUsers="0",c.textContent=`@font-face{font-family:'Instrument Sans';src:url(${JSON.stringify(A)}) format('woff2');font-weight:400 700;font-style:normal;font-display:swap}`,m.append(c)),c.dataset.slUiFontUsers=String(Number(c.dataset.slUiFontUsers)+1);let S=!1;return()=>{if(S)return;S=!0;const R=Number(c.dataset.slUiFontUsers)-1;R<=0?c.remove():c.dataset.slUiFontUsers=String(R)}}const ne={download:q=>{const A=Q,m=(E,s=[])=>J(K.download[E][q()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(t,e)=>String(s[e])),c="download",S=`<button class="sl-download" id="download-button" type="button" aria-label="Download file" data-download-state="idle" disabled>
          <span class="sl-download__surface" aria-hidden="true">
            <span class="sl-download__wash"></span>
            <span class="sl-download__icon">
              <svg viewBox="0 0 24 24" fill="none" focusable="false">
                <path class="sl-download__arrow" d="M12 3.5v10m-3.5-3.5 3.5 3.5 3.5-3.5"/>
                <g class="sl-download__tray">
                  <path class="sl-download__tray-left" d="M4.5 20.5H9"/>
                  <path class="sl-download__tray-right" d="M9 20.5H19.5"/>
                  <path class="sl-download__rim-left" d="M4.5 16.5v4"/>
                  <path class="sl-download__rim-right" d="M19.5 20.5v-4"/>
                </g>
              </svg>
            </span>
            <span class="sl-download__label">Download</span>
          </span>
        </button>
  <p class="download-feedback" role="status" aria-live="polite" aria-atomic="true"></p>`,R=m(0,[]);function B(){return(()=>{const E=new WeakMap;function s(t,{getFile:e,handoff:l,feedback:i,messages:u={},filename:T="download.txt",idleMessage:C="Choose Download to get the file."}={}){if(E.has(t))return E.get(t);if(t?.tagName!=="BUTTON")throw new TypeError("A Download button is required.");if(typeof e!="function")throw new TypeError("Download needs a getFile callback.");if(l!==void 0&&typeof l!="function")throw new TypeError("handoff must be a function.");const f=t.querySelector(".sl-download__label"),a=t.querySelector(".sl-download__arrow"),d=t.querySelector(".sl-download__tray");if(!f||!a||!d)throw new TypeError("The Download button needs its label, arrow, and tray.");const p=matchMedia("(prefers-reduced-motion: reduce)");let b="idle",h=0,g=0,y=!1,n,_,k,D,O="Download";function M(v){b=v,t.dataset.downloadState=v,t.setAttribute("aria-busy",String(v==="pending")),v==="pending"?t.setAttribute("aria-disabled","true"):t.removeAttribute("aria-disabled")}function L(v=O){g++,_?.cancel(),_=null,f.textContent=O=v,f.style.removeProperty("opacity")}async function U(v){if(v===O)return;const o=_?getComputedStyle(f).opacity:1,w=++g;if(O=v,_?.cancel(),p.matches||!f.animate){L();return}try{if(_=f.animate([{opacity:o},{opacity:0}],{duration:160,easing:"ease",fill:"forwards"}),await _.finished,w!==g||y)return;f.style.opacity="0",_.cancel(),f.textContent=v,_=f.animate([{opacity:0},{opacity:1}],{duration:280,easing:"ease",fill:"forwards"}),await _.finished,w===g&&!y&&L()}catch(r){r.name!=="AbortError"&&w===g&&L()}}function z(v,o=!1){t.toggleAttribute("data-download-static",o),t.dataset.downloadIcon=v}function P(){clearTimeout(k),clearTimeout(D)}function H(v,o){const w=URL.createObjectURL(v),r=t.ownerDocument.createElement("a");r.href=w,r.download=o,r.hidden=!0;try{t.ownerDocument.body.append(r),r.click()}finally{r.remove(),setTimeout(()=>URL.revokeObjectURL(w),1e3)}}async function W(){if(y||t.disabled||b==="pending"||t.getAttribute("aria-disabled")==="true")return!1;const v=++h,o=performance.now();n=new AbortController,P(),M("pending"),U("Download"),z("pending"),i&&(i.textContent=u?.pending??"Preparing file\u2026");try{const w=await e({signal:n.signal});if(y||v!==h)return!1;const r=w instanceof Blob?w:w?.blob,x=w instanceof Blob?T:w?.filename||T;if(l){if(await l(w,{signal:n.signal,filename:String(x)}),y||v!==h)return!1}else{if(!(r instanceof Blob))throw new TypeError("getFile must return a Blob or { blob, filename }.");if(H(r,String(x)),y||v!==h)return!0}return n=null,M("ready"),i&&(i.textContent=u?.complete??"Download started."),k=setTimeout(()=>{v!==h||y||(z("ready"),U("Complete"))},p.matches?0:Math.max(0,380-(performance.now()-o))),D=setTimeout(()=>{v!==h||y||(M("idle"),z("idle"),U("Download"))},2200),t.dispatchEvent(new CustomEvent(l?"downloadhandoff":"downloadstart",{bubbles:!0,detail:{filename:String(x)}})),!0}catch(w){return y||v!==h||(n=null,M("error"),z("idle"),U("Try again"),i&&(i.textContent=u?.error??"The download could not start. Try again."),t.dispatchEvent(new CustomEvent("downloaderror",{bubbles:!0,detail:{error:w}}))),!1}}function Y(){W()}function j(){p.matches&&(clearTimeout(k),z(b==="ready"?"ready":b==="pending"?"pending":"idle"),L(b==="ready"?"Complete":b==="error"?"Try again":"Download"))}function N(){y||(h++,n?.abort(),n=null,P(),z("idle",!0),L("Download"),M("idle"),i&&(i.textContent=C))}N(),t.disabled=!1,t.addEventListener("click",Y),p.addEventListener("change",j);const I={start:W,reset:N,get state(){return b},destroy(){y||(N(),y=!0,t.disabled=!0,t.removeEventListener("click",Y),p.removeEventListener("change",j),E.delete(t))}};return E.set(t,I),I}return{mount:s}})()}function F(E,s={},{preview:t=!1}={}){if(!E||typeof E.attachShadow!="function")throw new TypeError("A DOM host is required");const e=E.shadowRoot||E.attachShadow({mode:"open"});e.innerHTML=S;const l=E.ownerDocument.createElement("style"),i=G;l.textContent=R.replaceAll("./instrument-sans-variable.woff2",i)+m(1,[]),e.prepend(l);const u=e.querySelector(".sl-download");if(!u)throw e.replaceChildren(),new Error("Missing component root");const T=A(E.ownerDocument,i);let C,f=!1;try{const a=B(),d={};if(c==="upload"&&(d.input=e.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(c)&&(d.feedback=e.querySelector("."+c+"-feedback")),t&&typeof a.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(C=(t?a.mountPreview:a.mount)(u,{...d,...s}),typeof C?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(a){throw T(),e.replaceChildren(),a}return new Proxy(C,{get(a,d){if(d==="destroy")return()=>{if(!f){f=!0;try{a.destroy()}finally{T(),e.replaceChildren()}}};const p=Reflect.get(a,d,a);return typeof p=="function"?p.bind(a):p}})}return{mountInto:F,variant:c}},"download-text":q=>{const A=Q,m=(s,t=[])=>J(K["download-text"][s][q()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(e,l)=>String(t[l])),c="download",S=`<button class="sl-download sl-variant-text" id="download-button" type="button" aria-label="Download file" data-download-state="idle" disabled>
          <span class="sl-download__surface" aria-hidden="true">
            <span class="sl-download__wash"></span>
            <span class="sl-download__icon">
              <svg viewBox="0 0 24 24" fill="none" focusable="false">
                <path class="sl-download__arrow" d="M12 3.5v10m-3.5-3.5 3.5 3.5 3.5-3.5"/>
                <g class="sl-download__tray">
                  <path class="sl-download__tray-left" d="M4.5 20.5H9"/>
                  <path class="sl-download__tray-right" d="M9 20.5H19.5"/>
                  <path class="sl-download__rim-left" d="M4.5 16.5v4"/>
                  <path class="sl-download__rim-right" d="M19.5 20.5v-4"/>
                </g>
              </svg>
            </span>
            <span class="sl-download__label">Download</span>
          </span>
        </button>
  <p class="download-feedback" role="status" aria-live="polite" aria-atomic="true"></p>`,R=m(0,[]);function B(){return(()=>{const s=new WeakMap;function t(e,{getFile:l,handoff:i,feedback:u,messages:T={},filename:C="download.txt",idleMessage:f="Choose Download to get the file."}={}){if(s.has(e))return s.get(e);if(e?.tagName!=="BUTTON")throw new TypeError("A Download button is required.");if(typeof l!="function")throw new TypeError("Download needs a getFile callback.");if(i!==void 0&&typeof i!="function")throw new TypeError("handoff must be a function.");const a=e.querySelector(".sl-download__label"),d=e.querySelector(".sl-download__arrow"),p=e.querySelector(".sl-download__tray");if(!a||!d||!p)throw new TypeError("The Download button needs its label, arrow, and tray.");const b=matchMedia("(prefers-reduced-motion: reduce)");let h="idle",g=0,y=0,n=!1,_,k,D,O,M="Download";function L(o){h=o,e.dataset.downloadState=o,e.setAttribute("aria-busy",String(o==="pending")),o==="pending"?e.setAttribute("aria-disabled","true"):e.removeAttribute("aria-disabled")}function U(o=M){y++,k?.cancel(),k=null,a.textContent=M=o,a.style.removeProperty("opacity")}async function z(o){if(o===M)return;const w=k?getComputedStyle(a).opacity:1,r=++y;if(M=o,k?.cancel(),b.matches||!a.animate){U();return}try{if(k=a.animate([{opacity:w},{opacity:0}],{duration:160,easing:"ease",fill:"forwards"}),await k.finished,r!==y||n)return;a.style.opacity="0",k.cancel(),a.textContent=o,k=a.animate([{opacity:0},{opacity:1}],{duration:280,easing:"ease",fill:"forwards"}),await k.finished,r===y&&!n&&U()}catch(x){x.name!=="AbortError"&&r===y&&U()}}function P(o,w=!1){e.toggleAttribute("data-download-static",w),e.dataset.downloadIcon=o}function H(){clearTimeout(D),clearTimeout(O)}function W(o,w){const r=URL.createObjectURL(o),x=e.ownerDocument.createElement("a");x.href=r,x.download=w,x.hidden=!0;try{e.ownerDocument.body.append(x),x.click()}finally{x.remove(),setTimeout(()=>URL.revokeObjectURL(r),1e3)}}async function Y(){if(n||e.disabled||h==="pending"||e.getAttribute("aria-disabled")==="true")return!1;const o=++g,w=performance.now();_=new AbortController,H(),L("pending"),z("Download"),P("pending"),u&&(u.textContent=T?.pending??"Preparing file\u2026");try{const r=await l({signal:_.signal});if(n||o!==g)return!1;const x=r instanceof Blob?r:r?.blob,V=r instanceof Blob?C:r?.filename||C;if(i){if(await i(r,{signal:_.signal,filename:String(V)}),n||o!==g)return!1}else{if(!(x instanceof Blob))throw new TypeError("getFile must return a Blob or { blob, filename }.");if(W(x,String(V)),n||o!==g)return!0}return _=null,L("ready"),u&&(u.textContent=T?.complete??"Download started."),D=setTimeout(()=>{o!==g||n||(P("ready"),z("Complete"))},b.matches?0:Math.max(0,380-(performance.now()-w))),O=setTimeout(()=>{o!==g||n||(L("idle"),P("idle"),z("Download"))},2200),e.dispatchEvent(new CustomEvent(i?"downloadhandoff":"downloadstart",{bubbles:!0,detail:{filename:String(V)}})),!0}catch(r){return n||o!==g||(_=null,L("error"),P("idle"),z("Try again"),u&&(u.textContent=T?.error??"The download could not start. Try again."),e.dispatchEvent(new CustomEvent("downloaderror",{bubbles:!0,detail:{error:r}}))),!1}}function j(){Y()}function N(){b.matches&&(clearTimeout(D),P(h==="ready"?"ready":h==="pending"?"pending":"idle"),U(h==="ready"?"Complete":h==="error"?"Try again":"Download"))}function I(){n||(g++,_?.abort(),_=null,H(),P("idle",!0),U("Download"),L("idle"),u&&(u.textContent=f))}I(),e.disabled=!1,e.addEventListener("click",j),b.addEventListener("change",N);const v={start:Y,reset:I,get state(){return h},destroy(){n||(I(),n=!0,e.disabled=!0,e.removeEventListener("click",j),b.removeEventListener("change",N),s.delete(e))}};return s.set(e,v),v}return{mount:t}})()}function F(s,t={},{preview:e=!1}={}){if(!s||typeof s.attachShadow!="function")throw new TypeError("A DOM host is required");const l=s.shadowRoot||s.attachShadow({mode:"open"});l.innerHTML=S;const i=s.ownerDocument.createElement("style"),u=G;i.textContent=R.replaceAll("./instrument-sans-variable.woff2",u)+m(1,[]),l.prepend(i);const T=l.querySelector(".sl-download");if(!T)throw l.replaceChildren(),new Error("Missing component root");const C=A(s.ownerDocument,u);let f,a=!1;try{const d=B(),p={};if(c==="upload"&&(p.input=l.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(c)&&(p.feedback=l.querySelector("."+c+"-feedback")),e&&typeof d.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(f=(e?d.mountPreview:d.mount)(T,{...p,...t}),typeof f?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(d){throw C(),l.replaceChildren(),d}return new Proxy(f,{get(d,p){if(p==="destroy")return()=>{if(!a){a=!0;try{d.destroy()}finally{C(),l.replaceChildren()}}};const b=Reflect.get(d,p,d);return typeof b=="function"?b.bind(d):b}})}return{mountInto:F,variant:"download-text"}},"download-icon":q=>{const A=Q,m=(s,t=[])=>J(K["download-icon"][s][q()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(e,l)=>String(t[l])),c="download",S=`<button class="sl-download sl-variant-icon" id="download-button" type="button" aria-label="Download file" data-download-state="idle" disabled>
          <span class="sl-download__surface" aria-hidden="true">
            <span class="sl-download__wash"></span>
            <span class="sl-download__icon">
              <svg viewBox="0 0 24 24" fill="none" focusable="false">
                <path class="sl-download__arrow" d="M12 3.5v10m-3.5-3.5 3.5 3.5 3.5-3.5"/>
                <g class="sl-download__tray">
                  <path class="sl-download__tray-left" d="M4.5 20.5H9"/>
                  <path class="sl-download__tray-right" d="M9 20.5H19.5"/>
                  <path class="sl-download__rim-left" d="M4.5 16.5v4"/>
                  <path class="sl-download__rim-right" d="M19.5 20.5v-4"/>
                </g>
              </svg>
            </span>
            <span class="sl-download__label">Download</span>
          </span>
        </button>
  <p class="download-feedback" role="status" aria-live="polite" aria-atomic="true"></p>`,R=m(0,[]);function B(){return(()=>{const s=new WeakMap;function t(e,{getFile:l,handoff:i,feedback:u,messages:T={},filename:C="download.txt",idleMessage:f="Choose Download to get the file."}={}){if(s.has(e))return s.get(e);if(e?.tagName!=="BUTTON")throw new TypeError("A Download button is required.");if(typeof l!="function")throw new TypeError("Download needs a getFile callback.");if(i!==void 0&&typeof i!="function")throw new TypeError("handoff must be a function.");const a=e.querySelector(".sl-download__label"),d=e.querySelector(".sl-download__arrow"),p=e.querySelector(".sl-download__tray");if(!a||!d||!p)throw new TypeError("The Download button needs its label, arrow, and tray.");const b=matchMedia("(prefers-reduced-motion: reduce)");let h="idle",g=0,y=0,n=!1,_,k,D,O,M="Download";function L(o){h=o,e.dataset.downloadState=o,e.setAttribute("aria-busy",String(o==="pending")),o==="pending"?e.setAttribute("aria-disabled","true"):e.removeAttribute("aria-disabled")}function U(o=M){y++,k?.cancel(),k=null,a.textContent=M=o,a.style.removeProperty("opacity")}async function z(o){if(o===M)return;const w=k?getComputedStyle(a).opacity:1,r=++y;if(M=o,k?.cancel(),b.matches||!a.animate){U();return}try{if(k=a.animate([{opacity:w},{opacity:0}],{duration:160,easing:"ease",fill:"forwards"}),await k.finished,r!==y||n)return;a.style.opacity="0",k.cancel(),a.textContent=o,k=a.animate([{opacity:0},{opacity:1}],{duration:280,easing:"ease",fill:"forwards"}),await k.finished,r===y&&!n&&U()}catch(x){x.name!=="AbortError"&&r===y&&U()}}function P(o,w=!1){e.toggleAttribute("data-download-static",w),e.dataset.downloadIcon=o}function H(){clearTimeout(D),clearTimeout(O)}function W(o,w){const r=URL.createObjectURL(o),x=e.ownerDocument.createElement("a");x.href=r,x.download=w,x.hidden=!0;try{e.ownerDocument.body.append(x),x.click()}finally{x.remove(),setTimeout(()=>URL.revokeObjectURL(r),1e3)}}async function Y(){if(n||e.disabled||h==="pending"||e.getAttribute("aria-disabled")==="true")return!1;const o=++g,w=performance.now();_=new AbortController,H(),L("pending"),z("Download"),P("pending"),u&&(u.textContent=T?.pending??"Preparing file\u2026");try{const r=await l({signal:_.signal});if(n||o!==g)return!1;const x=r instanceof Blob?r:r?.blob,V=r instanceof Blob?C:r?.filename||C;if(i){if(await i(r,{signal:_.signal,filename:String(V)}),n||o!==g)return!1}else{if(!(x instanceof Blob))throw new TypeError("getFile must return a Blob or { blob, filename }.");if(W(x,String(V)),n||o!==g)return!0}return _=null,L("ready"),u&&(u.textContent=T?.complete??"Download started."),D=setTimeout(()=>{o!==g||n||(P("ready"),z("Complete"))},b.matches?0:Math.max(0,380-(performance.now()-w))),O=setTimeout(()=>{o!==g||n||(L("idle"),P("idle"),z("Download"))},2200),e.dispatchEvent(new CustomEvent(i?"downloadhandoff":"downloadstart",{bubbles:!0,detail:{filename:String(V)}})),!0}catch(r){return n||o!==g||(_=null,L("error"),P("idle"),z("Try again"),u&&(u.textContent=T?.error??"The download could not start. Try again."),e.dispatchEvent(new CustomEvent("downloaderror",{bubbles:!0,detail:{error:r}}))),!1}}function j(){Y()}function N(){b.matches&&(clearTimeout(D),P(h==="ready"?"ready":h==="pending"?"pending":"idle"),U(h==="ready"?"Complete":h==="error"?"Try again":"Download"))}function I(){n||(g++,_?.abort(),_=null,H(),P("idle",!0),U("Download"),L("idle"),u&&(u.textContent=f))}I(),e.disabled=!1,e.addEventListener("click",j),b.addEventListener("change",N);const v={start:Y,reset:I,get state(){return h},destroy(){n||(I(),n=!0,e.disabled=!0,e.removeEventListener("click",j),b.removeEventListener("change",N),s.delete(e))}};return s.set(e,v),v}return{mount:t}})()}function F(s,t={},{preview:e=!1}={}){if(!s||typeof s.attachShadow!="function")throw new TypeError("A DOM host is required");const l=s.shadowRoot||s.attachShadow({mode:"open"});l.innerHTML=S;const i=s.ownerDocument.createElement("style"),u=G;i.textContent=R.replaceAll("./instrument-sans-variable.woff2",u)+m(1,[]),l.prepend(i);const T=l.querySelector(".sl-download");if(!T)throw l.replaceChildren(),new Error("Missing component root");const C=A(s.ownerDocument,u);let f,a=!1;try{const d=B(),p={};if(c==="upload"&&(p.input=l.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(c)&&(p.feedback=l.querySelector("."+c+"-feedback")),e&&typeof d.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(f=(e?d.mountPreview:d.mount)(T,{...p,...t}),typeof f?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(d){throw C(),l.replaceChildren(),d}return new Proxy(f,{get(d,p){if(p==="destroy")return()=>{if(!a){a=!0;try{d.destroy()}finally{C(),l.replaceChildren()}}};const b=Reflect.get(d,p,d);return typeof b=="function"?b.bind(d):b}})}return{mountInto:F,variant:"download-icon"}}};function de(q,A,m){const c=K[A];if(!c)return;const S=[q.shadowRoot].filter(Boolean);for(let R=0;R<S.length;R++){const B=S[R];for(const F of B.querySelectorAll("style")){let E=F.textContent;for(const s of c){const t=J(s[m]);for(const e of["white","black","blue"]){const l=J(s[e]);if(l!==t&&E.includes(l)){E=E.replaceAll(l,t);break}}}E!==F.textContent&&(F.textContent=E)}for(const F of B.querySelectorAll("*"))F.shadowRoot&&S.push(F.shadowRoot)}}/*! Bundled Instrument Sans font license (unchanged):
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
