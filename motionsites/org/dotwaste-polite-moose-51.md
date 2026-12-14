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
Component by DotWaste: https://uiverse.io/DotWaste/polite-moose-51
*/

.button {
  width: 250px;
  height: 80px;
  cursor: pointer;
  font:
    500 25px Arial,
    sans-serif;
  background:
    linear-gradient(to bottom, #cde74f, #f8fb71) padding-box,
    linear-gradient(to bottom, #caee54, #efec3e) border-box;
  border: 5px solid transparent;
  border-radius: 50px;
  box-shadow:
    rgba(0, 0, 7, 0.25) 0px 20px 4px -13px inset,
    rgba(0, 0, 0, 0.3) 0px 18px 30px -18px inset,
    rgba(0, 0, 0, 0.5) 0px 20px 30px -25px;
  transition:
    transform 0.16s,
    animation 0.16s;
}

.button:hover {
  box-shadow:
    rgba(0, 0, 7, 0.25) 0px 20px 4px -13px inset,
    rgba(0, 0, 0, 0.3) 0px 18px 30px -18px inset,
    rgba(0, 0, 0, 0.8) 0px 20px 30px -10px;
  transform: scale(0.9);
  animation: pulsing-animation 3s cubic-bezier(0.075, 0.82, 0.165, 1) infinite;
}

.button:active {
  transform: scale(1.1);
}

.corners {
  height: 76px;
  display: grid;
  align-content: space-between;
  margin: 0px -8px 0 -8px;
}

.top-left {
  width: 0;
  height: 0;
  border-top: 12px solid #cbcbcb;
  border-right: 12px solid transparent;
  border-radius: 3px;
}
.bottom-left {
  width: 0;
  height: 0;
  border-bottom: 12px solid #cbcbcb;
  border-right: 12px solid transparent;
  border-radius: 3px;
}

.top-right {
  width: 0;
  height: 0;
  border-top: 12px solid #cbcbcb;
  border-left: 12px solid transparent;
  border-radius: 3px;
}

.bottom-right {
  width: 0;
  height: 0;
  border-bottom: 12px solid #cbcbcb;
  border-left: 12px solid transparent;
  border-radius: 3px;
}

@keyframes pulsing-animation {
  0% {
    box-shadow:
      0 0 2px 0px rgba(177, 214, 11, 0.2),
      rgba(0, 0, 7, 0.25) 0px 20px 4px -13px inset,
      rgba(0, 0, 0, 0.3) 0px 18px 30px -18px inset,
      rgba(0, 0, 0, 0.5) 0px 20px 30px -10px;
  }
  30% {
    box-shadow:
      0 0 2px 15px rgba(177, 214, 11, 0.2),
      rgba(0, 0, 7, 0.25) 0px 20px 4px -13px inset,
      rgba(0, 0, 0, 0.3) 0px 18px 30px -18px inset,
      rgba(0, 0, 0, 0.5) 0px 20px 30px -10px;
  }
  60% {
    box-shadow:
      0 0 2px 20px rgba(177, 214, 11, 0.1),
      rgba(0, 0, 7, 0.25) 0px 20px 4px -13px inset,
      rgba(0, 0, 0, 0.3) 0px 18px 30px -18px inset,
      rgba(0, 0, 0, 0.5) 0px 20px 30px -10px;
  }
  100% {
    box-shadow:
      0 0 2px 25px rgba(177, 214, 11, 0),
      rgba(0, 0, 7, 0.25) 0px 20px 4px -13px inset,
      rgba(0, 0, 0, 0.3) 0px 18px 30px -18px inset,
      rgba(0, 0, 0, 0.5) 0px 20px 30px -10px;
  }
}

</style>
<div class="corners">
  <div class="top-left"></div>
  <div class="bottom-left"></div>
</div>
<button class="button border-gradient border-gradient-purple">
  Learn More
</button>
<div class="corners">
  <div class="top-right"></div>
  <div class="bottom-right"></div>
</div>
