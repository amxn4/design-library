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
Component by StealthWorm: https://uiverse.io/StealthWorm/jolly-lion-33
*/

.invisible {
  visibility: hidden
}

.absolute {
  position: absolute
}

.relative {
  position: relative
}

.-left-16 {
  left: -4rem
}

.-left-2 {
  left: -0.5rem
}

.-left-4 {
  left: -1rem
}

.-left-\[6\.7rem\] {
  left: -6.7rem
}

.-right-2 {
  right: -0.5rem
}

.-right-4 {
  right: -1rem
}

.-top-14 {
  top: -3.5rem
}

.-top-4 {
  top: -1rem
}

.left-4 {
  left: 1rem
}

.left-\[3\.6rem\] {
  left: 3.6rem
}

.top-2 {
  top: 0.5rem
}

.top-8 {
  top: 2rem
}

.top-\[3rem\] {
  top: 3rem
}

.z-0 {
  z-index: 0
}

.flex {
  display: flex
}

.h-10 {
  height: 2.5rem
}

.h-12 {
  height: 3rem
}

.h-16 {
  height: 4rem
}

.h-20 {
  height: 5rem
}

.h-24 {
  height: 6rem
}

.h-28 {
  height: 7rem
}

.h-32 {
  height: 8rem
}

.h-4 {
  height: 1rem
}

.h-8 {
  height: 2rem
}

.w-10 {
  width: 2.5rem
}

.w-12 {
  width: 3rem
}

.w-16 {
  width: 4rem
}

.w-20 {
  width: 5rem
}

.w-24 {
  width: 6rem
}

.w-28 {
  width: 7rem
}

.w-32 {
  width: 8rem
}

.w-4 {
  width: 1rem
}

.w-8 {
  width: 2rem
}

.w-full {
  width: 100%
}

.-rotate-45 {
  --tw-rotate: -45deg;
  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))
}

.-rotate-\[25deg\] {
  --tw-rotate: -25deg;
  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))
}

.-rotate-\[60deg\] {
  --tw-rotate: -60deg;
  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))
}

.rotate-45 {
  --tw-rotate: 45deg;
  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))
}

.rotate-90 {
  --tw-rotate: 90deg;
  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))
}

.rotate-\[25deg\] {
  --tw-rotate: 25deg;
  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))
}

.rotate-\[60deg\] {
  --tw-rotate: 60deg;
  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))
}

@keyframes spin {
  to {
    transform: rotate(360deg)
  }
}

.animate-spin {
  animation: spin 1s linear infinite
}

.cursor-pointer {
  cursor: pointer
}

.items-center {
  align-items: center
}

.justify-center {
  justify-content: center
}

.space-x-4 > :not([hidden]) ~ :not([hidden]) {
  --tw-space-x-reverse: 0;
  margin-right: calc(1rem * var(--tw-space-x-reverse));
  margin-left: calc(1rem * calc(1 - var(--tw-space-x-reverse)))
}

.rounded-full {
  border-radius: 9999px
}

.border-4 {
  border-width: 4px
}

.border-\[\.2rem\] {
  border-width: .2rem
}

.border-b-4 {
  border-bottom-width: 4px
}

.border-b-\[\.4rem\] {
  border-bottom-width: .4rem
}

.border-l-8 {
  border-left-width: 8px
}

.border-l-\[\.1rem\] {
  border-left-width: .1rem
}

.border-r-2 {
  border-right-width: 2px
}

.border-r-8 {
  border-right-width: 8px
}

.border-t-\[\.6rem\] {
  border-top-width: .6rem
}

.border-black {
  --tw-border-opacity: 1;
  border-color: rgb(0 0 0 / var(--tw-border-opacity))
}

.bg-\[\#212121\] {
  --tw-bg-opacity: 1;
  background-color: rgb(33 33 33 / var(--tw-bg-opacity))
}

.bg-red-500 {
  --tw-bg-opacity: 1;
  background-color: rgb(239 68 68 / var(--tw-bg-opacity))
}

.bg-red-600 {
  --tw-bg-opacity: 1;
  background-color: rgb(220 38 38 / var(--tw-bg-opacity))
}

.bg-transparent {
  background-color: transparent
}

.bg-white {
  --tw-bg-opacity: 1;
  background-color: rgb(255 255 255 / var(--tw-bg-opacity))
}

.bg-gradient-to-b {
  background-image: linear-gradient(to bottom, var(--tw-gradient-stops))
}

.from-yellow-500 {
  --tw-gradient-from: #eab308 var(--tw-gradient-from-position);
  --tw-gradient-to: rgb(234 179 8 / 0) var(--tw-gradient-to-position);
  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to)
}

.to-yellow-400 {
  --tw-gradient-to: #facc15 var(--tw-gradient-to-position)
}

.transition-all {
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms
}

.duration-200 {
  transition-duration: 200ms
}

.duration-300 {
  transition-duration: 300ms
}

.ease-in-out {
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1)
}

.after\:border-black::after {
  content: var(--tw-content);
  --tw-border-opacity: 1;
  border-color: rgb(0 0 0 / var(--tw-border-opacity))
}

.hover\:h-\[8\.4rem\]:hover {
  height: 8.4rem
}

.hover\:w-\[8\.4rem\]:hover {
  width: 8.4rem
}

.active\:bg-black:active {
  --tw-bg-opacity: 1;
  background-color: rgb(0 0 0 / var(--tw-bg-opacity))
}

.group:hover .group-hover\:visible {
  visibility: visible
}

.group:hover .group-hover\:border-b-\[\.6rem\] {
  border-bottom-width: .6rem
}

.group:hover .group-hover\:border-t-\[1rem\] {
  border-top-width: 1rem
}

.group:active .group-active\:border-\[1px\] {
  border-width: 1px
}

.group:active .group-active\:border-\[2px\] {
  border-width: 2px
}

.group:active .group-active\:border-x-\[\.1rem\] {
  border-left-width: .1rem;
  border-right-width: .1rem
}

.group:active .group-active\:border-y-\[\.4rem\] {
  border-top-width: .4rem;
  border-bottom-width: .4rem
}

.group:active .group-active\:border-red-600 {
  --tw-border-opacity: 1;
  border-color: rgb(220 38 38 / var(--tw-border-opacity))
}

.group:active .group-active\:bg-black {
  --tw-bg-opacity: 1;
  background-color: rgb(0 0 0 / var(--tw-bg-opacity))
}
</style>
<button class="group cursor-pointer w-32 h-32 bg-red-600 active:bg-black group-active:bg-black rounded-full border-4 border-black flex relative items-center justify-center duration-300 transition-all hover:w-[8.4rem] hover:h-[8.4rem] ease-in-out">
  <div class="absolute border-b-4 border-black w-full group-active:border-red-600 group-active:border-[2px]"></div>
  <div class="absolute border-b-4 border-black w-full rotate-45 group-active:border-red-600 group-active:border-[1px]"></div>
  <div class="absolute border-b-4 border-black w-full rotate-90 group-active:border-red-600 group-active:border-[1px]"></div>
  <div class="absolute border-b-4 border-black w-full -rotate-45 group-active:border-red-600 group-active:border-[1px]"></div>

  <div class="absolute border-4 border-black w-4 h-4 bg-red-500 rounded-full group-active:bg-black"></div>
  <div class="absolute border-[.2rem] border-black w-8 h-8 bg-transparent rounded-full group-active:border-red-600 group-active:border-[1px]"></div>
  <div class="absolute border-[.2rem] border-black w-12 h-12 bg-transparent rounded-full group-active:border-red-600 group-active:border-[1px]"></div>
  <div class="absolute border-[.2rem] border-black w-16 h-16 bg-transparent rounded-full group-active:border-red-600 group-active:border-[1px]"></div>
  <div class="absolute border-[.2rem] border-black w-20 h-20 bg-transparent rounded-full group-active:border-red-600 group-active:border-[1px]"></div>
  <div class="absolute border-[.2rem] border-black w-24 h-24 bg-transparent rounded-full group-active:border-red-600 group-active:border-[1px]"></div>
  <div class="absolute border-[.2rem] border-black w-28 h-28 bg-transparent rounded-full group-active:border-red-600 group-active:border-[1px]"></div>
  <div class="flex space-x-4 z-0">
    <div class="bg-white w-12 h-12 rotate-45 border-t-[.6rem] border-b-[.4rem] border-l-8 border-r-2 border-black after:border-3 after:border-black rounded-full group-hover:border-t-[1rem] group-hover:border-b-[.6rem] group-active:border-red-600 group-active:border-y-[.4rem] group-active:border-x-[.1rem]">
      <div class="border-b-3 border-black"></div>
    </div>
    <div class="bg-white  w-12 h-12 -rotate-45  border-t-[.6rem] border-b-[.4rem] border-l-[.1rem] border-r-8 border-black after:border-3 after:border-black rounded-full group-hover:border-t-[1rem] group-hover:border-b-[.6rem] group-active:border-red-600 group-active:border-y-[.4rem] group-active:border-x-[.1rem]">
      <div class="border-b-3 border-black"></div>
    </div>
  </div>

  <div class="invisible absolute -top-14 group-hover:visible transition-all duration-200 delay-400">
    <div class="absolute bg-gradient-to-b from-yellow-500 to-yellow-400 w-12 h-12 rotate-[25deg] left-4 top-2">
      <div class="absolute w-10 h-10 bg-[#212121] animate-spin -left-4 -top-4"></div>
      <div class="absolute w-8 h-8 bg-[#212121] animate-spin -left-4 top-2"></div>
      <div class="absolute w-4 h-4 bg-[#212121] animate-spin -left-2  top-8"></div>
      <div class="absolute w-10 h-10 bg-[#212121] animate-spin -right-4 -top-4"></div>
      <div class="absolute w-8 h-8 bg-[#212121] animate-spin -right-4 top-2"></div>
      <div class="absolute w-4 h-4 bg-[#212121] animate-spin -right-2  top-8"></div>
    </div>

    <div class="absolute bg-gradient-to-b from-yellow-500 to-yellow-400 w-12 h-12 -rotate-[25deg] -left-16 top-2">
      <div class="absolute w-10 h-10 bg-[#212121] animate-spin -left-4 -top-4"></div>
      <div class="absolute w-8 h-8 bg-[#212121] animate-spin -left-4 top-2"></div>
      <div class="absolute w-4 h-4 bg-[#212121] animate-spin -left-2  top-8"></div>
      <div class="absolute w-10 h-10 bg-[#212121] animate-spin -right-4 -top-4"></div>
      <div class="absolute w-8 h-8 bg-[#212121] animate-spin -right-4 top-2"></div>
      <div class="absolute w-4 h-4 bg-[#212121] animate-spin -right-2  top-8"></div>
    </div>

    <div class="absolute bg-gradient-to-b from-yellow-500 to-yellow-400 w-12 h-12 -rotate-[60deg] -left-[6.7rem] top-[3rem]">
      <div class="absolute w-10 h-10 bg-[#212121] animate-spin -left-4 -top-4"></div>
      <div class="absolute w-8 h-8 bg-[#212121] animate-spin -left-4 top-2"></div>
      <div class="absolute w-4 h-4 bg-[#212121] animate-spin -left-2  top-8"></div>
      <div class="absolute w-10 h-10 bg-[#212121] animate-spin -right-4 -top-4"></div>
      <div class="absolute w-8 h-8 bg-[#212121] animate-spin -right-4 top-2"></div>
      <div class="absolute w-4 h-4 bg-[#212121] animate-spin -right-2  top-8"></div>
    </div>

    <div class="absolute bg-gradient-to-b from-yellow-500 to-yellow-400 w-12 h-12 rotate-[60deg] left-[3.6rem] top-[3rem]">
      <div class="absolute w-10 h-10 bg-[#212121] animate-spin -left-4 -top-4"></div>
      <div class="absolute w-8 h-8 bg-[#212121] animate-spin -left-4 top-2"></div>
      <div class="absolute w-4 h-4 bg-[#212121] animate-spin -left-2  top-8"></div>
      <div class="absolute w-10 h-10 bg-[#212121] animate-spin -right-4 -top-4"></div>
      <div class="absolute w-8 h-8 bg-[#212121] animate-spin -right-4 top-2"></div>
      <div class="absolute w-4 h-4 bg-[#212121] animate-spin -right-2  top-8"></div>
    </div>
  </div>
</button>