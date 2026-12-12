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
Component by craig_8499: https://uiverse.io/craig_8499/dull-fox-23
*/

.brutalist-loader-wrapper {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  background: #000;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100em;
  font-family: "Courier New", monospace;
  overflow: hidden;
  position: relative;
}

.brutalist-loader-wrapper *,
.brutalist-loader-wrapper *::before,
.brutalist-loader-wrapper *::after {
  box-sizing: border-box;
}

/* Animated background with pure2d0606 CSS */
.brutalist-loader-wrapper::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(
      circle at 20% 80%,
      rgba(255, 51, 102, 0.1) 0%,
      transparent 50%
    ),
    radial-gradient(
      circle at 80% 20%,
      rgba(255, 107, 53, 0.1) 0%,
      transparent 50%
    ),
    radial-gradient(
      circle at 50% 50%,
      rgba(255, 0, 128, 0.05) 0%,
      transparent 70%
    );
  animation: backgroundChaos 4s ease-in-out infinite alternate;
  z-index: -1;
}

.brutalist-loader-wrapper::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: repeating-linear-gradient(
      0deg,
      transparent,
      transparent 100px,
      rgba(255, 51, 102, 0.02) 101px,
      rgba(255, 51, 102, 0.02) 102px
    ),
    repeating-linear-gradient(
      90deg,
      transparent,
      transparent 100px,
      rgba(255, 107, 53, 0.02) 101px,
      rgba(255, 107, 53, 0.02) 102px
    );
  animation: gridShift 8s linear infinite;
  z-index: -1;
}

@keyframes backgroundChaos {
  0% {
    opacity: 0.3;
    transform: scale(1) rotate(0deg);
    filter: hue-rotate(0deg);
  }
  25% {
    opacity: 0.6;
    transform: scale(1.1) rotate(90deg);
    filter: hue-rotate(90deg);
  }
  50% {
    opacity: 0.4;
    transform: scale(0.9) rotate(180deg);
    filter: hue-rotate(180deg);
  }
  75% {
    opacity: 0.7;
    transform: scale(1.2) rotate(270deg);
    filter: hue-rotate(270deg);
  }
  100% {
    opacity: 0.5;
    transform: scale(1) rotate(360deg);
    filter: hue-rotate(360deg);
  }
}

@keyframes gridShift {
  0% {
    transform: translate(0, 0);
  }
  25% {
    transform: translate(10px, -10px);
  }
  50% {
    transform: translate(-5px, 15px);
  }
  75% {
    transform: translate(15px, 5px);
  }
  100% {
    transform: translate(0, 0);
  }
}

.container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40px;
  animation: containerFloat 6s ease-in-out infinite;
}

@keyframes containerFloat {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  33% {
    transform: translateY(-10px) rotate(0.5deg);
  }
  66% {
    transform: translateY(5px) rotate(-0.3deg);
  }
}

.brutalist-loader {
  position: relative;
  width: 200px;
  height: 40px;
  perspective: 400px;
  transform-style: preserve-3d;
  cursor: pointer;
  animation: loaderBreathe 3s ease-in-out infinite;
}

@keyframes loaderBreathe {
  0%,
  100% {
    transform: scale(1) rotateX(0deg) rotateY(0deg);
    filter: saturate(1) contrast(1);
  }
  50% {
    transform: scale(1.02) rotateX(2deg) rotateY(1deg);
    filter: saturate(1.1) contrast(1.1);
  }
}

.brutalist-loader:hover {
  animation:
    loaderBreathe 1s ease-in-out infinite,
    hoverChaos 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55) infinite,
    colorCycle 2s linear infinite;
}

@keyframes hoverChaos {
  0% {
    transform: rotateX(10deg) rotateY(-5deg) scale(1.1);
  }
  25% {
    transform: rotateX(12deg) rotateY(-3deg) scale(1.12) rotateZ(1deg);
  }
  50% {
    transform: rotateX(8deg) rotateY(-7deg) scale(1.15) rotateZ(-0.5deg);
  }
  75% {
    transform: rotateX(14deg) rotateY(-2deg) scale(1.13) rotateZ(0.8deg);
  }
  100% {
    transform: rotateX(10deg) rotateY(-5deg) scale(1.1);
  }
}

@keyframes colorCycle {
  0% {
    filter: saturate(1.5) contrast(1.2) hue-rotate(0deg);
  }
  25% {
    filter: saturate(2) contrast(1.4) hue-rotate(90deg);
  }
  50% {
    filter: saturate(1.8) contrast(1.6) hue-rotate(180deg);
  }
  75% {
    filter: saturate(2.2) contrast(1.3) hue-rotate(270deg);
  }
  100% {
    filter: saturate(1.5) contrast(1.2) hue-rotate(360deg);
  }
}

.loader-card {
  position: relative;
  width: 100%;
  height: 100%;
  background: #000;
  border: 6px solid #000;
  box-shadow:
    8px 8px 0 #ff3366,
    16px 16px 0 rgba(255, 51, 102, 0.6),
    24px 24px 0 rgba(255, 51, 102, 0.3),
    32px 32px 0 rgba(255, 51, 102, 0.1),
    0 0 50px rgba(255, 51, 102, 0.4);
  overflow: hidden;
  transform-style: preserve-3d;
  animation: cardDance 5s ease-in-out infinite;
}

@keyframes cardDance {
  0%,
  100% {
    transform: translateZ(0px) rotateZ(0deg) skewX(0deg);
    box-shadow:
      8px 8px 0 #ff3366,
      16px 16px 0 rgba(255, 51, 102, 0.6),
      24px 24px 0 rgba(255, 51, 102, 0.3),
      32px 32px 0 rgba(255, 51, 102, 0.1),
      0 0 50px rgba(255, 51, 102, 0.4);
  }
  20% {
    transform: translateZ(15px) rotateZ(1deg) skewX(2deg);
    box-shadow:
      12px 12px 0 #ff3366,
      24px 24px 0 rgba(255, 51, 102, 0.7),
      36px 36px 0 rgba(255, 51, 102, 0.4),
      48px 48px 0 rgba(255, 51, 102, 0.2),
      0 0 70px rgba(255, 51, 102, 0.6);
  }
  40% {
    transform: translateZ(5px) rotateZ(-0.5deg) skewX(-1deg);
    box-shadow:
      6px 6px 0 #ff3366,
      12px 12px 0 rgba(255, 51, 102, 0.5),
      18px 18px 0 rgba(255, 51, 102, 0.3),
      24px 24px 0 rgba(255, 51, 102, 0.1),
      0 0 40px rgba(255, 51, 102, 0.3);
  }
  60% {
    transform: translateZ(20px) rotateZ(0.8deg) skewX(1.5deg);
    box-shadow:
      14px 14px 0 #ff3366,
      28px 28px 0 rgba(255, 51, 102, 0.8),
      42px 42px 0 rgba(255, 51, 102, 0.5),
      56px 56px 0 rgba(255, 51, 102, 0.3),
      0 0 80px rgba(255, 51, 102, 0.7);
  }
  80% {
    transform: translateZ(8px) rotateZ(-0.3deg) skewX(-0.5deg);
    box-shadow:
      10px 10px 0 #ff3366,
      20px 20px 0 rgba(255, 51, 102, 0.6),
      30px 30px 0 rgba(255, 51, 102, 0.4),
      40px 40px 0 rgba(255, 51, 102, 0.2),
      0 0 60px rgba(255, 51, 102, 0.5);
  }
}

.brutalist-loader:hover .loader-card {
  animation:
    cardDance 1s ease-in-out infinite,
    hoverIntensity 0.3s linear infinite;
}

@keyframes hoverIntensity {
  0% {
    box-shadow:
      12px 12px 0 #ff3366,
      24px 24px 0 rgba(255, 51, 102, 0.8),
      36px 36px 0 rgba(255, 51, 102, 0.5),
      48px 48px 0 rgba(255, 51, 102, 0.3),
      0 0 100px rgba(255, 51, 102, 0.8);
  }
  50% {
    box-shadow:
      16px 16px 0 #ff3366,
      32px 32px 0 rgba(255, 51, 102, 0.9),
      48px 48px 0 rgba(255, 51, 102, 0.7),
      64px 64px 0 rgba(255, 51, 102, 0.5),
      0 0 150px rgba(255, 51, 102, 1);
  }
  100% {
    box-shadow:
      12px 12px 0 #ff3366,
      24px 24px 0 rgba(255, 51, 102, 0.8),
      36px 36px 0 rgba(255, 51, 102, 0.5),
      48px 48px 0 rgba(255, 51, 102, 0.3),
      0 0 100px rgba(255, 51, 102, 0.8);
  }
}

.loader-bar {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  width: 30%;
  background: linear-gradient(90deg, #ff3366, #ff6b35);
  background-size: 400% 400%;
  animation:
    brutal-load 2s cubic-bezier(0.68, -0.55, 0.265, 1.55) infinite,
    colorShift 1.5s linear infinite,
    barGlitch 4s ease-in-out infinite;
  filter: drop-shadow(0 0 10px rgba(255, 51, 102, 0.8));
}

@keyframes brutal-load {
  0% {
    left: -30%;
    width: 30%;
    transform: skewX(-15deg) scaleY(1);
  }
  15% {
    width: 45%;
    transform: skewX(8deg) scaleY(1.1);
  }
  30% {
    width: 60%;
    transform: skewX(-10deg) scaleY(0.9);
  }
  45% {
    width: 70%;
    transform: skewX(12deg) scaleY(1.2);
  }
  60% {
    width: 50%;
    transform: skewX(-6deg) scaleY(0.8);
  }
  75% {
    width: 40%;
    transform: skewX(5deg) scaleY(1.1);
  }
  90% {
    width: 35%;
    transform: skewX(-8deg) scaleY(1);
  }
  100% {
    left: 100%;
    width: 30%;
    transform: skewX(-15deg) scaleY(1);
  }
}

@keyframes colorShift {
  0% {
    background-position: 0% 50%;
  }
  25% {
    background-position: 50% 0%;
  }
  50% {
    background-position: 100% 50%;
  }
  75% {
    background-position: 50% 100%;
  }
  100% {
    background-position: 0% 50%;
  }
}

@keyframes barGlitch {
  0%,
  90%,
  100% {
    filter: drop-shadow(0 0 10px rgba(255, 51, 102, 0.8)) hue-rotate(0deg);
  }
  5% {
    filter: drop-shadow(2px 0 15px rgba(0, 255, 255, 0.9)) hue-rotate(180deg);
  }
  10% {
    filter: drop-shadow(-2px 0 15px rgba(255, 0, 255, 0.9)) hue-rotate(90deg);
  }
  15% {
    filter: drop-shadow(0 2px 15px rgba(255, 255, 0, 0.9)) hue-rotate(270deg);
  }
}

.brutalist-loader:hover .loader-bar {
  animation-duration: 0.8s, 0.5s, 1s;
  filter: drop-shadow(0 0 20px rgba(255, 51, 102, 1)) saturate(2);
}

/* Multiple advanced glitch layers */
.loader-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(0, 255, 255, 0.3) 20%,
    rgba(255, 255, 255, 0.8) 40%,
    rgba(255, 0, 255, 0.6) 60%,
    rgba(255, 255, 0, 0.4) 80%,
    transparent 100%
  );
  animation: glitchSweep 3s linear infinite;
  z-index: 2;
  mix-blend-mode: screen;
}

.loader-card::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: repeating-linear-gradient(
      0deg,
      transparent,
      transparent 2px,
      rgba(255, 51, 102, 0.1) 2px,
      rgba(255, 51, 102, 0.1) 4px
    ),
    repeating-linear-gradient(
      90deg,
      transparent,
      transparent 8px,
      rgba(255, 107, 53, 0.05) 8px,
      rgba(255, 107, 53, 0.05) 10px
    );
  animation: scanlines 0.15s linear infinite;
  z-index: 3;
  mix-blend-mode: overlay;
}

@keyframes glitchSweep {
  0% {
    left: -100%;
    opacity: 0;
    transform: skewX(0deg);
  }
  5% {
    opacity: 0.8;
    transform: skewX(-10deg);
  }
  10% {
    left: -70%;
    opacity: 1;
    transform: skewX(5deg);
  }
  15% {
    opacity: 0.6;
    transform: skewX(-8deg);
  }
  20% {
    left: -40%;
    opacity: 0.9;
    transform: skewX(12deg);
  }
  25% {
    opacity: 0.4;
    transform: skewX(-15deg);
  }
  30% {
    left: -10%;
    opacity: 0.8;
    transform: skewX(8deg);
  }
  35% {
    opacity: 0.2;
    transform: skewX(-5deg);
  }
  40% {
    left: 20%;
    opacity: 0.7;
    transform: skewX(10deg);
  }
  45% {
    left: 50%;
    opacity: 0.3;
    transform: skewX(-12deg);
  }
  50% {
    left: 80%;
    opacity: 0.5;
    transform: skewX(6deg);
  }
  55% {
    left: 100%;
    opacity: 0;
    transform: skewX(0deg);
  }
  100% {
    left: 100%;
    opacity: 0;
    transform: skewX(0deg);
  }
}

@keyframes scanlines {
  0% {
    transform: translateY(0) scaleY(1);
  }
  50% {
    transform: translateY(2px) scaleY(1.05);
  }
  100% {
    transform: translateY(4px) scaleY(1);
  }
}

.brutalist-loader:hover .loader-card::before {
  animation-duration: 1s;
}

.brutalist-loader:hover .loader-card::after {
  animation-duration: 0.08s;
}

/* Extreme brutal text effects */
.brutal-text {
  color: #ff3366;
  font-size: 24px;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 4px;
  text-shadow:
    3px 3px 0 #000,
    6px 6px 0 rgba(255, 51, 102, 0.5),
    9px 9px 0 rgba(255, 107, 53, 0.3),
    0 0 20px rgba(255, 51, 102, 0.8);
  animation: textChaos 4s ease-in-out infinite;
  user-select: none;
  position: relative;
}

@keyframes textChaos {
  0%,
  85%,
  100% {
    transform: translate(0) scale(1);
    filter: hue-rotate(0deg) saturate(1);
    text-shadow:
      3px 3px 0 #000,
      6px 6px 0 rgba(255, 51, 102, 0.5),
      9px 9px 0 rgba(255, 107, 53, 0.3),
      0 0 20px rgba(255, 51, 102, 0.8);
  }
  5% {
    transform: translate(-3px, 2px) scale(0.98);
    filter: hue-rotate(90deg) saturate(1.5);
    text-shadow:
      5px 1px 0 #000,
      8px 4px 0 rgba(0, 255, 255, 0.7),
      11px 7px 0 rgba(255, 0, 255, 0.5),
      0 0 30px rgba(0, 255, 255, 0.9);
  }
  10% {
    transform: translate(2px, -3px) scale(1.02);
    filter: hue-rotate(180deg) saturate(2);
    text-shadow:
      1px 5px 0 #000,
      4px 8px 0 rgba(255, 255, 0, 0.7),
      7px 11px 0 rgba(255, 0, 128, 0.5),
      0 0 40px rgba(255, 255, 0, 0.9);
  }
  15% {
    transform: translate(-2px, 3px) scale(0.99);
    filter: hue-rotate(270deg) saturate(1.8);
    text-shadow:
      4px 2px 0 #000,
      7px 5px 0 rgba(128, 255, 0, 0.7),
      10px 8px 0 rgba(255, 128, 0, 0.5),
      0 0 35px rgba(128, 255, 0, 0.9);
  }
  20% {
    transform: translate(1px, -2px) scale(1.01);
    filter: hue-rotate(45deg) saturate(1.3);
    text-shadow:
      2px 4px 0 #000,
      5px 7px 0 rgba(255, 0, 255, 0.6),
      8px 10px 0 rgba(0, 255, 128, 0.4),
      0 0 25px rgba(255, 0, 255, 0.8);
  }
}

.brutal-text::before {
  content: "LOADING BRUTALISM";
  position: absolute;
  top: 0;
  left: 0;
  color: rgba(0, 255, 255, 0.3);
  animation: textGhost 2s linear infinite;
  z-index: -1;
}

.brutal-text::after {
  content: "LOADING BRUTALISM";
  position: absolute;
  top: 0;
  left: 0;
  color: rgba(255, 0, 255, 0.2);
  animation: textGhost2 1.5s linear infinite reverse;
  z-index: -1;
}

@keyframes textGhost {
  0% {
    transform: translate(0);
    opacity: 0.3;
  }
  25% {
    transform: translate(1px, -1px);
    opacity: 0.5;
  }
  50% {
    transform: translate(-1px, 1px);
    opacity: 0.2;
  }
  75% {
    transform: translate(1px, 1px);
    opacity: 0.4;
  }
  100% {
    transform: translate(0);
    opacity: 0.3;
  }
}

@keyframes textGhost2 {
  0% {
    transform: translate(0);
    opacity: 0.2;
  }
  33% {
    transform: translate(-1px, 1px);
    opacity: 0.4;
  }
  66% {
    transform: translate(1px, -1px);
    opacity: 0.1;
  }
  100% {
    transform: translate(0);
    opacity: 0.2;
  }
}

.brutalist-loader:hover ~ .brutal-text {
  animation-duration: 0.8s;
  text-shadow:
    5px 5px 0 #000,
    10px 10px 0 rgba(255, 51, 102, 0.8),
    15px 15px 0 rgba(255, 107, 53, 0.6),
    0 0 40px rgba(255, 51, 102, 1);
}

.brutalist-loader:hover ~ .brutal-text::before {
  animation-duration: 0.3s;
}

.brutalist-loader:hover ~ .brutal-text::after {
  animation-duration: 0.2s;
}

/* Additional noise and chaos effects */
.noise {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: repeating-conic-gradient(
      from 0deg at 30% 70%,
      rgba(255, 51, 102, 0.03) 0deg,
      transparent 2deg,
      rgba(255, 107, 53, 0.03) 4deg,
      transparent 6deg
    ),
    repeating-conic-gradient(
      from 180deg at 70% 30%,
      rgba(255, 0, 128, 0.02) 0deg,
      transparent 3deg,
      rgba(0, 255, 255, 0.02) 6deg,
      transparent 9deg
    );
  animation: noiseStorm 12s linear infinite;
  pointer-events: none;
  z-index: 1;
  mix-blend-mode: color-dodge;
}

@keyframes noiseStorm {
  0% {
    transform: rotate(0deg) scale(1) translate(0, 0);
    opacity: 0.3;
  }
  25% {
    transform: rotate(90deg) scale(1.2) translate(5px, -5px);
    opacity: 0.6;
  }
  50% {
    transform: rotate(180deg) scale(0.8) translate(-3px, 8px);
    opacity: 0.4;
  }
  75% {
    transform: rotate(270deg) scale(1.1) translate(8px, 3px);
    opacity: 0.7;
  }
  100% {
    transform: rotate(360deg) scale(1) translate(0, 0);
    opacity: 0.3;
  }
}

/* Responsive design */
@media (max-width: 768px) {
  .brutalist-loader {
    width: 250px;
    height: 50px;
  }

  .brutal-text {
    font-size: 18px;
    letter-spacing: 2px;
  }
}

@media (max-width: 480px) {
  .brutalist-loader {
    width: 200px;
    height: 40px;
  }

  .brutal-text {
    font-size: 14px;
    letter-spacing: 1px;
  }
}

</style>
<div class="container">
  <div class="brutalist-loader">
    <div class="loader-card">
      <div class="loader-bar"></div>
      <div class="noise"></div>
    </div>
  </div>
  <div class="brutal-text">loading brutalism</div>
</div>
