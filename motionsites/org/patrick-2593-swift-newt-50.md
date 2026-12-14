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
Component by patrick_2593: https://uiverse.io/patrick_2593/swift-newt-50
*/

/* ! tailwindcss v3.4.17 | MIT License | https://tailwindcss.com */*,::after,::before{box-sizing:border-box;border-width:0;border-style:solid;border-color:#e5e7eb}::after,::before{--tw-content:''}:host,html{line-height:1.5;-webkit-text-size-adjust:100%;-moz-tab-size:4;tab-size:4;font-family:ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";font-feature-settings:normal;font-variation-settings:normal;-webkit-tap-highlight-color:transparent}body{margin:0;line-height:inherit}hr{height:0;color:inherit;border-top-width:1px}abbr:where([title]){-webkit-text-decoration:underline dotted;text-decoration:underline dotted}h1,h2,h3,h4,h5,h6{font-size:inherit;font-weight:inherit}a{color:inherit;text-decoration:inherit}b,strong{font-weight:bolder}code,kbd,pre,samp{font-family:ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;font-feature-settings:normal;font-variation-settings:normal;font-size:1em}small{font-size:80%}sub,sup{font-size:75%;line-height:0;position:relative;vertical-align:baseline}sub{bottom:-.25em}sup{top:-.5em}table{text-indent:0;border-color:inherit;border-collapse:collapse}button,input,optgroup,select,textarea{font-family:inherit;font-feature-settings:inherit;font-variation-settings:inherit;font-size:100%;font-weight:inherit;line-height:inherit;letter-spacing:inherit;color:inherit;margin:0;padding:0}button,select{text-transform:none}button,input:where([type=button]),input:where([type=reset]),input:where([type=submit]){-webkit-appearance:button;background-color:transparent;background-image:none}:-moz-focusring{outline:auto}:-moz-ui-invalid{box-shadow:none}progress{vertical-align:baseline}::-webkit-inner-spin-button,::-webkit-outer-spin-button{height:auto}[type=search]{-webkit-appearance:textfield;outline-offset:-2px}::-webkit-search-decoration{-webkit-appearance:none}::-webkit-file-upload-button{-webkit-appearance:button;font:inherit}summary{display:list-item}blockquote,dd,dl,figure,h1,h2,h3,h4,h5,h6,hr,p,pre{margin:0}fieldset{margin:0;padding:0}legend{padding:0}menu,ol,ul{list-style:none;margin:0;padding:0}dialog{padding:0}textarea{resize:vertical}input::placeholder,textarea::placeholder{opacity:1;color:#9ca3af}[role=button],button{cursor:pointer}:disabled{cursor:default}audio,canvas,embed,iframe,img,object,svg,video{display:block;vertical-align:middle}img,video{max-width:100%;height:auto}[hidden]:where(:not([hidden=until-found])){display:none}.relative{position:relative}.z-20{z-index:20}.-mt-0\.5{margin-top:-0.125rem}.mb-2{margin-bottom:0.5rem}.mb-6{margin-bottom:1.5rem}.flex{display:flex}.h-5{height:1.25rem}.h-8{height:2rem}.h-full{height:100%}.w-1\.5{width:0.375rem}.w-10{width:2.5rem}.w-5{width:1.25rem}.w-8{width:2rem}.w-full{width:100%}.max-w-lg{max-width:32rem}.items-center{align-items:center}.justify-center{justify-content:center}.justify-between{justify-content:space-between}.gap-3{gap:0.75rem}.rounded-\[28px\]{border-radius:28px}.rounded-\[6px\]{border-radius:6px}.rounded-\[7px\]{border-radius:7px}.rounded-full{border-radius:9999px}.border{border-width:1px}.border-r{border-right-width:1px}.border-black\/50{border-color:rgb(0 0 0 / 0.5)}.border-neutral-300{--tw-border-opacity:1;border-color:rgb(212 212 212 / var(--tw-border-opacity, 1))}.border-white\/10{border-color:rgb(255 255 255 / 0.1)}.border-white\/5{border-color:rgb(255 255 255 / 0.05)}.bg-\[\#131313\]{--tw-bg-opacity:1;background-color:rgb(19 19 19 / var(--tw-bg-opacity, 1))}.bg-\[\#1D1D1D\]{--tw-bg-opacity:1;background-color:rgb(29 29 29 / var(--tw-bg-opacity, 1))}.bg-\[\#3C3C3C\]{--tw-bg-opacity:1;background-color:rgb(60 60 60 / var(--tw-bg-opacity, 1))}.bg-gradient-to-b{background-image:linear-gradient(to bottom, var(--tw-gradient-stops))}.from-white{--tw-gradient-from:#fff var(--tw-gradient-from-position);--tw-gradient-to:rgb(255 255 255 / 0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from), var(--tw-gradient-to)}.to-gray-200{--tw-gradient-to:#e5e7eb var(--tw-gradient-to-position)}.p-1{padding:0.25rem}.p-8{padding:2rem}.px-3{padding-left:0.75rem;padding-right:0.75rem}.py-1\.5{padding-top:0.375rem;padding-bottom:0.375rem}.pl-1{padding-left:0.25rem}.pr-2{padding-right:0.5rem}.text-\[14px\]{font-size:14px}.text-\[16px\]{font-size:16px}.text-\[24px\]{font-size:24px}.font-bold{font-weight:700}.font-medium{font-weight:500}.font-semibold{font-weight:600}.uppercase{text-transform:uppercase}.tracking-wide{letter-spacing:0.025em}.tracking-wider{letter-spacing:0.05em}.text-black{--tw-text-opacity:1;color:rgb(0 0 0 / var(--tw-text-opacity, 1))}.text-neutral-400{--tw-text-opacity:1;color:rgb(163 163 163 / var(--tw-text-opacity, 1))}.text-neutral-500{--tw-text-opacity:1;color:rgb(115 115 115 / var(--tw-text-opacity, 1))}.text-white{--tw-text-opacity:1;color:rgb(255 255 255 / var(--tw-text-opacity, 1))}.text-white\/90{color:rgb(255 255 255 / 0.9)}.shadow-\[0_1px_3px_rgba\(0\2c 0\2c 0\2c 0\.2\)\2c inset_0_1px_1px_rgba\(255\2c 255\2c 255\2c 0\.3\)\]{--tw-shadow:0 1px 3px rgba(0,0,0,0.2),inset 0 1px 1px rgba(255,255,255,0.3);--tw-shadow-colored:0 1px 3px var(--tw-shadow-color), inset 0 1px 1px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.shadow-\[0_40px_60px_rgba\(0\2c 0\2c 0\2c 0\.6\)\2c inset_0_1px_10px_rgba\(255\2c 255\2c 255\2c 0\.08\)\]{--tw-shadow:0 40px 60px rgba(0,0,0,0.6),inset 0 1px 10px rgba(255,255,255,0.08);--tw-shadow-colored:0 40px 60px var(--tw-shadow-color), inset 0 1px 10px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.shadow-\[0_6px_10px_rgba\(0\2c 0\2c 0\2c 0\.8\)\2c inset_0_3px_4px_rgba\(78\2c 78\2c 76\2c 0\.5\)\2c inset_0_-1px_2px_rgba\(0\2c 0\2c 0\2c 0\.8\)\]{--tw-shadow:0 6px 10px rgba(0,0,0,0.8),inset 0 3px 4px rgba(78,78,76,0.5),inset 0 -1px 2px rgba(0,0,0,0.8);--tw-shadow-colored:0 6px 10px var(--tw-shadow-color), inset 0 3px 4px var(--tw-shadow-color), inset 0 -1px 2px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.shadow-\[inset_0_1px_1px_rgba\(255\2c 255\2c 255\2c 0\.2\)\]{--tw-shadow:inset 0 1px 1px rgba(255,255,255,0.2);--tw-shadow-colored:inset 0 1px 1px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.shadow-\[inset_0_1px_2px_rgba\(255\2c 255\2c 255\2c 0\.1\)\2c inset_0_-1px_1px_rgba\(0\2c 0\2c 0\2c 0\.3\)\]{--tw-shadow:inset 0 1px 2px rgba(255,255,255,0.1),inset 0 -1px 1px rgba(0,0,0,0.3);--tw-shadow-colored:inset 0 1px 2px var(--tw-shadow-color), inset 0 -1px 1px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.transition-colors{transition-property:color, background-color, border-color, fill, stroke, -webkit-text-decoration-color;transition-property:color, background-color, border-color, text-decoration-color, fill, stroke;transition-property:color, background-color, border-color, text-decoration-color, fill, stroke, -webkit-text-decoration-color;transition-timing-function:cubic-bezier(0.4, 0, 0.2, 1);transition-duration:150ms}.hover\:bg-neutral-700:hover{--tw-bg-opacity:1;background-color:rgb(64 64 64 / var(--tw-bg-opacity, 1))}.disabled\:opacity-30:disabled{opacity:0.3}
</style>
<div class="relative w-full max-w-lg">
  <div
    class="relative rounded-[28px] p-8 border border-white/10 bg-[#1D1D1D] card-gradient shadow-[0_40px_60px_rgba(0,0,0,0.6),inset_0_1px_10px_rgba(255,255,255,0.08)]"
  >
    <div class="mb-6 relative z-20">
      <div class="text-[24px] font-semibold text-white mb-2 tracking-wider">
        ADD ADDITIONAL REQUESTS
      </div>
      <p class="text-[16px] text-neutral-400">
        Add up to 2 additional requests to your plan.
      </p>
    </div>

    <div
      class="relative flex items-center justify-between rounded-full py-1.5 px-3 bg-[#131313] border border-white/5 shadow-[0_6px_10px_rgba(0,0,0,0.8),inset_0_3px_4px_rgba(78,78,76,0.5),inset_0_-1px_2px_rgba(0,0,0,0.8)]"
    >
      <div class="flex items-center gap-3 pl-1 pr-2">
        <span class="w-5 h-5 flex items-center justify-center -mt-0.5">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            class="text-neutral-500"
          >
            <line x1="12" y1="2" x2="12" y2="22"></line>
            <line x1="2" y1="12" x2="22" y2="12"></line>
            <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
          </svg>
        </span>
        <span
          class="text-white/90 font-medium text-[14px] uppercase tracking-wide"
        >
          ADD REQUEST
        </span>
      </div>

      <div class="flex items-center">
        <div
          class="bg-gradient-to-b from-white to-gray-200 rounded-[7px] w-10 h-8 flex items-center justify-center border border-neutral-300 shadow-[0_1px_3px_rgba(0,0,0,0.2),inset_0_1px_1px_rgba(255,255,255,0.3)]"
        >
          <span id="count-display" class="text-[16px] font-bold text-black"
            >1</span
          >
        </div>

        <div class="w-1.5 h-full"></div>

        <div
          class="flex items-center rounded-full bg-[#3C3C3C] p-1 border border-black/50 shadow-[inset_0_1px_2px_rgba(255,255,255,0.1),inset_0_-1px_1px_rgba(0,0,0,0.3)]"
        >
          <button
            id="decrement-btn"
            class="w-8 h-8 rounded-[6px] flex items-center justify-center bg-[#3C3C3C] border-r border-black/50 text-neutral-400 hover:bg-neutral-700 disabled:opacity-30 transition-colors shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]"
            aria-label="Decrease"
            disabled=""
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
            >
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          </button>

          <button
            id="increment-btn"
            class="w-8 h-8 rounded-[6px] flex items-center justify-center bg-[#3C3C3C] text-neutral-400 hover:bg-neutral-700 disabled:opacity-30 transition-colors shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]"
            aria-label="Increase"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
            >
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</div>
