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
Component by xbeat_5120: https://uiverse.io/xbeat_5120/wise-snail-65
*/

.uiverse-pixel-card {
  font-family: "Courier New", monospace;
  font-size: 1em;
  background: #ff6b35;
  color: #fff;
  width: 20em;
  padding: 1em;
  image-rendering: pixelated;
  text-shadow: 1px 1px #000;
  box-shadow:
    0 0 0 0.15em #000,
    0 0 0 0.3em #fff,
    0 0 0 0.45em #000,
    0 0.5em 0 0 #d1451e,
    0 0.5em 0 0.15em #000;
  transition: transform 0.2s steps(1);
}

.uiverse-pixel-card:hover {
  transform: translateY(-0.2em);
  animation: uiverse-card-glitch 0.3s steps(2) infinite;
  background: #ff8c42;
}

.uiverse-card-header {
  font-size: 1.2em;
  margin-bottom: 0.5em;
  border-bottom: 2px solid #000;
  padding-bottom: 0.25em;
}

.uiverse-card-body p {
  margin: 0.5em 0;
  line-height: 1.4;
}

.status {
  color: #00ff99;
  font-weight: bold;
  text-shadow: 1px 1px #000;
}

/* Glitch animation */
@keyframes uiverse-card-glitch {
  0% {
    transform: translate(0, 0);
  }
  25% {
    transform: translate(-1px, 1px);
  }
  50% {
    transform: translate(1px, -1px);
  }
  75% {
    transform: translate(-1px, -1px);
  }
  100% {
    transform: translate(0, 0);
  }
}

</style>
<div class="uiverse-pixel-card">
  <div class="uiverse-card-header">MISSION BRIEFING</div>
  <div class="uiverse-card-body">
    <p>Objective: Reach Sector 7G.</p>
    <p>Condition: <strong>Stealth Mode Activated</strong>.</p>
    <p>Status: <span class="status">IN PROGRESS</span></p>
  </div>
</div>
