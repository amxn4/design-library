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
Component by pasindu_5584: https://uiverse.io/pasindu_5584/horrible-sheep-95
*/

/* ! tailwindcss v3.4.17 | MIT License | https://tailwindcss.com */*,::after,::before{box-sizing:border-box;border-width:0;border-style:solid;border-color:#e5e7eb}::after,::before{--tw-content:''}:host,html{line-height:1.5;-webkit-text-size-adjust:100%;-moz-tab-size:4;tab-size:4;font-family:ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";font-feature-settings:normal;font-variation-settings:normal;-webkit-tap-highlight-color:transparent}body{margin:0;line-height:inherit}hr{height:0;color:inherit;border-top-width:1px}abbr:where([title]){-webkit-text-decoration:underline dotted;text-decoration:underline dotted}h1,h2,h3,h4,h5,h6{font-size:inherit;font-weight:inherit}a{color:inherit;text-decoration:inherit}b,strong{font-weight:bolder}code,kbd,pre,samp{font-family:ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;font-feature-settings:normal;font-variation-settings:normal;font-size:1em}small{font-size:80%}sub,sup{font-size:75%;line-height:0;position:relative;vertical-align:baseline}sub{bottom:-.25em}sup{top:-.5em}table{text-indent:0;border-color:inherit;border-collapse:collapse}button,input,optgroup,select,textarea{font-family:inherit;font-feature-settings:inherit;font-variation-settings:inherit;font-size:100%;font-weight:inherit;line-height:inherit;letter-spacing:inherit;color:inherit;margin:0;padding:0}button,select{text-transform:none}button,input:where([type=button]),input:where([type=reset]),input:where([type=submit]){-webkit-appearance:button;background-color:transparent;background-image:none}:-moz-focusring{outline:auto}:-moz-ui-invalid{box-shadow:none}progress{vertical-align:baseline}::-webkit-inner-spin-button,::-webkit-outer-spin-button{height:auto}[type=search]{-webkit-appearance:textfield;outline-offset:-2px}::-webkit-search-decoration{-webkit-appearance:none}::-webkit-file-upload-button{-webkit-appearance:button;font:inherit}summary{display:list-item}blockquote,dd,dl,figure,h1,h2,h3,h4,h5,h6,hr,p,pre{margin:0}fieldset{margin:0;padding:0}legend{padding:0}menu,ol,ul{list-style:none;margin:0;padding:0}dialog{padding:0}textarea{resize:vertical}input::placeholder,textarea::placeholder{opacity:1;color:#9ca3af}[role=button],button{cursor:pointer}:disabled{cursor:default}audio,canvas,embed,iframe,img,object,svg,video{display:block;vertical-align:middle}img,video{max-width:100%;height:auto}[hidden]:where(:not([hidden=until-found])){display:none}.pointer-events-none{pointer-events:none}.absolute{position:absolute}.relative{position:relative}.inset-0{inset:0px}.left-\[10\%\]{left:10%}.left-\[30\%\]{left:30%}.left-\[70\%\]{left:70%}.left-\[85\%\]{left:85%}.z-10{z-index:10}.-mt-12{margin-top:-3rem}.mt-4{margin-top:1rem}.flex{display:flex}.h-1\.5{height:0.375rem}.h-3{height:0.75rem}.h-4{height:1rem}.h-5{height:1.25rem}.h-6{height:1.5rem}.min-h-\[500px\]{min-height:500px}.w-24{width:6rem}.w-3{width:0.75rem}.w-4{width:1rem}.w-5{width:1.25rem}.w-6{width:1.5rem}.w-full{width:100%}.max-w-lg{max-width:32rem}.select-none{-webkit-user-select:none;user-select:none}.flex-col{flex-direction:column}.items-center{align-items:center}.justify-center{justify-content:center}.gap-8{gap:2rem}.overflow-hidden{overflow:hidden}.rounded-2xl{border-radius:1rem}.rounded-\[50px\]{border-radius:50px}.rounded-full{border-radius:9999px}.bg-\[\#121212\]{--tw-bg-opacity:1;background-color:rgb(18 18 18 / var(--tw-bg-opacity, 1))}.bg-\[\#3a3a4a\]{--tw-bg-opacity:1;background-color:rgb(58 58 74 / var(--tw-bg-opacity, 1))}.bg-gradient-to-r{background-image:linear-gradient(to right, var(--tw-gradient-stops))}.from-transparent{--tw-gradient-from:transparent var(--tw-gradient-from-position);--tw-gradient-to:rgb(0 0 0 / 0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from), var(--tw-gradient-to)}.via-gray-600{--tw-gradient-to:rgb(75 85 99 / 0)  var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from), #4b5563 var(--tw-gradient-via-position), var(--tw-gradient-to)}.to-transparent{--tw-gradient-to:transparent var(--tw-gradient-to-position)}.p-12{padding:3rem}.p-6{padding:1.5rem}.px-10{padding-left:2.5rem;padding-right:2.5rem}.px-4{padding-left:1rem;padding-right:1rem}.py-4{padding-top:1rem;padding-bottom:1rem}.text-center{text-align:center}.font-sans{font-family:ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"}.text-3xl{font-size:1.875rem;line-height:2.25rem}.text-\[120px\]{font-size:120px}.font-black{font-weight:900}.font-extrabold{font-weight:800}.font-medium{font-weight:500}.uppercase{text-transform:uppercase}.leading-none{line-height:1}.leading-relaxed{line-height:1.625}.tracking-tighter{letter-spacing:-0.05em}.tracking-wider{letter-spacing:0.05em}.tracking-widest{letter-spacing:0.1em}.text-gray-300{--tw-text-opacity:1;color:rgb(209 213 219 / var(--tw-text-opacity, 1))}.text-gray-400{--tw-text-opacity:1;color:rgb(156 163 175 / var(--tw-text-opacity, 1))}.text-gray-700\/30{color:rgb(55 65 81 / 0.3)}.text-indigo-400{--tw-text-opacity:1;color:rgb(129 140 248 / var(--tw-text-opacity, 1))}.opacity-20{opacity:0.2}.opacity-25{opacity:0.25}.opacity-30{opacity:0.3}.opacity-40{opacity:0.4}.opacity-50{opacity:0.5}.shadow-\[6px_6px_12px_\#0a0a0f\2c -6px_-6px_12px_\#1c1c28\]{--tw-shadow:6px 6px 12px #0a0a0f,-6px -6px 12px #1c1c28;--tw-shadow-colored:6px 6px 12px var(--tw-shadow-color), -6px -6px 12px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.shadow-\[inset_10px_10px_20px_\#0a0a0f\2c inset_-10px_-10px_20px_\#1c1c28\]{--tw-shadow:inset 10px 10px 20px #0a0a0f,inset -10px -10px 20px #1c1c28;--tw-shadow-colored:inset 10px 10px 20px var(--tw-shadow-color), inset -10px -10px 20px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.transition-all{transition-property:all;transition-timing-function:cubic-bezier(0.4, 0, 0.2, 1);transition-duration:150ms}.transition-colors{transition-property:color, background-color, border-color, fill, stroke, -webkit-text-decoration-color;transition-property:color, background-color, border-color, text-decoration-color, fill, stroke;transition-property:color, background-color, border-color, text-decoration-color, fill, stroke, -webkit-text-decoration-color;transition-timing-function:cubic-bezier(0.4, 0, 0.2, 1);transition-duration:150ms}.duration-500{transition-duration:500ms}.hover\:scale-\[1\.02\]:hover{--tw-scale-x:1.02;--tw-scale-y:1.02;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.hover\:shadow-\[10px_10px_20px_\#0a0a0f\2c -10px_-10px_20px_\#1c1c28\]:hover{--tw-shadow:10px 10px 20px #0a0a0f,-10px -10px 20px #1c1c28;--tw-shadow-colored:10px 10px 20px var(--tw-shadow-color), -10px -10px 20px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.active\:scale-95:active{--tw-scale-x:.95;--tw-scale-y:.95;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.active\:shadow-\[inset_4px_4px_8px_\#0a0a0f\2c inset_-4px_-4px_8px_\#1c1c28\]:active{--tw-shadow:inset 4px 4px 8px #0a0a0f,inset -4px -4px 8px #1c1c28;--tw-shadow-colored:inset 4px 4px 8px var(--tw-shadow-color), inset -4px -4px 8px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.group:hover .group-hover\:text-indigo-500\/20{color:rgb(99 102 241 / 0.2)}@media (min-width: 768px){.md\:p-16{padding:4rem}}
</style>
<div
  class="relative flex items-center justify-center min-h-[500px] bg-[#121212] p-6 font-sans perspective-[1000px] overflow-hidden"
>
  <div class="absolute inset-0 pointer-events-none">
    <div
      class="particle absolute w-4 h-4 bg-[#3a3a4a] rounded-full opacity-40 left-[10%]"
    ></div>
    <div
      class="particle absolute w-6 h-6 bg-[#3a3a4a] rounded-full opacity-20 left-[30%] delay-2000"
    ></div>
    <div
      class="particle absolute w-3 h-3 bg-[#3a3a4a] rounded-full opacity-30 left-[70%] delay-5000"
    ></div>
    <div
      class="particle absolute w-5 h-5 bg-[#3a3a4a] rounded-full opacity-25 left-[85%] delay-7000"
    ></div>
  </div>

  <div
    class="card-float relative max-w-lg w-full p-12 md:p-16 text-center flex flex-col items-center gap-8 bg-[#121212] rounded-[50px] shadow-[inset_10px_10px_20px_#0a0a0f,inset_-10px_-10px_20px_#1c1c28] transition-all duration-500 hover:scale-[1.02] group"
  >
    <div class="z-10">
      <div
        class="text-[120px] font-black leading-none text-gray-700/30 select-none tracking-tighter group-hover:text-indigo-500/20 transition-colors duration-500"
      >
        404
      </div>
      <div
        class="text-3xl font-black text-gray-300 -mt-12 tracking-widest uppercase"
      >
        LOST IN SPACE
      </div>
    </div>

    <div
      class="w-24 h-1.5 bg-gradient-to-r from-transparent via-gray-600 to-transparent rounded-full opacity-50"
    ></div>

    <p class="text-gray-400 font-medium px-4 leading-relaxed z-10">
      The coordinates you entered don't exist in this dimension. Check the URL
      or head back to the docking station.
    </p>

    <div class="flex gap-8 mt-4 z-10">
      <button
        class="px-10 py-4 bg-[#121212] rounded-2xl shadow-[6px_6px_12px_#0a0a0f,-6px_-6px_12px_#1c1c28] text-indigo-400 font-extrabold uppercase tracking-wider transition-all hover:shadow-[10px_10px_20px_#0a0a0f,-10px_-10px_20px_#1c1c28] active:shadow-[inset_4px_4px_8px_#0a0a0f,inset_-4px_-4px_8px_#1c1c28] active:scale-95"
      >
        Home
      </button>
      <button
        class="px-10 py-4 bg-[#121212] rounded-2xl shadow-[6px_6px_12px_#0a0a0f,-6px_-6px_12px_#1c1c28] text-gray-400 font-extrabold uppercase tracking-wider transition-all hover:shadow-[10px_10px_20px_#0a0a0f,-10px_-10px_20px_#1c1c28] active:shadow-[inset_4px_4px_8px_#0a0a0f,inset_-4px_-4px_8px_#1c1c28] active:scale-95"
      >
        Back
      </button>
    </div>
  </div>
</div>
