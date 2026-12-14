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
Component by FazlahmadHotaki: https://uiverse.io/FazlahmadHotaki/bad-firefox-29
*/

.loader {
  display: flex;
  justify-content: center;
  align-items: center;
}

.container {
  overflow: visible;
}

.track,
.car {
  fill: none;
  stroke-width: 2.5;
}

.track {
  stroke: #d0d0d0;
}

.car {
  stroke: #4f8cff;
  stroke-linecap: round;
  stroke-dasharray: 25 75;
  animation: borderMove 2s linear infinite;
}

.keys rect {
  fill: #666;
  animation: typing 1.2s infinite;
}

.keys rect:nth-child(2n) {
  animation-delay: 0.15s;
}

.keys rect:nth-child(3n) {
  animation-delay: 0.3s;
}

.keys rect:nth-child(4n) {
  animation-delay: 0.45s;
}

@keyframes borderMove {
  from {
    stroke-dashoffset: 100;
  }
  to {
    stroke-dashoffset: 0;
  }
}

@keyframes typing {
  0%,
  100% {
    opacity: 0.35;
  }
  50% {
    opacity: 1;
  }
}

</style>
<div class="loader">
  <svg
    class="container"
    width="100"
    height="100"
    viewBox="0 0 64 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect
      x="2"
      y="2"
      width="60"
      height="36"
      rx="4"
      ry="4"
      pathLength="100"
      class="track"
    ></rect>

    <rect
      x="2"
      y="2"
      width="60"
      height="36"
      rx="4"
      ry="4"
      pathLength="100"
      class="car"
    ></rect>

    <g class="keys">
      <rect x="8" y="8" width="6" height="5" rx="1"></rect>
      <rect x="16" y="8" width="6" height="5" rx="1"></rect>
      <rect x="24" y="8" width="6" height="5" rx="1"></rect>
      <rect x="32" y="8" width="6" height="5" rx="1"></rect>
      <rect x="40" y="8" width="6" height="5" rx="1"></rect>
      <rect x="48" y="8" width="8" height="5" rx="1"></rect>

      <rect x="8" y="16" width="6" height="5" rx="1"></rect>
      <rect x="16" y="16" width="6" height="5" rx="1"></rect>
      <rect x="24" y="16" width="6" height="5" rx="1"></rect>
      <rect x="32" y="16" width="6" height="5" rx="1"></rect>
      <rect x="40" y="16" width="6" height="5" rx="1"></rect>
      <rect x="48" y="16" width="8" height="5" rx="1"></rect>

      <rect x="8" y="24" width="8" height="5" rx="1"></rect>
      <rect x="18" y="24" width="6" height="5" rx="1"></rect>
      <rect x="26" y="24" width="18" height="5" rx="1"></rect>
      <rect x="46" y="24" width="10" height="5" rx="1"></rect>
    </g>
  </svg>
</div>
