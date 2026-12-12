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
Component by jubayer-10: https://uiverse.io/jubayer-10/selfish-fly-10
*/

.relative{position:relative}.mb-0\.5{margin-bottom:0.125rem}.mt-2{margin-top:0.5rem}.block{display:block}.flex{display:flex}.hidden{display:none}.h-10{height:2.5rem}.w-4{width:1rem}.w-72{width:18rem}.w-full{width:100%}.flex-col{flex-direction:column}.items-center{align-items:center}.gap-1{gap:0.25rem}.border{border-width:1px}.bg-white{--tw-bg-opacity:1;background-color:rgb(255 255 255 / var(--tw-bg-opacity))}.fill-green-500{fill:#22c55e}.fill-rose-500{fill:#f43f5e}.p-4{padding:1rem}.px-3{padding-left:0.75rem;padding-right:0.75rem}.font-medium{font-weight:500}.font-semibold{font-weight:600}.text-green-500{--tw-text-opacity:1;color:rgb(34 197 94 / var(--tw-text-opacity))}.text-rose-500{--tw-text-opacity:1;color:rgb(244 63 94 / var(--tw-text-opacity))}.text-slate-700{--tw-text-opacity:1;color:rgb(51 65 85 / var(--tw-text-opacity))}.shadow-\[0px_0px_15px_rgba\(0\2c 0\2c 0\2c 0\.05\)\]{--tw-shadow:0px 0px 15px rgba(0,0,0,0.05);--tw-shadow-colored:0px 0px 15px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow)}.outline-none{outline:2px solid transparent;outline-offset:2px}.after\:absolute::after{content:var(--tw-content);position:absolute}.after\:pl-0\.5::after{content:var(--tw-content);padding-left:0.125rem}.after\:text-red-500::after{content:var(--tw-content);--tw-text-opacity:1;color:rgb(239 68 68 / var(--tw-text-opacity))}.after\:content-\[\'\*\'\]::after{--tw-content:'*';content:var(--tw-content)}.peer:invalid ~ .peer-invalid\:block{display:block}.peer:invalid ~ .peer-invalid\:hidden{display:none}
</style>
<div class="p-4 flex flex-col w-72 bg-white">
  <label
    class="block mb-0.5 font-medium relative text-slate-700 after:absolute after:content-['*'] after:text-red-500 after:pl-0.5"
    for="email"
    >Email</label
  >
  <input
    required=""
    type="email"
    value="example$gmail.com"
    class="peer w-full h-10 px-3 border outline-none font-semibold shadow-[0px_0px_15px_rgba(0,0,0,0.05)]"
    id="email"
  />
  <div class="hidden peer-invalid:block">
    <div class="mt-2 flex items-center gap-1">
      <div class="w-4 fill-rose-500">
        <svg
          viewBox="0 0 24 24"
          data-name="Layer 1"
          id="Layer_1"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M24,12A12,12,0,1,1,12,0,12.013,12.013,0,0,1,24,12ZM13,5H11V15h2Zm0,12H11v2h2Z"
          ></path>
        </svg>
      </div>
      <p class="Capitalize font-medium text-rose-500">Invalid email address</p>
    </div>
  </div>
  <div class="block peer-invalid:hidden">
    <div class="mt-2 flex items-center gap-1">
      <div class="w-4 fill-green-500">
        <svg
          viewBox="0 0 24 24"
          data-name="Layer 1"
          id="Layer_1"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="m12,0C5.383,0,0,5.383,0,12s5.383,12,12,12,12-5.383,12-12S18.617,0,12,0Zm-.091,15.419c-.387.387-.896.58-1.407.58s-1.025-.195-1.416-.585l-2.782-2.696,1.393-1.437,2.793,2.707,5.809-5.701,1.404,1.425-5.793,5.707Z"
          ></path>
        </svg>
      </div>
      <p class="Capitalize font-medium text-green-500">Valid Email Address</p>
    </div>
  </div>
</div>
