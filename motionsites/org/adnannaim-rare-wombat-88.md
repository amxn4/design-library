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
Component by adnannaim: https://uiverse.io/adnannaim/rare-wombat-88
*/

.loader-page {
  display: flex;
  justify-content: center;
  align-items: center;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: #282c34;
  overflow: hidden;
  font-family: "Inter", sans-serif;
  margin: 0;
  padding: 0;
}

.container {
  perspective: 1000px;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
}

.spinner {
  position: relative;
  width: 120px;
  height: 120px;
  transform-style: preserve-3d;
  animation: rotateSpinner 10s infinite linear;
}

.circle {
  position: absolute;
  width: 100px;
  height: 100px;
  border-radius: 50%;
  border: 5px solid transparent;
  border-top-color: #61dafb;
  border-bottom-color: #61dafb;
  animation: spinCircle 1.5s infinite linear;
}

.circle:nth-child(1) {
  transform: rotateX(70deg) rotateY(0deg);
  animation-delay: 0s;
}

.circle:nth-child(2) {
  transform: rotateX(70deg) rotateY(90deg);
  animation-delay: -0.3s;
}

.circle:nth-child(3) {
  transform: rotateX(70deg) rotateY(180deg);
  animation-delay: -0.6s;
}

.circle:nth-child(4) {
  transform: rotateX(70deg) rotateY(270deg);
  animation-delay: -0.9s;
}

@keyframes rotateSpinner {
  0% {
    transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg);
  }
  100% {
    transform: rotateX(360deg) rotateY(360deg) rotateZ(360deg);
  }
}

@keyframes spinCircle {
  0% {
    transform: rotateX(70deg) rotateY(0deg);
  }
  100% {
    transform: rotateX(70deg) rotateY(360deg);
  }
}

@media (max-width: 768px) {
  .spinner {
    width: 100px;
    height: 100px;
  }
  .circle {
    width: 80px;
    height: 80px;
    border-width: 4px;
  }
}

@media (max-width: 480px) {
  .spinner {
    width: 80px;
    height: 80px;
  }
  .circle {
    width: 60px;
    height: 60px;
    border-width: 3px;
  }
}

</style>
<div class="container">
  <div class="spinner">
    <div class="circle"></div>
    <div class="circle"></div>
    <div class="circle"></div>
    <div class="circle"></div>
  </div>
</div>
