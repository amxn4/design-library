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
Component by AatreyuShau: https://uiverse.io/AatreyuShau/strong-mayfly-50
*/

.conti {
  position: relative;
}

.glow {
  position: absolute;
  transform: scaleX(2.5) skewX(-20deg);
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 174, 88, 0.25) 30%,
    rgba(255, 249, 188, 0.5) 50%,
    rgba(255, 205, 88, 0.25) 70%,
    transparent 100%
  );
  top: 0;
  left: -100%;
  width: 50%;
  height: 100%;
  transition: all 1.6s ease;
}

.mouse {
  transform: none;
  rotate: 90deg;
  translate: 0% -150%;
  position: relative;
  stroke-dasharray: 0;
  opacity: 0;
  scale: 0.5;
}

.swipe:active ~ .key .mouse {
  opacity: 1;
  animation: mau5 4s forwards;
}

@keyframes mau5 {
  0% {
    opacity: 1;
  }
  80% {
    opacity: 1;
  }
  81% {
    opacity: 0;
  }
  100% {
    opacity: 0;
  }
}

.outline {
  fill: none;
  opacity: 0;
  position: absolute;
  stroke-dasharray: 750;
  stroke-dashoffset: -750;
  transform: scaleY(1.5) scaleX(1.175);
  top: -3px;
  left: -4px;
  height: 64px;
  width: 320px;
  transition: 2.5s cubic-bezier(0, 1.87, 0.68, 0.98);
  stroke: #ffffff;
  z-index: 0;
  filter: brightness(5.5) drop-shadow(0 0px 3px rgb(255, 255, 255))
    drop-shadow(0 0px 2px rgb(229, 226, 185))
    drop-shadow(0 0px 2px rgb(191, 179, 143))
    drop-shadow(0 0 12px rgba(176, 127, 20, 0.078))
    drop-shadow(0 0 8px rgba(239, 209, 102, 0.69));
}

.ripple {
  fill: none;
  position: absolute;
  top: -3px;
  left: -4px;
  transform: scaleY(1.2) scaleX(1.02);
  opacity: 1;
  z-index: 0;
  animation: ripple-expand 3s ease-out infinite;
}

@keyframes ripple-expand {
  0% {
    transform: scale(0.5);
    opacity: 0.6;
  }
  80% {
    opacity: 0.1;
  }
  100% {
    transform: scale(4);
    opacity: 0;
  }
}

.swipe:active ~ .ripple {
  transition: 1s;
  opacity: 0;
}

.swipe:hover .glow {
  left: 150%;
}

.swipe:hover ~ .outline {
  opacity: 1;
  stroke-dasharray: 210;
  stroke-dashoffset: -1000;
}

.swipe:active ~ .outline {
  transition: 1s;
  opacity: 0;
  stroke-dasharray: 250;
  stroke-dashoffset: 0;
}

.particles {
  fill: none;
  opacity: 1;
  position: absolute;
  stroke-dasharray: 17;
  stroke-dashoffset: -17;
  height: 40px;
  left: -50px;
  top: -35px;
  transition: 1s;
  stroke: #ffffff;
  z-index: 10;
  filter: brightness(5.5) drop-shadow(0 0px 3px rgb(255, 255, 255))
    drop-shadow(0 0px 2px rgb(229, 226, 185))
    drop-shadow(0 0px 2px rgb(191, 179, 143))
    drop-shadow(0 0 12px rgba(176, 127, 20, 0.078))
    drop-shadow(0 0 8px rgba(239, 209, 102, 0.69));
}

.clank {
  fill: none;
  opacity: 1;
  position: absolute;
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  height: 64px;
  right: 24px;
  top: -112px;
  transition: 1s;
  stroke: #ffffff;
  z-index: 10;
  filter: brightness(5.5) drop-shadow(0 0px 3px rgb(255, 255, 255))
    drop-shadow(0 0px 2px rgb(229, 226, 185))
    drop-shadow(0 0px 2px rgb(191, 179, 143))
    drop-shadow(0 0 12px rgba(176, 127, 20, 0.078))
    drop-shadow(0 0 8px rgba(239, 209, 102, 0.69));
}

.big-lock {
  fill: none;
  opacity: 0.8;
  position: absolute;
  height: 1500px;
  transition: 3s;
  stroke-dasharray: 250;
  stroke-dashoffset: 250;
  z-index: 0;
  inset: 0;
  left: calc(0% - 40px);
  top: calc(0% - 1500px / 7 + 15px);
  scale: 1;
  filter: drop-shadow(0 4px 1px rgb(255, 255, 255))
    drop-shadow(0 -4px 1px rgba(0, 0, 0, 0.3))
    drop-shadow(0 0px 3px rgba(255, 255, 255, 0.65))
    drop-shadow(0 0px 2px rgb(255, 254, 237, 0.65))
    drop-shadow(0 0px 2px rgb(255, 247, 222, 0.65)) brightness(1);
}

.key {
  filter: drop-shadow(0 -3px 2px rgb(255, 255, 255))
    drop-shadow(0 4px 1px rgba(0, 0, 0, 0.3));
  stroke-dasharray: 65;
  stroke-dashoffset: -65;
  translate: 150% -70%;
  scale: 1.1;
  transition: 1s;
  position: absolute;
  opacity: 1;
  transform-origin: right;
}

.swipe {
  z-index: 10;
  filter: brightness(1);
  transition:
    0.5s,
    box-shadow 0.4s ease;
  position: relative;
  width: 320px;
  height: 64px;
  border-radius: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #005ba611;
  box-shadow:
    -1px 0.5px 2px 0px rgba(255, 255, 255, 1),
    1px -0.5px 2px 0px rgba(27, 40, 52, 0.3),
    0 1px 0px 1px #c7cfd2 inset,
    0 -1px 0px 1px rgba(255, 255, 255, 0.647) inset,
    0px 6px 10px #6a7d8652 inset,
    0 -4px 4px #3d556013 inset,
    0 -8px 12px rgba(255, 255, 255, 0.866) inset,
    0 16px 15px #00000011,
    0 24px 32px #00000011;
  -webkit-backdrop-filter: blur(4px) saturate(120%);
  backdrop-filter: blur(4px) saturate(120%);
  overflow: hidden;
}

.swipe:hover {
  cursor: grab;
  translate: 0 -1px;
  transform: scaleY(1.05) scaleX(1.01);
  box-shadow:
    -5px -5px 10px rgba(255, 255, 255, 1),
    5px 5px 15px rgba(0, 0, 0, 0.3);
}

.label {
  transition: 0.4s;
  position: absolute;
  display: flex;
  gap: 0px;
  color: #9aa3a9e3;
  font-size: 18px;
  font-weight: 600;
  pointer-events: none;
}

.label span {
  display: inline-block;
  transition:
    transform 0.4s ease,
    opacity 0.4s ease,
    filter 0.4s ease;
}

.label-alt {
  transition: 0.4s;
  translate: 20px;
  opacity: 0;
  color: #fffae9e3;
  font-size: 18px;
  font-weight: 600;
  filter: brightness(1.25);
  text-shadow:
    0 0 12px rgba(176, 126, 20, 0.871),
    0 0 8px rgba(239, 209, 102, 0.871);
}

.label-alt span {
  opacity: 0;
}

/* Knobbu knobbu no mi */
.knob {
  transition: 0.6s ease-in;
  filter: blur(0);
  position: absolute;
  left: 2.5px;
  top: 50%;
  transform: translateY(-50%);
  width: 58px;
  height: 58px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    1.5px 2.5px 8px #7a929d70 inset,
    0px 0px 0px 2px rgba(255, 255, 255, 0.857) inset,
    3px 16px 6px 2px rgba(255, 255, 255, 0.697) inset,
    0px 1px 1px 0px rgba(255, 255, 255, 0.9) inset,
    3px 16px 14px -12px #3247512e;
}

.ring {
  width: 70%;
  height: 70%;
  border-radius: 50%;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.55),
    rgba(255, 255, 255, 0.06)
  );
  border: 1px solid rgba(255, 255, 255, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.06) inset;
}

.lock,
.lock-glow {
  stroke-dasharray: 1000;
  stroke-dashoffset: 0;
  transition: 0.5s;
  scale: 1;
  opacity: 1.5;
  filter: drop-shadow(0 2px 0.5px rgb(255, 255, 255))
    drop-shadow(0 2px 0.5px rgb(255, 255, 255))
    drop-shadow(0 -1px 0.5px rgba(0, 0, 0, 0.3));
}

.lock {
  scale: 1.3;
  translate: 50%;
}

.lock-glow {
  translate: -50%;
  stroke-dasharray: 50;
  stroke-dashoffset: -50;
  scale: 1.3;
  opacity: 5.5;
  filter: brightness(5.5) drop-shadow(0 4px 0.5px rgb(255, 255, 255))
    drop-shadow(0 4px 0.5px rgb(255, 255, 255))
    drop-shadow(0 -2px 0.5px rgba(0, 0, 0, 0));
}

/*hovero*/
.swipe:hover .label span {
  animation: vanish 0.3s forwards;
}
.swipe:hover ~ .particles {
  animation: spark 1.5s forwards;
}

@keyframes spark {
  0% {
    stroke-dashoffset: -17;
  }
  25% {
    stroke-dashoffset: -17;
  }
  40% {
    stroke-dashoffset: 0;
  }
  80% {
    stroke-dashoffset: 17;
  }
  100% {
    stroke-dashoffset: 17;
  }
}

.swipe:hover .label-alt {
  opacity: 1;
}
.swipe:hover .label-alt span {
  animation: appear 0.3s forwards;
}

.swipe:not(:hover) .label-alt span {
  animation: vanish 0.3s forwards;
}
.swipe:not(:hover) .label span {
  animation: appear 0.3s forwards;
}

/*vanish*/
.swipe:hover .label span:nth-child(1) {
  animation-delay: 0s;
}
.swipe:hover .label span:nth-child(2) {
  animation-delay: 0.01s;
}
.swipe:hover .label span:nth-child(3) {
  animation-delay: 0.01s;
}
.swipe:hover .label span:nth-child(4) {
  animation-delay: 0.02s;
}
.swipe:hover .label span:nth-child(5) {
  animation-delay: 0.02s;
}
.swipe:hover .label span:nth-child(6) {
  animation-delay: 0.03s;
}
.swipe:hover .label span:nth-child(7) {
  animation-delay: 0.04s;
}
.swipe:hover .label span:nth-child(8) {
  animation-delay: 0.05s;
}
.swipe:hover .label span:nth-child(9) {
  animation-delay: 0.06s;
}
.swipe:hover .label span:nth-child(10) {
  animation-delay: 0.07s;
}
.swipe:hover .label span:nth-child(11) {
  animation-delay: 0.08s;
}
.swipe:hover .label span:nth-child(12) {
  animation-delay: 0.09s;
}
.swipe:hover .label span:nth-child(13) {
  animation-delay: 0.1s;
}
.swipe:hover .label span:nth-child(14) {
  animation-delay: 0.11s;
}
.swipe:hover .label span:nth-child(15) {
  animation-delay: 0.12s;
}
.swipe:hover .label span:nth-child(16) {
  animation-delay: 0.13s;
}
.swipe:hover .label span:nth-child(17) {
  animation-delay: 0.14s;
}

/*appear*/
.swipe:hover .label-alt span:nth-child(1) {
  animation-delay: 0.15s;
}
.swipe:hover .label-alt span:nth-child(2) {
  animation-delay: 0.16s;
}
.swipe:hover .label-alt span:nth-child(3) {
  animation-delay: 0.17s;
}
.swipe:hover .label-alt span:nth-child(4) {
  animation-delay: 0.18s;
}
.swipe:hover .label-alt span:nth-child(5) {
  animation-delay: 0.19s;
}
.swipe:hover .label-alt span:nth-child(6) {
  animation-delay: 0.2s;
}
.swipe:hover .label-alt span:nth-child(7) {
  animation-delay: 0.21s;
}
.swipe:hover .label-alt span:nth-child(8) {
  animation-delay: 0.22s;
}
.swipe:hover .label-alt span:nth-child(9) {
  animation-delay: 0.23s;
}
.swipe:hover .label-alt span:nth-child(10) {
  animation-delay: 0.24s;
}
.swipe:hover .label-alt span:nth-child(11) {
  animation-delay: 0.25s;
}
.swipe:hover .label-alt span:nth-child(12) {
  animation-delay: 0.26s;
}
.swipe:hover .label-alt span:nth-child(13) {
  animation-delay: 0.27s;
}
.swipe:hover .label-alt span:nth-child(14) {
  animation-delay: 0.28s;
}
.swipe:hover .label-alt span:nth-child(15) {
  animation-delay: 0.29;
}
.swipe:hover .label-alt span:nth-child(16) {
  animation-delay: 0.3s;
}
.swipe:hover .label-alt span:nth-child(17) {
  animation-delay: 0.31s;
}
.swipe:hover .label-alt span:nth-child(18) {
  animation-delay: 0.32s;
}
.swipe:hover .label-alt span:nth-child(19) {
  animation-delay: 0.33s;
}
.swipe:hover .label-alt span:nth-child(20) {
  animation-delay: 0.34s;
}
.swipe:hover .label.alt span:nth-child(21) {
  animation-delay: 0.35s;
}
.swipe:hover .label.alt span:nth-child(22) {
  animation-delay: 0.36s;
}
.swipe:hover .label.alt span:nth-child(23) {
  animation-delay: 0.37s;
}
.swipe:hover .label.alt span:nth-child(24) {
  animation-delay: 0.38s;
}
.swipe:hover .label.alt span:nth-child(25) {
  animation-delay: 0.39s;
}

.swipe:hover .label-alt span:nth-child(6) {
  animation: none;
  opacity: 1;
  filter: brightness(1.2) drop-shadow(0 0px 1px rgba(156, 220, 255, 0.839))
    drop-shadow(0 0px 4px #56b2dce4)
    drop-shadow(0 -1px 6px rgba(38, 102, 186, 0.598));
  scale: 0.98;
}

@keyframes vanish {
  0% {
    opacity: 1;
    filter: blur(0px);
    transform: translateY(0);
  }
  100% {
    opacity: 0;
    filter: blur(6px);
    transform: translateY(-6px);
  }
}

@keyframes appear {
  0% {
    opacity: 0;
    filter: blur(6px);
    transform: translateY(6px);
  }
  100% {
    opacity: 1;
    filter: blur(0px);
    transform: translateY(0);
  }
}

.swipe:hover .knob {
  filter: drop-shadow(0 0px 2px rgb(247, 246, 232))
    drop-shadow(0 0px 2px rgb(255, 255, 255))
    drop-shadow(0 -1px 0px rgb(0, 0, 0, 0.2));
  translate: 0 10px;
  scale: 0.98;
}

.swipe:hover .label {
  transition: 0.2s;
  filter: brightness(5.5) drop-shadow(0 0px 3px rgb(255, 255, 255))
    drop-shadow(0 0px 2px rgb(229, 226, 185))
    drop-shadow(0 0px 2px rgb(191, 179, 143));
}

.swipe:hover .lock {
  transition: 0.4s;
  filter: brightness(1) drop-shadow(0 2px 0.5px rgb(255, 255, 255))
    drop-shadow(0 2px 0.5px rgb(255, 255, 255))
    drop-shadow(0 -1px 0.5px rgba(0, 0, 0, 0.3));
}

.swipe:hover .lock-glow {
  stroke-dashoffset: 0;
  filter: brightness(2) drop-shadow(0 0px 3px rgb(255, 255, 255))
    drop-shadow(0 0px 2px rgb(229, 226, 185))
    drop-shadow(0 0px 2px rgb(191, 179, 143));
}

.swipe:active .label-alt {
  transition: 0.4s ease-in-out;
  opacity: 0.7;
  filter: blur(5px);
}
.swipe:not(:active) .label-alt {
  transition: 0.6s ease-in;
}

.swipe:active .knob {
  transition: 0.6s ease-in;
  translate: 442%;
  animation: blur 0.6s forwards ease-in;
}
.swipe:active .lock,
.swipe:active .lock-glow {
  transition: 0.5s ease-in;
  rotate: 52deg;
}

@keyframes blur {
  0% {
    filter: blur(0rem);
  }
  66% {
    filter: blur(0.1rem);
  }
  100% {
    filter: blur(1.5rem);
  }
}

.swipe:not(:active) .knob {
  transition: 0.6s ease-in;
  translate: 0%;
  animation: inblur 0.6s ease-in;
}

@keyframes inblur {
  0% {
    filter: blur(1rem);
  }
  25% {
    filter: blur(0rem);
  }
  100% {
    filter: blur(0rem);
  }
}

/*****/
@keyframes key-reveal {
  0% {
    opacity: 0;
    filter: blur(10px);
    transform: translateX(-20px) scale(0.6);
  }
  50% {
    opacity: 1;
    filter: blur(3px);
  }
  100% {
    opacity: 1;
    filter: blur(0);
    transform: translateX(0) scale(1);
  }
}
@keyframes key-travel {
  0% {
    stroke-dashoffset: -65;
    translate: 100% -45%;
    scale: 0.25;
  }
  19% {
    stroke-dashoffset: 10;
    translate: 140% -55%;
    scale: 0.25;
    offset-distance: 15%;
  }
  27% {
    stroke-dashoffset: 10;
    translate: 140% -55%;
    scale: 0.25;
    offset-distance: 0%;
  }
  30% {
    stroke-dashoffset: 5;
    translate: 185% -35%;
    scale: 0.5;
  }
  40% {
    stroke-dashoffset: 0;
    translate: 185% -35%;
    scale: 0.5;
  }
  50% {
    transform: rotate(50deg);
    stroke-dashoffset: 40;
    translate: 285% -45%;
    scale: 0.75;
  }
  60% {
    transform: rotate(47deg);
    stroke-dashoffset: 55;
    translate: 315% -20%;
    scale: 0.75;
    offset-distance: 200%;
  }
  80% {
    stroke-dashoffset: 65;
    translate: 345% -15%;
    scale: 0.75;
    rotate: 90deg;
    offset-distance: 250%;
  }
  100% {
    stroke-dashoffset: 65;
    translate: 160% -40%;
    rotate: 130deg;
    scale: 0.75;
  }
}
@keyframes clank-spark {
  0% {
    stroke-dashoffset: -100;
  }
  65% {
    stroke-dashoffset: -100;
  }
  72% {
    stroke-dashoffset: 0;
  }
  85% {
    stroke-dashoffset: 100;
  }
  100% {
    stroke-dashoffset: 100;
  }
}

@keyframes fin {
  0% {
    opacity: 1;
    stroke-dashoffset: 250;
  }
  50% {
    opacity: 1;
    stroke-dashoffset: 0;
  }
  100% {
    opacity: 0;
    stroke-dashoffset: -250;
  }
}

@keyframes fin2 {
  0% {
    opacity: 1;
    cursor: progress;
    transform: scaleY(1.1);
  }
  4% {
    opacity: 1;
    cursor: progress;
    transform: scaleY(1.1);
  }
  10% {
    opacity: 1;
    filter: blur(0rem);
    transform: scaleY(1.15);
    cursor: none;
  }
  15% {
    opacity: 1;
    transform: scaleY(0.8);
  }
  20% {
    opacity: 1;
    transform: scaleY(1.2);
  }
  25% {
    opacity: 1;
    transform: scaleY(1);
  }
  35% {
    transform: scaleY(1.15);
    cursor: none;
  }
  50% {
    transform: scaleY(1.5);
    filter: blur(2rem);
    opacity: 0;
  }
  80% {
    transform: scaleY(2);
    opacity: 0;
    filter: blur(2rem);
    cursor: none;
  }
  81% {
    cursor: grabbing;
  }
  100% {
    opacity: 0;
    filter: blur(2rem);
    cursor: grabbing;
  }
}

@keyframes unfin2 {
  0% {
    opacity: 0;
    filter: blur(2rem);
  }
  25% {
    opacity: 0;
    filter: blur(2rem);
  }
  50% {
    opacity: 1;
    filter: blur(0rem);
  }
  100% {
    opacity: 1;
    filter: blur(0rem);
  }
}

/*****/

.swipe:active ~ .key {
  transition-delay: 2s;
  transition: 1s cubic-bezier(0.215, 0.61, 0.355, 1);
  translate: 185% -35%;
  scale: 0.5;
  z-index: 1;
  rotate: 90deg;
  opacity: 1.1;
  offset-path: path(
    "M-10.44531,11.06498c0,0 5.38135,-26.58139 47.10606,-27.30371c80.71682,1.23762 106.6853,109.9907 107.65733,172.38909c3.72533,239.14204 -146.94707,426.41565 -146.94707,426.41565"
  );
  animation: key-travel 3.6s forwards ease-in-out;
}

.swipe:active ~ .big-lock {
  stroke-dashoffset: 0;
  animation: fin 4.5s forwards ease-in;
}

.swipe:active {
  cursor: grabbing;
  stroke-dashoffset: 0;
  box-shadow:
    5px 5px 10px rgb(251, 255, 226),
    -5px -5px 15px rgba(112, 16, 109, 0.106),
    0 1px 0px 1px #c7cfd2 inset,
    0 -1px 0px 1px rgba(255, 255, 255, 0.647) inset,
    0px 6px 10px #6a7d8652 inset,
    0 -4px 4px #3d556013 inset,
    0 -8px 12px rgba(255, 255, 255, 0.866) inset,
    inset 0.5px 0.5px #ffffff7d,
    0px 0px 120px #ffa53825,
    -4px -4px 8px #ffd64f29,
    4px 4px 16px #ffd64f35,
    0 0 4px 3px #ffd5602b inset,
    0 0 32px 2px #ffc85a36;
  animation: fin2 4s forwards ease-in;
}

.swipe:active ~ .clank {
  stroke-dashoffset: 0;
  animation: clank-spark 3.1s forwards ease-in;
}

.swipe:not(:active) {
  stroke-dashoffset: 0;
  animation: unfin2 1s forwards ease-in;
}

.swipe:not(:active) ~ .big-lock {
  transition: 0.5s;
  stroke-dashoffset: 250;
  opacity: 0;
}

</style>
<div class="conti">
  <input type="checkbox" id="unlock-toggle" hidden="" />
  <div class="swipe" for="unlock-toggle">
    <div class="glow"></div>
    <div class="knob">
      <svg class="lock" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <rect
          x="6"
          y="11"
          width="12"
          height="10"
          rx="2"
          ry="2"
          fill="#00000000"
          stroke="#7a929d86"
          stroke-width="1.6"
        ></rect>
        <path
          d="M8.5 11V8.5A3.5 3.5 0 0 1 12 5a3.5 3.5 0 0 1 3.5 3.5V11"
          fill="none"
          stroke="#7a929d86"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        ></path>
      </svg>
      <svg
        class="lock-glow"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="6"
          y="11"
          width="12"
          height="10"
          rx="2"
          ry="2"
          fill="#00000000"
          stroke="#7a929d"
          stroke-width="1.6"
        ></rect>
        <path
          d="M8.5 11V8.5A3.5 3.5 0 0 1 12 5a3.5 3.5 0 0 1 3.5 3.5V11"
          fill="none"
          stroke="#7a929d"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        ></path>
      </svg>
    </div>

    <div class="label">
      <span>S</span><span>w</span><span>i</span><span>p</span><span>e</span>
      <span>&nbsp;</span>
      <span>t</span><span>o</span>
      <span>&nbsp;</span>
      <span>c</span><span>o</span><span>n</span><span>f</span><span>i</span
      ><span>r</span><span>m</span>
    </div>

    <div class="label-alt">
      <span>P</span><span>r</span><span>e</span><span>s</span><span>s</span>
      <span>a</span><span>n</span><span>d</span> <span>h</span><span>o</span
      ><span>l</span><span>d</span> <span>t</span><span>o</span> <span>u</span
      ><span>n</span><span>l</span><span>o</span><span>c</span><span>k</span>
    </div>
  </div>

  <svg
    class="outline"
    version="1.1"
    xmlns="http://www.w3.org/2000/svg"
    width="329"
    height="69"
    viewBox="0,0,329,69"
  >
    <g transform="translate(166.34519,34.05402)">
      <g fill="none" stroke="#ffffff" stroke-width="3" stroke-miterlimit="10">
        <path
          d="M-164.84519,-4.27474c0,-16.1705 12.23994,-28.27928 28.41044,-28.27928c0.62712,0 269.76321,0.01971 270.38053,0.05856c14.48923,0.91174 26.11884,12.36192 27.31149,26.7732c0.06679,0.807 -0.23249,12.13079 -0.23249,12.95503c0,16.1705 -12.08038,26.27928 -28.25088,26.27928c-0.53766,0 -269.75928,-0.01449 -270.2898,-0.0431c-13.76896,-0.74265 -25.0656,-12.1284 -27.26126,-25.61178c-0.26413,-1.62197 -0.06804,-10.45329 -0.06804,-12.1319z"
        ></path>
      </g>
    </g>
  </svg>

  <svg
    class="ripple"
    version="1.1"
    xmlns="http://www.w3.org/2000/svg"
    width="329"
    height="69"
    viewBox="0,0,329,69"
  >
    <g transform="translate(166.34519,34.05402)">
      <g fill="none" stroke="#aaaaaa22" stroke-width="3" stroke-miterlimit="10">
        <path
          d="M-164.84519,-4.27474c0,-16.1705 12.23994,-28.27928 28.41044,-28.27928c0.62712,0 269.76321,0.01971 270.38053,0.05856c14.48923,0.91174 26.11884,12.36192 27.31149,26.7732c0.06679,0.807 -0.23249,12.13079 -0.23249,12.95503c0,16.1705 -12.08038,26.27928 -28.25088,26.27928c-0.53766,0 -269.75928,-0.01449 -270.2898,-0.0431c-13.76896,-0.74265 -25.0656,-12.1284 -27.26126,-25.61178c-0.26413,-1.62197 -0.06804,-10.45329 -0.06804,-12.1319z"
        ></path>
      </g>
    </g>
  </svg>

  <svg class="particles" xmlns="http://www.w3.org/2000/svg" viewBox="0,0,25,28">
    <g transform="translate(23.16486,16.9609)">
      <g stroke-width="3" stroke-linecap="round" stroke-miterlimit="10">
        <path d="M-8.60292,-15.4609l9.72436,11.28025"></path>
        <path d="M-17.88391,-3.73728l14.00307,5.05667"></path>
        <path d="M-21.66486,9.43345h14.39205"></path>
      </g>
    </g>
  </svg>

  <svg
    class="clank"
    version="1.1"
    xmlns="http://www.w3.org/2000/svg"
    width="39"
    height="64"
    viewBox="0,0,39,64"
  >
    <g transform="translate(2.70145,41.30984)">
      <g
        fill="none"
        stroke="#ffffff"
        stroke-width="3"
        stroke-linecap="round"
        stroke-miterlimit="10"
      >
        <path d="M0.31997,-7.0285l16.51652,-31.53153l16.51652,21.02102z"></path>
        <path d="M4.82448,1.98051l22.52252,1.5015l-9.00901,16.51652z"></path>
      </g>
    </g>
  </svg>

  <div class="key">
    <svg width="128" height="128" viewBox="0 0 20 20">
      <path
        fill="transparent"
        stroke="#777f82"
        stroke-width="0.5"
        d="M 14 1 C 10.692214 1 8 3.6922138 8 7 C 8.0009187 7.6566689 8.1675322 8.2941025 8.3789062 8.9140625 L 0.14648438 17.146484 A 0.50005 0.50005 0 0 0 0 17.5 L 0 19.5 A 0.50005 0.50005 0 0 0 0.5 20 L 3.5 20 A 0.50005 0.50005 0 0 0 3.8535156 19.853516 L 4.7070312 19 L 6.5 19 A 0.50005 0.50005 0 0 0 7 18.5 L 7 17 L 8.5 17 A 0.50005 0.50005 0 0 0 9 16.5 L 9 14.707031 L 11.408203 12.298828 C 12.222493 12.696518 13.08808 12.998007 13.998047 13 A 0.50005 0.50005 0 0 0 14 13 C 17.307786 13 20 10.307786 20 7 C 20 3.6922138 17.307786 1 14 1 z M 14 2 C 16.767346 2 19 4.2326539 19 7 C 19 9.7666799 16.768376 11.998925 14.001953 12 C 13.122276 11.9981 12.258393 11.764657 11.498047 11.322266 A 0.50005 0.50005 0 0 0 10.892578 11.400391 L 8.1464844 14.146484 A 0.50005 0.50005 0 0 0 8 14.5 L 8 16 L 6.5 16 A 0.50005 0.50005 0 0 0 6 16.5 L 6 18 L 4.5 18 A 0.50005 0.50005 0 0 0 4.1464844 18.146484 L 3.2929688 19 L 1 19 L 1 17.707031 L 9.2675781 9.4394531 A 0.50005 0.50005 0 0 0 9.3769531 8.8964844 C 9.1293039 8.2948851 9.0009101 7.6505774 9 7 C 9 4.2326539 11.232654 2 14 2 z M 15 3 C 13.901353 3 13 3.9013528 13 5 C 13 6.0986472 13.901353 7 15 7 C 16.098647 7 17 6.0986472 17 5 C 17 3.9013528 16.098647 3 15 3 z M 15 4 C 15.558207 4 16 4.4417929 16 5 C 16 5.5582071 15.558207 6 15 6 C 14.441793 6 14 5.5582071 14 5 C 14 4.4417929 14.441793 4 15 4 z"
      ></path>
    </svg>
    <svg
      class="mouse"
      xmlns="http://www.w3.org/2000/svg"
      x="0px"
      y="0px"
      viewBox="0 0 32 32"
    >
      <g>
        <path
          clip-path="url(#SVGID_2_)"
          fill="#FFFFFF"
          d="M12.6,13c0.5-0.2,1.4-0.1,1.7,0.5c0.2,0.5,0.4,1.2,0.4,1.1c0-0.4,0-1.2,0.1-1.6 c0.1-0.3,0.3-0.6,0.7-0.7c0.3-0.1,0.6-0.1,0.9-0.1c0.3,0.1,0.6,0.3,0.8,0.5c0.4,0.6,0.4,1.9,0.4,1.8c0.1-0.3,0.1-1.2,0.3-1.6 c0.1-0.2,0.5-0.4,0.7-0.5c0.3-0.1,0.7-0.1,1,0c0.2,0,0.6,0.3,0.7,0.5c0.2,0.3,0.3,1.3,0.4,1.7c0,0.1,0.1-0.4,0.3-0.7 c0.4-0.6,1.8-0.8,1.9,0.6c0,0.7,0,0.6,0,1.1c0,0.5,0,0.8,0,1.2c0,0.4-0.1,1.3-0.2,1.7c-0.1,0.3-0.4,1-0.7,1.4c0,0-1.1,1.2-1.2,1.8 c-0.1,0.6-0.1,0.6-0.1,1c0,0.4,0.1,0.9,0.1,0.9s-0.8,0.1-1.2,0c-0.4-0.1-0.9-0.8-1-1.1c-0.2-0.3-0.5-0.3-0.7,0 c-0.2,0.4-0.7,1.1-1,1.1c-0.7,0.1-2.1,0-3.1,0c0,0,0.2-1-0.2-1.4c-0.3-0.3-0.8-0.8-1.1-1.1l-0.8-0.9c-0.3-0.4-1-0.9-1.2-2 c-0.2-0.9-0.2-1.4,0-1.8c0.2-0.4,0.7-0.6,0.9-0.6c0.2,0,0.7,0,0.9,0.1c0.2,0.1,0.3,0.2,0.5,0.4c0.2,0.3,0.3,0.5,0.2,0.1 c-0.1-0.3-0.3-0.6-0.4-1c-0.1-0.4-0.4-0.9-0.4-1.5C11.7,13.9,11.8,13.3,12.6,13"
        ></path>
        <path
          fill="none"
          stroke="#000000"
          stroke-width="0.75"
          stroke-linejoin="round"
          d="M12.6,13 c0.5-0.2,1.4-0.1,1.7,0.5c0.2,0.5,0.4,1.2,0.4,1.1c0-0.4,0-1.2,0.1-1.6c0.1-0.3,0.3-0.6,0.7-0.7c0.3-0.1,0.6-0.1,0.9-0.1 c0.3,0.1,0.6,0.3,0.8,0.5c0.4,0.6,0.4,1.9,0.4,1.8c0.1-0.3,0.1-1.2,0.3-1.6c0.1-0.2,0.5-0.4,0.7-0.5c0.3-0.1,0.7-0.1,1,0 c0.2,0,0.6,0.3,0.7,0.5c0.2,0.3,0.3,1.3,0.4,1.7c0,0.1,0.1-0.4,0.3-0.7c0.4-0.6,1.8-0.8,1.9,0.6c0,0.7,0,0.6,0,1.1 c0,0.5,0,0.8,0,1.2c0,0.4-0.1,1.3-0.2,1.7c-0.1,0.3-0.4,1-0.7,1.4c0,0-1.1,1.2-1.2,1.8c-0.1,0.6-0.1,0.6-0.1,1 c0,0.4,0.1,0.9,0.1,0.9s-0.8,0.1-1.2,0c-0.4-0.1-0.9-0.8-1-1.1c-0.2-0.3-0.5-0.3-0.7,0c-0.2,0.4-0.7,1.1-1,1.1 c-0.7,0.1-2.1,0-3.1,0c0,0,0.2-1-0.2-1.4c-0.3-0.3-0.8-0.8-1.1-1.1l-0.8-0.9c-0.3-0.4-1-0.9-1.2-2c-0.2-0.9-0.2-1.4,0-1.8 c0.2-0.4,0.7-0.6,0.9-0.6c0.2,0,0.7,0,0.9,0.1c0.2,0.1,0.3,0.2,0.5,0.4c0.2,0.3,0.3,0.5,0.2,0.1c-0.1-0.3-0.3-0.6-0.4-1 c-0.1-0.4-0.4-0.9-0.4-1.5C11.7,13.9,11.8,13.3,12.6,13z"
        ></path>
        <line
          fill="none"
          stroke="#000000"
          stroke-width="0.75"
          stroke-linecap="round"
          x1="19.6"
          y1="20.7"
          x2="19.6"
          y2="17.3"
        ></line>
        <line
          fill="none"
          stroke="#000000"
          stroke-width="0.75"
          stroke-linecap="round"
          x1="17.6"
          y1="20.7"
          x2="17.5"
          y2="17.3"
        ></line>
        <line
          fill="none"
          stroke="#000000"
          stroke-width="0.75"
          stroke-linecap="round"
          x1="15.6"
          y1="17.3"
          x2="15.6"
          y2="20.7"
        ></line>
      </g>
    </svg>
  </div>

  <svg class="big-lock" viewBox="0 0 120 120">
    <path
      fill="none"
      stroke="#c7cfd2"
      stroke-width="0.5"
      d="M23,14l0-4.706c0-3.833-2.953-7.175-6.785-7.29C12.251,1.884,9,5.062,9,9v5H8c-1.657,0-3,1.343-3,3v10, c0,1.657,1.343,3,3,3h16c1.657,0,3-1.343,3-3V17c0-1.657-1.343-3-3-3H23z M10,9c0-3.308,2.692-6,6-6s6,2.692,6,6v5h-1V9
	c0-2.757-2.243-5-5-5s-5,2.243-5,5v5h-1V9z M20,14h-8V9c0-2.209,1.791-4,4-4s4,1.791,4,4V14z M24,29H8c-1.105,0-2-0.895-2-2V17
	c0-1.105,0.895-2,2-2h16c1.105,0,2,0.895,2,2v10C26,28.105,25.105,29,24,29z M18,20c0-1.105-0.895-2-2-2s-2,0.895-2,2
	c0,0.685,0.345,1.288,0.87,1.649l-0.631,3.155C14.115,25.423,14.589,26,15.22,26h1.56c0.631,0,1.104-0.577,0.981-1.196l-0.631-3.155
	C17.655,21.288,18,20.685,18,20z M16.149,21.845L16.78,25h-1.56l0.631-3.155l0.129-0.647l-0.544-0.373
	C15.163,20.637,15,20.329,15,20c0-0.551,0.449-1,1-1s1,0.449,1,1c0,0.329-0.163,0.637-0.436,0.825l-0.544,0.373L16.149,21.845z"
    ></path>
  </svg>
</div>
