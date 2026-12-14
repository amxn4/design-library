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
Component by alexcgomez: https://uiverse.io/alexcgomez/moody-starfish-34
*/

/* ! tailwindcss v3.4.16 | MIT License | https://tailwindcss.com */*,::after,::before{box-sizing:border-box;border-width:0;border-style:solid;border-color:#e5e7eb}::after,::before{--tw-content:''}:host,html{line-height:1.5;-webkit-text-size-adjust:100%;-moz-tab-size:4;tab-size:4;font-family:ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";font-feature-settings:normal;font-variation-settings:normal;-webkit-tap-highlight-color:transparent}body{margin:0;line-height:inherit}hr{height:0;color:inherit;border-top-width:1px}abbr:where([title]){-webkit-text-decoration:underline dotted;text-decoration:underline dotted}h1,h2,h3,h4,h5,h6{font-size:inherit;font-weight:inherit}a{color:inherit;text-decoration:inherit}b,strong{font-weight:bolder}code,kbd,pre,samp{font-family:ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;font-feature-settings:normal;font-variation-settings:normal;font-size:1em}small{font-size:80%}sub,sup{font-size:75%;line-height:0;position:relative;vertical-align:baseline}sub{bottom:-.25em}sup{top:-.5em}table{text-indent:0;border-color:inherit;border-collapse:collapse}button,input,optgroup,select,textarea{font-family:inherit;font-feature-settings:inherit;font-variation-settings:inherit;font-size:100%;font-weight:inherit;line-height:inherit;letter-spacing:inherit;color:inherit;margin:0;padding:0}button,select{text-transform:none}button,input:where([type=button]),input:where([type=reset]),input:where([type=submit]){-webkit-appearance:button;background-color:transparent;background-image:none}:-moz-focusring{outline:auto}:-moz-ui-invalid{box-shadow:none}progress{vertical-align:baseline}::-webkit-inner-spin-button,::-webkit-outer-spin-button{height:auto}[type=search]{-webkit-appearance:textfield;outline-offset:-2px}::-webkit-search-decoration{-webkit-appearance:none}::-webkit-file-upload-button{-webkit-appearance:button;font:inherit}summary{display:list-item}blockquote,dd,dl,figure,h1,h2,h3,h4,h5,h6,hr,p,pre{margin:0}fieldset{margin:0;padding:0}legend{padding:0}menu,ol,ul{list-style:none;margin:0;padding:0}dialog{padding:0}textarea{resize:vertical}input::placeholder,textarea::placeholder{opacity:1;color:#9ca3af}[role=button],button{cursor:pointer}:disabled{cursor:default}audio,canvas,embed,iframe,img,object,svg,video{display:block;vertical-align:middle}img,video{max-width:100%;height:auto}[hidden]:where(:not([hidden=until-found])){display:none}.inline-block{display:inline-block}.flex{display:flex}.h-\[0\.75em\]{height:0.75em}.h-\[1em\]{height:1em}.h-\[2\.5em\]{height:2.5em}.h-\[25em\]{height:25em}.w-\[0\.5em\]{width:0.5em}.w-\[0\.75em\]{width:0.75em}.w-full{width:100%}.max-w-\[30em\]{max-width:30em}.flex-1{flex:1 1 0%}.animate-\[blink_1s_step-end_infinite\]{animation:blink 1s step-end infinite}.flex-col{flex-direction:column}.items-center{align-items:center}.gap-\[0\.5em\]{gap:0.5em}.overflow-hidden{overflow:hidden}.overflow-y-auto{overflow-y:auto}.rounded-\[1em\]{border-radius:1em}.rounded-full{border-radius:9999px}.bg-\[\#1a1a1a\]{--tw-bg-opacity:1;background-color:rgb(26 26 26 / var(--tw-bg-opacity, 1))}.bg-\[\#32D74B\]{--tw-bg-opacity:1;background-color:rgb(50 215 75 / var(--tw-bg-opacity, 1))}.bg-\[\#333344\]{--tw-bg-opacity:1;background-color:rgb(51 51 68 / var(--tw-bg-opacity, 1))}.bg-\[\#528BFF\]{--tw-bg-opacity:1;background-color:rgb(82 139 255 / var(--tw-bg-opacity, 1))}.bg-\[\#FF3B30\]{--tw-bg-opacity:1;background-color:rgb(255 59 48 / var(--tw-bg-opacity, 1))}.bg-\[\#FFD60A\]{--tw-bg-opacity:1;background-color:rgb(255 214 10 / var(--tw-bg-opacity, 1))}.p-\[1em\]{padding:1em}.px-\[1em\]{padding-left:1em;padding-right:1em}.align-middle{vertical-align:middle}.font-mono{font-family:ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace}.text-\[1em\]{font-size:1em}.leading-\[1\.5\]{line-height:1.5}.text-\[\#32D74B\]{--tw-text-opacity:1;color:rgb(50 215 75 / var(--tw-text-opacity, 1))}.text-\[\#528BFF\]{--tw-text-opacity:1;color:rgb(82 139 255 / var(--tw-text-opacity, 1))}.text-\[\#9CA3AF\]{--tw-text-opacity:1;color:rgb(156 163 175 / var(--tw-text-opacity, 1))}.text-\[\#FFD60A\]{--tw-text-opacity:1;color:rgb(255 214 10 / var(--tw-text-opacity, 1))}.text-white{--tw-text-opacity:1;color:rgb(255 255 255 / var(--tw-text-opacity, 1))}.shadow-\[0_0\.5em_2em_rgba\(0\2c 0\2c 0\2c 0\.2\)\]{--tw-shadow:0 0.5em 2em rgba(0,0,0,0.2);--tw-shadow-colored:0 0.5em 2em var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.transition-transform{transition-property:transform;transition-timing-function:cubic-bezier(0.4, 0, 0.2, 1);transition-duration:150ms}.duration-200{transition-duration:200ms}.hover\:scale-110:hover{--tw-scale-x:1.1;--tw-scale-y:1.1;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.active\:scale-95:active{--tw-scale-x:.95;--tw-scale-y:.95;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}
</style>
<div
  class="max-w-[30em] w-full h-[25em] bg-[#1a1a1a] rounded-[1em] shadow-[0_0.5em_2em_rgba(0,0,0,0.2)] overflow-hidden flex flex-col"
>
  <div class="h-[2.5em] bg-[#333344] flex items-center px-[1em]">
    <div class="flex gap-[0.5em]">
      <div
        class="w-[0.75em] h-[0.75em] rounded-full bg-[#FF3B30] hover:scale-110 active:scale-95 transition-transform duration-200"
      ></div>
      <div
        class="w-[0.75em] h-[0.75em] rounded-full bg-[#FFD60A] hover:scale-110 active:scale-95 transition-transform duration-200"
      ></div>
      <div
        class="w-[0.75em] h-[0.75em] rounded-full bg-[#32D74B] hover:scale-110 active:scale-95 transition-transform duration-200"
      ></div>
    </div>
  </div>

  <div
    class="p-[1em] font-mono text-[1em] leading-[1.5] text-white flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-[#333344] scrollbar-track-[#1a1a1a] hover:scrollbar-thumb-[#444455]"
  >
    <div class="text-[#528BFF]">$ npm install</div>
    <div class="text-[#9CA3AF]">
      added 1 package, and audited 2 packages in 1s
    </div>
    <div class="text-[#32D74B]">$ git commit -m "initial commit"</div>
    <div class="text-[#9CA3AF]">[main 1234abc] initial commit</div>
    <div class="text-[#FFD60A]">$ npm run dev</div>
    <div class="text-[#9CA3AF]">&gt; vite</div>
    <div class="text-[#9CA3AF]">&gt; Local: http://localhost:5173/</div>
    <span
      class="inline-block w-[0.5em] h-[1em] bg-[#528BFF] animate-[blink_1s_step-end_infinite] align-middle"
    ></span>
  </div>
</div>
