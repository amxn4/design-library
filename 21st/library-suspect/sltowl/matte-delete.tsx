"use client";import{jsx as V,jsxs as ne}from"react/jsx-runtime";import{forwardRef as K,useEffect as Q,useImperativeHandle as X,useLayoutEffect as W,useRef as I,useState as $}from"react";const Z=K(function({palette:_="white",presentation:p="delete",initialOptions:c={},callbacks:v={},preview:A=!1,resetKey:R=0,onReady:D,onError:y,className:i,style:h,...n},e){const w=Object.hasOwn(G,p)?p:"delete",u=I("white"),a=I("white");W(()=>{const k=["white","black","blue"].includes(_)?_:"white";u.current=k,m.current&&a.current!==k&&(te(m.current,w,k),a.current=k)},[_,w]);const m=I(null),o=I(null),t=I({callbacks:v,onReady:D,onError:y}),l=I(c),[s,f]=$(0),[d,E]=$("pending");W(()=>{t.current={callbacks:v,onReady:D,onError:y},l.current=c});const T=Object.keys(v).sort().join("\0");return X(e,()=>({reset(){typeof o.current?.reset=="function"?o.current.reset():f(k=>k+1)},cancel(){o.current?.cancel?.()},get state(){const k=o.current?.state;return k===void 0?void 0:structuredClone(k)},get controller(){return o.current}}),[]),Q(()=>{let k=!0;E("pending");const C=T?T.split("\0"):[],L=Object.fromEntries(C.map(x=>[x,(...M)=>{const N=t.current.callbacks[x];if(typeof N!="function")throw new TypeError(`Missing callback: ${x}`);return N(...M)}]));try{const{mountInto:x}=G[w](()=>u.current),M=x(m.current,{...l.current,...L},{preview:A});o.current=M,a.current=u.current,E("ready"),t.current.onReady?.(M)}catch(x){k&&(E("error"),t.current.onError?.(x))}return()=>{k=!1;const x=o.current;o.current=null,x?.destroy()}},[T,A,R,s,w]),ne("div",{...n,className:i,style:h,"data-sl-react":w,"aria-busy":d==="pending",children:[V("div",{ref:m}),d==="pending"&&V("span",{role:"status",children:"Loading component\u2026"}),d==="error"&&V("span",{role:"alert",children:"Component could not start. Check its required callbacks."})]})});var re=Z;const B="https://cdn.21st.dev/assets/mirror/aa/aa72922aafcc0dc18f36ec1d805b0212057dabe8b9d5b8b57f67035aea1b826d.woff2",ee={delete:[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-delete { --delete-unit: 1px; --delete-ink: rgb(248 249 251 / 1); --delete-hover: rgb(245 246 248 / 1); --delete-active: rgb(241 242 244 / 1); --delete-text: rgb(51 63 77 / 1); --delete-focus: rgb(234 235 237 / 1); --delete-ease: cubic-bezier(.4, 0, .2, 1); box-sizing: border-box; display: block; position: relative; flex: 0 0 auto; width: calc(248 * var(--delete-unit)); height: calc(52 * var(--delete-unit)); padding: 0px; border: 0px; border-radius: calc(13 * var(--delete-unit)); appearance: none; background: transparent; color: var(--delete-text); font: 550 calc(19 * var(--delete-unit))/1.1 'Instrument Sans', sans-serif; letter-spacing: -0.02em; text-align: center; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-tap-highlight-color: transparent; }
.sl-delete *, .sl-delete ::before, .sl-delete ::after { box-sizing: border-box; }
.sl-delete:disabled { opacity: 0.5; cursor: not-allowed; }
.sl-delete[aria-disabled="true"] { cursor: default; }
.sl-delete[data-state="pending"] { cursor: progress; }
.sl-delete:focus-visible { outline: 2px solid var(--delete-focus); outline-offset: 6px; }
.sl-delete .sl-delete__surface { --delete-face: var(--delete-ink); position: absolute; inset: 0px; display: grid; place-items: center; overflow: hidden; border-radius: inherit; background: var(--delete-face); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; transition: transform 350ms cubic-bezier(0.22, 1, 0.36, 1), background-color 350ms, box-shadow 350ms; }
.sl-delete:is([data-state="pending"], [data-state="deleted"]) .sl-delete__surface { --delete-face: var(--delete-active); }
@media (hover: hover) and (forced-colors: none) {
  .sl-delete:not(:disabled):not([aria-disabled="true"]):hover .sl-delete__surface { transform: translateY(-2px); box-shadow: rgba(255, 255, 255, 0.09) 0px 1px inset, rgba(0, 0, 0, 0.28) 0px 6px 12px -8px; }
  .sl-delete:not(:disabled):not([aria-disabled="true"]):hover .sl-delete__surface { --delete-face: var(--delete-hover); }
}
.sl-delete:not(:disabled):not([aria-disabled="true"]):active .sl-delete__surface { transform: translateY(1px) scale(0.98); transition-duration: 120ms; }
.sl-delete .sl-delete__label { position: absolute; inset: 0 calc(56 * var(--delete-unit)); display: grid; place-items: center; white-space: nowrap; text-align: center; }
.sl-delete .sl-delete__icon { position: absolute; left: calc(18 * var(--delete-unit)); top: 50%; width: calc(24 * var(--delete-unit)); height: calc(24 * var(--delete-unit)); transform: translateY(-50%); }
.sl-delete .sl-delete__trash { display: block; width: 100%; height: 100%; overflow: visible; fill: none; stroke: currentcolor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.sl-delete .sl-delete__lid { transform-box: view-box; transform-origin: 75% 25%; }
.sl-delete[data-delete-motion] .sl-delete__lid { animation: sl-delete-lid-cycle 620ms var(--delete-ease); }
.sl-delete:disabled .sl-delete__lid { animation: auto ease 0s 1 normal none running none !important; }
@keyframes sl-delete-lid-cycle { 
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  42% { transform: translateY(-1px) rotate(18deg); }
}
@media (prefers-reduced-motion: reduce) {
  .sl-delete *, .sl-delete ::before, .sl-delete ::after { transition: none !important; animation: auto ease 0s 1 normal none running none !important; }
  .sl-delete .sl-delete__surface, .sl-delete .sl-delete__lid { transform: none !important; }
  .sl-delete:active .sl-delete__surface { opacity: 0.9; }
}
@media (forced-colors: active) {
  .sl-delete .sl-delete__surface { --delete-face: ButtonFace; forced-color-adjust: none; border: 1px solid buttontext; background: var(--delete-face); color: buttontext; box-shadow: none; }
  .sl-delete:is([data-state="pending"], [data-state="deleted"]) .sl-delete__surface { --delete-face: Highlight; color: highlighttext; border-color: highlight; }
  .sl-delete:focus-visible { outline-color: highlight; }
}
.delete-feedback { margin: 0px; color: rgb(84, 84, 84); font-size: 12px; line-height: 1.5; text-align: center; }

@media(forced-colors:none){.sl-delete__surface{outline:1px solid #b9c5d3;outline-offset:-1px}}
`,black:[222,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,29,-2,1,"3",1,-2,"57 ",1,"3",1,-4,27,-3,"70",1,-1,"7",1,-1,1,-3,"80",26,"2",1,-1,"5",1,-2,"255",1,-2,"255",27,-3,"97",1,-3,"101",1,-2,"10",3884,-96],blue:[222,-2,1,"5",1,-3,"116",1,-2,1,"54",27,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,28,-2,"80 ",1,"11",1,-1,"1",1,-1,"9",1,-4,25,"2",1,-1,"5",1,-2,"255",1,-2,"255",27,-6,"7",2,-3,"106",1,"144 ",3911,"button-kit .bk-button--cancel .bk-label:i",1,"(.bk-",1,"abel",1,"i",1,"l",1,",.bk-",1,"ab",1,`l-cancelled){color:#34404e}
.check-day inpu`,1,":ch",1,-2,"cked + ",1,-1,"pan,.sl-slide",1,-1," .dist",1,"n",2,-1,"-bubble,.sl-slider .speed-value,.fb-dem",1," .fb-b",2,-1,"ton--qu",1,`et{color:#34404e}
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
`]}],"delete-text":[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-delete { --delete-unit: 1px; --delete-ink: rgb(248 249 251 / 1); --delete-hover: rgb(245 246 248 / 1); --delete-active: rgb(241 242 244 / 1); --delete-text: rgb(51 63 77 / 1); --delete-focus: rgb(234 235 237 / 1); --delete-ease: cubic-bezier(.4, 0, .2, 1); box-sizing: border-box; display: block; position: relative; flex: 0 0 auto; width: calc(248 * var(--delete-unit)); height: calc(52 * var(--delete-unit)); padding: 0px; border: 0px; border-radius: calc(13 * var(--delete-unit)); appearance: none; background: transparent; color: var(--delete-text); font: 550 calc(19 * var(--delete-unit))/1.1 'Instrument Sans', sans-serif; letter-spacing: -0.02em; text-align: center; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-tap-highlight-color: transparent; }
.sl-delete *, .sl-delete ::before, .sl-delete ::after { box-sizing: border-box; }
.sl-delete:disabled { opacity: 0.5; cursor: not-allowed; }
.sl-delete[aria-disabled="true"] { cursor: default; }
.sl-delete[data-state="pending"] { cursor: progress; }
.sl-delete:focus-visible { outline: 2px solid var(--delete-focus); outline-offset: 6px; }
.sl-delete .sl-delete__surface { --delete-face: var(--delete-ink); position: absolute; inset: 0px; display: grid; place-items: center; overflow: hidden; border-radius: inherit; background: var(--delete-face); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; transition: transform 350ms cubic-bezier(0.22, 1, 0.36, 1), background-color 350ms, box-shadow 350ms; }
.sl-delete:is([data-state="pending"], [data-state="deleted"]) .sl-delete__surface { --delete-face: var(--delete-active); }
@media (hover: hover) and (forced-colors: none) {
  .sl-delete:not(:disabled):not([aria-disabled="true"]):hover .sl-delete__surface { transform: translateY(-2px); box-shadow: rgba(255, 255, 255, 0.09) 0px 1px inset, rgba(0, 0, 0, 0.28) 0px 6px 12px -8px; }
  .sl-delete:not(:disabled):not([aria-disabled="true"]):hover .sl-delete__surface { --delete-face: var(--delete-hover); }
}
.sl-delete:not(:disabled):not([aria-disabled="true"]):active .sl-delete__surface { transform: translateY(1px) scale(0.98); transition-duration: 120ms; }
.sl-delete .sl-delete__label { position: absolute; inset: 0 calc(56 * var(--delete-unit)); display: grid; place-items: center; white-space: nowrap; text-align: center; }
.sl-delete .sl-delete__icon { position: absolute; left: calc(18 * var(--delete-unit)); top: 50%; width: calc(24 * var(--delete-unit)); height: calc(24 * var(--delete-unit)); transform: translateY(-50%); }
.sl-delete .sl-delete__trash { display: block; width: 100%; height: 100%; overflow: visible; fill: none; stroke: currentcolor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.sl-delete .sl-delete__lid { transform-box: view-box; transform-origin: 75% 25%; }
.sl-delete[data-delete-motion] .sl-delete__lid { animation: sl-delete-lid-cycle 620ms var(--delete-ease); }
.sl-delete:disabled .sl-delete__lid { animation: auto ease 0s 1 normal none running none !important; }
@keyframes sl-delete-lid-cycle { 
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  42% { transform: translateY(-1px) rotate(18deg); }
}
@media (prefers-reduced-motion: reduce) {
  .sl-delete *, .sl-delete ::before, .sl-delete ::after { transition: none !important; animation: auto ease 0s 1 normal none running none !important; }
  .sl-delete .sl-delete__surface, .sl-delete .sl-delete__lid { transform: none !important; }
  .sl-delete:active .sl-delete__surface { opacity: 0.9; }
}
@media (forced-colors: active) {
  .sl-delete .sl-delete__surface { --delete-face: ButtonFace; forced-color-adjust: none; border: 1px solid buttontext; background: var(--delete-face); color: buttontext; box-shadow: none; }
  .sl-delete:is([data-state="pending"], [data-state="deleted"]) .sl-delete__surface { --delete-face: Highlight; color: highlighttext; border-color: highlight; }
  .sl-delete:focus-visible { outline-color: highlight; }
}
.delete-feedback { margin: 0px; color: rgb(84, 84, 84); font-size: 12px; line-height: 1.5; text-align: center; }
.sl-delete.sl-variant-text .sl-delete__icon { display: none; }
.sl-delete.sl-variant-text .sl-delete__label { inset-inline: 0px; }

@media(forced-colors:none){.sl-delete__surface{outline:1px solid #b9c5d3;outline-offset:-1px}}
`,black:[222,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,29,-2,1,"3",1,-2,"57 ",1,"3",1,-4,27,-3,"70",1,-1,"7",1,-1,1,-3,"80",26,"2",1,-1,"5",1,-2,"255",1,-2,"255",27,-3,"97",1,-3,"101",1,-2,"10",4015,-96],blue:[222,-2,1,"5",1,-3,"116",1,-2,1,"54",27,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,28,-2,"80 ",1,"11",1,-1,"1",1,-1,"9",1,-4,25,"2",1,-1,"5",1,-2,"255",1,-2,"255",27,-6,"7",2,-3,"106",1,"144 ",4042,"button-kit .bk-button--cancel .bk-label:i",1,"(.bk-",1,"abel",1,"i",1,"l",1,",.bk-",1,"ab",1,`l-cancelled){color:#34404e}
.check-day inpu`,1,":ch",1,-2,"cked + ",1,-1,"pan,.sl-slide",1,-1," .dist",1,"n",2,-1,"-bubble,.sl-slider .speed-value,.fb-dem",1," .fb-b",2,-1,"ton--qu",1,`et{color:#34404e}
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
`]}],"delete-icon":[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-delete { --delete-unit: 1px; --delete-ink: rgb(248 249 251 / 1); --delete-hover: rgb(245 246 248 / 1); --delete-active: rgb(241 242 244 / 1); --delete-text: rgb(51 63 77 / 1); --delete-focus: rgb(234 235 237 / 1); --delete-ease: cubic-bezier(.4, 0, .2, 1); box-sizing: border-box; display: block; position: relative; flex: 0 0 auto; width: calc(248 * var(--delete-unit)); height: calc(52 * var(--delete-unit)); padding: 0px; border: 0px; border-radius: calc(13 * var(--delete-unit)); appearance: none; background: transparent; color: var(--delete-text); font: 550 calc(19 * var(--delete-unit))/1.1 'Instrument Sans', sans-serif; letter-spacing: -0.02em; text-align: center; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-tap-highlight-color: transparent; }
.sl-delete *, .sl-delete ::before, .sl-delete ::after { box-sizing: border-box; }
.sl-delete:disabled { opacity: 0.5; cursor: not-allowed; }
.sl-delete[aria-disabled="true"] { cursor: default; }
.sl-delete[data-state="pending"] { cursor: progress; }
.sl-delete:focus-visible { outline: 2px solid var(--delete-focus); outline-offset: 6px; }
.sl-delete .sl-delete__surface { --delete-face: var(--delete-ink); position: absolute; inset: 0px; display: grid; place-items: center; overflow: hidden; border-radius: inherit; background: var(--delete-face); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; transition: transform 350ms cubic-bezier(0.22, 1, 0.36, 1), background-color 350ms, box-shadow 350ms; }
.sl-delete:is([data-state="pending"], [data-state="deleted"]) .sl-delete__surface { --delete-face: var(--delete-active); }
@media (hover: hover) and (forced-colors: none) {
  .sl-delete:not(:disabled):not([aria-disabled="true"]):hover .sl-delete__surface { transform: translateY(-2px); box-shadow: rgba(255, 255, 255, 0.09) 0px 1px inset, rgba(0, 0, 0, 0.28) 0px 6px 12px -8px; }
  .sl-delete:not(:disabled):not([aria-disabled="true"]):hover .sl-delete__surface { --delete-face: var(--delete-hover); }
}
.sl-delete:not(:disabled):not([aria-disabled="true"]):active .sl-delete__surface { transform: translateY(1px) scale(0.98); transition-duration: 120ms; }
.sl-delete .sl-delete__label { position: absolute; inset: 0 calc(56 * var(--delete-unit)); display: grid; place-items: center; white-space: nowrap; text-align: center; }
.sl-delete .sl-delete__icon { position: absolute; left: calc(18 * var(--delete-unit)); top: 50%; width: calc(24 * var(--delete-unit)); height: calc(24 * var(--delete-unit)); transform: translateY(-50%); }
.sl-delete .sl-delete__trash { display: block; width: 100%; height: 100%; overflow: visible; fill: none; stroke: currentcolor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.sl-delete .sl-delete__lid { transform-box: view-box; transform-origin: 75% 25%; }
.sl-delete[data-delete-motion] .sl-delete__lid { animation: sl-delete-lid-cycle 620ms var(--delete-ease); }
.sl-delete:disabled .sl-delete__lid { animation: auto ease 0s 1 normal none running none !important; }
@keyframes sl-delete-lid-cycle { 
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  42% { transform: translateY(-1px) rotate(18deg); }
}
@media (prefers-reduced-motion: reduce) {
  .sl-delete *, .sl-delete ::before, .sl-delete ::after { transition: none !important; animation: auto ease 0s 1 normal none running none !important; }
  .sl-delete .sl-delete__surface, .sl-delete .sl-delete__lid { transform: none !important; }
  .sl-delete:active .sl-delete__surface { opacity: 0.9; }
}
@media (forced-colors: active) {
  .sl-delete .sl-delete__surface { --delete-face: ButtonFace; forced-color-adjust: none; border: 1px solid buttontext; background: var(--delete-face); color: buttontext; box-shadow: none; }
  .sl-delete:is([data-state="pending"], [data-state="deleted"]) .sl-delete__surface { --delete-face: Highlight; color: highlighttext; border-color: highlight; }
  .sl-delete:focus-visible { outline-color: highlight; }
}
.delete-feedback { margin: 0px; color: rgb(84, 84, 84); font-size: 12px; line-height: 1.5; text-align: center; }
.sl-delete.sl-variant-icon { width: calc(52 * var(--delete-unit)); height: calc(52 * var(--delete-unit)); }
.sl-delete.sl-variant-icon .sl-delete__icon { left: 50%; transform: translate(-50%, -50%); }
.sl-delete.sl-variant-icon .sl-delete__label { position: absolute; inset: auto; width: 1px; height: 1px; padding: 0px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.sl-delete.sl-variant-icon .sl-delete__surface, .sl-delete.sl-variant-icon:not(:disabled):not([aria-disabled="true"]):is(:hover, :active) .sl-delete__surface { transform: none; }
.sl-delete.sl-variant-icon:not(:disabled):not([aria-disabled="true"]):active .sl-delete__surface { opacity: 0.9; }

@media(forced-colors:none){.sl-delete__surface{outline:1px solid #b9c5d3;outline-offset:-1px}}
`,black:[222,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,29,-2,1,"3",1,-2,"57 ",1,"3",1,-4,27,-3,"70",1,-1,"7",1,-1,1,-3,"80",26,"2",1,-1,"5",1,-2,"255",1,-2,"255",27,-3,"97",1,-3,"101",1,-2,"10",4576,-96],blue:[222,-2,1,"5",1,-3,"116",1,-2,1,"54",27,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,28,-2,"80 ",1,"11",1,-1,"1",1,-1,"9",1,-4,25,"2",1,-1,"5",1,-2,"255",1,-2,"255",27,-6,"7",2,-3,"106",1,"144 ",4603,"button-kit .bk-button--cancel .bk-label:i",1,"(.bk-",1,"abel",1,"i",1,"l",1,",.bk-",1,"ab",1,`l-cancelled){color:#34404e}
.check-day inpu`,1,":ch",1,-2,"cked + ",1,-1,"pan,.sl-slide",1,-1," .dist",1,"n",2,-1,"-bubble,.sl-slider .speed-value,.fb-dem",1," .fb-b",2,-1,"ton--qu",1,`et{color:#34404e}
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
`]}]};function J(S,_){let p=0,c="";for(const v of _)typeof v=="string"?c+=v:v>0?(c+=S.slice(p,p+v),p+=v):p-=v;return c}const j=Object.fromEntries(Object.entries(ee).map(([S,_])=>[S,_.map(p=>({white:p.white,black:J(p.white,p.black),blue:J(p.white,p.blue)}))])),O=S=>S.replaceAll("./instrument-sans-variable.woff2",B);function H(S,_){const p=S.head;if(!p)throw new Error("A document head is required for the bundled font");let c=[...p.querySelectorAll("style[data-sl-ui-font]")].find(A=>A.dataset.slUiFont===_);c||(c=S.createElement("style"),c.dataset.slUiFont=_,c.dataset.slUiFontUsers="0",c.textContent=`@font-face{font-family:'Instrument Sans';src:url(${JSON.stringify(_)}) format('woff2');font-weight:400 700;font-style:normal;font-display:swap}`,p.append(c)),c.dataset.slUiFontUsers=String(Number(c.dataset.slUiFontUsers)+1);let v=!1;return()=>{if(v)return;v=!0;const A=Number(c.dataset.slUiFontUsers)-1;A<=0?c.remove():c.dataset.slUiFontUsers=String(A)}}const G={delete:S=>{const _=H,p=(y,i=[])=>O(j.delete[y][S()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(h,n)=>String(i[n])),c="delete",v=`<button class="sl-delete" id="delete-button" type="button" data-state="idle" aria-label="Delete" disabled>
          <span class="sl-delete__surface" aria-hidden="true">
            <span class="sl-delete__icon">
              <svg class="sl-delete__trash" viewBox="0 0 24 24" fill="none" focusable="false">
                <path class="sl-delete__bin" d="m7 8 .8 12h8.4L17 8M10 11l.3 6M14 11l-.3 6"/>
                <g class="sl-delete__lid"><path d="M5 6h14M9 6V4h6v2"/></g>
              </svg>
            </span>
            <span class="sl-delete__label">Delete</span>
          </span>
        </button>
  <p class="delete-feedback" role="status" aria-live="polite" aria-atomic="true"></p>`,A=p(0,[]);function R(){return(()=>{const y=new WeakMap,i={idle:"Delete",pending:"Deleting",deleted:"Deleted",error:"Try again"};function h(n,{onDelete:e,feedback:w}={}){if(n?.tagName!=="BUTTON")throw new TypeError("A native Delete button is required.");if(y.has(n))return y.get(n);if(typeof e!="function")throw new TypeError("Delete needs an onDelete({ signal }) action.");const u=n.querySelector(".sl-delete__label");if(!u||!n.querySelector(".sl-delete__trash"))throw new TypeError("Delete needs its label and trash icon.");const a=n.ownerDocument.defaultView,m=a.matchMedia("(prefers-reduced-motion: reduce)");let o=n.dataset.state==="deleted"?"deleted":"idle",t=!1,l=null,s=0,f=null,d=0,E=i[o];const T=g=>{w&&(w.textContent=g)};function k(){d++,f?.cancel(),f=null,u.textContent=E,u.style.removeProperty("opacity")}async function C(g){if(g===E)return;const r=f?Number(a.getComputedStyle(u).opacity):1,b=++d;if(E=g,f?.cancel(),f=null,m.matches||!u.animate){k();return}u.style.opacity=String(r);try{if(u.textContent!==g){if(r>.001&&(f=u.animate([{opacity:r},{opacity:0}],{duration:140*r,easing:"cubic-bezier(.4,0,.2,1)",fill:"forwards"}),await f.finished,b!==d||t))return;u.style.opacity="0",f?.cancel(),u.textContent=g}const q=Number(u.style.opacity);if(f=u.animate([{opacity:q},{opacity:1}],{duration:240*(1-q),easing:"cubic-bezier(.4,0,.2,1)",fill:"forwards"}),await f.finished,b!==d||t)return;u.style.removeProperty("opacity"),f.cancel(),f=null}catch(q){q.name!=="AbortError"&&b===d&&!t&&k()}}function L(g,r){o=g,o!=="pending"&&o!=="deleted"&&n.removeAttribute("data-delete-motion"),n.dataset.state=o,n.setAttribute("aria-label",i[o]),n.setAttribute("aria-disabled",String(o==="pending")),n.setAttribute("aria-busy",String(o==="pending")),C(i[o]),r&&T(r)}async function x(){const g=++s,r=new a.AbortController;l=r,L("pending","Deleting. Wait for the request to finish."),m.matches||n.setAttribute("data-delete-motion","");try{if(await e({signal:r.signal}),t||g!==s||r.signal.aborted)return;l=null,L("deleted","Deleted.")}catch{if(t||g!==s||r.signal.aborted)return;l=null,L("error","Could not delete. Choose Try again to retry.")}}function M(){t||n.disabled||n.getAttribute("aria-disabled")==="true"||(o==="idle"||o==="error"||o==="deleted")&&x()}function N(g){g.repeat&&(g.key==="Enter"||g.key===" ")&&g.preventDefault()}function P(g){g.animationName==="sl-delete-lid-cycle"&&n.removeAttribute("data-delete-motion")}function F(){m.matches&&(k(),n.removeAttribute("data-delete-motion"))}function U(){s++;const g=l;l=null,g?.abort()}n.type="button",n.removeAttribute("aria-pressed"),n.removeAttribute("data-delete-motion"),L(o),k(),n.disabled=!1,n.addEventListener("click",M),n.addEventListener("keydown",N),n.addEventListener("animationend",P),m.addEventListener("change",F);const Y={get state(){return t?"destroyed":o},reset(){t||(U(),L("idle","Control reset. Click Delete to try again."),k())},destroy(){t||(t=!0,U(),k(),n.removeAttribute("data-delete-motion"),n.disabled=!0,n.setAttribute("aria-busy","false"),n.removeEventListener("click",M),n.removeEventListener("keydown",N),n.removeEventListener("animationend",P),m.removeEventListener("change",F),y.delete(n))}};return y.set(n,Y),Y}return{mount:h}})()}function D(y,i={},{preview:h=!1}={}){if(!y||typeof y.attachShadow!="function")throw new TypeError("A DOM host is required");const n=y.shadowRoot||y.attachShadow({mode:"open"});n.innerHTML=v;const e=y.ownerDocument.createElement("style"),w=B;e.textContent=A.replaceAll("./instrument-sans-variable.woff2",w)+p(1,[]),n.prepend(e);const u=n.querySelector(".sl-delete");if(!u)throw n.replaceChildren(),new Error("Missing component root");const a=_(y.ownerDocument,w);let m,o=!1;try{const t=R(),l={};if(c==="upload"&&(l.input=n.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(c)&&(l.feedback=n.querySelector("."+c+"-feedback")),h&&typeof t.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(m=(h?t.mountPreview:t.mount)(u,{...l,...i}),typeof m?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(t){throw a(),n.replaceChildren(),t}return new Proxy(m,{get(t,l){if(l==="destroy")return()=>{if(!o){o=!0;try{t.destroy()}finally{a(),n.replaceChildren()}}};const s=Reflect.get(t,l,t);return typeof s=="function"?s.bind(t):s}})}return{mountInto:D,variant:c}},"delete-text":S=>{const _=H,p=(i,h=[])=>O(j["delete-text"][i][S()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(n,e)=>String(h[e])),c="delete",v=`<button class="sl-delete sl-variant-text" id="delete-button" type="button" data-state="idle" aria-label="Delete" disabled>
          <span class="sl-delete__surface" aria-hidden="true">
            <span class="sl-delete__icon">
              <svg class="sl-delete__trash" viewBox="0 0 24 24" fill="none" focusable="false">
                <path class="sl-delete__bin" d="m7 8 .8 12h8.4L17 8M10 11l.3 6M14 11l-.3 6"/>
                <g class="sl-delete__lid"><path d="M5 6h14M9 6V4h6v2"/></g>
              </svg>
            </span>
            <span class="sl-delete__label">Delete</span>
          </span>
        </button>
  <p class="delete-feedback" role="status" aria-live="polite" aria-atomic="true"></p>`,A=p(0,[]);function R(){return(()=>{const i=new WeakMap,h={idle:"Delete",pending:"Deleting",deleted:"Deleted",error:"Try again"};function n(e,{onDelete:w,feedback:u}={}){if(e?.tagName!=="BUTTON")throw new TypeError("A native Delete button is required.");if(i.has(e))return i.get(e);if(typeof w!="function")throw new TypeError("Delete needs an onDelete({ signal }) action.");const a=e.querySelector(".sl-delete__label");if(!a||!e.querySelector(".sl-delete__trash"))throw new TypeError("Delete needs its label and trash icon.");const m=e.ownerDocument.defaultView,o=m.matchMedia("(prefers-reduced-motion: reduce)");let t=e.dataset.state==="deleted"?"deleted":"idle",l=!1,s=null,f=0,d=null,E=0,T=h[t];const k=r=>{u&&(u.textContent=r)};function C(){E++,d?.cancel(),d=null,a.textContent=T,a.style.removeProperty("opacity")}async function L(r){if(r===T)return;const b=d?Number(m.getComputedStyle(a).opacity):1,q=++E;if(T=r,d?.cancel(),d=null,o.matches||!a.animate){C();return}a.style.opacity=String(b);try{if(a.textContent!==r){if(b>.001&&(d=a.animate([{opacity:b},{opacity:0}],{duration:140*b,easing:"cubic-bezier(.4,0,.2,1)",fill:"forwards"}),await d.finished,q!==E||l))return;a.style.opacity="0",d?.cancel(),a.textContent=r}const z=Number(a.style.opacity);if(d=a.animate([{opacity:z},{opacity:1}],{duration:240*(1-z),easing:"cubic-bezier(.4,0,.2,1)",fill:"forwards"}),await d.finished,q!==E||l)return;a.style.removeProperty("opacity"),d.cancel(),d=null}catch(z){z.name!=="AbortError"&&q===E&&!l&&C()}}function x(r,b){t=r,t!=="pending"&&t!=="deleted"&&e.removeAttribute("data-delete-motion"),e.dataset.state=t,e.setAttribute("aria-label",h[t]),e.setAttribute("aria-disabled",String(t==="pending")),e.setAttribute("aria-busy",String(t==="pending")),L(h[t]),b&&k(b)}async function M(){const r=++f,b=new m.AbortController;s=b,x("pending","Deleting. Wait for the request to finish."),o.matches||e.setAttribute("data-delete-motion","");try{if(await w({signal:b.signal}),l||r!==f||b.signal.aborted)return;s=null,x("deleted","Deleted.")}catch{if(l||r!==f||b.signal.aborted)return;s=null,x("error","Could not delete. Choose Try again to retry.")}}function N(){l||e.disabled||e.getAttribute("aria-disabled")==="true"||(t==="idle"||t==="error"||t==="deleted")&&M()}function P(r){r.repeat&&(r.key==="Enter"||r.key===" ")&&r.preventDefault()}function F(r){r.animationName==="sl-delete-lid-cycle"&&e.removeAttribute("data-delete-motion")}function U(){o.matches&&(C(),e.removeAttribute("data-delete-motion"))}function Y(){f++;const r=s;s=null,r?.abort()}e.type="button",e.removeAttribute("aria-pressed"),e.removeAttribute("data-delete-motion"),x(t),C(),e.disabled=!1,e.addEventListener("click",N),e.addEventListener("keydown",P),e.addEventListener("animationend",F),o.addEventListener("change",U);const g={get state(){return l?"destroyed":t},reset(){l||(Y(),x("idle","Control reset. Click Delete to try again."),C())},destroy(){l||(l=!0,Y(),C(),e.removeAttribute("data-delete-motion"),e.disabled=!0,e.setAttribute("aria-busy","false"),e.removeEventListener("click",N),e.removeEventListener("keydown",P),e.removeEventListener("animationend",F),o.removeEventListener("change",U),i.delete(e))}};return i.set(e,g),g}return{mount:n}})()}function D(i,h={},{preview:n=!1}={}){if(!i||typeof i.attachShadow!="function")throw new TypeError("A DOM host is required");const e=i.shadowRoot||i.attachShadow({mode:"open"});e.innerHTML=v;const w=i.ownerDocument.createElement("style"),u=B;w.textContent=A.replaceAll("./instrument-sans-variable.woff2",u)+p(1,[]),e.prepend(w);const a=e.querySelector(".sl-delete");if(!a)throw e.replaceChildren(),new Error("Missing component root");const m=_(i.ownerDocument,u);let o,t=!1;try{const l=R(),s={};if(c==="upload"&&(s.input=e.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(c)&&(s.feedback=e.querySelector("."+c+"-feedback")),n&&typeof l.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(o=(n?l.mountPreview:l.mount)(a,{...s,...h}),typeof o?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(l){throw m(),e.replaceChildren(),l}return new Proxy(o,{get(l,s){if(s==="destroy")return()=>{if(!t){t=!0;try{l.destroy()}finally{m(),e.replaceChildren()}}};const f=Reflect.get(l,s,l);return typeof f=="function"?f.bind(l):f}})}return{mountInto:D,variant:"delete-text"}},"delete-icon":S=>{const _=H,p=(i,h=[])=>O(j["delete-icon"][i][S()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(n,e)=>String(h[e])),c="delete",v=`<button class="sl-delete sl-variant-icon" id="delete-button" type="button" data-state="idle" aria-label="Delete" disabled>
          <span class="sl-delete__surface" aria-hidden="true">
            <span class="sl-delete__icon">
              <svg class="sl-delete__trash" viewBox="0 0 24 24" fill="none" focusable="false">
                <path class="sl-delete__bin" d="m7 8 .8 12h8.4L17 8M10 11l.3 6M14 11l-.3 6"/>
                <g class="sl-delete__lid"><path d="M5 6h14M9 6V4h6v2"/></g>
              </svg>
            </span>
            <span class="sl-delete__label">Delete</span>
          </span>
        </button>
  <p class="delete-feedback" role="status" aria-live="polite" aria-atomic="true"></p>`,A=p(0,[]);function R(){return(()=>{const i=new WeakMap,h={idle:"Delete",pending:"Deleting",deleted:"Deleted",error:"Try again"};function n(e,{onDelete:w,feedback:u}={}){if(e?.tagName!=="BUTTON")throw new TypeError("A native Delete button is required.");if(i.has(e))return i.get(e);if(typeof w!="function")throw new TypeError("Delete needs an onDelete({ signal }) action.");const a=e.querySelector(".sl-delete__label");if(!a||!e.querySelector(".sl-delete__trash"))throw new TypeError("Delete needs its label and trash icon.");const m=e.ownerDocument.defaultView,o=m.matchMedia("(prefers-reduced-motion: reduce)");let t=e.dataset.state==="deleted"?"deleted":"idle",l=!1,s=null,f=0,d=null,E=0,T=h[t];const k=r=>{u&&(u.textContent=r)};function C(){E++,d?.cancel(),d=null,a.textContent=T,a.style.removeProperty("opacity")}async function L(r){if(r===T)return;const b=d?Number(m.getComputedStyle(a).opacity):1,q=++E;if(T=r,d?.cancel(),d=null,o.matches||!a.animate){C();return}a.style.opacity=String(b);try{if(a.textContent!==r){if(b>.001&&(d=a.animate([{opacity:b},{opacity:0}],{duration:140*b,easing:"cubic-bezier(.4,0,.2,1)",fill:"forwards"}),await d.finished,q!==E||l))return;a.style.opacity="0",d?.cancel(),a.textContent=r}const z=Number(a.style.opacity);if(d=a.animate([{opacity:z},{opacity:1}],{duration:240*(1-z),easing:"cubic-bezier(.4,0,.2,1)",fill:"forwards"}),await d.finished,q!==E||l)return;a.style.removeProperty("opacity"),d.cancel(),d=null}catch(z){z.name!=="AbortError"&&q===E&&!l&&C()}}function x(r,b){t=r,t!=="pending"&&t!=="deleted"&&e.removeAttribute("data-delete-motion"),e.dataset.state=t,e.setAttribute("aria-label",h[t]),e.setAttribute("aria-disabled",String(t==="pending")),e.setAttribute("aria-busy",String(t==="pending")),L(h[t]),b&&k(b)}async function M(){const r=++f,b=new m.AbortController;s=b,x("pending","Deleting. Wait for the request to finish."),o.matches||e.setAttribute("data-delete-motion","");try{if(await w({signal:b.signal}),l||r!==f||b.signal.aborted)return;s=null,x("deleted","Deleted.")}catch{if(l||r!==f||b.signal.aborted)return;s=null,x("error","Could not delete. Choose Try again to retry.")}}function N(){l||e.disabled||e.getAttribute("aria-disabled")==="true"||(t==="idle"||t==="error"||t==="deleted")&&M()}function P(r){r.repeat&&(r.key==="Enter"||r.key===" ")&&r.preventDefault()}function F(r){r.animationName==="sl-delete-lid-cycle"&&e.removeAttribute("data-delete-motion")}function U(){o.matches&&(C(),e.removeAttribute("data-delete-motion"))}function Y(){f++;const r=s;s=null,r?.abort()}e.type="button",e.removeAttribute("aria-pressed"),e.removeAttribute("data-delete-motion"),x(t),C(),e.disabled=!1,e.addEventListener("click",N),e.addEventListener("keydown",P),e.addEventListener("animationend",F),o.addEventListener("change",U);const g={get state(){return l?"destroyed":t},reset(){l||(Y(),x("idle","Control reset. Click Delete to try again."),C())},destroy(){l||(l=!0,Y(),C(),e.removeAttribute("data-delete-motion"),e.disabled=!0,e.setAttribute("aria-busy","false"),e.removeEventListener("click",N),e.removeEventListener("keydown",P),e.removeEventListener("animationend",F),o.removeEventListener("change",U),i.delete(e))}};return i.set(e,g),g}return{mount:n}})()}function D(i,h={},{preview:n=!1}={}){if(!i||typeof i.attachShadow!="function")throw new TypeError("A DOM host is required");const e=i.shadowRoot||i.attachShadow({mode:"open"});e.innerHTML=v;const w=i.ownerDocument.createElement("style"),u=B;w.textContent=A.replaceAll("./instrument-sans-variable.woff2",u)+p(1,[]),e.prepend(w);const a=e.querySelector(".sl-delete");if(!a)throw e.replaceChildren(),new Error("Missing component root");const m=_(i.ownerDocument,u);let o,t=!1;try{const l=R(),s={};if(c==="upload"&&(s.input=e.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(c)&&(s.feedback=e.querySelector("."+c+"-feedback")),n&&typeof l.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(o=(n?l.mountPreview:l.mount)(a,{...s,...h}),typeof o?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(l){throw m(),e.replaceChildren(),l}return new Proxy(o,{get(l,s){if(s==="destroy")return()=>{if(!t){t=!0;try{l.destroy()}finally{m(),e.replaceChildren()}}};const f=Reflect.get(l,s,l);return typeof f=="function"?f.bind(l):f}})}return{mountInto:D,variant:"delete-icon"}}};function te(S,_,p){const c=j[_];if(!c)return;const v=[S.shadowRoot].filter(Boolean);for(let A=0;A<v.length;A++){const R=v[A];for(const D of R.querySelectorAll("style")){let y=D.textContent;for(const i of c){const h=O(i[p]);for(const n of["white","black","blue"]){const e=O(i[n]);if(e!==h&&y.includes(e)){y=y.replaceAll(e,h);break}}}y!==D.textContent&&(D.textContent=y)}for(const D of R.querySelectorAll("*"))D.shadowRoot&&v.push(D.shadowRoot)}}/*! Bundled Instrument Sans font license (unchanged):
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

*/export{re as default};
