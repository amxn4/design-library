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
Component by DipeshPun91: https://uiverse.io/DipeshPun91/happy-moose-63
*/

.button {
  --white: #ffffff;
  --blue-100: #d1e7ff;
  --blue-200: #a1c4ff;
  --blue-300: #74aaff;
  --blue-400: #007bff;
  --blue-500: #0056b3;
  --radius: 18px;

  border-radius: var(--radius);
  outline: none;
  cursor: pointer;
  font-size: 23px;
  font-family: Arial;
  background: transparent;
  letter-spacing: -1px;
  border: 0;
  position: relative;
  width: 220px;
  height: 80px;
  overflow: hidden;
}

.wrap {
  border-radius: inherit;
  height: 100%;
  padding: 3px;
  background: linear-gradient(
    to bottom,
    var(--blue-100) 0%,
    var(--blue-400) 100%
  );
  position: relative;
  transition: all 0.3s ease;
}

.outline {
  position: absolute;
  inset: 0;
  opacity: 0;
  border-radius: inherit;
  transition: all 0.4s ease;
}

.outline::before {
  content: "";
  position: absolute;
  inset: 2px;
  width: 120px;
  height: 300px;
  margin: auto;
  background: linear-gradient(
    to right,
    transparent 0%,
    white 50%,
    transparent 100%
  );
  animation: spin 3s linear infinite;
  animation-play-state: paused;
}

.content {
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
  position: relative;
  height: 100%;
  gap: 16px;
  border-radius: calc(var(--radius) * 0.85);
  font-weight: 600;
  transition: all 0.3s ease;
  background: linear-gradient(
    to bottom,
    var(--blue-300) 0%,
    var(--blue-400) 100%
  );
  box-shadow:
    inset -2px 12px 11px -5px var(--blue-200),
    inset 1px -3px 11px 0px rgba(0, 0, 0, 0.35);
}

.content::before {
  content: "";
  inset: 0;
  position: absolute;
  z-index: 10;
  width: 80%;
  top: 45%;
  bottom: 35%;
  opacity: 0.7;
  margin: auto;
  background: linear-gradient(to bottom, transparent, var(--blue-400));
  filter: brightness(1.3) blur(5px);
}

.splash {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  stroke-dasharray: 60 60;
  stroke-dashoffset: 60;
  transform: translate(-17%, -31%);
  stroke: var(--blue-300);
  opacity: 0;
}

.button:hover {
  transform: translateY(-4px);
  animation: flow 3s linear infinite;
}

.button:hover .outline {
  opacity: 1;
}

.button:hover .outline::before,
.button:hover .icon {
  animation-play-state: running;
}

.button:hover .icon {
  transform: rotate(180deg);
  transition: transform 0.5s ease;
}

.button .icon {
  transition: transform 0.5s ease;
}

.button:active .content {
  box-shadow:
    inset -1px 12px 8px -5px rgba(71, 0, 137, 0.4),
    inset 0px -3px 8px 0px var(--blue-200);
}

.button:active .outline {
  opacity: 0;
}

.button:active {
  transform: translateY(2px);
}

.button:active .splash {
  animation: splash 0.8s cubic-bezier(0.3, 0, 0, 1) forwards 0.05s;
  opacity: 1;
}

@keyframes flow {
  0% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(10px);
  }
  100% {
    transform: translateY(0);
  }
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
<button class="button">
  <div class="wrap">
    <div class="outline"></div>
    <div class="content">
      <svg
        class="icon"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        width="24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M12 3v10m9 4H3m5-4h6m0 4h2m0-4V9m-2 10h-2"
        ></path>
      </svg>
      <span>Liquid Button</span>
    </div>
    <div class="splash"></div>
  </div>
</button>
