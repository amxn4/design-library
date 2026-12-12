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
Component by Mahdiouo: https://uiverse.io/Mahdiouo/cuddly-penguin-77
*/

.advanced-checkbox {
  display: inline-block;
  perspective: 1000px; /* برای ایجاد افکت سه‌بعدی */
}

.advanced-checkbox input {
  display: none;
}

.advanced-checkbox label {
  position: relative;
  display: inline-block;
  width: 80px;
  height: 80px;
  cursor: pointer;
}

.box {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transform: rotateX(0deg) rotateY(0deg);
  transition: transform 1s cubic-bezier(0.68, -0.55, 0.27, 1.55);
}

.advanced-checkbox input:checked + label .box {
  transform: rotateX(360deg) rotateY(360deg); /* چرخش ۳۶۰ درجه به صورت ترکیبی */
}

.box > div {
  position: absolute;
  width: 100%;
  height: 100%;
  background: linear-gradient(145deg, #333, #111);
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.5);
}

.front {
  transform: translateZ(40px);
}
.back {
  transform: rotateY(180deg) translateZ(40px);
}
.left {
  transform: rotateY(-90deg) translateZ(40px);
}
.right {
  transform: rotateY(90deg) translateZ(40px);
}
.top {
  transform: rotateX(90deg) translateZ(40px);
}
.bottom {
  transform: rotateX(-90deg) translateZ(40px);
}

.checkmark {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border: solid #00ff99;
  border-width: 0 6px 6px 0;
  transform: translate(-50%, -50%) rotate(45deg);
  opacity: 0;
  transition:
    width 0.3s ease,
    height 0.3s ease,
    opacity 0.3s ease;
}

.advanced-checkbox input:checked + label .checkmark {
  width: 24px;
  height: 48px;
  opacity: 1;
  transition-delay: 1s; /* تاخیر برای نمایش تیک */
}

</style>
<div class="advanced-checkbox">
  <input type="checkbox" id="advancedCheckbox" />
  <label for="advancedCheckbox">
    <div class="box">
      <div class="front"></div>
      <div class="back"></div>
      <div class="left"></div>
      <div class="right"></div>
      <div class="top"></div>
      <div class="bottom"></div>
    </div>
    <span class="checkmark"></span>
  </label>
</div>
