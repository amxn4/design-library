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
Component by r0n-dev: https://uiverse.io/r0n-dev/quick-zebra-17
*/

.adaptive {
  position: relative;
  width: 190px;
  height: 64px;
  background: transparent;
  border: 0;
  cursor: pointer;
  color: #111;
  font-size: 18px;
  font-weight: 500;
}

.adaptive span {
  position: relative;
  z-index: 3;
}

.adaptive::before,
.adaptive::after {
  content: "";
  position: absolute;
  inset: 0;
  border: 1px solid #111;
  transition:
    transform 0.8s cubic-bezier(0.16, 1, 0.3, 1),
    border-radius 0.8s cubic-bezier(0.16, 1, 0.3, 1);
}

.adaptive::after {
  transform: translate(0, 0);
  opacity: 0.25;
}

.adaptive:hover::before {
  transform: translate(8px, -8px) rotate(-2deg);
  border-radius: 30px 5px 30px 5px;
}

.adaptive:hover::after {
  transform: translate(-8px, 8px) rotate(2deg);
  border-radius: 5px 30px 5px 30px;
}

.adaptive:hover span {
  animation: textShift 0.5s ease;
}

@keyframes textShift {
  0% {
    transform: translateX(0);
  }
  50% {
    transform: translateX(5px);
  }
  100% {
    transform: translateX(0);
  }
}

</style>
<button class="adaptive">
  <span>Enter</span>
</button>
