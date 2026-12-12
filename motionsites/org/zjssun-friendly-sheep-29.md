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
Component by zjssun: https://uiverse.io/zjssun/friendly-sheep-29
*/

.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0, 0, 0, 0);white-space:nowrap;border-width:0}.absolute{position:absolute}.relative{position:relative}.left-4{left:1rem}.right-4{right:1rem}.top-4{top:1rem}.z-20{z-index:20}.h-10{height:2.5rem}.h-\[74px\]{height:74px}.w-10{width:2.5rem}.w-\[144px\]{width:144px}.-rotate-90{--tw-rotate:-90deg;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.cursor-pointer{cursor:pointer}.rounded-full{border-radius:9999px}.border-2{border-width:2px}.border-black{--tw-border-opacity:1;border-color:rgb(0 0 0 / var(--tw-border-opacity))}.bg-white{--tw-bg-opacity:1;background-color:rgb(255 255 255 / var(--tw-bg-opacity))}.fill-black{fill:#000}.opacity-0{opacity:0}.opacity-100{opacity:1}.transition-all{transition-property:all;transition-timing-function:cubic-bezier(0.4, 0, 0.2, 1);transition-duration:150ms}.duration-100{transition-duration:100ms}.duration-300{transition-duration:300ms}.duration-500{transition-duration:500ms}.ease-in-out{transition-timing-function:cubic-bezier(0.4, 0, 0.2, 1)}.after\:absolute::after{content:var(--tw-content);position:absolute}.after\:left-2::after{content:var(--tw-content);left:0.5rem}.after\:top-2::after{content:var(--tw-content);top:0.5rem}.after\:z-10::after{content:var(--tw-content);z-index:10}.after\:h-\[58px\]::after{content:var(--tw-content);height:58px}.after\:w-\[58px\]::after{content:var(--tw-content);width:58px}.after\:rounded-full::after{content:var(--tw-content);border-radius:9999px}.after\:bg-black::after{content:var(--tw-content);--tw-bg-opacity:1;background-color:rgb(0 0 0 / var(--tw-bg-opacity))}.after\:transition-all::after{content:var(--tw-content);transition-property:all;transition-timing-function:cubic-bezier(0.4, 0, 0.2, 1);transition-duration:150ms}.after\:duration-500::after{content:var(--tw-content);transition-duration:500ms}.after\:ease-in-out::after{content:var(--tw-content);transition-timing-function:cubic-bezier(0.4, 0, 0.2, 1)}.hover\:bg-rose-50:hover{--tw-bg-opacity:1;background-color:rgb(255 241 242 / var(--tw-bg-opacity))}.peer:checked ~ .peer-checked\:translate-x-\[72px\]{--tw-translate-x:72px;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.peer:checked ~ .peer-checked\:rotate-0{--tw-rotate:0deg;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.peer:checked ~ .peer-checked\:bg-black{--tw-bg-opacity:1;background-color:rgb(0 0 0 / var(--tw-bg-opacity))}.peer:checked ~ .peer-checked\:opacity-0{opacity:0}.peer:checked ~ .peer-checked\:opacity-100{opacity:1}.peer:checked ~ .after\:peer-checked\:translate-x-\[72px\]::after{content:var(--tw-content);--tw-translate-x:72px;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.peer:checked ~ .after\:peer-checked\:bg-rose-50::after{content:var(--tw-content);--tw-bg-opacity:1;background-color:rgb(255 241 242 / var(--tw-bg-opacity))}
</style>
<label class="switch relative cursor-pointer">
  <input class="sr-only peer" type="checkbox" />
  <div
    class="after:z-10 w-[144px] h-[74px] rounded-full bg-white border-black border-2 hover:bg-rose-50 peer-checked:bg-black transition-all duration-300 ease-in-out after:w-[58px] after:h-[58px] after:bg-black after:rounded-full after:absolute after:top-2 after:left-2 after:transition-all after:duration-500 after:ease-in-out after:peer-checked:translate-x-[72px] after:peer-checked:bg-rose-50"
  ></div>
  <svg
    class="absolute opacity-0 peer-checked:opacity-100 top-4 left-4 z-20 fill-black w-10 h-10 -rotate-90 peer-checked:rotate-0 peer-checked:translate-x-[72px] transition-all duration-500 ease-in-out"
    xmlns="http://www.w3.org/2000/svg"
    version="1.1"
    viewBox="0 0 100 100"
  >
    <path
      class="cls-1"
      d="M61.4,18c-5.5-1.6-11.3,1.6-12.9,7.1l-.8,2.9c-.5,1.9-1.5,3.6-2.8,5.1l-7.4,8.2c-1.3,1.4-1.2,3.6.2,4.9s3.6,1.2,4.9-.2l7.4-8.2c2-2.2,3.5-4.9,4.4-7.8l.8-2.9c.5-1.8,2.4-2.9,4.3-2.4s2.9,2.4,2.4,4.3l-.8,2.9c-.8,2.9-2.1,5.6-3.8,8-.8,1.1-.8,2.4-.2,3.6s1.8,1.9,3.1,1.9h19.3c1.3,0,2.3,1,2.3,2.3s-.6,1.8-1.5,2.2c-1.1.4-1.9,1.3-2.2,2.4s0,2.3.8,3.1c.4.4.6.9.6,1.5,0,1.1-.8,2.1-1.9,2.3-1.2.2-2.2,1.1-2.6,2.2s-.2,2.4.5,3.4c.3.4.5.9.5,1.4,0,1-.6,1.8-1.5,2.2-1.7.7-2.6,2.4-2.1,4.2,0,.2,0,.4,0,.6,0,1.3-1,2.3-2.3,2.3h-14.1c-1.8,0-3.6-.5-5.1-1.5l-8.9-5.9c-1.6-1.1-3.7-.6-4.8,1s-.6,3.7,1,4.8l8.9,5.9c2.7,1.8,5.8,2.7,9,2.7h14.1c5,0,9.1-4,9.3-9,2.1-1.7,3.5-4.3,3.5-7.2s0-1.3-.2-1.9c2.2-1.7,3.7-4.4,3.7-7.4s-.1-1.9-.4-2.7c1.7-1.7,2.7-4,2.7-6.6,0-5.1-4.1-9.3-9.3-9.3h-13.4c.7-1.5,1.3-3.1,1.7-4.7l.8-2.9c1.6-5.5-1.6-11.3-7.1-12.9h0ZM19.2,40.7c-2.6,0-4.6,2.1-4.6,4.6v32.4c0,2.6,2.1,4.6,4.6,4.6h9.3c2.6,0,4.6-2.1,4.6-4.6v-32.4c0-2.6-2.1-4.6-4.6-4.6h-9.3Z"
    ></path>
  </svg>
  <svg
    class="absolute opacity-100 peer-checked:opacity-0 transition-all duration-100 ease-in-out top-4 right-4 fill-black w-10 h-10"
    xmlns="http://www.w3.org/2000/svg"
    version="1.1"
    viewBox="0 0 100 100"
  >
    <path
      class="cls-1"
      d="M61.4,18c-5.5-1.6-11.3,1.6-12.9,7.1l-.8,2.9c-.5,1.9-1.5,3.6-2.8,5.1l-7.4,8.2c-1.3,1.4-1.2,3.6.2,4.9s3.6,1.2,4.9-.2l7.4-8.2c2-2.2,3.5-4.9,4.4-7.8l.8-2.9c.5-1.8,2.4-2.9,4.3-2.4s2.9,2.4,2.4,4.3l-.8,2.9c-.8,2.9-2.1,5.6-3.8,8-.8,1.1-.8,2.4-.2,3.6s1.8,1.9,3.1,1.9h19.3c1.3,0,2.3,1,2.3,2.3s-.6,1.8-1.5,2.2c-1.1.4-1.9,1.3-2.2,2.4s0,2.3.8,3.1c.4.4.6.9.6,1.5,0,1.1-.8,2.1-1.9,2.3-1.2.2-2.2,1.1-2.6,2.2s-.2,2.4.5,3.4c.3.4.5.9.5,1.4,0,1-.6,1.8-1.5,2.2-1.7.7-2.6,2.4-2.1,4.2,0,.2,0,.4,0,.6,0,1.3-1,2.3-2.3,2.3h-14.1c-1.8,0-3.6-.5-5.1-1.5l-8.9-5.9c-1.6-1.1-3.7-.6-4.8,1s-.6,3.7,1,4.8l8.9,5.9c2.7,1.8,5.8,2.7,9,2.7h14.1c5,0,9.1-4,9.3-9,2.1-1.7,3.5-4.3,3.5-7.2s0-1.3-.2-1.9c2.2-1.7,3.7-4.4,3.7-7.4s-.1-1.9-.4-2.7c1.7-1.7,2.7-4,2.7-6.6,0-5.1-4.1-9.3-9.3-9.3h-13.4c.7-1.5,1.3-3.1,1.7-4.7l.8-2.9c1.6-5.5-1.6-11.3-7.1-12.9h0ZM19.2,40.7c-2.6,0-4.6,2.1-4.6,4.6v32.4c0,2.6,2.1,4.6,4.6,4.6h9.3c2.6,0,4.6-2.1,4.6-4.6v-32.4c0-2.6-2.1-4.6-4.6-4.6h-9.3Z"
    ></path>
  </svg>
</label>
