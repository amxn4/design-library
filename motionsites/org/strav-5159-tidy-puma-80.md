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
Component by strav_5159: https://uiverse.io/strav_5159/tidy-puma-80
*/

@keyframes hardware-vibe {
  0%,
  100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-3px) scale(1.002);
  }
}

.monitor-frame {
  position: relative;
  background: #23272e;
  padding: 18px;
  border-radius: 12px;
  border: 1px solid #3e4451;
  border-bottom: 8px solid #1a1d21;
  box-shadow:
    0 40px 80px -20px rgba(0, 0, 0, 0.7),
    inset 0 1px 1px rgba(255, 255, 255, 0.1);
  animation: hardware-vibe 12s ease-in-out infinite;
}

.screen-display {
  background: #0d1117;
  padding: 50px 30px;
  border-radius: 4px;
  position: relative;
  overflow: hidden;
  border: 12px solid #161b22;
  box-shadow: inset 0 0 50px #000000e6;
  text-align: center;
}

.scanlines {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.2) 50%);
  background-size: 100% 3px;
  z-index: 2;
  pointer-events: none;
  opacity: 0.6;
}

.error-code {
  font-family: "Courier New", Courier, monospace;
  font-size: 3.2rem;
  font-weight: 800;
  color: #f0f6fc;
  margin: 0;
}
p {
  font-family: "Courier New", Courier, monospace;
  color: #f0f6fc;
}
button {
  font-family: "Courier New", Courier, monospace;
  border: 2px solid #3e4451;
  border-radius: 20px;
  padding: 10px;
  margin-top: 20px;
  cursor: pointer;
  background-color: #161b22;
  color: #f0f6fc;
  font-size: 22px;
}

</style>
<div class="monitor-frame">
  <div class="screen-display">
    <div class="scanlines"></div>
    <div class="error-code">ERROR</div>
    <div class="error-code">404</div>
    <div class="terminal-text">
      <p>SIGNAL_LOST...</p>
      <p>RE-ROUTING...</p>
      <button>Go back</button>
    </div>
  </div>
  <div class="hardware-buttons">
    <span class="dot"></span>
    <span class="dot"></span>
    <span class="led"></span>
  </div>
</div>
