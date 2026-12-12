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
Component by iamrippon: https://uiverse.io/iamrippon/serious-quail-15
*/

.neon-card {
  position: relative;
  width: 360px;
  padding: 20px;
  background: #1b1b1b;
  border-radius: 20px;
  box-shadow:
    0 0 15px rgba(255, 110, 196, 0.2),
    0 0 30px rgba(120, 115, 245, 0.2),
    inset 0 0 15px rgba(255, 110, 196, 0.2),
    inset 0 0 30px rgba(120, 115, 245, 0.1);
  color: #ffffff;
  font-family: Arial, sans-serif;
  overflow: hidden;
}

.neon-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.neon-title {
  font-size: 1em;
  color: #aaa;
}

.neon-views {
  font-size: 1.8em;
  font-weight: bold;
  color: #fff;
  text-shadow:
    0 0 5px rgba(255, 110, 196, 0.8),
    0 0 10px rgba(255, 110, 196, 0.6);
}

.neon-icon {
  width: 45px;
  height: 45px;
  background: radial-gradient(
    circle,
    rgba(255, 110, 196, 1) 0%,
    rgba(120, 115, 245, 1) 100%
  );
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow:
    0 0 15px rgba(255, 110, 196, 0.8),
    0 0 20px rgba(120, 115, 245, 0.6);
  transition: transform 0.3s ease-in-out;
}

.heart-icon {
  font-size: 1.6em;
  color: #fff;
  text-shadow:
    0 0 10px rgba(255, 110, 196, 1),
    0 0 15px rgba(255, 110, 196, 0.9);
}

.neon-icon:hover {
  transform: scale(1.1);
}

.neon-graph {
  position: relative;
  height: 120px;
  margin: 20px 0;
}

.neon-graph svg {
  width: 100%;
  height: 100%;
}

.neon-line {
  fill: none;
  stroke-width: 10;
  stroke-linecap: round;
  filter: drop-shadow(0 0 15px rgba(255, 110, 196, 0.9));
}

.neon-line-1 {
  stroke: #ff6ec4;
}

.neon-line-2 {
  stroke: #7873f5;
}

.neon-time-labels {
  display: flex;
  justify-content: space-between;
  font-size: 0.9em;
  color: #888;
  margin-top: 15px;
}

</style>
<div class="neon-card">
  <div class="neon-header">
    <span class="neon-title">Post views</span>
    <span class="neon-views">2,670 views</span>
    <div class="neon-icon">
      <div class="heart-icon">❤</div>
    </div>
  </div>
  <div class="neon-graph">
    <svg viewBox="0 0 300 100">
      <path
        class="neon-line neon-line-1"
        d="M10 80 Q 50 10, 90 80 T 170 80 T 250 80"
      ></path>
      <path
        class="neon-line neon-line-2"
        d="M10 70 Q 50 40, 90 60 T 170 60 T 250 70"
      ></path>
    </svg>
  </div>
  <div class="neon-time-labels">
    <span>8am</span>
    <span>10am</span>
    <span>12pm</span>
    <span>2pm</span>
    <span>4pm</span>
    <span>6pm</span>
  </div>
</div>
