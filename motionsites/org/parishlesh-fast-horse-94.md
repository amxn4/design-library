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
Component by parishlesh: https://uiverse.io/parishlesh/fast-horse-94
*/

.absolute{position:absolute}.relative{position:relative}.-left-7{left:-1.75rem}.-left-8{left:-2rem}.-right-6{right:-1.5rem}.-right-7{right:-1.75rem}.top-2{top:0.5rem}.top-4{top:1rem}.top-6{top:1.5rem}.z-\[2\]{z-index:2}.inline-block{display:inline-block}.h-0\.5{height:0.125rem}.w-20{width:5rem}.w-28{width:7rem}.rotate-\[50deg\]{--tw-rotate:50deg;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.scale-0{--tw-scale-x:0;--tw-scale-y:0;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.transform{transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.cursor-pointer{cursor:pointer}.border{border-width:1px}.border-\[\#FF9642\]{--tw-border-opacity:1;border-color:rgb(255 150 66 / var(--tw-border-opacity))}.bg-\[\#6B4F3C\]{--tw-bg-opacity:1;background-color:rgb(107 79 60 / var(--tw-bg-opacity))}.bg-\[\#FF9642\]{--tw-bg-opacity:1;background-color:rgb(255 150 66 / var(--tw-bg-opacity))}.px-16{padding-left:4rem;padding-right:4rem}.py-2{padding-top:0.5rem;padding-bottom:0.5rem}.font-thin{font-weight:100}.text-\[\#ffffff\]{--tw-text-opacity:1;color:rgb(255 255 255 / var(--tw-text-opacity))}.transition{transition-property:color, background-color, border-color, fill, stroke, opacity, box-shadow, transform, filter, -webkit-text-decoration-color, -webkit-backdrop-filter;transition-property:color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter;transition-property:color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter, -webkit-text-decoration-color, -webkit-backdrop-filter;transition-timing-function:cubic-bezier(0.4, 0, 0.2, 1);transition-duration:150ms}.transition-all{transition-property:all;transition-timing-function:cubic-bezier(0.4, 0, 0.2, 1);transition-duration:150ms}.duration-300{transition-duration:300ms}.ease-in{transition-timing-function:cubic-bezier(0.4, 0, 1, 1)}.focus-within\:translate-x-0:focus-within{--tw-translate-x:0px;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.focus-within\:scale-y-100:focus-within{--tw-scale-y:1;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.focus\:scale-x-\[1\%\]:focus{--tw-scale-x:1%;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.focus\:scale-y-\[1\%\]:focus{--tw-scale-y:1%;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.focus\:outline-none:focus{outline:2px solid transparent;outline-offset:2px}.group:focus-within .group-focus-within\:-translate-x-\[104\%\]{--tw-translate-x:-104%;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.group:focus-within .group-focus-within\:-translate-x-\[52\%\]{--tw-translate-x:-52%;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.group:focus-within .group-focus-within\:translate-x-\[104\%\]{--tw-translate-x:104%;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.group:focus-within .group-focus-within\:translate-x-\[52\%\]{--tw-translate-x:52%;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.group:focus-within .group-focus-within\:rotate-0{--tw-rotate:0deg;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.group:focus-within .group-focus-within\:rotate-180{--tw-rotate:180deg;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.group:hover .group-hover\:scale-100{--tw-scale-x:1;--tw-scale-y:1;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}
</style>
<div
  class="relative inline-block group focus-within:scale-y-100 focus-within:translate-x-0"
>
  <div
    class="absolute z-[2] w-28 h-0.5 bg-[#FF9642] transform rotate-[50deg] -right-7 top-4 scale-0 group-hover:scale-100 transition duration-300 group-focus-within:-translate-x-[52%] group-focus-within:rotate-0"
  ></div>

  <div
    class="absolute z-[2] w-20 h-0.5 bg-[#FF9642] transform rotate-[50deg] -right-6 top-2 scale-0 group-hover:scale-100 transition duration-300 group-focus-within:-translate-x-[104%] group-focus-within:rotate-0"
  ></div>

  <div
    class="absolute z-[2] w-28 h-0.5 bg-[#FF9642] transform rotate-[50deg] -left-8 top-4 scale-0 group-hover:scale-100 transition duration-300 group-focus-within:translate-x-[52%] group-focus-within:rotate-180"
  ></div>

  <div
    class="absolute z-[2] w-20 h-0.5 bg-[#FF9642] transform rotate-[50deg] -left-7 top-6 scale-0 group-hover:scale-100 transition duration-300 group-focus-within:translate-x-[104%] group-focus-within:rotate-180"
  ></div>

  <button
    class="relative cursor-pointer bg-[#6B4F3C] border font-thin text-[#ffffff] border-[#FF9642] px-16 py-2 transition-all duration-300 ease-in focus:outline-none focus:scale-y-[1%] focus:scale-x-[1%]"
  >
    Game On
  </button>
</div>
