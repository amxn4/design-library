"use client";import{jsx as U,jsxs as W}from"react/jsx-runtime";import{forwardRef as D,useEffect as X,useImperativeHandle as B,useLayoutEffect as z,useRef as M,useState as I}from"react";const Y=D(function({palette:g="white",presentation:a="follow",initialOptions:r={},callbacks:d={},preview:k=!1,resetKey:F=0,onReady:y,onError:u,className:n,style:p,...e},o){const i=Object.hasOwn(O,a)?a:"follow",w=M("white"),h=M("white");z(()=>{const b=["white","black","blue"].includes(g)?g:"white";w.current=b,m.current&&h.current!==b&&(H(m.current,i,b),h.current=b)},[g,i]);const m=M(null),c=M(null),s=M({callbacks:d,onReady:y,onError:u}),l=M(r),[t,f]=I(0),[x,T]=I("pending");z(()=>{s.current={callbacks:d,onReady:y,onError:u},l.current=r});const E=Object.keys(d).sort().join("\0");return B(o,()=>({reset(){typeof c.current?.reset=="function"?c.current.reset():f(b=>b+1)},cancel(){c.current?.cancel?.()},get state(){const b=c.current?.state;return b===void 0?void 0:structuredClone(b)},get controller(){return c.current}}),[]),X(()=>{let b=!0;T("pending");const q=E?E.split("\0"):[],A=Object.fromEntries(q.map(v=>[v,(...S)=>{const C=s.current.callbacks[v];if(typeof C!="function")throw new TypeError(`Missing callback: ${v}`);return C(...S)}]));try{const{mountInto:v}=O[i](()=>w.current),S=v(m.current,{...l.current,...A},{preview:k});c.current=S,h.current=w.current,T("ready"),s.current.onReady?.(S)}catch(v){b&&(T("error"),s.current.onError?.(v))}return()=>{b=!1;const v=c.current;c.current=null,v?.destroy()}},[E,k,F,t,i]),W("div",{...e,className:n,style:p,"data-sl-react":i,"aria-busy":x==="pending",children:[U("div",{ref:m}),x==="pending"&&U("span",{role:"status",children:"Loading component\u2026"}),x==="error"&&U("span",{role:"alert",children:"Component could not start. Check its required callbacks."})]})});var J=Y;const N="https://cdn.21st.dev/assets/mirror/aa/aa72922aafcc0dc18f36ec1d805b0212057dabe8b9d5b8b57f67035aea1b826d.woff2",V={follow:[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-follow { --follow-unit: 1px; --follow-ink: rgb(248 249 251 / 1); --follow-hover: rgb(245 246 248 / 1); --follow-active: rgb(241 242 244 / 1); --follow-text: rgb(51 63 77 / 1); --follow-focus: rgb(234 235 237 / 1); --follow-ease: cubic-bezier(.4, 0, .2, 1); display: block; position: relative; flex: 0 0 auto; width: calc(236 * var(--follow-unit)); height: calc(52 * var(--follow-unit)); padding: 0px; border: 0px; border-radius: calc(13 * var(--follow-unit)); appearance: none; background: transparent; color: var(--follow-text); font: 550 calc(19 * var(--follow-unit))/1.1 'Instrument Sans', sans-serif; letter-spacing: -0.02em; text-align: center; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-tap-highlight-color: transparent; }
.sl-follow *, .sl-follow ::before, .sl-follow ::after { box-sizing: border-box; }
.sl-follow:disabled, .sl-follow[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }
.sl-follow:focus-visible { outline: 2px solid var(--follow-focus); outline-offset: 6px; }
.sl-follow .sl-follow__surface { position: absolute; inset: 0px; display: grid; place-items: center; overflow: hidden; isolation: isolate; border-radius: inherit; background: var(--follow-ink); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; transition: transform 350ms cubic-bezier(0.22, 1, 0.36, 1), background-color 350ms, box-shadow 350ms; }
@media (hover: hover) and (forced-colors: none) {
  .sl-follow:not(:disabled):not([aria-disabled="true"]):hover .sl-follow__surface { transform: translateY(-2px); background-color: var(--follow-hover); box-shadow: rgba(255, 255, 255, 0.09) 0px 1px inset, rgba(0, 0, 0, 0.28) 0px 6px 12px -8px; }
}
.sl-follow:not(:disabled):not([aria-disabled="true"]):active .sl-follow__surface { transform: translateY(1px) scale(0.98); transition-duration: 120ms; }
.sl-follow .sl-follow__wash { position: absolute; inset: 0px; z-index: -1; background: var(--follow-active); opacity: 0; transition: opacity 480ms var(--follow-ease); }
.sl-follow[aria-pressed="true"] .sl-follow__wash { opacity: 1; }
.sl-follow .sl-follow__label { position: absolute; inset: 0 calc(56 * var(--follow-unit)); display: flex; align-items: center; justify-content: center; text-align: center; white-space: nowrap; }
.sl-follow .sl-follow__icon { position: absolute; left: calc(18 * var(--follow-unit)); top: 50%; width: calc(28 * var(--follow-unit)); height: calc(24 * var(--follow-unit)); transform: translateY(-50%); }
.sl-follow .sl-follow__person { display: block; width: 100%; height: 100%; fill: none; stroke: currentcolor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.sl-follow .sl-follow__mark { position: absolute; left: calc(18 * var(--follow-unit)); top: calc(11 * var(--follow-unit)); width: calc(8 * var(--follow-unit)); height: calc(8 * var(--follow-unit)); }
.sl-follow .sl-follow__mark-short, .sl-follow .sl-follow__mark-long { position: absolute; left: 0px; top: calc(3.1 * var(--follow-unit)); width: calc(8 * var(--follow-unit)); height: calc(1.8 * var(--follow-unit)); border-radius: calc(.9 * var(--follow-unit)); background: currentcolor; transform-origin: center center; transition: transform 480ms var(--follow-ease); }
.sl-follow .sl-follow__mark-short { transform: translate(0px, 0px) rotate(0deg) scaleX(1); }
.sl-follow .sl-follow__mark-long { transform: translate(0px, 0px) rotate(90deg) scaleX(1); }
.sl-follow[aria-pressed="true"] .sl-follow__mark-short { transform: translate(calc(-1 * var(--follow-unit)), calc(1.3 * var(--follow-unit))) rotate(45deg) scaleX(.58); }
.sl-follow[aria-pressed="true"] .sl-follow__mark-long { transform: translate(calc(2.65 * var(--follow-unit)), calc(-.2 * var(--follow-unit))) rotate(-48deg) scaleX(1.07); }
@media (prefers-reduced-motion: reduce) {
  .sl-follow *, .sl-follow ::before, .sl-follow ::after { transition: none !important; animation: auto ease 0s 1 normal none running none !important; }
  .sl-follow .sl-follow__surface { transform: none !important; }
  .sl-follow:active .sl-follow__surface { opacity: 0.9; }
}
@media (forced-colors: active) {
  .sl-follow .sl-follow__surface { forced-color-adjust: none; border: 1px solid buttontext; background: buttonface; color: buttontext; box-shadow: none; }
  .sl-follow[aria-pressed="true"] .sl-follow__surface { background: highlight; color: highlighttext; border-color: highlight; }
  .sl-follow .sl-follow__wash { display: none; }
  .sl-follow:focus-visible { outline-color: highlight; }
}
.sl-follow .sl-follow__suffix { display: inline-grid; grid-template-columns: 0fr; opacity: 0; transition: grid-template-columns 360ms var(--follow-ease),opacity 220ms ease; }
.sl-follow .sl-follow__suffix > span { min-width: 0px; overflow: hidden; }
.sl-follow[aria-pressed="true"] .sl-follow__suffix { grid-template-columns: 1fr; opacity: 1; }
.follow-feedback { margin: 0px; color: rgb(84, 84, 84); font-size: 12px; line-height: 1.5; text-align: center; }

@media(forced-colors:none){.sl-follow__surface{outline:1px solid #b9c5d3;outline-offset:-1px}}
`,black:[222,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,29,-2,1,"3",1,-2,"57 ",1,"3",1,-4,27,-3,"70",1,-1,"7",1,-1,1,-3,"80",26,"2",1,-1,"5",1,-2,"255",1,-2,"255",27,-3,"97",1,-3,"101",1,-2,"10",4763,-96],blue:[222,-2,1,"5",1,-3,"116",1,-2,1,"54",27,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,28,-2,"80 ",1,"11",1,-1,"1",1,-1,"9",1,-4,25,"2",1,-1,"5",1,-2,"255",1,-2,"255",27,-6,"7",2,-3,"106",1,"144 ",4790,"button-kit .bk-button--cancel .bk-label:i",1,"(.bk-",1,"abel",1,-2,"id",1,"e,.bk-",1,"abel-cancelled){c",1,-4,`lor:#34404e}
.check-day inp`,1,"t:checked + span,.sl-slide",1,-1," .dist",1,"n",2,-1,"-bubble,.sl-slider .speed-value,.fb-dem",1," .fb-b",2,-1,"ton--qu",1,`et{color:#34404e}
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
`]}],"follow-text":[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-follow { --follow-unit: 1px; --follow-ink: rgb(248 249 251 / 1); --follow-hover: rgb(245 246 248 / 1); --follow-active: rgb(241 242 244 / 1); --follow-text: rgb(51 63 77 / 1); --follow-focus: rgb(234 235 237 / 1); --follow-ease: cubic-bezier(.4, 0, .2, 1); display: block; position: relative; flex: 0 0 auto; width: calc(236 * var(--follow-unit)); height: calc(52 * var(--follow-unit)); padding: 0px; border: 0px; border-radius: calc(13 * var(--follow-unit)); appearance: none; background: transparent; color: var(--follow-text); font: 550 calc(19 * var(--follow-unit))/1.1 'Instrument Sans', sans-serif; letter-spacing: -0.02em; text-align: center; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-tap-highlight-color: transparent; }
.sl-follow *, .sl-follow ::before, .sl-follow ::after { box-sizing: border-box; }
.sl-follow:disabled, .sl-follow[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }
.sl-follow:focus-visible { outline: 2px solid var(--follow-focus); outline-offset: 6px; }
.sl-follow .sl-follow__surface { position: absolute; inset: 0px; display: grid; place-items: center; overflow: hidden; isolation: isolate; border-radius: inherit; background: var(--follow-ink); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; transition: transform 350ms cubic-bezier(0.22, 1, 0.36, 1), background-color 350ms, box-shadow 350ms; }
@media (hover: hover) and (forced-colors: none) {
  .sl-follow:not(:disabled):not([aria-disabled="true"]):hover .sl-follow__surface { transform: translateY(-2px); background-color: var(--follow-hover); box-shadow: rgba(255, 255, 255, 0.09) 0px 1px inset, rgba(0, 0, 0, 0.28) 0px 6px 12px -8px; }
}
.sl-follow:not(:disabled):not([aria-disabled="true"]):active .sl-follow__surface { transform: translateY(1px) scale(0.98); transition-duration: 120ms; }
.sl-follow .sl-follow__wash { position: absolute; inset: 0px; z-index: -1; background: var(--follow-active); opacity: 0; transition: opacity 480ms var(--follow-ease); }
.sl-follow[aria-pressed="true"] .sl-follow__wash { opacity: 1; }
.sl-follow .sl-follow__label { position: absolute; inset: 0 calc(56 * var(--follow-unit)); display: flex; align-items: center; justify-content: center; text-align: center; white-space: nowrap; }
.sl-follow .sl-follow__icon { position: absolute; left: calc(18 * var(--follow-unit)); top: 50%; width: calc(28 * var(--follow-unit)); height: calc(24 * var(--follow-unit)); transform: translateY(-50%); }
.sl-follow .sl-follow__person { display: block; width: 100%; height: 100%; fill: none; stroke: currentcolor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.sl-follow .sl-follow__mark { position: absolute; left: calc(18 * var(--follow-unit)); top: calc(11 * var(--follow-unit)); width: calc(8 * var(--follow-unit)); height: calc(8 * var(--follow-unit)); }
.sl-follow .sl-follow__mark-short, .sl-follow .sl-follow__mark-long { position: absolute; left: 0px; top: calc(3.1 * var(--follow-unit)); width: calc(8 * var(--follow-unit)); height: calc(1.8 * var(--follow-unit)); border-radius: calc(.9 * var(--follow-unit)); background: currentcolor; transform-origin: center center; transition: transform 480ms var(--follow-ease); }
.sl-follow .sl-follow__mark-short { transform: translate(0px, 0px) rotate(0deg) scaleX(1); }
.sl-follow .sl-follow__mark-long { transform: translate(0px, 0px) rotate(90deg) scaleX(1); }
.sl-follow[aria-pressed="true"] .sl-follow__mark-short { transform: translate(calc(-1 * var(--follow-unit)), calc(1.3 * var(--follow-unit))) rotate(45deg) scaleX(.58); }
.sl-follow[aria-pressed="true"] .sl-follow__mark-long { transform: translate(calc(2.65 * var(--follow-unit)), calc(-.2 * var(--follow-unit))) rotate(-48deg) scaleX(1.07); }
@media (prefers-reduced-motion: reduce) {
  .sl-follow *, .sl-follow ::before, .sl-follow ::after { transition: none !important; animation: auto ease 0s 1 normal none running none !important; }
  .sl-follow .sl-follow__surface { transform: none !important; }
  .sl-follow:active .sl-follow__surface { opacity: 0.9; }
}
@media (forced-colors: active) {
  .sl-follow .sl-follow__surface { forced-color-adjust: none; border: 1px solid buttontext; background: buttonface; color: buttontext; box-shadow: none; }
  .sl-follow[aria-pressed="true"] .sl-follow__surface { background: highlight; color: highlighttext; border-color: highlight; }
  .sl-follow .sl-follow__wash { display: none; }
  .sl-follow:focus-visible { outline-color: highlight; }
}
.sl-follow .sl-follow__suffix { display: inline-grid; grid-template-columns: 0fr; opacity: 0; transition: grid-template-columns 360ms var(--follow-ease),opacity 220ms ease; }
.sl-follow .sl-follow__suffix > span { min-width: 0px; overflow: hidden; }
.sl-follow[aria-pressed="true"] .sl-follow__suffix { grid-template-columns: 1fr; opacity: 1; }
.follow-feedback { margin: 0px; color: rgb(84, 84, 84); font-size: 12px; line-height: 1.5; text-align: center; }
.sl-follow.sl-variant-text .sl-follow__icon { display: none; }
.sl-follow.sl-variant-text .sl-follow__label { inset-inline: 0px; }

@media(forced-colors:none){.sl-follow__surface{outline:1px solid #b9c5d3;outline-offset:-1px}}
`,black:[222,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,29,-2,1,"3",1,-2,"57 ",1,"3",1,-4,27,-3,"70",1,-1,"7",1,-1,1,-3,"80",26,"2",1,-1,"5",1,-2,"255",1,-2,"255",27,-3,"97",1,-3,"101",1,-2,"10",4894,-96],blue:[222,-2,1,"5",1,-3,"116",1,-2,1,"54",27,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,28,-2,"80 ",1,"11",1,-1,"1",1,-1,"9",1,-4,25,"2",1,-1,"5",1,-2,"255",1,-2,"255",27,-6,"7",2,-3,"106",1,"144 ",4921,"button-kit .bk-button--cancel .bk-label:i",1,"(.bk-",1,"abel",1,-2,"id",1,"e,.bk-",1,"abel-cancelled){c",1,-4,`lor:#34404e}
.check-day inp`,1,"t:checked + span,.sl-slide",1,-1," .dist",1,"n",2,-1,"-bubble,.sl-slider .speed-value,.fb-dem",1," .fb-b",2,-1,"ton--qu",1,`et{color:#34404e}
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
`]}],"follow-icon":[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-follow { --follow-unit: 1px; --follow-ink: rgb(248 249 251 / 1); --follow-hover: rgb(245 246 248 / 1); --follow-active: rgb(241 242 244 / 1); --follow-text: rgb(51 63 77 / 1); --follow-focus: rgb(234 235 237 / 1); --follow-ease: cubic-bezier(.4, 0, .2, 1); display: block; position: relative; flex: 0 0 auto; width: calc(236 * var(--follow-unit)); height: calc(52 * var(--follow-unit)); padding: 0px; border: 0px; border-radius: calc(13 * var(--follow-unit)); appearance: none; background: transparent; color: var(--follow-text); font: 550 calc(19 * var(--follow-unit))/1.1 'Instrument Sans', sans-serif; letter-spacing: -0.02em; text-align: center; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-tap-highlight-color: transparent; }
.sl-follow *, .sl-follow ::before, .sl-follow ::after { box-sizing: border-box; }
.sl-follow:disabled, .sl-follow[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }
.sl-follow:focus-visible { outline: 2px solid var(--follow-focus); outline-offset: 6px; }
.sl-follow .sl-follow__surface { position: absolute; inset: 0px; display: grid; place-items: center; overflow: hidden; isolation: isolate; border-radius: inherit; background: var(--follow-ink); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; transition: transform 350ms cubic-bezier(0.22, 1, 0.36, 1), background-color 350ms, box-shadow 350ms; }
@media (hover: hover) and (forced-colors: none) {
  .sl-follow:not(:disabled):not([aria-disabled="true"]):hover .sl-follow__surface { transform: translateY(-2px); background-color: var(--follow-hover); box-shadow: rgba(255, 255, 255, 0.09) 0px 1px inset, rgba(0, 0, 0, 0.28) 0px 6px 12px -8px; }
}
.sl-follow:not(:disabled):not([aria-disabled="true"]):active .sl-follow__surface { transform: translateY(1px) scale(0.98); transition-duration: 120ms; }
.sl-follow .sl-follow__wash { position: absolute; inset: 0px; z-index: -1; background: var(--follow-active); opacity: 0; transition: opacity 480ms var(--follow-ease); }
.sl-follow[aria-pressed="true"] .sl-follow__wash { opacity: 1; }
.sl-follow .sl-follow__label { position: absolute; inset: 0 calc(56 * var(--follow-unit)); display: flex; align-items: center; justify-content: center; text-align: center; white-space: nowrap; }
.sl-follow .sl-follow__icon { position: absolute; left: calc(18 * var(--follow-unit)); top: 50%; width: calc(28 * var(--follow-unit)); height: calc(24 * var(--follow-unit)); transform: translateY(-50%); }
.sl-follow .sl-follow__person { display: block; width: 100%; height: 100%; fill: none; stroke: currentcolor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.sl-follow .sl-follow__mark { position: absolute; left: calc(18 * var(--follow-unit)); top: calc(11 * var(--follow-unit)); width: calc(8 * var(--follow-unit)); height: calc(8 * var(--follow-unit)); }
.sl-follow .sl-follow__mark-short, .sl-follow .sl-follow__mark-long { position: absolute; left: 0px; top: calc(3.1 * var(--follow-unit)); width: calc(8 * var(--follow-unit)); height: calc(1.8 * var(--follow-unit)); border-radius: calc(.9 * var(--follow-unit)); background: currentcolor; transform-origin: center center; transition: transform 480ms var(--follow-ease); }
.sl-follow .sl-follow__mark-short { transform: translate(0px, 0px) rotate(0deg) scaleX(1); }
.sl-follow .sl-follow__mark-long { transform: translate(0px, 0px) rotate(90deg) scaleX(1); }
.sl-follow[aria-pressed="true"] .sl-follow__mark-short { transform: translate(calc(-1 * var(--follow-unit)), calc(1.3 * var(--follow-unit))) rotate(45deg) scaleX(.58); }
.sl-follow[aria-pressed="true"] .sl-follow__mark-long { transform: translate(calc(2.65 * var(--follow-unit)), calc(-.2 * var(--follow-unit))) rotate(-48deg) scaleX(1.07); }
@media (prefers-reduced-motion: reduce) {
  .sl-follow *, .sl-follow ::before, .sl-follow ::after { transition: none !important; animation: auto ease 0s 1 normal none running none !important; }
  .sl-follow .sl-follow__surface { transform: none !important; }
  .sl-follow:active .sl-follow__surface { opacity: 0.9; }
}
@media (forced-colors: active) {
  .sl-follow .sl-follow__surface { forced-color-adjust: none; border: 1px solid buttontext; background: buttonface; color: buttontext; box-shadow: none; }
  .sl-follow[aria-pressed="true"] .sl-follow__surface { background: highlight; color: highlighttext; border-color: highlight; }
  .sl-follow .sl-follow__wash { display: none; }
  .sl-follow:focus-visible { outline-color: highlight; }
}
.sl-follow .sl-follow__suffix { display: inline-grid; grid-template-columns: 0fr; opacity: 0; transition: grid-template-columns 360ms var(--follow-ease),opacity 220ms ease; }
.sl-follow .sl-follow__suffix > span { min-width: 0px; overflow: hidden; }
.sl-follow[aria-pressed="true"] .sl-follow__suffix { grid-template-columns: 1fr; opacity: 1; }
.follow-feedback { margin: 0px; color: rgb(84, 84, 84); font-size: 12px; line-height: 1.5; text-align: center; }
.sl-follow.sl-variant-icon { width: calc(52 * var(--follow-unit)); height: calc(52 * var(--follow-unit)); }
.sl-follow.sl-variant-icon .sl-follow__icon { left: 50%; transform: translate(-50%, -50%); }
.sl-follow.sl-variant-icon .sl-follow__label { position: absolute; inset: auto; width: 1px; height: 1px; padding: 0px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.sl-follow.sl-variant-icon .sl-follow__surface, .sl-follow.sl-variant-icon:not(:disabled):not([aria-disabled="true"]):is(:hover, :active) .sl-follow__surface { transform: none; }
.sl-follow.sl-variant-icon:not(:disabled):not([aria-disabled="true"]):active .sl-follow__surface { opacity: 0.9; }

@media(forced-colors:none){.sl-follow__surface{outline:1px solid #b9c5d3;outline-offset:-1px}}
`,black:[222,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,29,-2,1,"3",1,-2,"57 ",1,"3",1,-4,27,-3,"70",1,-1,"7",1,-1,1,-3,"80",26,"2",1,-1,"5",1,-2,"255",1,-2,"255",27,-3,"97",1,-3,"101",1,-2,"10",5455,-96],blue:[222,-2,1,"5",1,-3,"116",1,-2,1,"54",27,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,28,-2,"80 ",1,"11",1,-1,"1",1,-1,"9",1,-4,25,"2",1,-1,"5",1,-2,"255",1,-2,"255",27,-6,"7",2,-3,"106",1,"144 ",5482,"button-kit .bk-button--cancel .bk-label:i",1,"(.bk-",1,"abel",1,-2,"id",1,"e,.bk-",1,"abel-cancelled){c",1,-4,`lor:#34404e}
.check-day inp`,1,"t:checked + span,.sl-slide",1,-1," .dist",1,"n",2,-1,"-bubble,.sl-slider .speed-value,.fb-dem",1," .fb-b",2,-1,"ton--qu",1,`et{color:#34404e}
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
`]}]};function j(_,g){let a=0,r="";for(const d of g)typeof d=="string"?r+=d:d>0?(r+=_.slice(a,a+d),a+=d):a-=d;return r}const L=Object.fromEntries(Object.entries(V).map(([_,g])=>[_,g.map(a=>({white:a.white,black:j(a.white,a.black),blue:j(a.white,a.blue)}))])),R=_=>_.replaceAll("./instrument-sans-variable.woff2",N);function P(_,g){const a=_.head;if(!a)throw new Error("A document head is required for the bundled font");let r=[...a.querySelectorAll("style[data-sl-ui-font]")].find(k=>k.dataset.slUiFont===g);r||(r=_.createElement("style"),r.dataset.slUiFont=g,r.dataset.slUiFontUsers="0",r.textContent=`@font-face{font-family:'Instrument Sans';src:url(${JSON.stringify(g)}) format('woff2');font-weight:400 700;font-style:normal;font-display:swap}`,a.append(r)),r.dataset.slUiFontUsers=String(Number(r.dataset.slUiFontUsers)+1);let d=!1;return()=>{if(d)return;d=!0;const k=Number(r.dataset.slUiFontUsers)-1;k<=0?r.remove():r.dataset.slUiFontUsers=String(k)}}const O={follow:_=>{const g=P,a=(u,n=[])=>R(L.follow[u][_()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(p,e)=>String(n[e])),r="follow",d=`<button class="sl-follow" id="follow-button" type="button" aria-label="Follow" aria-pressed="false" disabled>
          <span class="sl-follow__surface" aria-hidden="true">
            <span class="sl-follow__wash"></span>
            <span class="sl-follow__icon">
              <svg class="sl-follow__person" viewBox="0 0 28 24" fill="none" focusable="false"><circle cx="8" cy="7" r="3"/><path d="M2 20v-1a6 6 0 0 1 12 0v1"/></svg>
              <span class="sl-follow__mark"><span class="sl-follow__mark-short"></span><span class="sl-follow__mark-long"></span></span>
            </span>
            <span class="sl-follow__label"><span>Follow</span><span class="sl-follow__suffix"><span>ing</span></span></span>
          </span>
        </button>
  <p class="follow-feedback" role="status" aria-live="polite" aria-atomic="true"></p>`,k=a(0,[]);function F(){return(()=>{const u=new WeakMap,n="Try the button. Click again to unfollow.";function p(e,{feedback:o,onChange:i}={}){if(u.has(e))return u.get(e);if(e?.tagName!=="BUTTON")throw new TypeError("A native Follow button is required.");if(i!=null&&typeof i!="function")throw new TypeError("onChange must be a function.");const w=e.querySelector(".sl-follow__label"),h=e.querySelector(".sl-follow__mark"),m=w?.querySelector(".sl-follow__suffix");if(!w||!h||!m)throw new TypeError("The Follow button needs its persistent label, suffix and mark elements.");const c=e.ownerDocument.defaultView,s=c.matchMedia("(prefers-reduced-motion: reduce)");let l=e.getAttribute("aria-pressed")==="true",t=!1;function f(){e.setAttribute("aria-pressed",String(l))}function x(){f()}function T(A,v=!1){const S=!!A;t||l===S||(l=S,e.setAttribute("aria-pressed",String(l)),x(l?"Following":"Follow"),o&&(o.textContent=l?"Following in this preview. Click again to unfollow.":"No longer following in this preview."),v&&(e.dispatchEvent(new c.CustomEvent("followchange",{bubbles:!0,detail:{following:S}})),i?.(S)))}function E(){!e.disabled&&e.getAttribute("aria-disabled")!=="true"&&T(!l,!0)}function b(){s.matches&&f()}e.type="button",!e.hasAttribute("aria-label")&&!e.hasAttribute("aria-labelledby")&&e.setAttribute("aria-label","Follow"),e.setAttribute("aria-pressed",String(l)),f(),e.disabled=!1,e.addEventListener("click",E),s.addEventListener("change",b);const q={setFollowing:A=>T(A),reset(){t||(l=!1,e.setAttribute("aria-pressed","false"),f(),o&&(o.textContent=n))},destroy(){t||(t=!0,f(),e.disabled=!0,e.removeEventListener("click",E),s.removeEventListener("change",b),u.delete(e))}};return u.set(e,q),q}return{mount:p}})()}function y(u,n={},{preview:p=!1}={}){if(!u||typeof u.attachShadow!="function")throw new TypeError("A DOM host is required");const e=u.shadowRoot||u.attachShadow({mode:"open"});e.innerHTML=d;const o=u.ownerDocument.createElement("style"),i=N;o.textContent=k.replaceAll("./instrument-sans-variable.woff2",i)+a(1,[]),e.prepend(o);const w=e.querySelector(".sl-follow");if(!w)throw e.replaceChildren(),new Error("Missing component root");const h=g(u.ownerDocument,i);let m,c=!1;try{const s=F(),l={};if(r==="upload"&&(l.input=e.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(r)&&(l.feedback=e.querySelector("."+r+"-feedback")),p&&typeof s.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(m=(p?s.mountPreview:s.mount)(w,{...l,...n}),typeof m?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(s){throw h(),e.replaceChildren(),s}return new Proxy(m,{get(s,l){if(l==="destroy")return()=>{if(!c){c=!0;try{s.destroy()}finally{h(),e.replaceChildren()}}};const t=Reflect.get(s,l,s);return typeof t=="function"?t.bind(s):t}})}return{mountInto:y,variant:r}},"follow-text":_=>{const g=P,a=(n,p=[])=>R(L["follow-text"][n][_()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(e,o)=>String(p[o])),r="follow",d=`<button class="sl-follow sl-variant-text" id="follow-button" type="button" aria-label="Follow" aria-pressed="false" disabled>
          <span class="sl-follow__surface" aria-hidden="true">
            <span class="sl-follow__wash"></span>
            <span class="sl-follow__icon">
              <svg class="sl-follow__person" viewBox="0 0 28 24" fill="none" focusable="false"><circle cx="8" cy="7" r="3"/><path d="M2 20v-1a6 6 0 0 1 12 0v1"/></svg>
              <span class="sl-follow__mark"><span class="sl-follow__mark-short"></span><span class="sl-follow__mark-long"></span></span>
            </span>
            <span class="sl-follow__label"><span>Follow</span><span class="sl-follow__suffix"><span>ing</span></span></span>
          </span>
        </button>
  <p class="follow-feedback" role="status" aria-live="polite" aria-atomic="true"></p>`,k=a(0,[]);function F(){return(()=>{const n=new WeakMap,p="Try the button. Click again to unfollow.";function e(o,{feedback:i,onChange:w}={}){if(n.has(o))return n.get(o);if(o?.tagName!=="BUTTON")throw new TypeError("A native Follow button is required.");if(w!=null&&typeof w!="function")throw new TypeError("onChange must be a function.");const h=o.querySelector(".sl-follow__label"),m=o.querySelector(".sl-follow__mark"),c=h?.querySelector(".sl-follow__suffix");if(!h||!m||!c)throw new TypeError("The Follow button needs its persistent label, suffix and mark elements.");const s=o.ownerDocument.defaultView,l=s.matchMedia("(prefers-reduced-motion: reduce)");let t=o.getAttribute("aria-pressed")==="true",f=!1;function x(){o.setAttribute("aria-pressed",String(t))}function T(){x()}function E(v,S=!1){const C=!!v;f||t===C||(t=C,o.setAttribute("aria-pressed",String(t)),T(t?"Following":"Follow"),i&&(i.textContent=t?"Following in this preview. Click again to unfollow.":"No longer following in this preview."),S&&(o.dispatchEvent(new s.CustomEvent("followchange",{bubbles:!0,detail:{following:C}})),w?.(C)))}function b(){!o.disabled&&o.getAttribute("aria-disabled")!=="true"&&E(!t,!0)}function q(){l.matches&&x()}o.type="button",!o.hasAttribute("aria-label")&&!o.hasAttribute("aria-labelledby")&&o.setAttribute("aria-label","Follow"),o.setAttribute("aria-pressed",String(t)),x(),o.disabled=!1,o.addEventListener("click",b),l.addEventListener("change",q);const A={setFollowing:v=>E(v),reset(){f||(t=!1,o.setAttribute("aria-pressed","false"),x(),i&&(i.textContent=p))},destroy(){f||(f=!0,x(),o.disabled=!0,o.removeEventListener("click",b),l.removeEventListener("change",q),n.delete(o))}};return n.set(o,A),A}return{mount:e}})()}function y(n,p={},{preview:e=!1}={}){if(!n||typeof n.attachShadow!="function")throw new TypeError("A DOM host is required");const o=n.shadowRoot||n.attachShadow({mode:"open"});o.innerHTML=d;const i=n.ownerDocument.createElement("style"),w=N;i.textContent=k.replaceAll("./instrument-sans-variable.woff2",w)+a(1,[]),o.prepend(i);const h=o.querySelector(".sl-follow");if(!h)throw o.replaceChildren(),new Error("Missing component root");const m=g(n.ownerDocument,w);let c,s=!1;try{const l=F(),t={};if(r==="upload"&&(t.input=o.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(r)&&(t.feedback=o.querySelector("."+r+"-feedback")),e&&typeof l.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(c=(e?l.mountPreview:l.mount)(h,{...t,...p}),typeof c?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(l){throw m(),o.replaceChildren(),l}return new Proxy(c,{get(l,t){if(t==="destroy")return()=>{if(!s){s=!0;try{l.destroy()}finally{m(),o.replaceChildren()}}};const f=Reflect.get(l,t,l);return typeof f=="function"?f.bind(l):f}})}return{mountInto:y,variant:"follow-text"}},"follow-icon":_=>{const g=P,a=(n,p=[])=>R(L["follow-icon"][n][_()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(e,o)=>String(p[o])),r="follow",d=`<button class="sl-follow sl-variant-icon" id="follow-button" type="button" aria-label="Follow" aria-pressed="false" disabled>
          <span class="sl-follow__surface" aria-hidden="true">
            <span class="sl-follow__wash"></span>
            <span class="sl-follow__icon">
              <svg class="sl-follow__person" viewBox="0 0 28 24" fill="none" focusable="false"><circle cx="8" cy="7" r="3"/><path d="M2 20v-1a6 6 0 0 1 12 0v1"/></svg>
              <span class="sl-follow__mark"><span class="sl-follow__mark-short"></span><span class="sl-follow__mark-long"></span></span>
            </span>
            <span class="sl-follow__label"><span>Follow</span><span class="sl-follow__suffix"><span>ing</span></span></span>
          </span>
        </button>
  <p class="follow-feedback" role="status" aria-live="polite" aria-atomic="true"></p>`,k=a(0,[]);function F(){return(()=>{const n=new WeakMap,p="Try the button. Click again to unfollow.";function e(o,{feedback:i,onChange:w}={}){if(n.has(o))return n.get(o);if(o?.tagName!=="BUTTON")throw new TypeError("A native Follow button is required.");if(w!=null&&typeof w!="function")throw new TypeError("onChange must be a function.");const h=o.querySelector(".sl-follow__label"),m=o.querySelector(".sl-follow__mark"),c=h?.querySelector(".sl-follow__suffix");if(!h||!m||!c)throw new TypeError("The Follow button needs its persistent label, suffix and mark elements.");const s=o.ownerDocument.defaultView,l=s.matchMedia("(prefers-reduced-motion: reduce)");let t=o.getAttribute("aria-pressed")==="true",f=!1;function x(){o.setAttribute("aria-pressed",String(t))}function T(){x()}function E(v,S=!1){const C=!!v;f||t===C||(t=C,o.setAttribute("aria-pressed",String(t)),T(t?"Following":"Follow"),i&&(i.textContent=t?"Following in this preview. Click again to unfollow.":"No longer following in this preview."),S&&(o.dispatchEvent(new s.CustomEvent("followchange",{bubbles:!0,detail:{following:C}})),w?.(C)))}function b(){!o.disabled&&o.getAttribute("aria-disabled")!=="true"&&E(!t,!0)}function q(){l.matches&&x()}o.type="button",!o.hasAttribute("aria-label")&&!o.hasAttribute("aria-labelledby")&&o.setAttribute("aria-label","Follow"),o.setAttribute("aria-pressed",String(t)),x(),o.disabled=!1,o.addEventListener("click",b),l.addEventListener("change",q);const A={setFollowing:v=>E(v),reset(){f||(t=!1,o.setAttribute("aria-pressed","false"),x(),i&&(i.textContent=p))},destroy(){f||(f=!0,x(),o.disabled=!0,o.removeEventListener("click",b),l.removeEventListener("change",q),n.delete(o))}};return n.set(o,A),A}return{mount:e}})()}function y(n,p={},{preview:e=!1}={}){if(!n||typeof n.attachShadow!="function")throw new TypeError("A DOM host is required");const o=n.shadowRoot||n.attachShadow({mode:"open"});o.innerHTML=d;const i=n.ownerDocument.createElement("style"),w=N;i.textContent=k.replaceAll("./instrument-sans-variable.woff2",w)+a(1,[]),o.prepend(i);const h=o.querySelector(".sl-follow");if(!h)throw o.replaceChildren(),new Error("Missing component root");const m=g(n.ownerDocument,w);let c,s=!1;try{const l=F(),t={};if(r==="upload"&&(t.input=o.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(r)&&(t.feedback=o.querySelector("."+r+"-feedback")),e&&typeof l.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(c=(e?l.mountPreview:l.mount)(h,{...t,...p}),typeof c?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(l){throw m(),o.replaceChildren(),l}return new Proxy(c,{get(l,t){if(t==="destroy")return()=>{if(!s){s=!0;try{l.destroy()}finally{m(),o.replaceChildren()}}};const f=Reflect.get(l,t,l);return typeof f=="function"?f.bind(l):f}})}return{mountInto:y,variant:"follow-icon"}}};function H(_,g,a){const r=L[g];if(!r)return;const d=[_.shadowRoot].filter(Boolean);for(let k=0;k<d.length;k++){const F=d[k];for(const y of F.querySelectorAll("style")){let u=y.textContent;for(const n of r){const p=R(n[a]);for(const e of["white","black","blue"]){const o=R(n[e]);if(o!==p&&u.includes(o)){u=u.replaceAll(o,p);break}}}u!==y.textContent&&(y.textContent=u)}for(const y of F.querySelectorAll("*"))y.shadowRoot&&d.push(y.shadowRoot)}}/*! Bundled Instrument Sans font license (unchanged):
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

*/export{J as default};
