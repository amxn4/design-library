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
Component by ahmedyasserdev: https://uiverse.io/ahmedyasserdev/foolish-bulldog-29
*/

/* Centering the loader */
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%; /* Ensure full-page centering if needed */
}

/* Loader container */
.loader {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  width: 80px;
  height: 80px;
  transform: rotate(45deg);
  animation: rotateLoader 2s cubic-bezier(0.6, 0.2, 0.1, 1) infinite;
}

/* Cubes */
.cube {
  width: 35px;
  height: 35px;
  background: linear-gradient(145deg, #00e4ff, #006aff);
  border-radius: 12px;
  box-shadow:
    0 0 12px rgba(0, 228, 255, 0.6),
    inset 0 0 8px rgba(0, 228, 255, 0.8),
    inset 3px 3px 8px rgba(0, 50, 120, 0.4);
  animation: pulse 1.6s ease-in-out infinite;
  transition: transform 0.4s ease;
}

/* Smooth scaling animation */
@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
    box-shadow:
      0 0 15px rgba(0, 228, 255, 0.7),
      inset 0 0 8px rgba(0, 228, 255, 0.8);
  }
  50% {
    transform: scale(1.3);
    box-shadow:
      0 0 25px rgba(0, 228, 255, 1),
      inset 0 0 12px rgba(0, 228, 255, 1);
  }
}

/* Rotating loader animation */
@keyframes rotateLoader {
  0% {
    transform: rotate(45deg);
  }
  50% {
    transform: rotate(225deg);
  }
  100% {
    transform: rotate(405deg);
  }
}

/* Staggered animation for individual cubes */
.cube:nth-child(1) {
  animation-delay: 0s;
}
.cube:nth-child(2) {
  animation-delay: 0.2s;
}
.cube:nth-child(3) {
  animation-delay: 0.4s;
}
.cube:nth-child(4) {
  animation-delay: 0.6s;
}

</style>
<div class="loading-container">
  <div class="loader">
    <div class="cube"></div>
    <div class="cube"></div>
    <div class="cube"></div>
    <div class="cube"></div>
  </div>
</div>
