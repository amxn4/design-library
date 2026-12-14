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
Component by clement_9927: https://uiverse.io/clement_9927/chilly-vampirebat-47
*/

.button {
  cursor: pointer;
  position: relative;
  padding: 16px 40px;
  font-size: 18px;
  color: white;
  background: #0f0f1a;
  border: none;
  border-radius: 14px;
  overflow: hidden;
  z-index: 1;
  letter-spacing: 1px;
  transition: transform 0.2s ease;
}

.button::before {
  content: "";
  position: absolute;
  inset: -3px;
  background: conic-gradient(
    from 0deg,
    #ff00cc,
    #3333ff,
    #00ffee,
    #ffcc00,
    #ff00cc
  );
  border-radius: 16px;
  animation: spin 4s linear infinite;
  z-index: -2;
  filter: blur(8px);
}

.button::after {
  content: "";
  position: absolute;
  inset: 2px;
  background: #0f0f1a;
  border-radius: 12px;
  z-index: -1;
}

.button:hover::before {
  animation-duration: 1s;
  filter: blur(12px) brightness(1.5);
}

.button:active {
  transform: scale(0.9) skewX(6deg);
  filter: hue-rotate(120deg);
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

</style>
<button class="button">Button</button>
