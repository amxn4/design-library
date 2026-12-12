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
Component by PriyanshuGupta28: https://uiverse.io/PriyanshuGupta28/heavy-turtle-35
*/

.avatar-stack {
  display: flex;
  align-items: center;
}

.avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  border: 3px solid white;
  background: linear-gradient(135deg, #4f46e5, #9333ea);
  position: relative;
  margin-left: -20px;
  transition:
    transform 0.3s,
    z-index 0.3s;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-weight: bold;
  font-size: 18px;
}

.avatar:first-child {
  margin-left: 0;
}

.avatar:hover {
  transform: scale(1.2);
  z-index: 10;
}

.avatar .tooltip {
  position: absolute;
  bottom: 110%;
  left: 50%;
  transform: translateX(-50%) scale(0.8);
  background: white;
  color: #111;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 14px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.15);
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}

.avatar:hover .tooltip {
  opacity: 1;
  transform: translateX(-50%) scale(1);
}

/* Avatar gradients */
.avatar:nth-child(2) {
  background: linear-gradient(135deg, #10b981, #06b6d4);
}
.avatar:nth-child(3) {
  background: linear-gradient(135deg, #f59e0b, #ef4444);
}
.avatar:nth-child(4) {
  background: linear-gradient(135deg, #ec4899, #8b5cf6);
}

</style>
<div class="avatar-stack">
  <div class="avatar">
    <span>PS</span>
    <div class="tooltip">Priya Sharma</div>
  </div>
  <div class="avatar">
    <span>RS</span>
    <div class="tooltip">Rohit Sen</div>
  </div>
  <div class="avatar">
    <span>AG</span>
    <div class="tooltip">Ananya Gupta</div>
  </div>
  <div class="avatar">
    <span>KM</span>
    <div class="tooltip">Kunal Mehta</div>
  </div>
</div>
