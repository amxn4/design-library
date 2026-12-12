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
Component by mahiatlinux: https://uiverse.io/mahiatlinux/black-lion-15
*/

.absolute{position:absolute}.relative{position:relative}.mx-auto{margin-left:auto;margin-right:auto}.flex{display:flex}.h-12{height:3rem}.h-\[1px\]{height:1px}.min-h-\[7rem\]{min-height:7rem}.w-11\/12{width:91.666667%}.w-12{width:3rem}.w-28{width:7rem}.w-\[1px\]{width:1px}.max-w-\[500px\]{max-width:500px}.cursor-pointer{cursor:pointer}.select-none{-webkit-user-select:none;user-select:none}.flex-col{flex-direction:column}.flex-wrap{flex-wrap:wrap}.items-center{align-items:center}.justify-center{justify-content:center}.gap-2{gap:0.5rem}.overflow-hidden{overflow:hidden}.whitespace-nowrap{white-space:nowrap}.rounded-lg{border-radius:0.5rem}.rounded-xl{border-radius:0.75rem}.border-\[3px\]{border-width:3px}.border-gray-700{--tw-border-opacity:1;border-color:rgb(55 65 81 / var(--tw-border-opacity))}.bg-gray-800{--tw-bg-opacity:1;background-color:rgb(31 41 55 / var(--tw-bg-opacity))}.bg-gray-900{--tw-bg-opacity:1;background-color:rgb(17 24 39 / var(--tw-bg-opacity))}.p-4{padding:1rem}.text-center{text-align:center}.text-gray-500{--tw-text-opacity:1;color:rgb(107 114 128 / var(--tw-text-opacity))}.opacity-0{opacity:0}.shadow-lg{--tw-shadow:0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);--tw-shadow-colored:0 10px 15px -3px var(--tw-shadow-color), 0 4px 6px -4px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.transition-all{transition-property:all;transition-timing-function:cubic-bezier(0.4, 0, 0.2, 1);transition-duration:150ms}.duration-100{transition-duration:100ms}.duration-200{transition-duration:200ms}.duration-300{transition-duration:300ms}.before\:absolute::before{content:var(--tw-content);position:absolute}.before\:left-1::before{content:var(--tw-content);left:0.25rem}.before\:top-1::before{content:var(--tw-content);top:0.25rem}.before\:block::before{content:var(--tw-content);display:block}.before\:flex::before{content:var(--tw-content);display:flex}.before\:h-5::before{content:var(--tw-content);height:1.25rem}.before\:w-5::before{content:var(--tw-content);width:1.25rem}.before\:scale-0::before{content:var(--tw-content);--tw-scale-x:0;--tw-scale-y:0;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.before\:items-center::before{content:var(--tw-content);align-items:center}.before\:justify-center::before{content:var(--tw-content);justify-content:center}.before\:rounded-full::before{content:var(--tw-content);border-radius:9999px}.before\:border-\[3px\]::before{content:var(--tw-content);border-width:3px}.before\:text-xs::before{content:var(--tw-content);font-size:0.75rem;line-height:1rem}.before\:text-gray-900::before{content:var(--tw-content);--tw-text-opacity:1;color:rgb(17 24 39 / var(--tw-text-opacity))}.before\:opacity-0::before{content:var(--tw-content);opacity:0}.before\:transition-transform::before{content:var(--tw-content);transition-property:transform;transition-timing-function:cubic-bezier(0.4, 0, 0.2, 1);transition-duration:150ms}.hover\:border-blue-400:hover{--tw-border-opacity:1;border-color:rgb(96 165 250 / var(--tw-border-opacity))}.hover\:before\:scale-100:hover::before{content:var(--tw-content);--tw-scale-x:1;--tw-scale-y:1;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.hover\:before\:opacity-100:hover::before{content:var(--tw-content);opacity:1}.peer:checked ~ .peer-checked\:border-blue-400{--tw-border-opacity:1;border-color:rgb(96 165 250 / var(--tw-border-opacity))}.peer:checked ~ .peer-checked\:text-blue-400{--tw-text-opacity:1;color:rgb(96 165 250 / var(--tw-text-opacity))}.peer:checked ~ .peer-checked\:shadow-blue-400\/10{--tw-shadow-color:rgb(96 165 250 / 0.1);--tw-shadow:var(--tw-shadow-colored)}.peer:checked ~ .peer-checked\:before\:scale-100::before{content:var(--tw-content);--tw-scale-x:1;--tw-scale-y:1;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.peer:checked ~ .peer-checked\:before\:border-blue-400::before{content:var(--tw-content);--tw-border-opacity:1;border-color:rgb(96 165 250 / var(--tw-border-opacity))}.peer:checked ~ .peer-checked\:before\:bg-blue-400::before{content:var(--tw-content);--tw-bg-opacity:1;background-color:rgb(96 165 250 / var(--tw-bg-opacity))}.peer:checked ~ .peer-checked\:before\:opacity-100::before{content:var(--tw-content);opacity:1}.peer:checked ~ .peer-checked\:before\:content-\[\'\2713\'\]::before{--tw-content:'✓';content:var(--tw-content)}
</style>
<div
  class="flex flex-wrap justify-center items-center w-11/12 mx-auto select-none gap-2 max-w-[500px] bg-gray-900 p-4 rounded-xl"
>
  <label class="text-gray-500">
    <input
      type="checkbox"
      class="h-[1px] opacity-0 overflow-hidden absolute whitespace-nowrap w-[1px] peer"
    />
    <span
      class="peer-checked:border-blue-400 peer-checked:shadow-blue-400/10 peer-checked:text-blue-400 peer-checked:before:border-blue-400 peer-checked:before:bg-blue-400 peer-checked:before:opacity-100 peer-checked:before:scale-100 peer-checked:before:content-['✓'] flex flex-col items-center justify-center w-28 min-h-[7rem] rounded-lg shadow-lg transition-all duration-200 cursor-pointer relative border-gray-700 border-[3px] bg-gray-800 before:absolute before:block before:w-5 before:h-5 before:border-[3px] before:rounded-full before:top-1 before:left-1 before:opacity-0 before:transition-transform before:scale-0 before:text-gray-900 before:text-xs before:flex before:items-center before:justify-center hover:border-blue-400 hover:before:scale-100 hover:before:opacity-100"
    >
      <span class="transition-all duration-100">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="w-12 h-12"
          fill="currentColor"
          viewBox="0 0 256 256"
        >
          <rect width="256" height="256" fill="none"></rect>
          <circle
            cx="162"
            cy="128"
            r="34"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="12"
          ></circle>
          <path
            d="M128,94V26.00089H94a34,34,0,0,0,0,68Z"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="12"
          ></path>
          <path
            d="M128,161.99911V94H94a34,34,0,0,0,0,68Z"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="12"
          ></path>
          <path
            d="M128,94V26.00089h34a34,34,0,0,1,0,68Z"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="12"
          ></path>
          <path
            d="M128,161.99911v34.00044A34,34,0,1,1,94,162Z"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="12"
          ></path>
        </svg>
      </span>
      <span class="transition-all duration-300 text-center">Figma</span>
    </span>
  </label>
</div>
