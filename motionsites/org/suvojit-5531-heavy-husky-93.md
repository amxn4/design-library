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
Component by suvojit_5531: https://uiverse.io/suvojit_5531/heavy-husky-93
*/

.button-container {
  position: relative;
  padding: 10px;
  animation: fade-in-up 0.8s ease-out forwards;
}

.svg-corner {
  position: absolute;
  width: 30px;
  height: 30px;
  transition: all 0.3s ease-in-out;
  opacity: 0.6;
}
.svg-corner svg path {
  stroke: #4f5b66;
  fill: none;
  transition: all 0.3s ease;
}
.button-container:hover .svg-corner {
  opacity: 1;
}
.button-container:hover .svg-corner svg path {
  stroke: #a3b6c7;
}

.top-left {
  top: -10px;
  left: -10px;
}
.top-right {
  top: -10px;
  right: -10px;
  transform: rotate(90deg);
}
.bottom-left {
  bottom: -10px;
  left: -10px;
  transform: rotate(-90deg);
}
.bottom-right {
  bottom: -10px;
  right: -10px;
  transform: rotate(180deg);
}

.button-container:hover .top-left {
  top: 0;
  left: 0;
}
.button-container:hover .top-right {
  top: 0;
  right: 0;
}
.button-container:hover .bottom-left {
  bottom: 0;
  left: 0;
}
.button-container:hover .bottom-right {
  bottom: 0;
  right: 0;
}

.sci-fi-button {
  display: flex;
  align-items: stretch;
  border: 1px solid #2a2a2a;
  border-radius: 12px;
  color: #e0e0e0;
  cursor: pointer;
  padding: 0;
  position: relative;
  overflow: hidden;
  text-decoration: none;
  transform-style: preserve-3d;
  transform: perspective(800px) rotateY(0deg);
  transition: all 0.4s cubic-bezier(0.23, 1, 0.32, 1);
  background: linear-gradient(90deg, #2a2a2a, #383838, #2a2a2a, #383838);
  background-size: 200% 100%;
  animation: move-gradient 10s linear infinite;

  box-shadow:
    inset 0 1px 1px rgba(255, 255, 255, 0.05),
    0 0 5px rgba(0, 0, 0, 0.5),
    0 0 0px #000;
}

.sci-fi-button:hover {
  transform: perspective(800px) rotateY(10deg) scale(1.05);
  box-shadow:
    inset 0 1px 1px rgba(255, 255, 255, 0.05),
    0 0 5px rgba(0, 0, 0, 0.5),
    0 0 25px rgba(0, 212, 255, 0.4);
}

.sci-fi-button:active {
  transform: perspective(800px) rotateY(0deg) scale(0.98);
}

.shine {
  position: absolute;
  top: var(--y);
  left: var(--x);
  width: 150px;
  height: 150px;
  background-image: radial-gradient(
    circle at center,
    rgba(255, 255, 255, 0.15) 0%,
    transparent 40%
  );
  transform: translate(-50%, -50%);
  z-index: 3;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s;
}
.sci-fi-button:hover .shine {
  opacity: 1;
  transition: opacity 0.1s;
}

.icon-area {
  padding: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-right: 1px solid rgba(0, 0, 0, 0.5);
  background-color: rgba(136, 136, 136, 0.1);
  box-shadow: inset 1px 1px 2px rgba(0, 0, 0, 0.3);
  border-radius: 10px 0 0 10px;
  position: relative;
  z-index: 1;
}

.icon-grid {
  display: grid;
  grid-template-columns: repeat(7, 2px);
  grid-template-rows: repeat(7, 2px);
  gap: 2px;
}

.icon-grid .dot {
  background-color: #f0f0f0;
  box-shadow: 0 0 3px rgba(255, 255, 255, 0.5);
  transition: all 0.3s ease;
}

.sci-fi-button:hover .icon-grid .dot {
  background-color: #fff;
  box-shadow:
    0 0 5px #fff,
    0 0 10px #00d4ff;
}

.icon-grid .dim {
  background-color: rgba(0, 0, 0, 0.3);
}

.text {
  padding: 12px 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 1;
  font-weight: 600;
  letter-spacing: 1.5px;
  text-shadow: 0 1px 1px #000;
  transition: color 0.3s ease;
}

@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes move-gradient {
  from {
    background-position: 0 0;
  }
  to {
    background-position: -200% 0;
  }
}

</style>
<div class="button-container">
  <div class="svg-corner top-left">
    <svg width="30" height="30" viewBox="0 0 30 30">
      <path d="M 4 28 L 4 15 L 15 4 L 28 4"></path>
    </svg>
  </div>
  <div class="svg-corner top-right">
    <svg width="30" height="30" viewBox="0 0 30 30">
      <path d="M 4 28 L 4 15 L 15 4 L 28 4"></path>
    </svg>
  </div>
  <div class="svg-corner bottom-left">
    <svg width="30" height="30" viewBox="0 0 30 30">
      <path d="M 4 28 L 4 15 L 15 4 L 28 4"></path>
    </svg>
  </div>
  <div class="svg-corner bottom-right">
    <svg width="30" height="30" viewBox="0 0 30 30">
      <path d="M 4 28 L 4 15 L 15 4 L 28 4"></path>
    </svg>
  </div>

  <a href="#" class="sci-fi-button" role="button">
    <span class="shine"></span>
    <span class="icon-area">
      <span class="icon-grid">
        <span class="dim"></span><span class="dim"></span
        ><span class="dim"></span><span class="dim"></span
        ><span class="dim"></span><span class="dim"></span
        ><span class="dim"></span> <span class="dim"></span
        ><span class="dot"></span><span class="dot"></span
        ><span class="dot"></span><span class="dim"></span
        ><span class="dim"></span><span class="dim"></span>
        <span class="dim"></span><span class="dim"></span
        ><span class="dot"></span><span class="dot"></span
        ><span class="dot"></span><span class="dim"></span
        ><span class="dim"></span> <span class="dim"></span
        ><span class="dim"></span><span class="dim"></span
        ><span class="dot"></span><span class="dot"></span
        ><span class="dot"></span><span class="dim"></span>
        <span class="dim"></span><span class="dim"></span
        ><span class="dot"></span><span class="dot"></span
        ><span class="dot"></span><span class="dim"></span
        ><span class="dim"></span> <span class="dim"></span
        ><span class="dot"></span><span class="dot"></span
        ><span class="dot"></span><span class="dim"></span
        ><span class="dim"></span><span class="dim"></span>
        <span class="dim"></span><span class="dim"></span
        ><span class="dim"></span><span class="dim"></span
        ><span class="dim"></span><span class="dim"></span
        ><span class="dim"></span>
      </span>
    </span>
    <span class="text">See Plans</span>
  </a>
</div>
