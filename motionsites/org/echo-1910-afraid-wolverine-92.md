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
Component by echo_1910: https://uiverse.io/echo_1910/afraid-wolverine-92
*/

.battery-widget-card {
  position: relative;
  width: 280px;
  padding: 24px;
  background: #1a1a1a;
  border-radius: 20px;
  box-shadow: 0 0 20px rgba(0, 255, 150, 0.15);
  color: #ffffff;
  font-family: "Segoe UI", sans-serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  overflow: hidden;
  isolation: isolate;
}

/* Glow Segments */
.battery-widget-glow {
  position: absolute;
  width: 36px;
  height: 36px;
  border: 2px solid #00ff99;
  border-radius: 12px;
  box-shadow: 0 0 10px #00ff99;
  z-index: 0;
  animation: battery-widget-pulse 2.5s infinite ease-in-out;
}

.battery-widget-glow.top-left {
  top: 8px;
  left: 8px;
  border-right: none;
  border-bottom: none;
}

.battery-widget-glow.top-right {
  top: 8px;
  right: 8px;
  border-left: none;
  border-bottom: none;
}

.battery-widget-glow.bottom-left {
  bottom: 8px;
  left: 8px;
  border-right: none;
  border-top: none;
}

.battery-widget-glow.bottom-right {
  bottom: 8px;
  right: 8px;
  border-left: none;
  border-top: none;
}

@keyframes battery-widget-pulse {
  0%,
  100% {
    opacity: 0.6;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.05);
  }
}

/* Content Layout */
.battery-widget-content {
  position: relative;
  z-index: 1;
  text-align: center;
  width: 100%;
}

.battery-widget-percent {
  font-size: 2.6rem;
  margin: 0 0 6px 0;
  font-weight: 600;
  animation: battery-widget-fadeInUp 0.6s ease-out forwards;
  transform: translateY(10px);
  opacity: 0;
}

.battery-widget-status {
  font-size: 1rem;
  color: #66ffd8;
  margin-bottom: 12px;
  animation: battery-widget-fadeInUp 0.7s ease-out forwards;
  transform: translateY(10px);
  opacity: 0;
}

.battery-widget-info {
  font-size: 0.85rem;
  color: #cccccc;
  margin-bottom: 16px;
  animation: battery-widget-fadeIn 0.9s ease-out forwards;
  opacity: 0;
}

.battery-widget-info p {
  margin: 4px 0;
}

.battery-widget-bar-container {
  background: #333;
  border-radius: 8px;
  overflow: hidden;
  height: 10px;
  width: 100%;
}

.battery-widget-bar {
  background: linear-gradient(to right, #00ffaa, #00cc88);
  height: 100%;
  width: 69%;
  animation:
    battery-widget-fill 1.6s ease-out forwards,
    battery-widget-glowBar 2s infinite alternate;
}

.battery-widget-label {
  font-size: 0.75rem;
  color: #666;
  margin-top: 12px;
  animation: battery-widget-fadeIn 1.2s ease-out forwards;
  opacity: 0;
}

/* Animations */
@keyframes battery-widget-fill {
  from {
    width: 0;
  }
  to {
    width: 69%;
  }
}

@keyframes battery-widget-glowBar {
  0% {
    filter: brightness(1);
  }
  100% {
    filter: brightness(1.5);
  }
}

@keyframes battery-widget-fadeInUp {
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes battery-widget-fadeIn {
  to {
    opacity: 1;
  }
}

</style>
<div class="battery-widget-card">
  <div class="battery-widget-glow top-left"></div>
  <div class="battery-widget-glow top-right"></div>
  <div class="battery-widget-glow bottom-left"></div>
  <div class="battery-widget-glow bottom-right"></div>

  <div class="battery-widget-content">
    <p class="battery-widget-percent">69%</p>
    <p class="battery-widget-status">⚡ Charging</p>
    <div class="battery-widget-info">
      <p>🔋 Battery Health: <strong>96%</strong></p>
      <p>🔁 Cycles: <strong>215</strong></p>
    </div>
    <div class="battery-widget-bar-container">
      <div class="battery-widget-bar"></div>
    </div>
    <p class="battery-widget-label">Battery widget</p>
  </div>
</div>
