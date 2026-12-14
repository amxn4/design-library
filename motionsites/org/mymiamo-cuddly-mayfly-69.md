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
Component by mymiamo: https://uiverse.io/mymiamo/cuddly-mayfly-69
*/

.capsule-button-wrapper {
  position: relative;
  width: 240px;
  height: 72px;
}

.glow-effect {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 180px;
  height: 60px;
  transform: translate(-50%, -50%);
  background: radial-gradient(
    circle,
    rgba(255, 191, 0, 0.4),
    rgba(255, 191, 0, 0.05)
  );
  filter: blur(30px);
  border-radius: 999px;
  pointer-events: none;
  transition: opacity 0.4s ease;
  z-index: 0;
}

.capsule-button {
  position: relative;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.07),
    rgba(255, 255, 255, 0.02)
  );
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 999px;
  backdrop-filter: blur(14px);
  color: white;
  font-size: 18px;
  font-weight: 500;
  cursor: pointer;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-shadow: inset 0 0 8px rgba(255, 255, 255, 0.05);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
}

.capsule-button:hover {
  transform: scale(1.04);
  box-shadow: 0 0 25px rgba(255, 191, 0, 0.3);
}

.capsule-button:active {
  transform: scale(0.97);
}

.capsule-button span {
  display: flex;
  align-items: center;
  gap: 12px;
}

.capsule-button svg {
  width: 20px;
  height: 20px;
  stroke: white;
  fill: none;
  opacity: 0.9;
}

</style>
<div class="capsule-button-wrapper">
  <div class="glow-effect"></div>
  <button class="capsule-button">
    <span>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        stroke-width="1.8"
        viewBox="0 0 24 24"
      >
        <path stroke-linejoin="round" stroke-linecap="round" d="M9 18h6"></path>
        <path
          stroke-linejoin="round"
          stroke-linecap="round"
          d="M12 22v-4"
        ></path>
        <path
          stroke-linejoin="round"
          stroke-linecap="round"
          d="M17 10a5 5 0 10-10 0c0 2.5 1.5 4 2 4h6c.5 0 2-1.5 2-4z"
        ></path>
      </svg>
      Get Started
    </span>
  </button>
</div>
