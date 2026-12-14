<style>
/*
MIT License

Copyright (c) 2023 Uiverse.io

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
Component by jerry_9591: https://uiverse.io/jerry_9591/fuzzy-firefox-30
*/

/* ! tailwindcss v3.4.17 | MIT License | https://tailwindcss.com */*,::after,::before{box-sizing:border-box;border-width:0;border-style:solid;border-color:#e5e7eb}::after,::before{--tw-content:''}:host,html{line-height:1.5;-webkit-text-size-adjust:100%;-moz-tab-size:4;tab-size:4;font-family:ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";font-feature-settings:normal;font-variation-settings:normal;-webkit-tap-highlight-color:transparent}body{margin:0;line-height:inherit}hr{height:0;color:inherit;border-top-width:1px}abbr:where([title]){-webkit-text-decoration:underline dotted;text-decoration:underline dotted}h1,h2,h3,h4,h5,h6{font-size:inherit;font-weight:inherit}a{color:inherit;text-decoration:inherit}b,strong{font-weight:bolder}code,kbd,pre,samp{font-family:ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;font-feature-settings:normal;font-variation-settings:normal;font-size:1em}small{font-size:80%}sub,sup{font-size:75%;line-height:0;position:relative;vertical-align:baseline}sub{bottom:-.25em}sup{top:-.5em}table{text-indent:0;border-color:inherit;border-collapse:collapse}button,input,optgroup,select,textarea{font-family:inherit;font-feature-settings:inherit;font-variation-settings:inherit;font-size:100%;font-weight:inherit;line-height:inherit;letter-spacing:inherit;color:inherit;margin:0;padding:0}button,select{text-transform:none}button,input:where([type=button]),input:where([type=reset]),input:where([type=submit]){-webkit-appearance:button;background-color:transparent;background-image:none}:-moz-focusring{outline:auto}:-moz-ui-invalid{box-shadow:none}progress{vertical-align:baseline}::-webkit-inner-spin-button,::-webkit-outer-spin-button{height:auto}[type=search]{-webkit-appearance:textfield;outline-offset:-2px}::-webkit-search-decoration{-webkit-appearance:none}::-webkit-file-upload-button{-webkit-appearance:button;font:inherit}summary{display:list-item}blockquote,dd,dl,figure,h1,h2,h3,h4,h5,h6,hr,p,pre{margin:0}fieldset{margin:0;padding:0}legend{padding:0}menu,ol,ul{list-style:none;margin:0;padding:0}dialog{padding:0}textarea{resize:vertical}input::placeholder,textarea::placeholder{opacity:1;color:#9ca3af}[role=button],button{cursor:pointer}:disabled{cursor:default}audio,canvas,embed,iframe,img,object,svg,video{display:block;vertical-align:middle}img,video{max-width:100%;height:auto}[hidden]:where(:not([hidden=until-found])){display:none}.absolute{position:absolute}.relative{position:relative}.inset-0{inset:0px}.bottom-4{bottom:1rem}.bottom-\[-10\%\]{bottom:-10%}.left-4{left:1rem}.left-\[-10\%\]{left:-10%}.right-\[-10\%\]{right:-10%}.top-\[-10\%\]{top:-10%}.z-10{z-index:10}.z-20{z-index:20}.z-30{z-index:30}.m-\[2px\]{margin:2px}.mx-4{margin-left:1rem;margin-right:1rem}.mb-1{margin-bottom:0.25rem}.mt-2{margin-top:0.5rem}.flex{display:flex}.grid{display:grid}.h-14{height:3.5rem}.h-16{height:4rem}.h-2{height:0.5rem}.h-24{height:6rem}.h-44{height:11rem}.h-56{height:14rem}.h-6{height:1.5rem}.h-\[40\%\]{height:40%}.h-\[50\%\]{height:50%}.h-\[calc\(100\%-4px\)\]{height:calc(100% - 4px)}.h-full{height:100%}.w-14{width:3.5rem}.w-2{width:0.5rem}.w-24{width:6rem}.w-44{width:11rem}.w-6{width:1.5rem}.w-\[40\%\]{width:40%}.w-\[50\%\]{width:50%}.w-\[calc\(100\%-4px\)\]{width:calc(100% - 4px)}.w-full{width:100%}.flex-1{flex:1 1 0%}@keyframes pulse{50%{opacity:.5}}.animate-pulse{animation:pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite}.grid-cols-3{grid-template-columns:repeat(3, minmax(0, 1fr))}.flex-col{flex-direction:column}.items-start{align-items:flex-start}.items-center{align-items:center}.justify-center{justify-content:center}.justify-between{justify-content:space-between}.gap-2{gap:0.5rem}.gap-4{gap:1rem}.space-y-1 > :not([hidden]) ~ :not([hidden]){--tw-space-y-reverse:0;margin-top:calc(0.25rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(0.25rem * var(--tw-space-y-reverse))}.space-y-4 > :not([hidden]) ~ :not([hidden]){--tw-space-y-reverse:0;margin-top:calc(1rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(1rem * var(--tw-space-y-reverse))}.overflow-hidden{overflow:hidden}.rounded-2xl{border-radius:1rem}.rounded-\[30px\]{border-radius:30px}.rounded-full{border-radius:9999px}.rounded-lg{border-radius:0.5rem}.rounded-md{border-radius:0.375rem}.border{border-width:1px}.border-2{border-width:2px}.border-l-2{border-left-width:2px}.border-amber-200\/50{border-color:rgb(253 230 138 / 0.5)}.border-amber-500\/20{border-color:rgb(245 158 11 / 0.2)}.border-amber-500\/30{border-color:rgb(245 158 11 / 0.3)}.border-white\/10{border-color:rgb(255 255 255 / 0.1)}.border-white\/5{border-color:rgb(255 255 255 / 0.05)}.bg-\[\#050507\]{--tw-bg-opacity:1;background-color:rgb(5 5 7 / var(--tw-bg-opacity, 1))}.bg-\[\#0a0a0a\]{--tw-bg-opacity:1;background-color:rgb(10 10 10 / var(--tw-bg-opacity, 1))}.bg-amber-400{--tw-bg-opacity:1;background-color:rgb(251 191 36 / var(--tw-bg-opacity, 1))}.bg-amber-500{--tw-bg-opacity:1;background-color:rgb(245 158 11 / var(--tw-bg-opacity, 1))}.bg-amber-500\/10{background-color:rgb(245 158 11 / 0.1)}.bg-black\/90{background-color:rgb(0 0 0 / 0.9)}.bg-blue-500\/5{background-color:rgb(59 130 246 / 0.05)}.bg-white\/\[0\.03\]{background-color:rgb(255 255 255 / 0.03)}.bg-\[radial-gradient\(\#333_1px\2c transparent_1px\)\]{background-image:radial-gradient(#333 1px,transparent 1px)}.bg-gradient-to-b{background-image:linear-gradient(to bottom, var(--tw-gradient-stops))}.bg-gradient-to-br{background-image:linear-gradient(to bottom right, var(--tw-gradient-stops))}.bg-gradient-to-t{background-image:linear-gradient(to top, var(--tw-gradient-stops))}.from-amber-300{--tw-gradient-from:#fcd34d var(--tw-gradient-from-position);--tw-gradient-to:rgb(252 211 77 / 0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from), var(--tw-gradient-to)}.from-black{--tw-gradient-from:#000 var(--tw-gradient-from-position);--tw-gradient-to:rgb(0 0 0 / 0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from), var(--tw-gradient-to)}.from-transparent{--tw-gradient-from:transparent var(--tw-gradient-from-position);--tw-gradient-to:rgb(0 0 0 / 0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from), var(--tw-gradient-to)}.from-zinc-500{--tw-gradient-from:#71717a var(--tw-gradient-from-position);--tw-gradient-to:rgb(113 113 122 / 0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from), var(--tw-gradient-to)}.via-amber-500\/10{--tw-gradient-to:rgb(245 158 11 / 0)  var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from), rgb(245 158 11 / 0.1) var(--tw-gradient-via-position), var(--tw-gradient-to)}.via-zinc-800{--tw-gradient-to:rgb(39 39 42 / 0)  var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from), #27272a var(--tw-gradient-via-position), var(--tw-gradient-to)}.to-amber-600{--tw-gradient-to:#d97706 var(--tw-gradient-to-position)}.to-transparent{--tw-gradient-to:transparent var(--tw-gradient-to-position)}.to-zinc-500{--tw-gradient-to:#71717a var(--tw-gradient-to-position)}.p-3{padding:0.75rem}.p-6{padding:1.5rem}.px-2{padding-left:0.5rem;padding-right:0.5rem}.px-4{padding-left:1rem;padding-right:1rem}.px-6{padding-left:1.5rem;padding-right:1.5rem}.px-8{padding-left:2rem;padding-right:2rem}.py-0\.5{padding-top:0.125rem;padding-bottom:0.125rem}.py-1\.5{padding-top:0.375rem;padding-bottom:0.375rem}.py-6{padding-top:1.5rem;padding-bottom:1.5rem}.pb-2{padding-bottom:0.5rem}.pl-4{padding-left:1rem}.text-center{text-align:center}.text-2xl{font-size:1.5rem;line-height:2rem}.text-3xl{font-size:1.875rem;line-height:2.25rem}.text-\[10px\]{font-size:10px}.text-\[11px\]{font-size:11px}.text-\[12px\]{font-size:12px}.text-xl{font-size:1.25rem;line-height:1.75rem}.font-black{font-weight:900}.font-bold{font-weight:700}.font-semibold{font-weight:600}.uppercase{text-transform:uppercase}.italic{font-style:italic}.leading-snug{line-height:1.375}.tracking-\[0\.4em\]{letter-spacing:0.4em}.tracking-tighter{letter-spacing:-0.05em}.tracking-wide{letter-spacing:0.025em}.tracking-widest{letter-spacing:0.1em}.text-amber-400{--tw-text-opacity:1;color:rgb(251 191 36 / var(--tw-text-opacity, 1))}.text-amber-500{--tw-text-opacity:1;color:rgb(245 158 11 / var(--tw-text-opacity, 1))}.text-amber-500\/20{color:rgb(245 158 11 / 0.2)}.text-black{--tw-text-opacity:1;color:rgb(0 0 0 / var(--tw-text-opacity, 1))}.text-blue-400{--tw-text-opacity:1;color:rgb(96 165 250 / var(--tw-text-opacity, 1))}.text-emerald-400{--tw-text-opacity:1;color:rgb(52 211 153 / var(--tw-text-opacity, 1))}.text-white{--tw-text-opacity:1;color:rgb(255 255 255 / var(--tw-text-opacity, 1))}.text-zinc-400{--tw-text-opacity:1;color:rgb(161 161 170 / var(--tw-text-opacity, 1))}.text-zinc-500{--tw-text-opacity:1;color:rgb(113 113 122 / var(--tw-text-opacity, 1))}.opacity-30{opacity:0.3}.shadow-\[0_0_12px_\#fbbf24\]{--tw-shadow:0 0 12px #fbbf24;--tw-shadow-colored:0 0 12px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.shadow-\[0_0_20px_rgba\(251\2c 191\2c 36\2c 0\.3\)\]{--tw-shadow:0 0 20px rgba(251,191,36,0.3);--tw-shadow-colored:0 0 20px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.shadow-\[0_0_30px_\#f59e0b\]{--tw-shadow:0 0 30px #f59e0b;--tw-shadow-colored:0 0 30px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.shadow-\[0_20px_60px_rgba\(0\2c 0\2c 0\2c 0\.8\)\]{--tw-shadow:0 20px 60px rgba(0,0,0,0.8);--tw-shadow-colored:0 20px 60px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.blur-3xl{--tw-blur:blur(64px);filter:var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow)}.blur-\[150px\]{--tw-blur:blur(150px);filter:var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow)}.backdrop-blur-xl{--tw-backdrop-blur:blur(24px);-webkit-backdrop-filter:var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);backdrop-filter:var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia)}.transition-all{transition-property:all;transition-timing-function:cubic-bezier(0.4, 0, 0.2, 1);transition-duration:150ms}.transition-colors{transition-property:color, background-color, border-color, fill, stroke, -webkit-text-decoration-color;transition-property:color, background-color, border-color, text-decoration-color, fill, stroke;transition-property:color, background-color, border-color, text-decoration-color, fill, stroke, -webkit-text-decoration-color;transition-timing-function:cubic-bezier(0.4, 0, 0.2, 1);transition-duration:150ms}.transition-transform{transition-property:transform;transition-timing-function:cubic-bezier(0.4, 0, 0.2, 1);transition-duration:150ms}.duration-300{transition-duration:300ms}.duration-700{transition-duration:700ms}.\[background-size\:12px_12px\]{background-size:12px 12px}.hover\:border-amber-500\/40:hover{border-color:rgb(245 158 11 / 0.4)}.hover\:border-blue-500\/40:hover{border-color:rgb(59 130 246 / 0.4)}.hover\:border-emerald-500\/40:hover{border-color:rgb(16 185 129 / 0.4)}.hover\:bg-white\/\[0\.08\]:hover{background-color:rgb(255 255 255 / 0.08)}.group:hover .group-hover\:scale-110{--tw-scale-x:1.1;--tw-scale-y:1.1;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.group:hover .group-hover\:border-amber-500{--tw-border-opacity:1;border-color:rgb(245 158 11 / var(--tw-border-opacity, 1))}
</style>
<div class="viewport-wrapper">
  <div class="background-decor">
    <div
      class="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-amber-500/10 blur-[150px] rounded-full"
    ></div>
    <div
      class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 blur-[150px] rounded-full"
    ></div>
  </div>

  <div class="card-scaler" id="scaler">
    <div class="card-container relative" id="card">
      <div
        class="card-inner relative bg-gradient-to-br from-zinc-500 via-zinc-800 to-zinc-500 shadow-[0_20px_60px_rgba(0,0,0,0.8)]"
      >
        <div class="reflection-layer"></div>

        <div class="holographic-layer"></div>

        <div
          class="relative w-full h-full bg-[#050507] rounded-[30px] overflow-hidden flex flex-col border border-white/10 m-[2px] w-[calc(100%-4px)] h-[calc(100%-4px)] z-10"
        >
          <div class="p-6 pb-2 flex justify-between items-start z-30">
            <div class="space-y-1">
              <div class="flex items-center gap-2">
                <span
                  class="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_12px_#fbbf24]"
                ></span>
                <div
                  class="text-[10px] font-sync font-bold tracking-[0.4em] text-amber-500 uppercase"
                >
                  Ultra Rare
                </div>
              </div>
              <div
                class="text-3xl font-black text-white tracking-tighter uppercase italic"
              >
                Aether Glitcher
              </div>
            </div>
            <div
              class="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-300 to-amber-600 border-2 border-amber-200/50 shadow-[0_0_20px_rgba(251,191,36,0.3)]"
            >
              <span class="text-2xl font-black text-black">4</span>
            </div>
          </div>

          <div
            class="relative h-56 mx-4 mt-2 rounded-2xl overflow-hidden bg-[#0a0a0a] border border-white/5 group z-20"
          >
            <div
              class="absolute inset-0 opacity-30 bg-[radial-gradient(#333_1px,transparent_1px)] [background-size:12px_12px]"
            ></div>
            <div
              class="absolute inset-0 scan-effect bg-gradient-to-b from-transparent via-amber-500/10 to-transparent h-16 w-full"
            ></div>

            <div class="absolute inset-0 flex items-center justify-center">
              <svg
                class="w-44 h-44 text-amber-500/20 transition-transform duration-700 group-hover:scale-110"
                viewBox="0 0 100 100"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="0.2"
                ></circle>
                <path
                  d="M50 15 L85 85 L50 70 L15 85 Z"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="0.5"
                ></path>
                <circle
                  cx="50"
                  cy="50"
                  r="5"
                  fill="currentColor"
                  class="animate-pulse"
                ></circle>
              </svg>
              <div
                class="absolute w-24 h-24 rounded-full bg-amber-500/10 blur-3xl"
              ></div>
              <div
                class="w-6 h-6 bg-amber-500 rounded-full shadow-[0_0_30px_#f59e0b]"
              ></div>
            </div>

            <div
              class="absolute bottom-4 left-4 px-4 py-1.5 bg-black/90 backdrop-blur-xl border border-amber-500/30 rounded-lg"
            >
              <div
                class="text-[10px] font-black text-amber-400 tracking-widest uppercase italic"
              >
                Quantum Assassin
              </div>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-4 px-6 py-6 z-30">
            <div
              class="flex flex-col items-center p-3 rounded-2xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.08] hover:border-amber-500/40 transition-all duration-300"
            >
              <span
                class="text-amber-500 text-[10px] font-black mb-1 tracking-widest"
                >ATK</span
              >
              <span class="text-white text-xl font-black">82</span>
            </div>
            <div
              class="flex flex-col items-center p-3 rounded-2xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.08] hover:border-blue-500/40 transition-all duration-300"
            >
              <span
                class="text-blue-400 text-[10px] font-black mb-1 tracking-widest"
                >DEF</span
              >
              <span class="text-white text-xl font-black">45</span>
            </div>
            <div
              class="flex flex-col items-center p-3 rounded-2xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.08] hover:border-emerald-500/40 transition-all duration-300"
            >
              <span
                class="text-emerald-400 text-[10px] font-black mb-1 tracking-widest"
                >SPD</span
              >
              <span class="text-white text-xl font-black">94</span>
            </div>
          </div>

          <div class="flex-1 px-8 space-y-4 z-30">
            <div class="group/item">
              <div class="flex justify-between items-center mb-1">
                <div
                  class="text-[12px] font-black text-amber-400 uppercase tracking-tighter italic"
                >
                  Phase Decay
                </div>
                <span
                  class="text-[10px] px-2 py-0.5 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-md font-bold"
                  >2 ENG</span
                >
              </div>
              <div
                class="text-[11px] text-zinc-400 leading-snug pl-4 border-l-2 border-amber-500/30 group-hover:border-amber-500 transition-colors duration-300"
              >
                Ignore armor. If target is below 25% HP, execute instantly with
                100% precision.
              </div>
            </div>
            <div class="group/item">
              <div class="flex justify-between items-center mb-1">
                <div
                  class="text-[12px] font-black text-amber-400 uppercase tracking-tighter italic"
                >
                  Chained Leak
                </div>
                <span
                  class="text-[10px] px-2 py-0.5 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-md font-bold"
                  >3 ENG</span
                >
              </div>
              <div
                class="text-[11px] text-zinc-400 leading-snug pl-4 border-l-2 border-amber-500/30 group-hover:border-amber-500 transition-colors duration-300"
              >
                Deal 15 DMG to 3 random targets and disable their highest tier
                ability.
              </div>
            </div>
          </div>

          <div class="p-6 bg-gradient-to-t from-black to-transparent">
            <div
              class="text-center text-[10px] italic text-zinc-500 font-semibold tracking-wide"
            >
              "Reality is just code waiting to be re-written."
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
