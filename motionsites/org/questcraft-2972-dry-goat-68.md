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
Component by questcraft_2972: https://uiverse.io/questcraft_2972/dry-goat-68
*/

.swipe-box {
  position: relative;
  display: inline-block;
  width: 340px;
  height: 70px;
  background: rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(10px);
  border-radius: 50px;
  box-shadow:
    inset 0 2px 6px rgba(0, 0, 0, 0.2),
    0 6px 12px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  overflow: hidden;
}
.swipe-toggle {
  display: none;
}
.swipe-msg {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 18px;
  font-family: "Arial", sans-serif;
  font-weight: 500;
  opacity: 0;
  pointer-events: none;
  white-space: nowrap;
  transition: opacity 0.3s ease;
}
.msg-ok {
  opacity: 1;
}
.msg-done {
  color: #ffffff;
}
.swipe-knob {
  position: absolute;
  top: 5px;
  left: 5px;
  width: 60px;
  height: 60px;
  background: linear-gradient(145deg, #f9f9f9, #e6e6e6);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  transition:
    left 0.7s ease,
    box-shadow 0.3s ease,
    transform 0.6s ease;
  z-index: 2;
}
.swipe-knob svg {
  width: 24px;
  height: 24px;
  fill: rgba(0, 0, 0, 0.6);
  transition:
    transform 0.6s ease,
    fill 0.4s ease;
}
.swipe-fill {
  position: absolute;
  top: 6px;
  left: 6px;
  bottom: 6px;
  width: calc(100% - 12px);
  border-radius: 999px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.05);
  z-index: 0;
}
.swipe-fill i {
  display: block;
  height: 100%;
  width: 100%;
  background: linear-gradient(90deg, #00f1a7, #06a6f9);
  transform: scaleX(0.05);
  transform-origin: left center;
  transition: transform 0.6s cubic-bezier(0.2, 0.9, 0.2, 1);
}
.swipe-toggle:checked ~ .swipe-knob {
  left: calc(100% - 65px);
  box-shadow: 0 0 25px 8px rgba(0, 200, 100, 0.6);
  transform: scale(1.05);
}
.swipe-toggle:checked ~ .swipe-knob svg {
  transform: rotate(360deg);
  fill: #00f1a7;
}
.swipe-toggle:checked ~ .swipe-fill i {
  transform: scaleX(1);
}
.swipe-toggle:checked ~ .msg-ok {
  opacity: 0;
}
.swipe-toggle:checked ~ .msg-done {
  opacity: 1;
}
.swipe-burst::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  opacity: 0;
  box-shadow:
    -40px -20px 0 #ffd166,
    -20px -40px 0 #06d6a0,
    20px -40px 0 #ef476f,
    40px -20px 0 #118ab2,
    -40px 20px 0 #ffd166,
    -20px 40px 0 #06d6a0,
    20px 40px 0 #ef476f,
    40px 20px 0 #118ab2;
}
.swipe-toggle:checked ~ .swipe-burst::after {
  animation: burst 1.2s ease forwards;
}
@keyframes burst {
  0% {
    transform: translate(-50%, -50%) scale(0.2);
    opacity: 1;
  }
  50% {
    transform: translate(-50%, -150%) scale(1);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -50%) scale(0.9);
    opacity: 0;
  }
}
.swipe-tag {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%) scale(0.9);
  background: linear-gradient(90deg, #06a6f9, #00f1a7);
  color: #fff;
  font-size: 12px;
  padding: 5px 12px;
  border-radius: 20px;
  opacity: 0;
  transition: all 0.4s ease;
  z-index: 3;
}
.swipe-toggle:checked ~ .swipe-tag {
  opacity: 1;
  transform: translateY(-50%) scale(1);
}

</style>
<label class="swipe-box">
  <input type="checkbox" class="swipe-toggle" />
  <div class="swipe-fill"><i></i></div>
  <div class="swipe-knob">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
      <path
        d="M17 8h-1V6a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zm-5 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm3-9H9V6a3 3 0 0 1 6 0v2z"
      ></path>
    </svg>
  </div>
  <span class="swipe-msg msg-ok">Swipe to confirm</span>
  <span class="swipe-msg msg-done">Confirmed — You’re a Winner!</span>
  <span class="swipe-burst"></span>
  <span class="swipe-tag">WINNER</span>
</label>
