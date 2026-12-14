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
Component by oki_8192: https://uiverse.io/oki_8192/strong-robin-93
*/

.wx-wrap {
  --wx-titanium: #2a2d33;
  --wx-titanium-lt: #3a3e45;
  --wx-steel: #1a1c21;
  --wx-gunmetal: #43474e;
  --wx-silver: #c8ccd4;
  --wx-silver-hi: #eef0f4;
  --wx-yellow: #f5c518;
  --wx-yellow-dim: #9a7d12;
  --wx-yellow-glow: rgba(245, 197, 24, 0.45);
  --wx-danger: #ff3b3b;
  --wx-green: #39ff6e;
  --wx-med: 0.3s;
  --wx-snap: cubic-bezier(0.77, 0, 0.175, 1);
  --wx-btn-w: 13.75em;
  --wx-btn-h: 4.375em;
  --wx-radius: 6px;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-family: system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
}

.wx-ambient {
  position: absolute;
  width: 17.5em;
  height: 8.75em;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -58%);
  background: radial-gradient(ellipse, var(--wx-yellow-glow), transparent 70%);
  opacity: 0.12;
  filter: blur(35px);
  animation: wx-ambient-pulse 4s ease-in-out infinite;
  pointer-events: none;
}

@keyframes wx-ambient-pulse {
  0%,
  100% {
    opacity: 0.1;
    transform: translate(-50%, -58%) scale(1);
  }
  50% {
    opacity: 0.18;
    transform: translate(-50%, -58%) scale(1.08);
  }
}

.wx-toggle {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

.wx-btn {
  position: relative;
  display: block;
  width: var(--wx-btn-w);
  height: var(--wx-btn-h);
  cursor: pointer;
  animation: wx-servo 3s ease-in-out infinite;
  z-index: 1;
}

.wx-toggle:focus-visible + .wx-btn {
  outline: 2px solid var(--wx-yellow);
  outline-offset: 6px;
  border-radius: var(--wx-radius);
}

@keyframes wx-servo {
  0%,
  100% {
    transform: translate(0, 0);
  }
  15% {
    transform: translate(0.3px, -0.2px);
  }
  35% {
    transform: translate(-0.2px, 0.3px);
  }
  55% {
    transform: translate(0.2px, 0.1px);
  }
  75% {
    transform: translate(-0.15px, -0.15px);
  }
}

.wx-toggle:checked + .wx-btn {
  animation: none;
}

.wx-face {
  position: absolute;
  inset: 0;
  border-radius: var(--wx-radius);
  z-index: 10;
  overflow: hidden;
  background: repeating-linear-gradient(
      90deg,
      transparent,
      transparent 1px,
      rgba(255, 255, 255, 0.025) 1px,
      rgba(255, 255, 255, 0.025) 2px
    ),
    linear-gradient(
      180deg,
      var(--wx-titanium-lt) 0%,
      var(--wx-titanium) 8%,
      var(--wx-steel) 50%,
      var(--wx-titanium) 92%,
      var(--wx-gunmetal) 100%
    );
  box-shadow:
    0 2px 4px rgba(0, 0, 0, 0.6),
    0 6px 16px rgba(0, 0, 0, 0.5),
    0 12px 40px rgba(0, 0, 0, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.12),
    inset 0 -2px 4px rgba(0, 0, 0, 0.5),
    inset 1px 0 0 rgba(255, 255, 255, 0.06),
    inset -1px 0 0 rgba(0, 0, 0, 0.3),
    0 0 30px rgba(245, 197, 24, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.07);
}

.wx-carbon {
  position: absolute;
  left: 11px;
  right: 11px;
  height: 10px;
  z-index: 11;
  border-radius: 2px;
  background: radial-gradient(
      circle at 2px 2px,
      rgba(255, 255, 255, 0.06) 1px,
      transparent 1px
    ),
    linear-gradient(
      45deg,
      #111 25%,
      #191919 25%,
      #191919 50%,
      #111 50%,
      #111 75%,
      #191919 75%
    );
  background-size: 4px 4px;
  box-shadow:
    inset 0 1px 2px rgba(0, 0, 0, 0.6),
    0 1px 0 rgba(255, 255, 255, 0.05);
}

.wx-carbon--top {
  top: 5px;
}

.wx-carbon--bottom {
  bottom: 5px;
}

.wx-plate {
  position: absolute;
  left: 30px;
  right: 30px;
  height: 7px;
  z-index: 12;
  background: linear-gradient(180deg, var(--wx-gunmetal), var(--wx-steel));
  border-radius: 1px;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.1),
    inset 0 -1px 0 rgba(0, 0, 0, 0.4),
    0 1px 3px rgba(0, 0, 0, 0.4);
}

.wx-plate::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 7px;
  right: 7px;
  height: 1px;
  background: rgba(0, 0, 0, 0.4);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.06);
}

.wx-plate--top {
  top: 16px;
}

.wx-plate--bottom {
  bottom: 16px;
}

.wx-screw {
  position: absolute;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  z-index: 20;
  background: radial-gradient(circle at 35% 35%, #777, #444 50%, #2a2a2a 100%);
  box-shadow:
    inset 0 1px 2px rgba(255, 255, 255, 0.25),
    inset 0 -1px 2px rgba(0, 0, 0, 0.6),
    0 1px 3px rgba(0, 0, 0, 0.5);
}

.wx-screw::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 22%;
  right: 22%;
  height: 1.5px;
  background: #1a1a1a;
  transform: translateY(-50%) rotate(40deg);
  border-radius: 1px;
  box-shadow: 0 0.5px 0 rgba(255, 255, 255, 0.1);
}

.wx-screw::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 22%;
  right: 22%;
  height: 1.5px;
  background: #1a1a1a;
  transform: translateY(-50%) rotate(-40deg);
  border-radius: 1px;
  box-shadow: 0 0.5px 0 rgba(255, 255, 255, 0.1);
}

.wx-screw--tl {
  top: 6px;
  left: 6px;
}

.wx-screw--tr {
  top: 6px;
  right: 6px;
}

.wx-screw--bl {
  bottom: 6px;
  left: 6px;
}

.wx-screw--br {
  bottom: 6px;
  right: 6px;
}

.wx-bolt {
  position: absolute;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  z-index: 20;
  background: radial-gradient(circle at 40% 35%, #666, #333 70%);
  box-shadow:
    inset 0 1px 1px rgba(255, 255, 255, 0.2),
    0 1px 2px rgba(0, 0, 0, 0.5);
}

.wx-bolt--ml {
  top: 50%;
  left: 16px;
  transform: translateY(-50%);
}

.wx-bolt--mr {
  top: 50%;
  right: 16px;
  transform: translateY(-50%);
}

.wx-vents {
  position: absolute;
  z-index: 15;
  display: flex;
  gap: 2px;
}

.wx-vent {
  display: block;
  width: 10px;
  height: 2px;
  background: linear-gradient(180deg, #0a0a0a, #1a1a1a);
  border-radius: 1px;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.05),
    inset 0 1px 1px rgba(0, 0, 0, 0.8);
}

.wx-vents--tl {
  top: 9px;
  left: 38px;
}

.wx-vents--tr {
  top: 9px;
  right: 38px;
}

.wx-vents--bl {
  bottom: 9px;
  left: 38px;
}

.wx-vents--br {
  bottom: 9px;
  right: 38px;
}

.wx-panel-line {
  position: absolute;
  z-index: 14;
  background: rgba(0, 0, 0, 0.35);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.05);
}

.wx-panel-line--h {
  left: 23px;
  right: 23px;
  height: 1px;
}

.wx-panel-line--h1 {
  top: 26px;
}

.wx-panel-line--h2 {
  bottom: 26px;
}

.wx-panel-line--v {
  top: 21px;
  bottom: 21px;
  width: 1px;
}

.wx-panel-line--v1 {
  left: 46px;
}

.wx-panel-line--v2 {
  right: 46px;
}

.wx-leds {
  position: absolute;
  top: 9px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 7px;
  z-index: 20;
}

.wx-led {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  box-shadow:
    0 0 4px currentColor,
    inset 0 0 2px rgba(255, 255, 255, 0.3);
}

.wx-led--r {
  background: var(--wx-danger);
  color: var(--wx-danger);
  animation: wx-led-blink 2s ease-in-out infinite;
}

.wx-led--y {
  background: var(--wx-yellow);
  color: var(--wx-yellow);
  animation: wx-led-blink 1.4s 0.3s ease-in-out infinite;
}

.wx-led--g {
  background: var(--wx-green);
  color: var(--wx-green);
  animation: wx-led-blink 3s 0.7s ease-in-out infinite;
}

@keyframes wx-led-blink {
  0%,
  42%,
  58%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.15;
  }
}

.wx-text-main {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 25;
  font-size: 0.9em;
  font-weight: 900;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: #cfd3db;
  filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.85));
  user-select: none;
  white-space: nowrap;
}

@supports (background-clip: text) {
  .wx-text-main {
    background: linear-gradient(
      180deg,
      var(--wx-silver-hi) 0%,
      var(--wx-silver) 40%,
      #8a8e96 60%,
      var(--wx-silver) 100%
    );
    background-clip: text;
    color: transparent;
    filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.8))
      drop-shadow(0 0 8px rgba(245, 197, 24, 0.15));
  }
}

.wx-text-main::after {
  content: "";
  position: absolute;
  bottom: -4px;
  left: 10%;
  right: 10%;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    var(--wx-yellow-dim),
    transparent
  );
  opacity: 0.5;
}

.wx-panel {
  position: absolute;
  top: 6px;
  bottom: 6px;
  width: 21px;
  z-index: 30;
  border-radius: 3px;
  background: repeating-linear-gradient(
      0deg,
      transparent,
      transparent 2px,
      rgba(255, 255, 255, 0.02) 2px,
      rgba(255, 255, 255, 0.02) 3px
    ),
    linear-gradient(
      90deg,
      var(--wx-gunmetal),
      var(--wx-titanium),
      var(--wx-steel)
    );
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.1),
    inset 0 -1px 0 rgba(0, 0, 0, 0.4),
    0 2px 6px rgba(0, 0, 0, 0.5);
  transition: transform var(--wx-med) var(--wx-snap);
}

.wx-panel::before {
  content: "";
  position: absolute;
  top: 5px;
  bottom: 5px;
  width: 2px;
  background: rgba(0, 0, 0, 0.3);
  box-shadow: 1px 0 0 rgba(255, 255, 255, 0.06);
}

.wx-panel--left {
  left: 2px;
  border-radius: 3px 1px 1px 3px;
}

.wx-panel--left::before {
  right: 3px;
}

.wx-panel--right {
  right: 2px;
  border-radius: 1px 3px 3px 1px;
}

.wx-panel--right::before {
  left: 3px;
}

.wx-panel::after {
  content: "";
  position: absolute;
  top: 50%;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  transform: translateY(-50%);
  background: var(--wx-danger);
  box-shadow: 0 0 4px rgba(255, 59, 59, 0.4);
  transition:
    background 0.2s ease,
    box-shadow 0.2s ease;
}

.wx-panel--left::after {
  right: 5px;
}

.wx-panel--right::after {
  left: 5px;
}

.wx-toggle:not(:checked) + .wx-btn:hover .wx-panel::after {
  background: var(--wx-yellow);
  box-shadow: 0 0 6px rgba(245, 197, 24, 0.55);
}

.wx-toggle:checked + .wx-btn .wx-panel::after {
  background: var(--wx-green);
  box-shadow: 0 0 8px rgba(57, 255, 110, 0.6);
}

.wx-toggle:checked + .wx-btn .wx-panel--left {
  transform: translateX(-9px);
}

.wx-toggle:checked + .wx-btn .wx-panel--right {
  transform: translateX(9px);
}

.wx-glow {
  position: absolute;
  inset: -3px;
  border-radius: 8px;
  z-index: 2;
  pointer-events: none;
  box-shadow:
    0 0 15px rgba(245, 197, 24, 0.08),
    0 0 40px rgba(245, 197, 24, 0.04),
    inset 0 0 15px rgba(245, 197, 24, 0.03);
  animation: wx-breathe 3.5s ease-in-out infinite;
}

@keyframes wx-breathe {
  0%,
  100% {
    opacity: 0.4;
  }
  50% {
    opacity: 1;
  }
}

.wx-pulse {
  position: absolute;
  inset: -5px;
  border-radius: 11px;
  border: 1px solid rgba(245, 197, 24, 0.06);
  z-index: 1;
  pointer-events: none;
  animation: wx-pulse-ring 3s ease-out infinite;
}

@keyframes wx-pulse-ring {
  0% {
    transform: scale(1);
    opacity: 0.5;
  }
  100% {
    transform: scale(1.12);
    opacity: 0;
  }
}

.wx-reflection {
  width: var(--wx-btn-w);
  height: 1.75em;
  margin-top: 4px;
  background: linear-gradient(180deg, rgba(42, 45, 51, 0.18), transparent);
  border-radius: 0 0 50% 50%;
  filter: blur(3px);
  transform: scaleY(-1);
  mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.3), transparent);
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .wx-ambient,
  .wx-btn,
  .wx-led,
  .wx-glow,
  .wx-pulse,
  .wx-panel,
  .wx-panel::after {
    animation: none;
    transition: none;
  }
}

</style>
<div class="wx-wrap">
  <div class="wx-ambient"></div>

  <input
    type="checkbox"
    id="wx-toggle"
    class="wx-toggle"
    aria-label="Toggle Uiverse mode"
  />

  <label for="wx-toggle" class="wx-btn" title="UIVERSE">
    <div class="wx-panel wx-panel--left"></div>
    <div class="wx-panel wx-panel--right"></div>

    <div class="wx-face">
      <div class="wx-carbon wx-carbon--top"></div>
      <div class="wx-carbon wx-carbon--bottom"></div>

      <div class="wx-plate wx-plate--top"></div>
      <div class="wx-plate wx-plate--bottom"></div>

      <i class="wx-screw wx-screw--tl"></i>
      <i class="wx-screw wx-screw--tr"></i>
      <i class="wx-screw wx-screw--bl"></i>
      <i class="wx-screw wx-screw--br"></i>

      <i class="wx-bolt wx-bolt--ml"></i>
      <i class="wx-bolt wx-bolt--mr"></i>

      <div class="wx-vents wx-vents--tl">
        <span class="wx-vent"></span>
        <span class="wx-vent"></span>
        <span class="wx-vent"></span>
        <span class="wx-vent"></span>
      </div>
      <div class="wx-vents wx-vents--tr">
        <span class="wx-vent"></span>
        <span class="wx-vent"></span>
        <span class="wx-vent"></span>
        <span class="wx-vent"></span>
      </div>
      <div class="wx-vents wx-vents--bl">
        <span class="wx-vent"></span>
        <span class="wx-vent"></span>
        <span class="wx-vent"></span>
      </div>
      <div class="wx-vents wx-vents--br">
        <span class="wx-vent"></span>
        <span class="wx-vent"></span>
        <span class="wx-vent"></span>
      </div>

      <div class="wx-panel-line wx-panel-line--h wx-panel-line--h1"></div>
      <div class="wx-panel-line wx-panel-line--h wx-panel-line--h2"></div>
      <div class="wx-panel-line wx-panel-line--v wx-panel-line--v1"></div>
      <div class="wx-panel-line wx-panel-line--v wx-panel-line--v2"></div>

      <div class="wx-leds">
        <span class="wx-led wx-led--r"></span>
        <span class="wx-led wx-led--y"></span>
        <span class="wx-led wx-led--g"></span>
      </div>

      <span class="wx-text-main">UIVERSE</span>
    </div>

    <div class="wx-glow"></div>
    <div class="wx-pulse"></div>
  </label>

  <div class="wx-reflection"></div>
</div>
