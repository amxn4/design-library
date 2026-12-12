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
Component by mihocsaszilard: https://uiverse.io/mihocsaszilard/quiet-mouse-17
*/

.loader {
  align-items: center;
  border: 16px solid rgba(119, 119, 119, 0.05);
  border-radius: 50%;
  box-shadow:
    0 0 5px #f1f1f1,
    0 0 5px #d1d1d1 inset;
  display: flex;
  height: 100px;
  justify-content: center;
  width: 100px;
}

.loader > .text {
  color: #888;
  font-size: 10px;
  font-weight: 200;
  opacity: 0;
  transition: all 200ms;
}

.loader:hover > .text {
  font-weight: 400;
  opacity: 1;
}

.dot,
.shadow {
  background-color: #ccc;
  border-radius: 50%;
  height: 16px;
  margin: 40px;
  position: absolute;
  width: 16px;
}

.shadow:nth-child(1) {
  animation: orbit 1s infinite 0.02s;
}

.shadow:nth-child(2) {
  animation: orbit 1s infinite 0.04s;
}

.shadow:nth-child(3) {
  animation: orbit 1s infinite 0.06s;
}

.dot {
  animation: orbit 1s infinite;
  background-color: #bbb;
  border-radius: 50%;
  height: 18px;
  position: absolute;
  width: 18px;
}

@keyframes orbit {
  from {
    transform: rotate(0deg) translateX(42px) rotate(0deg);
  }
  to {
    transform: rotate(360deg) translateX(42px) rotate(-360deg);
  }
}

</style>
<div class="loader">
  <span class="shadow"></span>
  <span class="shadow"></span>
  <span class="shadow"></span>
  <span class="dot"></span>
  <span class="text">&nbsp;&nbsp;&nbsp;loading...</span>
</div>
