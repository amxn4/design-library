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
Component by milon_3087: https://uiverse.io/milon_3087/helpless-goose-71
*/

.card {
  background: linear-gradient(145deg, #050505, rgb(43, 42, 42), #0a0a0a);
  border-radius: 30px;
  padding: 30px 40px;
  color: white;
  position: relative;
  animation: fadeIn 1s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  border: 2px solid #363333;
}

.card::before,
.card::after {
  content: "";
  position: absolute;
  border-radius: 40px;
  width: 110%;
  height: 120%;
  top: -10%;
  left: -5%;
  z-index: -1;
  animation: glowLoop 4s infinite cubic-bezier(0.4, 0, 0.2, 1);
}

.card::before {
  border: 2px solid #00ffcc;
  opacity: 0.3;
  filter: blur(12px);
  background: radial-gradient(
    circle,
    rgba(0, 255, 204, 0.1) 0%,
    transparent 70%
  );
}

.card::after {
  border: 2px solid #00ffcc;
  opacity: 0.1;
  filter: blur(24px);
  background: radial-gradient(
    circle,
    rgba(0, 255, 204, 0.05) 0%,
    transparent 70%
  );
}

@keyframes glowLoop {
  0%,
  100% {
    transform: scale(1);
    opacity: 0.3;
  }
  50% {
    transform: scale(1.06);
    opacity: 0.5;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.percentage {
  font-size: 48px;
  font-weight: bold;
  margin-bottom: 10px;
  background: linear-gradient(45deg, #00ffcc, #00cc99);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: chargeGlow 2s infinite ease-in-out;
}

@keyframes chargeGlow {
  0%,
  100% {
    text-shadow: 0 0 8px rgba(0, 255, 204, 0.4);
  }
  50% {
    text-shadow: 0 0 16px rgba(0, 255, 204, 0.8);
  }
}

.status,
.health,
.cycles {
  font-size: 14px;
  color: #cccccc;
  margin: 6px 0;
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}

/* PROGRESS BARS */
.progress {
  margin-top: 20px;
  display: flex;
  gap: 6px;
  position: relative;
}

.progress span {
  flex: 1;
  height: 4px;
  border-radius: 10px;
  background-color: #000;
  position: relative;
  animation: glowCycle 3.5s infinite ease-in-out;
  opacity: 1;
  transform: scaleY(1);
  transition: background-color 0.3s ease;
  box-shadow: none;
}

.progress span::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle, #00ff99 20%, transparent 70%);
  opacity: 0.15;
  filter: blur(6px);
  border-radius: 10px;
  pointer-events: none;
}

.progress span:nth-child(1) {
  animation-delay: 0s;
}
.progress span:nth-child(2) {
  animation-delay: 0.2s;
}
.progress span:nth-child(3) {
  animation-delay: 0.4s;
}
.progress span:nth-child(4) {
  animation-delay: 0.6s;
}
.progress span:nth-child(5) {
  animation-delay: 0.8s;
}

@keyframes glowCycle {
  0% {
    background-color: #000;
    box-shadow: none;
    transform: scaleY(1);
  }
  20% {
    background-color: #00ff99;
    box-shadow: 0 0 6px #00ff99;
    transform: scaleY(1.3);
  }
  40% {
    background-color: #00ff99;
    box-shadow: 0 0 12px #00ff99;
    transform: scaleY(1.5);
  }
  60% {
    background-color: #000;
    box-shadow: none;
    transform: scaleY(1);
  }
  100% {
    background-color: #000;
    transform: scaleY(1);
  }
}

</style>
<div class="card">
  <div class="percentage">69%</div>
  <div class="status">
    <svg
      stroke-width="2"
      stroke="#00ffcc"
      fill="none"
      viewBox="0 0 24 24"
      height="16"
      width="16"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M13 2L3 14h9l-1 8l10-12h-9l1-8z"></path></svg
    >CHARGING
  </div>
  <div class="health">
    <svg
      stroke-width="2"
      stroke="#00ffcc"
      fill="none"
      viewBox="0 0 24 24"
      height="16"
      width="18"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect rx="2" height="12" width="18" y="6" x="4"></rect>
      <rect rx="1.5" height="8" width="2" y="8" x="22"></rect>
      <rect
        fill="#00cc99"
        rx="1"
        height="10"
        width="9.66"
        y="7"
        x="5"
      ></rect></svg
    >96% BATTERY HEALTH
  </div>
  <div class="cycles">
    <svg
      stroke-linejoin="round"
      stroke-linecap="round"
      stroke-width="2"
      stroke="#00ffcc"
      fill="none"
      viewBox="0 0 24 24"
      height="16"
      width="16"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
      <path d="M3 3v5h5"></path>
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"></path>
      <path d="M16 16h5v5"></path></svg
    >215 CYCLES
  </div>
  <div class="progress">
    <span></span>
    <span></span>
    <span></span>
    <span></span>
    <span></span>
  </div>
</div>
