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
Component by Shubh0408: https://uiverse.io/Shubh0408/clever-cobra-74
*/

.absolute{position:absolute}.relative{position:relative}.-top-5{top:-1.25rem}.left-\[1\.2rem\]{left:1.2rem}.left-\[1\.7rem\]{left:1.7rem}.left-\[2\.25rem\]{left:2.25rem}.left-\[2\.8rem\]{left:2.8rem}.left-\[3\.65rem\]{left:3.65rem}.left-\[4\.4rem\]{left:4.4rem}.left-\[4\.9rem\]{left:4.9rem}.left-\[4rem\]{left:4rem}.left-\[5\.4rem\]{left:5.4rem}.m-2{margin:0.5rem}.mr-1{margin-right:0.25rem}.flex{display:flex}.hidden{display:none}.w-fit{width:-moz-fit-content;width:fit-content}.cursor-pointer{cursor:pointer}.items-center{align-items:center}.justify-center{justify-content:center}.overflow-hidden{overflow:hidden}.rounded-full{border-radius:9999px}.rounded-md{border-radius:0.375rem}.border{border-width:1px}.fill-black{fill:#000}.p-1{padding:0.25rem}.px-4{padding-left:1rem;padding-right:1rem}.py-2{padding-top:0.5rem;padding-bottom:0.5rem}.shadow-2xl{--tw-shadow:0 25px 50px -12px rgb(0 0 0 / 0.25);--tw-shadow-colored:0 25px 50px -12px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.shadow-\[0px_3px_10px_0px_rgba\(156\2c 156\2c 156\2c 0\.75\)_inset\]{--tw-shadow:0px 3px 10px 0px rgba(156,156,156,0.75) inset;--tw-shadow-colored:inset 0px 3px 10px 0px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.delay-1000{transition-delay:1000ms}.duration-1000{transition-duration:1000ms}.duration-700{transition-duration:700ms}.hover\:shadow-\[0px_-3px_10px_0px_rgba\(156\2c 156\2c 156\2c 0\.75\)_inset\]:hover{--tw-shadow:0px -3px 10px 0px rgba(156,156,156,0.75) inset;--tw-shadow-colored:inset 0px -3px 10px 0px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.peer:checked ~ .peer-checked\:top-2{top:0.5rem}.peer:checked ~ .peer-checked\:translate-x-24{--tw-translate-x:6rem;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.peer:checked ~ .peer-checked\:rotate-45{--tw-rotate:45deg;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.peer:checked ~ .peer-checked\:fill-green-700{fill:#15803d}.peer:checked ~ .peer-checked\:opacity-0{opacity:0}.peer:checked ~ .peer-checked\:delay-\[0ms\]{transition-delay:0ms}.peer:checked ~ .peer-checked\:delay-\[100ms\]{transition-delay:100ms}.peer:checked ~ .peer-checked\:delay-\[150ms\]{transition-delay:150ms}.peer:checked ~ .peer-checked\:delay-\[200ms\]{transition-delay:200ms}.peer:checked ~ .peer-checked\:delay-\[250ms\]{transition-delay:250ms}.peer:checked ~ .peer-checked\:delay-\[300ms\]{transition-delay:300ms}.peer:checked ~ .peer-checked\:delay-\[350ms\]{transition-delay:350ms}.peer:checked ~ .peer-checked\:delay-\[400ms\]{transition-delay:400ms}.peer:checked ~ .peer-checked\:delay-\[450ms\]{transition-delay:450ms}.peer:checked ~ .peer-checked\:delay-\[500ms\]{transition-delay:500ms}.peer:checked ~ .peer-checked\:delay-\[50ms\]{transition-delay:50ms}.peer:checked ~ .peer-checked\:delay-\[550ms\]{transition-delay:550ms}.peer:checked ~ .peer-checked\:delay-\[600ms\]{transition-delay:600ms}.peer:checked ~ .peer-checked\:duration-700{transition-duration:700ms}
</style>
<button class="cursor-pointer">
  <label class="flex justify-center items-center">
    <div class="w-fit p-1 m-2 rounded-md border shadow-2xl">
      <div
        class="relative rounded-full shadow-[0px_3px_10px_0px_rgba(156,156,156,0.75)_inset] hover:shadow-[0px_-3px_10px_0px_rgba(156,156,156,0.75)_inset] px-4 py-2 duration-700 flex justify-center items-center overflow-hidden"
      >
        <input type="checkbox" class="peer hidden" />
        <span
          class="absolute -top-5 left-[1.2rem] peer-checked:duration-700 peer-checked:top-2 peer-checked:delay-[100ms]"
          >S</span
        >
        <span
          class="absolute -top-5 left-[1.7rem] peer-checked:duration-700 peer-checked:top-2 peer-checked:delay-[200ms]"
          >u</span
        >
        <span
          class="absolute -top-5 left-[2.25rem] peer-checked:duration-700 peer-checked:top-2 peer-checked:delay-[250ms]"
          >b</span
        >
        <span
          class="absolute -top-5 left-[2.8rem] peer-checked:duration-700 peer-checked:top-2 peer-checked:delay-[350ms]"
          >m</span
        >
        <span
          class="absolute -top-5 left-[3.65rem] peer-checked:duration-700 peer-checked:top-2 peer-checked:delay-[300ms]"
          >i</span
        >
        <span
          class="absolute -top-5 left-[4rem] peer-checked:duration-700 peer-checked:top-2 peer-checked:delay-[350ms]"
          >t</span
        >
        <span
          class="absolute -top-5 left-[4.4rem] peer-checked:duration-700 peer-checked:top-2 peer-checked:delay-[400ms]"
          >t</span
        >
        <span
          class="absolute -top-5 left-[4.9rem] peer-checked:duration-700 peer-checked:top-2 peer-checked:delay-[450ms]"
          >e</span
        >
        <span
          class="absolute -top-5 left-[5.4rem] peer-checked:duration-700 peer-checked:top-2 peer-checked:delay-[500ms]"
          >d</span
        >
        <svg
          width="19"
          height="19"
          viewBox="0 0 0.6 0.6"
          fill="none"
          class="peer-checked:translate-x-24 peer-checked:rotate-45 duration-1000 fill-black peer-checked:fill-green-700 mr-1"
        >
          <path
            d="M.356.541C.327.541.285.52.252.421L.234.367.18.349C.081.316.06.274.06.245S.081.174.18.141L.392.07Q.473.043.517.084C.561.125.55.155.532.209L.461.421c-.033.1-.075.12-.104.12M.191.176C.122.199.097.227.097.245s.025.046.094.069l.063.021q.009.003.012.012L.287.41C.31.479.338.504.356.504S.402.479.425.41L.496.198Q.516.138.49.112C.464.086.442.094.404.106z"
          ></path>
          <path
            d="M.253.36A.02.02 0 0 1 .24.354a.02.02 0 0 1 0-.027l.09-.09C.337.23.349.23.357.237s.007.019 0 .027l-.09.09A.02.02 0 0 1 .254.36"
          ></path>
        </svg>
        <span class="delay-1000 peer-checked:opacity-0 peer-checked:delay-[0ms]"
          >S</span
        >
        <span
          class="delay-1000 peer-checked:opacity-0 peer-checked:delay-[50ms]"
          >e</span
        >
        <span
          class="delay-1000 peer-checked:opacity-0 peer-checked:delay-[100ms]"
          >n</span
        >
        <span
          class="delay-1000 peer-checked:opacity-0 peer-checked:delay-[150ms]"
          >d</span
        >
        <span
          class="delay-1000 peer-checked:opacity-0 peer-checked:delay-[250ms]"
          >&nbsp;</span
        >
        <span
          class="delay-1000 peer-checked:opacity-0 peer-checked:delay-[300ms]"
          >M</span
        >
        <span
          class="delay-1000 peer-checked:opacity-0 peer-checked:delay-[350ms]"
          >e</span
        >
        <span
          class="delay-1000 peer-checked:opacity-0 peer-checked:delay-[400ms]"
          >s</span
        >
        <span
          class="delay-1000 peer-checked:opacity-0 peer-checked:delay-[450ms]"
          >s</span
        >
        <span
          class="delay-1000 peer-checked:opacity-0 peer-checked:delay-[500ms]"
          >a</span
        >
        <span
          class="delay-1000 peer-checked:opacity-0 peer-checked:delay-[550ms]"
          >g</span
        >
        <span
          class="delay-1000 peer-checked:opacity-0 peer-checked:delay-[600ms]"
          >e</span
        >
      </div>
    </div>
  </label>
</button>
