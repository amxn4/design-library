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
Component by SachinKumar666: https://uiverse.io/SachinKumar666/mighty-panda-88
*/

.container {
  width: 100%;
  height: 100%;
  position: relative;
  background-color: #2a2a72;
  border-radius: 0.5em;
  overflow: hidden;
  box-shadow:
    0 0.3em 0.8em rgba(0, 0, 0, 0.3),
    0 1.5em 2em rgba(0, 0, 0, 0.15);
  z-index: 1;
}

.container::before {
  content: "";
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
      45deg,
      transparent 0,
      transparent 35px,
      rgba(255, 255, 255, 0.15) 35px,
      rgba(255, 255, 255, 0.15) 70px
    ),
    repeating-linear-gradient(
      -45deg,
      transparent 0,
      transparent 35px,
      rgba(255, 255, 255, 0.15) 35px,
      rgba(255, 255, 255, 0.15) 70px
    ),
    linear-gradient(90deg, #009ffd, #2a2a72);
}

.container::after {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(
      circle at 50% 50%,
      transparent 20%,
      rgba(0, 0, 0, 0.2) 70%,
      rgba(0, 0, 0, 0.5) 100%
    ),
    repeating-conic-gradient(
      from 0deg,
      rgba(255, 255, 255, 0.15) 0deg 30deg,
      transparent 30deg 60deg
    );
  mix-blend-mode: overlay;
  z-index: -1;
  animation: rotate 10s linear infinite;
}

@keyframes rotate {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .container::before {
    animation: none;
  }
}

@media (prefers-contrast: more) {
  .container {
    background-color: #1a1a4a;
  }
  .container::before {
    opacity: 0.9;
  }
}

</style>
<div class="container"></div>
