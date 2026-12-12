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
Component by thorfan64: https://uiverse.io/thorfan64/smart-fish-19
*/

.card {
  background: #2c2f33;
  border-radius: 15px;
  padding: 20px;
  width: 350px;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
  position: relative;
  overflow: hidden;
}
.card h2 {
  color: #fff;
  font-size: 18px;
  margin-bottom: 10px;
}
.card h1 {
  color: #fff;
  font-size: 36px;
  margin-bottom: 20px;
}
.graph {
  position: relative;
  height: 150px;
}
.graph svg {
  width: 100%;
  height: 100%;
}
.graph path {
  fill: none;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.graph .line1 {
  stroke: #ff7e5f;
  filter: drop-shadow(0 0 5px #ff7e5f);
  animation: glow 2s infinite alternate;
}
.graph .line2 {
  stroke: #feb47b;
  filter: drop-shadow(0 0 5px #feb47b);
  animation: glow 2s infinite alternate;
}
@keyframes glow {
  0% {
    stroke-width: 3;
  }
  100% {
    stroke-width: 5;
  }
}
.times {
  display: flex;
  justify-content: space-between;
  color: #aaa;
  font-size: 12px;
  margin-top: 10px;
}
.icon {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 24px;
  height: 24px;
  background: #ff7e5f;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #fff;
  font-size: 14px;
}

</style>
<div class="card">
  <div class="icon">❤️</div>
  <h2>Post views</h2>
  <h1>2,670 views</h1>
  <div class="graph">
    <svg viewBox="0 0 300 150">
      <path class="line1" d="M0,100 Q50,50 100,100 T200,100 T300,50"></path>
      <path class="line2" d="M0,120 Q50,70 100,120 T200,120 T300,70"></path>
    </svg>
  </div>
  <div class="times">
    <span>8am</span>
    <span>10am</span>
    <span>12pm</span>
    <span>2pm</span>
    <span>4pm</span>
    <span>6pm</span>
  </div>
</div>
