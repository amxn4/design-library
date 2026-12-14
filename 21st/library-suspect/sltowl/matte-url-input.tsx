"use client";import{jsx as Y,jsxs as G}from"react/jsx-runtime";import{forwardRef as X,useEffect as B,useImperativeHandle as H,useLayoutEffect as j,useRef as U,useState as M}from"react";const $=X(function({palette:_="white",presentation:i="url-input",initialOptions:e={},callbacks:o={},preview:g=!1,resetKey:z=0,onReady:v,onError:n,className:C,style:k,...c},a){const p=Object.hasOwn(D,i)?i:"url-input",l=U("white"),r=U("white");j(()=>{const t=["white","black","blue"].includes(_)?_:"white";l.current=t,d.current&&r.current!==t&&(J(d.current,p,t),r.current=t)},[_,p]);const d=U(null),u=U(null),s=U({callbacks:o,onReady:v,onError:n}),b=U(e),[m,A]=M(0),[y,S]=M("pending");j(()=>{s.current={callbacks:o,onReady:v,onError:n},b.current=e});const R=Object.keys(o).sort().join("\0");return H(a,()=>({reset(){typeof u.current?.reset=="function"?u.current.reset():A(t=>t+1)},cancel(){u.current?.cancel?.()},get state(){const t=u.current?.state;return t===void 0?void 0:structuredClone(t)},get controller(){return u.current}}),[]),B(()=>{let t=!0;S("pending");const h=R?R.split("\0"):[],T=Object.fromEntries(h.map(f=>[f,(...q)=>{const E=s.current.callbacks[f];if(typeof E!="function")throw new TypeError(`Missing callback: ${f}`);return E(...q)}]));try{const{mountInto:f}=D[p](()=>l.current),q=f(d.current,{...b.current,...T},{preview:g});u.current=q,r.current=l.current,S("ready"),s.current.onReady?.(q)}catch(f){t&&(S("error"),s.current.onError?.(f))}return()=>{t=!1;const f=u.current;u.current=null,f?.destroy()}},[R,g,z,m,p]),G("div",{...c,className:C,style:k,"data-sl-react":p,"aria-busy":y==="pending",children:[Y("div",{ref:d}),y==="pending"&&Y("span",{role:"status",children:"Loading component\u2026"}),y==="error"&&Y("span",{role:"alert",children:"Component could not start. Check its required callbacks."})]})});var Q=$;const N="https://cdn.21st.dev/assets/mirror/aa/aa72922aafcc0dc18f36ec1d805b0212057dabe8b9d5b8b57f67035aea1b826d.woff2",V={"url-input":[{white:`@font-face { font-family: "Instrument Sans"; src: url("./instrument-sans-variable.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
.sl-field { --field-ink: rgb(248 249 251 / 1); --field-hover: rgb(245 246 248 / 1); --field-active: rgb(241 242 244 / 1); --field-text: rgb(51 63 77 / 1); --field-muted: rgb(83 97 111 / 1); --field-focus: rgb(230 231 233 / 1); --field-ease: cubic-bezier(.4, 0, .2, 1); position: relative; width: min(300px, 100%); color: var(--field-text); font-family: "Instrument Sans", sans-serif; text-align: left; }
.sl-field *, .sl-field ::before, .sl-field ::after { box-sizing: border-box; }
.sl-field [hidden] { display: none !important; }
.sl-field .sl-field__control { position: relative; height: 60px; border: 1px solid transparent; border-radius: 13px; background: var(--field-ink); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; transition: background-color 360ms ease, border-color 360ms ease, box-shadow 420ms var(--field-ease); }
.sl-field .sl-field__control:hover { background: var(--field-hover); }
.sl-field .sl-field__control:focus-within { border-color: rgb(91, 103, 117); box-shadow: rgba(92, 92, 92, 0.14) 0px 0px 0px 3px, rgba(255, 255, 255, 0.07) 0px 1px inset; }
.sl-field .sl-field__input { display: block; width: 100%; height: 100%; margin: 0px; padding: 24px 16px 7px; border: 0px; border-radius: inherit; outline: none; background: transparent; color: var(--field-text); caret-color: var(--field-text); font: 450 16px / 1.25 "Instrument Sans", sans-serif; letter-spacing: -0.01em; }
.sl-field .sl-field__input::placeholder { color: transparent; }
.sl-field .sl-field__input:focus-visible { outline: none; }
.sl-field .sl-field__label { position: absolute; top: 19px; left: 16px; max-width: calc(100% - 32px); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; pointer-events: none; color: var(--field-muted); font: 450 16px / 20px "Instrument Sans", sans-serif; letter-spacing: -0.01em; transform-origin: left top; transition: transform 460ms var(--field-ease), color 360ms ease; }
.sl-field .sl-field__input:focus ~ .sl-field__label, .sl-field .sl-field__input:not(:placeholder-shown) ~ .sl-field__label { transform: translateY(-10px) scale(0.8); color: rgb(75, 87, 101); }
.sl-field .sl-field__input:disabled { opacity: 0.55; cursor: not-allowed; }
.sl-field .sl-field__helper { min-height: 36px; margin: 10px 2px 0px; color: rgb(95, 95, 95); font: 400 12px / 1.5 "Instrument Sans", sans-serif; transition: opacity 300ms; }
.sl-field .sl-field__action, .sl-field .sl-field__step { display: grid; place-items: center; flex: 0 0 auto; padding: 0px; border: 0px; border-radius: 8px; background: transparent; color: rgb(74, 86, 100); cursor: pointer; touch-action: manipulation; transition: background-color 180ms, color 180ms; }
.sl-field .sl-field__action { position: absolute; right: 7px; top: 11px; width: 36px; height: 36px; }
.sl-field .sl-field__action:hover, .sl-field .sl-field__step:hover { background: var(--field-active); color: var(--field-text); }
.sl-field .sl-field__action:focus-visible, .sl-field .sl-field__step:focus-visible { outline: rgb(68, 80, 94) solid 2px; outline-offset: -2px; }
.sl-field .sl-field__action:disabled, .sl-field .sl-field__step:disabled { opacity: 0.35; background: transparent; cursor: not-allowed; }
.sl-field .sl-field__action svg, .sl-field .sl-field__step svg, .sl-field .sl-field__leading, .sl-field .sl-field__validation { display: block; width: 20px; height: 20px; fill: none; stroke: currentcolor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
.sl-field.sl-field--search .sl-field__input { padding-left: 52px; padding-right: 44px; }
.sl-field.sl-field--search .sl-field__label { left: 52px; max-width: calc(100% - 96px); }
.sl-field .sl-field__leading { position: absolute; top: 15px; left: 13px; width: 28px; height: 28px; stroke-width: 1.9; color: rgb(63, 75, 89); pointer-events: none; transform-origin: center center; }
.sl-field.sl-field--search input::-webkit-search-cancel-button, .sl-field.sl-field--search input::-webkit-search-decoration { appearance: none; }
.sl-field .sl-field__popup { position: absolute; z-index: 5; top: 68px; left: 0px; right: 0px; padding: 6px; border: 1px solid rgb(235, 236, 238); border-radius: 13px; background: var(--field-ink); box-shadow: rgba(0, 0, 0, 0.12) 0px 8px 20px; opacity: 0; visibility: hidden; pointer-events: none; transform: translateY(-6px); transition: opacity 300ms ease, transform 420ms var(--field-ease), visibility 0s 420ms; }
.sl-field[data-search-open="true"] .sl-field__popup { opacity: 1; visibility: visible; pointer-events: auto; transform: translateY(0px); transition-delay: 0s; }
.sl-field[data-search-open="true"] .sl-field__helper { opacity: 0; }
.sl-field .sl-field__options { list-style: none; margin: 0px; padding: 0px; }
.sl-field .sl-field__option { display: flex; align-items: center; min-height: 34px; padding: 7px 10px; border-radius: 7px; color: var(--field-text); font-size: 14px; line-height: 20px; cursor: pointer; }
.sl-field .sl-field__option:hover, .sl-field .sl-field__option[aria-selected="true"] { background: var(--field-active); }
.sl-field .sl-field__empty { margin: 0px; padding: 9px 10px; color: rgb(78, 90, 104); font-size: 13px; line-height: 1.5; }
.sl-field.sl-field--email .sl-field__input, .sl-field.sl-field--password .sl-field__input { padding-right: 48px; }
.sl-field.sl-field--email .sl-field__label, .sl-field.sl-field--password .sl-field__label { max-width: calc(100% - 68px); }
.sl-field .sl-field__validation { position: absolute; top: 16px; right: 12px; width: 26px; height: 26px; border-radius: 50%; background: rgba(255, 255, 255, 0.035); stroke-width: 1.15; color: var(--field-text); opacity: 0; pointer-events: none; transition: opacity 300ms; }
.sl-field .sl-field__valid-icon, .sl-field .sl-field__invalid-icon { opacity: 0; transition: opacity 140ms; }
.sl-field .sl-field__invalid-icon { stroke-width: 1.05; }
.sl-field .sl-field__validation path { stroke-dasharray: 1; stroke-dashoffset: 1; transition: opacity 140ms, stroke-dashoffset 140ms; transition-duration: 140ms, 0s; transition-delay: 0s, 140ms; }
.sl-field[data-validation="invalid"] .sl-field__validation, .sl-field[data-validation="valid"] .sl-field__validation { opacity: 1; }
.sl-field[data-validation="valid"] .sl-field__valid-icon, .sl-field[data-validation="invalid"] .sl-field__invalid-icon { opacity: 1; transition: opacity 220ms 140ms; }
.sl-field[data-validation="valid"] .sl-field__valid-icon { stroke-dashoffset: 0; transition: opacity 220ms ease 140ms, stroke-dashoffset 440ms var(--field-ease) 140ms; }
.sl-field[data-validation="invalid"] .sl-field__invalid-icon path { stroke-dashoffset: 0; transition: stroke-dashoffset 360ms var(--field-ease) 140ms; }
.sl-field[data-validation="invalid"] .sl-field__invalid-icon path + path { transition-delay: 240ms; }
.sl-field[data-validation="invalid"] .sl-field__control { border-color: rgb(80, 92, 106); }
.sl-field[data-validation="invalid"] .sl-field__helper { color: rgb(60, 60, 60); }
.sl-field.sl-field--password .sl-field__input { padding-right: 58px; }
.sl-field .sl-field__reveal { top: 7px; right: 5px; width: 44px; height: 44px; border-radius: 10px; }
.sl-field .sl-field__reveal svg { width: 32px; height: 24px; overflow: visible; stroke: currentcolor; stroke-width: 1.35; }
.sl-field .sl-field__eyes-open, .sl-field .sl-field__eyes-closed { transform-box: fill-box; transform-origin: center center; transition: opacity 220ms ease, transform 440ms var(--field-ease); }
.sl-field .sl-field__eyes-open { opacity: 0; transform: scaleY(0.25); }
.sl-field .sl-field__eyes-open circle { fill: currentcolor; stroke: none; transform-box: fill-box; transform-origin: center center; transform: scale(0.3); transition: transform 380ms var(--field-ease); }
.sl-field .sl-field__eyes-closed { opacity: 1; transform: scaleY(1); }
.sl-field[data-visible="true"] .sl-field__eyes-open { opacity: 1; transform: scaleY(1); transition-delay: 120ms, 0s; }
.sl-field[data-visible="true"] .sl-field__eyes-open circle { transform: scale(1); transition-delay: 180ms; }
.sl-field[data-visible="true"] .sl-field__eyes-closed { opacity: 0; transform: scaleY(0.2); }
.sl-field.sl-field--number .sl-field__input { padding-right: 92px; appearance: textfield; }
.sl-field.sl-field--number .sl-field__input::-webkit-inner-spin-button, .sl-field.sl-field--number .sl-field__input::-webkit-outer-spin-button { appearance: none; margin: 0px; }
.sl-field.sl-field--number .sl-field__label { max-width: calc(100% - 108px); }
.sl-field .sl-field__steps { position: absolute; top: 11px; right: 7px; display: flex; gap: 2px; }
.sl-field .sl-field__step { width: 36px; height: 36px; }
@media (prefers-reduced-motion: reduce) {
  .sl-field *, .sl-field ::before, .sl-field ::after { transition: none !important; animation: auto ease 0s 1 normal none running none !important; }
  .sl-field .sl-field__popup { transform: none !important; }
}
@media (forced-colors: active) {
  .sl-field .sl-field__control, .sl-field .sl-field__popup { forced-color-adjust: none; border-color: fieldtext; color: fieldtext; box-shadow: none; background: field !important; }
  .sl-field .sl-field__input, .sl-field .sl-field__label, .sl-field .sl-field__leading, .sl-field .sl-field__validation, .sl-field .sl-field__option, .sl-field .sl-field__action, .sl-field .sl-field__step, .sl-field .sl-field__empty { color: fieldtext !important; caret-color: fieldtext; }
  .sl-field .sl-field__control:focus-within { outline: highlight solid 2px; outline-offset: 3px; }
  .sl-field .sl-field__option[aria-selected="true"], .sl-field .sl-field__option:hover, .sl-field .sl-field__action:hover, .sl-field .sl-field__step:hover { background: highlight; color: highlighttext !important; }
  .sl-field .sl-field__helper { color: canvastext; }
}
.sl-field.sl-field--textarea .sl-field__control { height: 60px; min-height: 60px; max-height: 180px; transition: height 420ms var(--field-ease), background-color 360ms ease, border-color 360ms ease, box-shadow 420ms var(--field-ease); }
.sl-field.sl-field--textarea .sl-field__input { min-height: 0px; padding: 30px 16px 24px; resize: none; overflow: hidden; line-height: 1.45; scrollbar-width: none; }
.sl-field.sl-field--textarea .sl-field__input::-webkit-scrollbar { display: none; width: 0px; height: 0px; }
.sl-field.sl-field--textarea .sl-field__label { top: 18px; }
.sl-field .sl-field__counter { position: absolute; right: 13px; bottom: 7px; display: flex; gap: 2px; color: rgb(83, 100, 120); font-size: 11px; line-height: 16px; font-variant-numeric: tabular-nums; pointer-events: none; }
.sl-field.sl-field--textarea .sl-field__input:focus ~ .sl-field__label, .sl-field.sl-field--textarea .sl-field__input:not(:placeholder-shown) ~ .sl-field__label { transform: translateY(-13px) scale(0.76); }
.sl-field.sl-field--url .sl-field__input { padding-left: 50px; padding-right: 48px; }
.sl-field.sl-field--url .sl-field__label { left: 50px; max-width: calc(100% - 100px); }
.sl-field .sl-field__globe { top: 16px; left: 13px; width: 26px; height: 26px; overflow: visible; stroke-width: 1.35; }
.sl-field .sl-field__globe-axis { transform-box: fill-box; transform-origin: center center; transition: transform 520ms var(--field-ease), opacity 320ms ease; }
.sl-field.sl-field--url[data-validation="valid"] .sl-field__globe { color: rgb(53, 65, 79); }
.sl-field.sl-field--url[data-validation="valid"] .sl-field__globe-axis { transform: scaleX(0.92); }
.sl-field.sl-field--phone .sl-field__input { padding-left: 52px; }
.sl-field.sl-field--phone .sl-field__label { left: 52px; max-width: calc(100% - 70px); }
.sl-field .sl-field__phone { top: 15px; left: 12px; width: 29px; height: 29px; overflow: visible; stroke-width: 1.4; }
.sl-field .sl-field__phone-body { transform-box: fill-box; transform-origin: 54% 58%; }
.sl-field .sl-field__phone-ring { opacity: 0; stroke-dasharray: 1; stroke-dashoffset: 1; }
.sl-field[data-ringing="true"] .sl-field__phone-ring { opacity: 1; stroke-dashoffset: 0; transition: opacity 160ms ease, stroke-dashoffset 320ms var(--field-ease); }
.sl-field[data-ringing="true"] .sl-field__phone-ring--two { transition-delay: 90ms; }
.sl-field.sl-field--amount .sl-field__input { padding-left: 37px; padding-right: 58px; font-variant-numeric: tabular-nums; }
.sl-field.sl-field--amount .sl-field__label { left: 37px; max-width: calc(100% - 100px); }
.sl-field .sl-field__currency, .sl-field .sl-field__currency-code { position: absolute; z-index: 1; pointer-events: none; color: rgb(74, 86, 100); transition: transform 440ms var(--field-ease), color 300ms ease, opacity 300ms ease; }
.sl-field .sl-field__currency { top: 19px; left: 15px; font-size: 18px; font-weight: 520; line-height: 22px; }
.sl-field .sl-field__currency-code { top: 23px; right: 14px; font-size: 11px; line-height: 16px; letter-spacing: 0.04em; }
.sl-field.sl-field--amount .sl-field__control:focus-within .sl-field__currency { color: rgb(53, 65, 79); transform: translateX(-2px); }
.sl-field.sl-field--amount .sl-field__control:focus-within .sl-field__currency-code { color: rgb(53, 65, 79); transform: translateX(2px); }
.sl-field.sl-field--amount[data-amount-state="invalid"] .sl-field__control { border-color: rgb(80, 92, 106); }
.sl-field.sl-field--amount[data-amount-state="invalid"] .sl-field__helper { color: rgb(60, 60, 60); }
.sl-field.sl-field--code { width: min(300px, 100%); }
.sl-code__label { display: block; margin: 0px 0px 10px 2px; color: rgb(95, 95, 95); font: 500 12px / 1.4 "Instrument Sans", sans-serif; }
.sl-code__control { position: relative; height: 46px; }
.sl-code__input { position: absolute; z-index: 2; inset: 0px; width: 100%; height: 100%; padding: 0px; border: 0px; outline: 0px; opacity: 0; cursor: text; caret-color: transparent; }
.sl-code__cells { position: absolute; inset: 0px; display: grid; grid-template-columns: repeat(6, minmax(0px, 1fr)); gap: 7px; pointer-events: none; }
.sl-code__cells span { display: grid; place-items: center; min-width: 0px; border: 1px solid transparent; border-radius: 11px; color: rgb(51, 63, 77); background: var(--field-ink); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px; font-style: normal; font-variant: tabular-nums; font-size-adjust: none; font-language-override: normal; font-kerning: auto; font-optical-sizing: auto; font-feature-settings: normal; font-variation-settings: normal; font-weight: 600; font-stretch: normal; font-size: 18px; line-height: 1; font-family: "Instrument Sans", sans-serif; transition: border-color 300ms ease, background-color 300ms ease, box-shadow 380ms var(--field-ease), transform 380ms var(--field-ease); }
.sl-code__input:focus-visible + .sl-code__cells span.is-active { border-color: rgb(91, 103, 117); background: var(--field-hover); box-shadow: rgba(92, 92, 92, 0.14) 0px 0px 0px 3px, rgba(255, 255, 255, 0.07) 0px 1px inset; transform: translateY(-2px); }
.sl-field[data-result="success"] .sl-code__cells span { color: rgb(56, 68, 82); border-color: rgb(79, 141, 114); background: rgb(35, 75, 58); box-shadow: rgba(255, 255, 255, 0.09) 0px 1px inset, rgba(79, 141, 114, 0.094) 0px 0px 0px 2px; transform: translateY(-2px); }
.sl-field[data-result="error"] .sl-code__cells span { color: rgb(53, 65, 79); border-color: rgb(168, 94, 99); background: rgb(84, 49, 52); box-shadow: rgba(255, 255, 255, 0.07) 0px 1px inset, rgba(168, 94, 99, 0.082) 0px 0px 0px 2px; transform: translateY(1px); }
.sl-field[data-result]:not([data-result="neutral"]) .sl-code__cells span:nth-child(1) { transition-delay: 0ms; }
.sl-field[data-result]:not([data-result="neutral"]) .sl-code__cells span:nth-child(2) { transition-delay: 80ms; }
.sl-field[data-result]:not([data-result="neutral"]) .sl-code__cells span:nth-child(3) { transition-delay: 160ms; }
.sl-field[data-result]:not([data-result="neutral"]) .sl-code__cells span:nth-child(4) { transition-delay: 240ms; }
.sl-field[data-result]:not([data-result="neutral"]) .sl-code__cells span:nth-child(5) { transition-delay: 320ms; }
.sl-field[data-result]:not([data-result="neutral"]) .sl-code__cells span:nth-child(6) { transition-delay: 400ms; }
@media (max-width: 420px) {
  .sl-code__cells { gap: 5px; }
}
@media (prefers-reduced-motion: reduce) {
  .sl-field .sl-field__counter, .sl-field .sl-field__phone-ring, .sl-field .sl-code__cells span { transition: none !important; animation: auto ease 0s 1 normal none running none !important; transform: none !important; }
}
@media (forced-colors: active) {
  .sl-field .sl-code__cells span { forced-color-adjust: none; background: field; border-color: fieldtext; color: fieldtext; box-shadow: none; }
  .sl-field .sl-code__input:focus-visible + .sl-code__cells span.is-active { outline: highlight solid 2px; outline-offset: 2px; }
}

@media (forced-colors: none){.sl-field.sl-field--code[data-result="neutral"] .sl-code__cells span.is-filled{border-color:#a6b5c5}.sl-field.sl-field--code[data-result="success"] .sl-code__cells span,.sl-field.sl-field--code[data-result="error"] .sl-code__cells span{background:var(--field-ink);color:var(--field-text)}}
`,black:[200,-1,1,-1,"1",1,-1,1,-1,"5",1,-1,28,-2,1,"3",1,-2,"57 ",1,"3",1,-4,26,-3,"70",1,-1,"7",1,-1,1,-3,"80",25,"2",1,-1,"5",1,-2,"255",1,-2,"255",26,-2,"201",1,-2,"201",1,"20",1,-2,26,-3,"111",1,-2,1,"15",1,"1",1,-2,"1",782,-1,1,"76",3,-2,"76",3,-1,1,"6",1111,-2,"220",2,-2,"220",2,-1,"22",1,-1,448,-2,"222",2,-2,"222",2,-3,"222",429,-2,"219",2,-2,"219",2,"21",1,-1,758,-2,"242",2,-2,"242",2,-2,"242",337,-3,"94",2,-3,"98",2,-3,"104",979,-2,"214",2,-2,"214",2,"2",1,-1,1721,-2,"197",2,"1",1,-1,"7",3,-2,"97",3566,-2,"157",3,-2,"57",3,-2,"57",840,"2",1,-1,"5",2,-1,"2",1,"5",2,-2,"255",1160,-2,"222",2,-2,"222",2,-3,"222",416,"2",1,-1,"5",2,-1,"2",1,"5",2,-2,"255",131,"2",1,-1,"5",2,-1,"2",1,"5",2,-2,"255",128,-2,"197",2,"1",1,-1,"7",3,-2,"97",828,"2",1,-1,"5",2,-2,"255",2,-2,"255",673,-1,1,"76",3,-2,"76",3,-1,1,"6",226,-2,"248",2,-2,"255",2,-1,1,"53",257,"2",1,-1,"5",2,-1,"2",1,"4",2,-2,"254",1511,-320],blue:[200,-2,1,"5",1,-3,"116",1,-2,1,"54",26,-3,"83",1,-1,"11",1,-1,1,"15",1,-2,27,-2,"80 ",1,"11",1,-1,"1",1,-1,"9",1,-4,24,"2",1,-1,"5",1,-2,"255",1,-2,"255",26,-2,"255",1,-2,"255",1,-3,"255",26,"7",1,-2,1,-2,1,-2,"0",1,-1,1,"141 ",781,-1,1,"76",3,-2,"76",3,-1,1,"6",1111,-1,"2",1,"5",2,-2,"255",2,-3,"255",448,-2,"255",2,-2,"255",2,-3,"255",429,-2,"219",2,-2,"219",2,"21",1,-1,758,-2,"255",2,-1,"2",1,"5",2,-2,"255",337,-2,"7",3,-2,"10",3,-3,"144",979,-2,"255",2,-2,"255",2,-3,"255",1720,-2,"197",2,"1",1,-1,"7",3,-2,"97",3566,-2,"255",2,-3,"255",2,-1,1,-1,"55",840,"2",1,-1,"5",2,-1,"2",1,"5",2,-2,"255",1160,-2,"255",2,-2,"255",2,-3,"255",416,"2",1,-1,"5",2,-1,"2",1,"5",2,-2,"255",131,"2",1,-1,"5",2,-1,"2",1,"5",2,-2,"255",128,-2,"197",2,"1",1,-1,"7",3,-2,"97",828,"2",1,-1,"5",2,-2,"255",2,-2,"255",673,-1,1,"76",3,-2,"76",3,-1,1,"6",226,"2",1,-1,"5",2,-2,"255",2,-1,1,"55",257,"2",1,-1,"5",2,-1,"2",1,"5",2,-2,"255",1518,-1,15,-1,7,-2,"button",1,-1,"k",1,"t .bk-button--canc",2,-1," ",1,"bk-label:i",1,"(.bk-",1,"abel",1,-1,1,"dl",1,",.bk-",1,-1,"abel",1,-1,1,-1,"ancelle",1,"){color:#34404",1,-1,`}
.check-`,2,"y inpu",1,":checked + sp",1,"n,.sl",1,-2,1,-1,1,"ider .dis",1,-2,"a",1,"c",1,"-b",1,-3,"bb",1,-3,"e,",4,-2,"sli",2,-7,"r",1,".",2,"eed-v",1,-1,"lue,",1,-2,"fb",1,"demo .",1,"b-button--qu",1,-2,1,-1,"t",1,-1,"c",1,"lo",1,`:#34404e}
.menu-`,2,-1,"mo .menu",1,"badge{ba",1,"kgr",1,"und:#405b7c;co",5,-6,"fff",1,`
`,1,-5,"m",1,-1,"nu-",1,"emo ",1,-2,"menu",1,-1,1,"t",1,-4,"m:is(:hover,:fo",1,"us,:f",1,-1,"cus-visibl",1,",",1,-1,1,-1,"ri",2,-2,1,-1,"e",1,"ec",1,"ed",1,-2,"tr",1,-2,1,-3,1,-1,`){background:#48668b}
`,6,-1,"mpon",1,-2,"nt .a",1,-1,"count-contro",1,-2,1,":i",1,-4,"(",1,"a",1,-1,1,-1,"cho",1,"c",1,-2,"-button,",1,"a",1,-1,1,-2,"r",1,-4,2,"r",1,-1,")",1,-1,1,-1,"ri",2,"p",3,-14,1,-4,"e",1,"=tru",1,-12,"]",12,-2,"#476487;colo",1,-3,":#",1,-1,`ff}
.ch`,1,-5,"c",1,-2,"-ex",1,-1,1,"usi",1,-1,"ns .sl-check",1,-1,"h",1,-1,"s",1,-4,":ch",1,-1,"cke",1,") .sl",1,"check__",1,"itl",1,-1,"{opaci",1,-1,"y:.96",3]},{white:`:host { display: block; min-width: 0px; max-width: 100%; font-family: "Instrument Sans", sans-serif; }
[hidden] { display: none !important; }
`,black:[142],blue:[142,`
@media(forced-colors:none){.button-kit .bk-button--cancel .bk-label:is(.bk-label-idle,.bk-label-cancelled){color:#34404e}
.check-day input:checked + span,.sl-slider .distance-bubble,.sl-slider .speed-value,.fb-demo .fb-button--quiet{color:#34404e}
.menu-demo .menu-badge{background:#405b7c;color:#fff}
.menu-demo .menu-item:is(:hover,:focus,:focus-visible,[aria-selected=true]){background:#48668b}
.sl-component .account-control :is(.as-choice-button,.as-record)[aria-pressed=true]{background:#476487;color:#fff}
.check-exclusions .sl-check:has(:checked) .sl-check__title{opacity:.96}}
`]}]};function L(x,_){let i=0,e="";for(const o of _)typeof o=="string"?e+=o:o>0?(e+=x.slice(i,i+o),i+=o):i-=o;return e}const P=Object.fromEntries(Object.entries(V).map(([x,_])=>[x,_.map(i=>({white:i.white,black:L(i.white,i.black),blue:L(i.white,i.blue)}))])),O=x=>x.replaceAll("./instrument-sans-variable.woff2",N);function W(x,_){const i=x.head;if(!i)throw new Error("A document head is required for the bundled font");let e=[...i.querySelectorAll("style[data-sl-ui-font]")].find(g=>g.dataset.slUiFont===_);e||(e=x.createElement("style"),e.dataset.slUiFont=_,e.dataset.slUiFontUsers="0",e.textContent=`@font-face{font-family:'Instrument Sans';src:url(${JSON.stringify(_)}) format('woff2');font-weight:400 700;font-style:normal;font-display:swap}`,i.append(e)),e.dataset.slUiFontUsers=String(Number(e.dataset.slUiFontUsers)+1);let o=!1;return()=>{if(o)return;o=!0;const g=Number(e.dataset.slUiFontUsers)-1;g<=0?e.remove():e.dataset.slUiFontUsers=String(g)}}const D={"url-input":x=>{const _=W,i=(n,C=[])=>O(P["url-input"][n][x()]).replace(/var\(--sl-interpolation-(\d+)\)/g,(k,c)=>String(C[c])),e="url-input",o=`<div class="sl-field sl-field--url" id="url-field" data-validation="neutral">
            <div class="sl-field__control">
              <svg class="sl-field__leading sl-field__globe" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.25"/><path class="sl-field__globe-axis" d="M3.9 12h16.2M12 3.75c2.35 2.2 3.55 4.95 3.55 8.25S14.35 18.05 12 20.25M12 3.75C9.65 5.95 8.45 8.7 8.45 12S9.65 18.05 12 20.25"/></svg>
              <input class="sl-field__input" id="demo-url" type="url" placeholder=" " autocomplete="url" spellcheck="false" required aria-describedby="url-help">
              <label class="sl-field__label" for="demo-url">Website URL</label>
              <svg class="sl-field__validation" viewBox="0 0 24 24" fill="none" aria-hidden="true"><g class="sl-field__invalid-icon"><path pathLength="1" d="m8.25 8.25 7.5 7.5"/><path pathLength="1" d="m15.75 8.25-7.5 7.5"/></g><path class="sl-field__valid-icon" pathLength="1" d="m5.5 12 4 4 9-9"/></svg>
            </div>
            <p class="sl-field__helper" id="url-help" role="status" aria-live="polite">Use a complete address such as https://example.com.</p>
          </div>`,g=i(0,[]);function z(){return(()=>{const n=new WeakMap;let C=0;function k(a,p,l=()=>({})){if(n.has(a))return n.get(a);const r=a?.querySelector("input, textarea"),d=r?.tagName==="TEXTAREA"?"textarea":r?.type;if(!r||d!==p)throw new TypeError(`A native ${p} control is required.`);const u=a.ownerDocument,s=u.defaultView,b=new s.AbortController,m=[],A=[];let y=!1;const S=(h,T,f,q={})=>h.addEventListener(T,f,{...q,signal:b.signal}),R=l({root:a,input:r,doc:u,view:s,on:S,resets:m,cleanups:A,alive:()=>!y});r.form&&S(r.form,"reset",h=>queueMicrotask(()=>{!y&&!h.defaultPrevented&&m.forEach(T=>T())}));const t={reset(){y||(r.value=r.defaultValue,m.forEach(h=>h()))},destroy(){y||(y=!0,b.abort(),A.forEach(h=>h()),n.delete(a))}};return Object.defineProperties(t,Object.getOwnPropertyDescriptors(R)),n.set(a,t),t}function c(a){return k(a,"url",({root:p,input:l,view:r,on:d,resets:u,cleanups:s,alive:b})=>{const m=p.querySelector(".sl-field__helper"),A=p.querySelector(".sl-field__globe");if(!m||!A)throw new TypeError("URL needs a globe icon and helper.");const y=m.textContent,S=r.matchMedia("(prefers-reduced-motion: reduce)");let R=null,t=null,h=!1;function T(){r.clearTimeout(R),R=null}function f(){t?.cancel(),t=null}function q(){if(S.matches||!A.animate||t?.playState==="running")return;f(),t=A.animate([{transform:"scale(1) rotate(0)"},{transform:"scale(.95) rotate(-10deg)",offset:.3},{transform:"scale(1.04) rotate(7deg)",offset:.66},{transform:"scale(1) rotate(0)"}],{duration:620,easing:"cubic-bezier(.4,0,.2,1)"});const w=t;w.onfinish=()=>{t===w&&f()}}function E(){T(),p.dataset.validation="neutral",l.removeAttribute("aria-invalid"),m.textContent=y}function F(){if(T(),!b())return l.validity.valid;if(l.disabled||l.readOnly||h)return E(),l.validity.valid;if(!l.value&&!l.required)return E(),!0;const w=l.validity.valid&&/^https?:\/\//i.test(l.value.trim());return p.dataset.validation=w?"valid":"invalid",l.setAttribute("aria-invalid",String(!w)),m.textContent=w?"The link format looks right.":"Start with http:// or https:// and include a complete address.",w}function I(w){E(),l.value&&!h&&!w?.isComposing&&(R=r.setTimeout(F,650))}return d(l,"focus",q),d(l,"pointerdown",w=>{w.button===0&&q()}),d(l,"input",I),d(l,"blur",F),d(l,"compositionstart",()=>{h=!0,E()}),d(l,"compositionend",()=>{h=!1,I()}),d(S,"change",()=>{S.matches&&f()}),u.push(()=>{h=!1,f(),E()}),s.push(()=>{f(),E()}),E(),{validate:F}})}return{mount:c}})()}function v(n,C={},{preview:k=!1}={}){if(!n||typeof n.attachShadow!="function")throw new TypeError("A DOM host is required");const c=n.shadowRoot||n.attachShadow({mode:"open"});c.innerHTML=o;const a=n.ownerDocument.createElement("style"),p=N;a.textContent=g.replaceAll("./instrument-sans-variable.woff2",p)+i(1,[]),c.prepend(a);const l=c.querySelector(".sl-field");if(!l)throw c.replaceChildren(),new Error("Missing component root");const r=_(n.ownerDocument,p);let d,u=!1;try{const s=z(),b={};if(e==="upload"&&(b.input=c.querySelector('input[type="file"]')),["like","copy","download","bookmark","playback","delete","upload","share","follow"].includes(e)&&(b.feedback=c.querySelector("."+e+"-feedback")),k&&typeof s.mountPreview!="function")throw new Error("This source has no preview adapter; supply its documented application callbacks.");if(d=(k?s.mountPreview:s.mount)(l,{...b,...C}),typeof d?.destroy!="function")throw new Error("Missing source cleanup contract")}catch(s){throw r(),c.replaceChildren(),s}return new Proxy(d,{get(s,b){if(b==="destroy")return()=>{if(!u){u=!0;try{s.destroy()}finally{r(),c.replaceChildren()}}};const m=Reflect.get(s,b,s);return typeof m=="function"?m.bind(s):m}})}return{mountInto:v,variant:e}}};function J(x,_,i){const e=P[_];if(!e)return;const o=[x.shadowRoot].filter(Boolean);for(let g=0;g<o.length;g++){const z=o[g];for(const v of z.querySelectorAll("style")){let n=v.textContent;for(const C of e){const k=O(C[i]);for(const c of["white","black","blue"]){const a=O(C[c]);if(a!==k&&n.includes(a)){n=n.replaceAll(a,k);break}}}n!==v.textContent&&(v.textContent=n)}for(const v of z.querySelectorAll("*"))v.shadowRoot&&o.push(v.shadowRoot)}}/*! Bundled Instrument Sans font license (unchanged):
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

*/export{Q as default};
