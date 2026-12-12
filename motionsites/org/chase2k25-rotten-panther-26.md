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
Component by chase2k25: https://uiverse.io/chase2k25/rotten-panther-26
*/

.ambient-realm {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  width: 100%;
  background: radial-gradient(
    circle at 50% 30%,
    #fdf2f8 0%,
    #fce7f3 35%,
    #fbcfe8 70%,
    #f9a8d4 100%
  );
  font-family:
    system-ui,
    -apple-system,
    sans-serif;
  margin: 0;
  padding: 2rem;
  box-sizing: border-box;
  overflow: hidden;
  position: relative;
  transition: background 2s ease-in-out;
  user-select: none;
}

.ambient-overlay {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle at 50% 50%,
    rgba(16, 185, 129, 0.4) 0%,
    rgba(6, 78, 59, 0.1) 100%
  );
  opacity: 0;
  transition: opacity 2s cubic-bezier(0.05, 0.9, 0.1, 1);
  pointer-events: none;
}

.magic-trigger:checked ~ .ambient-overlay {
  opacity: 1;
}

.gyro-board-container {
  position: relative;
  width: 100%;
  max-width: 380px;
  height: 100%;
  max-height: 480px;
  min-height: 480px;
  perspective: 1200px;
  z-index: 1;
}

.magic-trigger {
  display: none;
}

.gyro-sensor {
  position: absolute;
  width: 20%;
  height: 20%;
  z-index: 100;
  cursor: crosshair;
}

.gyro-sensor:nth-child(1) {
  top: 0;
  left: 0;
}
.gyro-sensor:nth-child(2) {
  top: 0;
  left: 20%;
}
.gyro-sensor:nth-child(3) {
  top: 0;
  left: 40%;
}
.gyro-sensor:nth-child(4) {
  top: 0;
  left: 60%;
}
.gyro-sensor:nth-child(5) {
  top: 0;
  left: 80%;
}
.gyro-sensor:nth-child(6) {
  top: 20%;
  left: 0;
}
.gyro-sensor:nth-child(7) {
  top: 20%;
  left: 20%;
}
.gyro-sensor:nth-child(8) {
  top: 20%;
  left: 40%;
}
.gyro-sensor:nth-child(9) {
  top: 20%;
  left: 60%;
}
.gyro-sensor:nth-child(10) {
  top: 20%;
  left: 80%;
}
.gyro-sensor:nth-child(11) {
  top: 40%;
  left: 0;
}
.gyro-sensor:nth-child(12) {
  top: 40%;
  left: 20%;
}
.gyro-sensor:nth-child(13) {
  top: 40%;
  left: 40%;
}
.gyro-sensor:nth-child(14) {
  top: 40%;
  left: 60%;
}
.gyro-sensor:nth-child(15) {
  top: 40%;
  left: 80%;
}
.gyro-sensor:nth-child(16) {
  top: 60%;
  left: 0;
}
.gyro-sensor:nth-child(17) {
  top: 60%;
  left: 20%;
}
.gyro-sensor:nth-child(18) {
  top: 60%;
  left: 40%;
}
.gyro-sensor:nth-child(19) {
  top: 60%;
  left: 60%;
}
.gyro-sensor:nth-child(20) {
  top: 60%;
  left: 80%;
}
.gyro-sensor:nth-child(21) {
  top: 80%;
  left: 0;
}
.gyro-sensor:nth-child(22) {
  top: 80%;
  left: 20%;
}
.gyro-sensor:nth-child(23) {
  top: 80%;
  left: 40%;
}
.gyro-sensor:nth-child(24) {
  top: 80%;
  left: 60%;
}
.gyro-sensor:nth-child(25) {
  top: 80%;
  left: 80%;
}

.gyro-sensor:nth-child(1):hover ~ .pixar-interface,
.gyro-sensor:nth-child(1):hover ~ .action-layer-container {
  --rx: 24deg;
  --ry: -24deg;
  --rz: -6deg;
  --tz: -10px;
  --tx: -30px;
  --ty: -30px;
}
.gyro-sensor:nth-child(2):hover ~ .pixar-interface,
.gyro-sensor:nth-child(2):hover ~ .action-layer-container {
  --rx: 24deg;
  --ry: -12deg;
  --rz: -3deg;
  --tz: 10px;
  --tx: -15px;
  --ty: -30px;
}
.gyro-sensor:nth-child(3):hover ~ .pixar-interface,
.gyro-sensor:nth-child(3):hover ~ .action-layer-container {
  --rx: 24deg;
  --ry: 0deg;
  --rz: 0deg;
  --tz: 25px;
  --tx: 0px;
  --ty: -30px;
}
.gyro-sensor:nth-child(4):hover ~ .pixar-interface,
.gyro-sensor:nth-child(4):hover ~ .action-layer-container {
  --rx: 24deg;
  --ry: 12deg;
  --rz: 3deg;
  --tz: 10px;
  --tx: 15px;
  --ty: -30px;
}
.gyro-sensor:nth-child(5):hover ~ .pixar-interface,
.gyro-sensor:nth-child(5):hover ~ .action-layer-container {
  --rx: 24deg;
  --ry: 24deg;
  --rz: 6deg;
  --tz: -10px;
  --tx: 30px;
  --ty: -30px;
}

.gyro-sensor:nth-child(6):hover ~ .pixar-interface,
.gyro-sensor:nth-child(6):hover ~ .action-layer-container {
  --rx: 12deg;
  --ry: -24deg;
  --rz: -3deg;
  --tz: 10px;
  --tx: -30px;
  --ty: -15px;
}
.gyro-sensor:nth-child(7):hover ~ .pixar-interface,
.gyro-sensor:nth-child(7):hover ~ .action-layer-container {
  --rx: 12deg;
  --ry: -12deg;
  --rz: -1.5deg;
  --tz: 35px;
  --tx: -15px;
  --ty: -15px;
}
.gyro-sensor:nth-child(8):hover ~ .pixar-interface,
.gyro-sensor:nth-child(8):hover ~ .action-layer-container {
  --rx: 12deg;
  --ry: 0deg;
  --rz: 0deg;
  --tz: 55px;
  --tx: 0px;
  --ty: -15px;
}
.gyro-sensor:nth-child(9):hover ~ .pixar-interface,
.gyro-sensor:nth-child(9):hover ~ .action-layer-container {
  --rx: 12deg;
  --ry: 12deg;
  --rz: 1.5deg;
  --tz: 35px;
  --tx: 15px;
  --ty: -15px;
}
.gyro-sensor:nth-child(10):hover ~ .pixar-interface,
.gyro-sensor:nth-child(10):hover ~ .action-layer-container {
  --rx: 12deg;
  --ry: 24deg;
  --rz: 3deg;
  --tz: 10px;
  --tx: 30px;
  --ty: -15px;
}

.gyro-sensor:nth-child(11):hover ~ .pixar-interface,
.gyro-sensor:nth-child(11):hover ~ .action-layer-container {
  --rx: 0deg;
  --ry: -24deg;
  --rz: 0deg;
  --tz: 25px;
  --tx: -30px;
  --ty: 0px;
}
.gyro-sensor:nth-child(12):hover ~ .pixar-interface,
.gyro-sensor:nth-child(12):hover ~ .action-layer-container {
  --rx: 0deg;
  --ry: -12deg;
  --rz: 0deg;
  --tz: 55px;
  --tx: -15px;
  --ty: 0px;
}
.gyro-sensor:nth-child(13):hover ~ .pixar-interface,
.gyro-sensor:nth-child(13):hover ~ .action-layer-container {
  --rx: 0deg;
  --ry: 0deg;
  --rz: 0deg;
  --tz: 80px;
  --tx: 0px;
  --ty: 0px;
}
.gyro-sensor:nth-child(14):hover ~ .pixar-interface,
.gyro-sensor:nth-child(14):hover ~ .action-layer-container {
  --rx: 0deg;
  --ry: 12deg;
  --rz: 0deg;
  --tz: 55px;
  --tx: 15px;
  --ty: 0px;
}
.gyro-sensor:nth-child(15):hover ~ .pixar-interface,
.gyro-sensor:nth-child(15):hover ~ .action-layer-container {
  --rx: 0deg;
  --ry: 24deg;
  --rz: 0deg;
  --tz: 25px;
  --tx: 30px;
  --ty: 0px;
}

.gyro-sensor:nth-child(16):hover ~ .pixar-interface,
.gyro-sensor:nth-child(16):hover ~ .action-layer-container {
  --rx: -12deg;
  --ry: -24deg;
  --rz: 3deg;
  --tz: 10px;
  --tx: -30px;
  --ty: 15px;
}
.gyro-sensor:nth-child(17):hover ~ .pixar-interface,
.gyro-sensor:nth-child(17):hover ~ .action-layer-container {
  --rx: -12deg;
  --ry: -12deg;
  --rz: 1.5deg;
  --tz: 35px;
  --tx: -15px;
  --ty: 15px;
}
.gyro-sensor:nth-child(18):hover ~ .pixar-interface,
.gyro-sensor:nth-child(18):hover ~ .action-layer-container {
  --rx: -12deg;
  --ry: 0deg;
  --rz: 0deg;
  --tz: 55px;
  --tx: 0px;
  --ty: 15px;
}
.gyro-sensor:nth-child(19):hover ~ .pixar-interface,
.gyro-sensor:nth-child(19):hover ~ .action-layer-container {
  --rx: -12deg;
  --ry: 12deg;
  --rz: -1.5deg;
  --tz: 35px;
  --tx: 15px;
  --ty: 15px;
}
.gyro-sensor:nth-child(20):hover ~ .pixar-interface,
.gyro-sensor:nth-child(20):hover ~ .action-layer-container {
  --rx: -12deg;
  --ry: 24deg;
  --rz: -3deg;
  --tz: 10px;
  --tx: 30px;
  --ty: 15px;
}

.gyro-sensor:nth-child(21):hover ~ .pixar-interface,
.gyro-sensor:nth-child(21):hover ~ .action-layer-container {
  --rx: -24deg;
  --ry: -24deg;
  --rz: 6deg;
  --tz: -10px;
  --tx: -30px;
  --ty: 30px;
}
.gyro-sensor:nth-child(22):hover ~ .pixar-interface,
.gyro-sensor:nth-child(22):hover ~ .action-layer-container {
  --rx: -24deg;
  --ry: -12deg;
  --rz: 3deg;
  --tz: 10px;
  --tx: -15px;
  --ty: 30px;
}
.gyro-sensor:nth-child(23):hover ~ .pixar-interface,
.gyro-sensor:nth-child(23):hover ~ .action-layer-container {
  --rx: -24deg;
  --ry: 0deg;
  --rz: 0deg;
  --tz: 25px;
  --tx: 0px;
  --ty: 30px;
}
.gyro-sensor:nth-child(24):hover ~ .pixar-interface,
.gyro-sensor:nth-child(24):hover ~ .action-layer-container {
  --rx: -24deg;
  --ry: 12deg;
  --rz: -3deg;
  --tz: 10px;
  --tx: 15px;
  --ty: 30px;
}
.gyro-sensor:nth-child(25):hover ~ .pixar-interface,
.gyro-sensor:nth-child(25):hover ~ .action-layer-container {
  --rx: -24deg;
  --ry: 24deg;
  --rz: -6deg;
  --tz: -10px;
  --tx: 30px;
  --ty: 30px;
}

.gyro-sensor:hover ~ .pixar-interface,
.gyro-sensor:hover ~ .action-layer-container {
  --shadow-shift-x: calc(var(--tx) * -2);
  --shadow-shift-y: calc(var(--ty) * -2 + 50px);
}

.pixar-interface {
  --rx: 0deg;
  --ry: 0deg;
  --rz: 0deg;
  --tz: 0px;
  --tx: 0px;
  --ty: 0px;
  --shadow-shift-x: 0px;
  --shadow-shift-y: 45px;
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  transform: rotateX(var(--rx)) rotateY(var(--ry)) rotateZ(var(--rz))
    translateZ(var(--tz));
  transition: transform 2s cubic-bezier(0.05, 0.9, 0.1, 1);
  display: flex;
  flex-direction: column;
  animation: pixarEntrance 2s cubic-bezier(0.05, 0.9, 0.1, 1) forwards;
}

.action-layer-container {
  --rx: 0deg;
  --ry: 0deg;
  --rz: 0deg;
  --tz: 0px;
  --tx: 0px;
  --ty: 0px;
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  transform: rotateX(var(--rx)) rotateY(var(--ry)) rotateZ(var(--rz))
    translateZ(var(--tz));
  transition: transform 2s cubic-bezier(0.05, 0.9, 0.1, 1);
  z-index: 200;
  pointer-events: none;
  animation: pixarEntrance 2s cubic-bezier(0.05, 0.9, 0.1, 1) forwards;
}

@keyframes pixarEntrance {
  0% {
    opacity: 0;
    transform: translateY(160px) scale(0.8) rotateX(45deg);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1) rotateX(0);
  }
}

.glass-chassis {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    145deg,
    rgba(255, 255, 255, 0.98) 0%,
    rgba(255, 255, 255, 0.65) 100%
  );
  border: 2px solid rgba(255, 255, 255, 0.95);
  border-radius: 40px;
  backdrop-filter: blur(40px);
  -webkit-backdrop-filter: blur(40px);
  box-shadow:
    var(--shadow-shift-x) var(--shadow-shift-y) 80px -20px rgba(236, 72, 153, 0.25),
    inset 0 6px 20px rgba(255, 255, 255, 1),
    inset 0 -6px 20px rgba(0, 0, 0, 0.05);
  transition:
    box-shadow 2s cubic-bezier(0.05, 0.9, 0.1, 1),
    border-color 1.5s ease;
  z-index: 0;
  overflow: hidden;
}

.glass-chassis::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.08'/%3E%3C/svg%3E");
  opacity: 0.6;
  pointer-events: none;
  mix-blend-mode: overlay;
  z-index: 1;
}

.glass-beam {
  position: absolute;
  top: -150%;
  left: -50%;
  width: 50%;
  height: 400%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.95),
    transparent
  );
  transform: rotate(35deg) translateY(-100%);
  opacity: 0;
  pointer-events: none;
  mix-blend-mode: overlay;
  z-index: 2;
}

.magic-trigger:checked ~ .gyro-board-container .glass-beam {
  animation: sweepBeam 2s cubic-bezier(0.05, 0.9, 0.1, 1) forwards;
}

@keyframes sweepBeam {
  0% {
    transform: rotate(35deg) translateY(-100%) translateX(-100%);
    opacity: 0;
  }
  30% {
    opacity: 1;
  }
  70% {
    opacity: 1;
  }
  100% {
    transform: rotate(35deg) translateY(100%) translateX(200%);
    opacity: 0;
  }
}

.glass-chassis::after {
  content: "";
  position: absolute;
  inset: -50%;
  background: radial-gradient(
    circle at 50% 50%,
    rgba(255, 255, 255, 0.85) 0%,
    transparent 40%
  );
  transform: translate(calc(var(--tx) * 2.5), calc(var(--ty) * 2.5));
  transition: transform 0.4s ease-out;
  mix-blend-mode: overlay;
  pointer-events: none;
  border-radius: 50%;
  z-index: 3;
}

.pop-layer {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  transition: transform 2s cubic-bezier(0.05, 0.9, 0.1, 1);
  z-index: 4;
  pointer-events: none;
}

.pop-base {
  transform: translate3d(calc(var(--tx) * 0.4), calc(var(--ty) * 0.4), 25px);
}
.pop-stage {
  transform: translate3d(calc(var(--tx) * 1.1), calc(var(--ty) * 1.1), 75px);
}
.pop-hero {
  transform: translate3d(calc(var(--tx) * 1.6), calc(var(--ty) * 1.6), 150px);
}
.pop-action {
  transform: translate3d(calc(var(--tx) * 0.9), calc(var(--ty) * 0.9), 55px);
}

.chunky-header {
  padding: 2.5rem 2.2rem 0 2.2rem;
  position: relative;
  text-align: center;
}

.title-3d {
  margin: 0 0 0.5rem 0;
  font-size: 1.8rem;
  font-weight: 900;
  background: linear-gradient(180deg, #831843 0%, #9d174d 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  letter-spacing: -0.04em;
  line-height: 1.1;
  filter: drop-shadow(0 2px 3px rgba(255, 255, 255, 0.9));
  transition:
    background 1.8s ease,
    filter 1.8s ease;
}

.magic-trigger:checked ~ .gyro-board-container .title-3d {
  background: linear-gradient(180deg, #022c22 0%, #059669 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 2px 3px rgba(16, 185, 129, 0.4));
}

.subtitle-soft {
  margin: 0 auto;
  font-size: 0.95rem;
  color: #831843;
  opacity: 0.8;
  line-height: 1.45;
  font-weight: 600;
  max-width: 90%;
  transition:
    color 1.8s ease,
    opacity 1.8s ease;
}

.magic-trigger:checked ~ .gyro-board-container .subtitle-soft {
  color: #047857;
  opacity: 0.9;
}

.pedestal-assembly {
  position: absolute;
  top: 48%;
  left: 50%;
  width: 200px;
  height: 200px;
  transform: translate(-50%, -50%) rotateX(65deg) rotateZ(-30deg);
  transform-style: preserve-3d;
}

.pedestal-slice {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  box-shadow: inset 0 0 15px rgba(255, 255, 255, 0.8);
}

.slice-1 {
  transform: translateZ(-20px);
  background: #9d174d;
  box-shadow: 0 25px 35px rgba(157, 23, 77, 0.3);
  transition:
    box-shadow 1.8s ease,
    background 1.8s ease;
}
.slice-2 {
  transform: translateZ(-15px);
  background: #be185d;
  transition: background 1.8s ease;
}
.slice-3 {
  transform: translateZ(-10px);
  background: #db2777;
  transition: background 1.8s ease;
}
.slice-4 {
  transform: translateZ(-5px);
  background: #ec4899;
  transition: background 1.8s ease;
}

.slice-top {
  transform: translateZ(0px);
  background: radial-gradient(
    circle at 30% 30%,
    #ffffff 0%,
    #fbcfe8 40%,
    #f472b6 100%
  );
  border: 3px solid #fff;
  box-shadow: inset 0 0 25px rgba(255, 255, 255, 1);
  transition: all 1.8s ease;
}

.slice-top::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background-image: linear-gradient(
      rgba(255, 255, 255, 0.8) 1px,
      transparent 1px
    ),
    linear-gradient(90deg, rgba(255, 255, 255, 0.8) 1px, transparent 1px);
  background-size: 15px 15px;
  background-position: center;
  opacity: 0.6;
  clip-path: circle(48% at 50% 50%);
  transition:
    background-image 1.8s ease,
    box-shadow 1.8s ease;
}

.pedestal-glow-ring {
  position: absolute;
  inset: 15px;
  border-radius: 50%;
  border: 4px solid #fff;
  box-shadow:
    0 0 25px #f9a8d4,
    inset 0 0 15px #f9a8d4;
  animation: pulseRing 2.5s cubic-bezier(0.16, 1, 0.3, 1) infinite alternate;
  transition: all 1.8s ease;
}

@keyframes pulseRing {
  0% {
    transform: scale(0.95);
    opacity: 0.6;
  }
  100% {
    transform: scale(1.02);
    opacity: 1;
  }
}

.voice-pillar {
  position: absolute;
  width: 32px;
  height: 32px;
  transform-style: preserve-3d;
  transform: translate3d(calc(var(--px) * 1px), calc(var(--py) * 1px), 0);
  animation: pillarBeat var(--p-speed) cubic-bezier(0.16, 1, 0.3, 1) infinite
    alternate;
  --h: 40px;
}

@keyframes pillarBeat {
  0% {
    transform: translate3d(calc(var(--px) * 1px), calc(var(--py) * 1px), 0)
      scaleZ(var(--s-min));
  }
  100% {
    transform: translate3d(calc(var(--px) * 1px), calc(var(--py) * 1px), 0)
      scaleZ(var(--s-max));
  }
}

.p-shadow {
  position: absolute;
  width: 32px;
  height: 32px;
  background: var(--p-color);
  filter: blur(12px);
  transform: translateZ(-2px);
  opacity: 0.7;
  transition: background 1.8s ease;
}

.pillar-face {
  position: absolute;
  box-sizing: border-box;
  border-radius: 4px;
  transition:
    background 1.8s ease,
    box-shadow 1.8s ease;
}

.pillar-face::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image: linear-gradient(
      rgba(255, 255, 255, 0.6) 1px,
      transparent 1px
    ),
    linear-gradient(90deg, rgba(255, 255, 255, 0.6) 1px, transparent 1px);
  background-size: 8px 8px;
  opacity: 0.6;
  pointer-events: none;
  border-radius: inherit;
  transition: background-image 1.8s ease;
}

.magic-trigger:checked ~ .gyro-board-container .pillar-face::before {
  background-image: linear-gradient(
      rgba(167, 243, 208, 0.5) 1px,
      transparent 1px
    ),
    linear-gradient(90deg, rgba(167, 243, 208, 0.5) 1px, transparent 1px);
}

.p-top {
  width: 32px;
  height: 32px;
  transform: translateZ(var(--h));
  background: radial-gradient(
    circle at 35% 35%,
    #fff 0%,
    var(--p-color) 45%,
    var(--p-dark) 100%
  );
  border: 2px solid rgba(255, 255, 255, 0.8);
  box-shadow:
    inset 3px 3px 6px rgba(255, 255, 255, 0.9),
    inset -3px -3px 8px var(--p-shadow-color);
}

.p-top::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 4px;
  width: 14px;
  height: 6px;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.95) 0%,
    transparent 100%
  );
  border-radius: 10px;
  transform: rotate(-15deg);
  pointer-events: none;
}

.p-bottom {
  width: 32px;
  height: 32px;
  transform: translateZ(0) rotateY(180deg);
  background: rgba(0, 0, 0, 0.6);
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.8);
}

.p-front {
  width: 32px;
  height: var(--h);
  bottom: 0;
  left: 0;
  transform-origin: bottom;
  transform: rotateX(-90deg);
  background: linear-gradient(
    180deg,
    var(--p-light) 0%,
    var(--p-color) 50%,
    var(--p-dark) 100%
  );
  box-shadow:
    inset 3px 0 6px rgba(255, 255, 255, 0.7),
    inset -3px -4px 8px var(--p-shadow-color);
}

.p-back {
  width: 32px;
  height: var(--h);
  top: 0;
  left: 0;
  transform-origin: top;
  transform: rotateX(90deg);
  background: linear-gradient(
    0deg,
    var(--p-light) 0%,
    var(--p-color) 50%,
    var(--p-dark) 100%
  );
  box-shadow:
    inset -3px 0 6px rgba(255, 255, 255, 0.3),
    inset 3px -4px 8px var(--p-shadow-color);
}

.p-left {
  width: var(--h);
  height: 32px;
  left: 0;
  top: 0;
  transform-origin: left;
  transform: rotateY(-90deg);
  background: linear-gradient(
    90deg,
    var(--p-dark) 0%,
    var(--p-color) 60%,
    var(--p-light) 100%
  );
  box-shadow:
    inset 0 3px 6px rgba(255, 255, 255, 0.5),
    inset -4px -3px 8px var(--p-shadow-color);
}

.p-right {
  width: var(--h);
  height: 32px;
  right: 0;
  top: 0;
  transform-origin: right;
  transform: rotateY(90deg);
  background: linear-gradient(
    -90deg,
    var(--p-dark) 0%,
    var(--p-color) 70%,
    var(--p-dark) 100%
  );
  box-shadow:
    inset -3px 0 6px var(--p-shadow-color),
    inset 0 -4px 8px var(--p-shadow-color);
}

.plastic-token {
  position: absolute;
  bottom: 6.5rem;
  right: 1.5rem;
  padding: 0.6rem 1.2rem;
  background: linear-gradient(135deg, #ffffff 0%, #fdf2f8 100%);
  border-radius: 20px;
  font-weight: 900;
  color: #db2777;
  font-size: 0.95rem;
  box-shadow:
    0 15px 25px rgba(236, 72, 153, 0.2),
    inset 0 4px 6px rgba(255, 255, 255, 1),
    inset 0 -4px 6px rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  gap: 0.5rem;
  animation: tokenHover 4s cubic-bezier(0.16, 1, 0.3, 1) infinite alternate;
  transition: all 1.8s ease;
}

.token-gem {
  width: 12px;
  height: 12px;
  background: #34d399;
  border-radius: 50%;
  box-shadow:
    inset 2px 2px 4px #fff,
    inset -2px -2px 4px #059669,
    0 0 10px #34d399;
  transition: all 1.8s ease;
  flex-shrink: 0;
}

@keyframes tokenHover {
  0% {
    transform: translateY(0) rotate(3deg) scale(1);
  }
  100% {
    transform: translateY(-15px) rotate(-3deg) scale(1.05);
  }
}

.token-text-stack {
  display: grid;
  place-items: center start;
}

.token-text-default,
.token-text-success {
  grid-area: 1 / 1;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  transition: all 1.2s cubic-bezier(0.16, 1, 0.3, 1);
  white-space: nowrap;
}

.token-text-success {
  opacity: 0;
  transform: translateY(20px) scale(0.9);
  pointer-events: none;
  color: #047857;
}

.token-text-default {
  opacity: 1;
  transform: translateY(0) scale(1);
}

.magic-trigger:checked ~ .gyro-board-container .token-text-default {
  opacity: 0;
  transform: translateY(-20px) scale(0.9);
}

.magic-trigger:checked ~ .gyro-board-container .token-text-success {
  opacity: 1;
  transform: translateY(0) scale(1);
}

.svg-checkmark {
  width: 16px;
  height: 16px;
  stroke: #047857;
}

.action-area {
  position: absolute;
  bottom: 2.5rem;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  display: flex;
  justify-content: center;
  pointer-events: auto;
}

.arcade-btn {
  position: relative;
  padding: 1.1rem 2.5rem;
  --b-grad-1: #f9a8d4;
  --b-grad-2: #ec4899;
  --b-edge: #9d174d;
  --b-glow: rgba(236, 72, 153, 0.4);
  background: radial-gradient(
    120% 120% at calc(50% + var(--tx) * 1.5) calc(50% + var(--ty) * 1.5),
    var(--b-grad-1) 0%,
    var(--b-grad-2) 60%,
    var(--b-edge) 100%
  );
  color: white;
  font-size: 1.1rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  border-radius: 35px;
  cursor: pointer;
  transform-style: preserve-3d;
  transition: all 1.2s cubic-bezier(0.16, 1, 0.3, 1);
  animation: btnIdlePulse 3s cubic-bezier(0.16, 1, 0.3, 1) infinite alternate;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 250px;
  box-shadow:
    0 12px 0 var(--b-edge),
    0 12px 5px rgba(0, 0, 0, 0.2),
    0 25px 30px var(--b-glow),
    inset 0 4px 6px rgba(255, 255, 255, 0.6),
    inset 0 -4px 6px rgba(0, 0, 0, 0.2);
}

@keyframes btnIdlePulse {
  0% {
    box-shadow:
      0 12px 0 var(--b-edge),
      0 12px 5px rgba(0, 0, 0, 0.2),
      0 20px 20px var(--b-glow),
      inset 0 4px 6px rgba(255, 255, 255, 0.6),
      inset 0 -4px 6px rgba(0, 0, 0, 0.2);
  }
  100% {
    box-shadow:
      0 12px 0 var(--b-edge),
      0 12px 5px rgba(0, 0, 0, 0.2),
      0 30px 40px var(--b-glow),
      inset 0 4px 6px rgba(255, 255, 255, 0.8),
      inset 0 -4px 6px rgba(0, 0, 0, 0.2);
  }
}

.arcade-btn::before {
  content: "";
  position: absolute;
  inset: 4px;
  border-radius: 30px;
  border: 1px solid rgba(255, 255, 255, 0.7);
  box-shadow: inset 0 0 10px rgba(255, 255, 255, 0.5);
  pointer-events: none;
  transition: all 0.4s ease;
}

.arcade-btn::after {
  content: "";
  position: absolute;
  inset: -6px;
  border-radius: 40px;
  background: radial-gradient(
    circle at 50% 50%,
    var(--b-grad-1) 0%,
    transparent 70%
  );
  opacity: 0;
  z-index: -1;
  transition: all 1.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.arcade-btn:hover::after {
  opacity: 0.5;
  transform: scale(1.1);
}

.arcade-btn:hover {
  animation: none;
  transform: translateY(-4px) scale(1.02);
  box-shadow:
    0 16px 0 var(--b-edge),
    0 16px 5px rgba(0, 0, 0, 0.2),
    0 35px 40px var(--b-glow),
    inset 0 4px 6px rgba(255, 255, 255, 0.7),
    inset 0 -4px 6px rgba(0, 0, 0, 0.2);
}

.arcade-btn:active {
  transform: translateY(12px) scale(0.96) !important;
  box-shadow:
    0 0 0 var(--b-edge),
    0 0 0 rgba(0, 0, 0, 0.2),
    0 10px 15px var(--b-glow),
    inset 0 6px 10px rgba(0, 0, 0, 0.3),
    inset 0 -2px 4px rgba(255, 255, 255, 0.4) !important;
  transition: all 0.15s cubic-bezier(0.16, 1, 0.3, 1);
}

.svg-arrow {
  width: 1.4em;
  height: 1.4em;
  transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.arcade-btn:hover .svg-arrow {
  transform: translateX(6px) scale(1.1);
}

.svg-magic {
  width: 1.4em;
  height: 1.4em;
  animation: starTwinkle 2s infinite alternate;
}

@keyframes starTwinkle {
  0% {
    transform: scale(0.9) rotate(0deg);
    opacity: 0.8;
  }
  100% {
    transform: scale(1.2) rotate(15deg);
    opacity: 1;
    filter: drop-shadow(0 0 8px rgba(255, 255, 255, 0.8));
  }
}

.btn-text-stack {
  display: grid;
  place-items: center;
}

.btn-text-default,
.btn-text-success {
  grid-area: 1 / 1;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  transition: all 1.2s cubic-bezier(0.16, 1, 0.3, 1);
  white-space: nowrap;
}

.btn-text-success {
  opacity: 0;
  transform: translateY(20px) scale(0.8);
  pointer-events: none;
}

.btn-text-default {
  opacity: 1;
  transform: translateY(0) scale(1);
}

.magic-trigger:checked ~ .gyro-board-container .btn-text-default {
  opacity: 0;
  transform: translateY(-20px) scale(0.8);
}

.magic-trigger:checked ~ .gyro-board-container .btn-text-success {
  opacity: 1;
  transform: translateY(0) scale(1);
}

.magic-ripple {
  position: absolute;
  inset: 0;
  border-radius: 35px;
  border: 4px solid #fff;
  opacity: 0;
  pointer-events: none;
}

.magic-trigger:checked ~ .gyro-board-container .magic-ripple {
  animation: rippleBurst 1s ease-out forwards;
}

@keyframes rippleBurst {
  0% {
    transform: scale(1);
    opacity: 0.8;
    border-width: 8px;
  }
  100% {
    transform: scale(1.6);
    opacity: 0;
    border-width: 0px;
  }
}

.spark-container {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  pointer-events: none;
}

.btn-spark {
  position: absolute;
  width: 6px;
  height: 6px;
  background: #fff;
  border-radius: 50%;
  opacity: 0;
  box-shadow:
    0 0 10px 2px #fff,
    0 0 20px 5px #10b981;
}

.magic-trigger:checked ~ .gyro-board-container .spark-1 {
  animation: flySpark1 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.magic-trigger:checked ~ .gyro-board-container .spark-2 {
  animation: flySpark2 1.1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.magic-trigger:checked ~ .gyro-board-container .spark-3 {
  animation: flySpark3 1.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.magic-trigger:checked ~ .gyro-board-container .spark-4 {
  animation: flySpark4 1.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.magic-trigger:checked ~ .gyro-board-container .spark-5 {
  animation: flySpark5 1.15s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.magic-trigger:checked ~ .gyro-board-container .spark-6 {
  animation: flySpark6 1.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.magic-trigger:checked ~ .gyro-board-container .spark-7 {
  animation: flySpark7 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.magic-trigger:checked ~ .gyro-board-container .spark-8 {
  animation: flySpark8 1.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes flySpark1 {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-140px, -100px) scale(0);
  }
}
@keyframes flySpark2 {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-80px, -150px) scale(0);
  }
}
@keyframes flySpark3 {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(0px, -180px) scale(0);
  }
}
@keyframes flySpark4 {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(80px, -150px) scale(0);
  }
}
@keyframes flySpark5 {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(140px, -100px) scale(0);
  }
}
@keyframes flySpark6 {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-100px, -40px) scale(0);
  }
}
@keyframes flySpark7 {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(100px, -40px) scale(0);
  }
}
@keyframes flySpark8 {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(0px, -80px) scale(0);
  }
}

.magic-trigger:checked ~ .gyro-board-container .arcade-btn {
  --b-grad-1: #10b981;
  --b-grad-2: #059669;
  --b-edge: #064e3b;
  --b-glow: rgba(52, 211, 153, 0.65);
  animation: btnSuccessBounce 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes btnSuccessBounce {
  0% {
    transform: translateY(12px) scale(0.96);
  }
  50% {
    transform: translateY(-6px) scale(1.02);
  }
  100% {
    transform: translateY(0) scale(1);
  }
}

.magic-trigger:checked ~ .gyro-board-container .glass-chassis {
  border-color: #6ee7b7;
  box-shadow:
    var(--shadow-shift-x) var(--shadow-shift-y) 60px -10px rgba(16, 185, 129, 0.35),
    inset 0 6px 20px rgba(255, 255, 255, 1),
    inset 0 -6px 15px rgba(0, 0, 0, 0.05);
}

.magic-trigger:checked ~ .gyro-board-container .slice-1 {
  background: #064e3b;
  box-shadow: 0 25px 45px rgba(52, 211, 153, 0.5);
}
.magic-trigger:checked ~ .gyro-board-container .slice-2 {
  background: #065f46;
}
.magic-trigger:checked ~ .gyro-board-container .slice-3 {
  background: #047857;
}
.magic-trigger:checked ~ .gyro-board-container .slice-4 {
  background: #059669;
}
.magic-trigger:checked ~ .gyro-board-container .slice-top {
  background: radial-gradient(
    circle at 30% 30%,
    #ffffff 0%,
    #a7f3d0 40%,
    #10b981 100%
  );
  box-shadow: inset 0 0 35px rgba(52, 211, 153, 0.9);
}
.magic-trigger:checked ~ .gyro-board-container .slice-top::before {
  background-image: linear-gradient(
      rgba(16, 185, 129, 0.7) 1px,
      transparent 1px
    ),
    linear-gradient(90deg, rgba(16, 185, 129, 0.7) 1px, transparent 1px);
}
.magic-trigger:checked ~ .gyro-board-container .pedestal-glow-ring {
  border-color: #6ee7b7;
  box-shadow:
    0 0 30px #34d399,
    inset 0 0 20px #10b981;
  animation-duration: 0.4s;
}

.magic-trigger:checked ~ .gyro-board-container .voice-pillar {
  --p-color: #10b981 !important;
  --p-light: #6ee7b7 !important;
  --p-dark: #047857 !important;
  --p-shadow-color: rgba(4, 120, 87, 0.4) !important;
  animation: overdriveBeat 0.4s cubic-bezier(0.16, 1, 0.3, 1) infinite alternate !important;
}

@keyframes overdriveBeat {
  0% {
    transform: translate3d(calc(var(--px) * 1px), calc(var(--py) * 1px), 0)
      scaleZ(1.2);
  }
  100% {
    transform: translate3d(calc(var(--px) * 1px), calc(var(--py) * 1px), 0)
      scaleZ(2.8);
  }
}

.magic-trigger:checked ~ .gyro-board-container .plastic-token {
  background: linear-gradient(135deg, #ffffff 0%, #ecfdf5 100%);
  box-shadow:
    0 15px 30px rgba(16, 185, 129, 0.4),
    inset 0 4px 6px rgba(255, 255, 255, 1),
    inset 0 -4px 6px rgba(0, 0, 0, 0.1);
}

.magic-trigger:checked ~ .gyro-board-container .token-gem {
  box-shadow:
    inset 2px 2px 4px #fff,
    inset -2px -2px 4px #047857,
    0 0 20px 4px #34d399;
}

</style>
<div class="ambient-realm">
  <input type="checkbox" id="magic-click" class="magic-trigger" />
  <div class="ambient-overlay"></div>

  <div class="gyro-board-container">
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>
    <div class="gyro-sensor"></div>

    <div class="pixar-interface">
      <div class="glass-chassis"></div>
      <div class="glass-beam"></div>

      <div class="pop-layer pop-base">
        <div class="chunky-header">
          <div class="title-3d">Team building,<br />leveled up.</div>
          <p class="subtitle-soft">
            Share one magical link. Get instant voice replies, automatically
            scored.
          </p>
        </div>
      </div>

      <div class="pop-layer pop-stage">
        <div class="pedestal-assembly">
          <div class="pedestal-slice slice-1"></div>
          <div class="pedestal-slice slice-2"></div>
          <div class="pedestal-slice slice-3"></div>
          <div class="pedestal-slice slice-4"></div>
          <div class="pedestal-slice slice-top">
            <div class="pedestal-glow-ring"></div>
          </div>

          <div
            class="voice-pillar"
            style="--px: 50; --py: 110; --h: 40px; --s-min: 0.6; --s-max: 1.4; --p-speed: 0.8s; --p-color: #fbcfe8; --p-light: #fdf2f8; --p-dark: #f9a8d4; --p-shadow-color: rgba(249, 168, 212, 0.4);"
          >
            <div class="p-shadow"></div>
            <div class="pillar-face p-bottom"></div>
            <div class="pillar-face p-back"></div>
            <div class="pillar-face p-left"></div>
            <div class="pillar-face p-right"></div>
            <div class="pillar-face p-front"></div>
            <div class="pillar-face p-top"></div>
          </div>
          <div
            class="voice-pillar"
            style="--px: 95; --py: 85; --h: 55px; --s-min: 0.8; --s-max: 1.6; --p-speed: 0.6s; --p-color: #f9a8d4; --p-light: #fce7f3; --p-dark: #f472b6; --p-shadow-color: rgba(244, 114, 182, 0.4);"
          >
            <div class="p-shadow"></div>
            <div class="pillar-face p-bottom"></div>
            <div class="pillar-face p-back"></div>
            <div class="pillar-face p-left"></div>
            <div class="pillar-face p-right"></div>
            <div class="pillar-face p-front"></div>
            <div class="pillar-face p-top"></div>
          </div>
          <div
            class="voice-pillar"
            style="--px: 140; --py: 60; --h: 35px; --s-min: 0.5; --s-max: 1.5; --p-speed: 0.9s; --p-color: #f472b6; --p-light: #fbcfe8; --p-dark: #ec4899; --p-shadow-color: rgba(236, 72, 153, 0.4);"
          >
            <div class="p-shadow"></div>
            <div class="pillar-face p-bottom"></div>
            <div class="pillar-face p-back"></div>
            <div class="pillar-face p-left"></div>
            <div class="pillar-face p-right"></div>
            <div class="pillar-face p-front"></div>
            <div class="pillar-face p-top"></div>
          </div>
        </div>
      </div>

      <div class="pop-layer pop-hero">
        <div class="plastic-token">
          <div class="token-gem"></div>
          <div class="token-text-stack">
            <span class="token-text-default">Top 5% Match</span>
            <span class="token-text-success">
              <svg
                class="svg-checkmark"
                viewBox="0 0 24 24"
                fill="none"
                stroke-width="3"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              Link Generated!
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="action-layer-container">
      <div class="pop-layer pop-action">
        <div class="action-area">
          <label for="magic-click" class="arcade-btn">
            <div class="magic-ripple"></div>
            <div class="spark-container">
              <div class="btn-spark spark-1"></div>
              <div class="btn-spark spark-2"></div>
              <div class="btn-spark spark-3"></div>
              <div class="btn-spark spark-4"></div>
              <div class="btn-spark spark-5"></div>
              <div class="btn-spark spark-6"></div>
              <div class="btn-spark spark-7"></div>
              <div class="btn-spark spark-8"></div>
            </div>
            <div class="btn-text-stack">
              <span class="btn-text-default">
                Generate Link
                <svg
                  class="svg-arrow"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </span>
              <span class="btn-text-success">
                Link Active
                <svg class="svg-magic" viewBox="0 0 24 24" fill="currentColor">
                  <path
                    d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z"
                  ></path>
                </svg>
              </span>
            </div>
          </label>
        </div>
      </div>
    </div>
  </div>
</div>
