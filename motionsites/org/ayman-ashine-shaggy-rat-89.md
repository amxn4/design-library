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
Component by ayman-ashine: https://uiverse.io/ayman-ashine/shaggy-rat-89
*/

.liquid-button {
  background-color: #2db9ff;
  border: none;
  outline: 1px solid #ffffff;
  position: relative;
  width: 150px;
  height: 50px;
  border-radius: 50px;
  overflow: hidden;
  cursor: pointer;
  transition: 0.3s;
  box-sizing: border-box;
  box-shadow: 5px 5px 5px #00000030;
}

.liquid-button:hover {
  outline: 4px solid #ffffff;
}

.liquid-button:hover svg {
  opacity: 0.3;
}

.liquid-button svg {
  transform-origin: bottom;
  fill: #006aff;
  opacity: 0.2;
  position: absolute;
  width: 150px;
  left: 0;
  bottom: -2px;
  transition: 0.5s;
}

.liquid-button svg:nth-child(1) {
  animation: move1 2s linear infinite;
}

.liquid-button svg:nth-child(2) {
  animation: move2 2s linear infinite;
}

.liquid-button svg:nth-child(3) {
  animation: move1 4s linear infinite;
}

.liquid-button svg:nth-child(4) {
  animation: move2 4s linear infinite;
}

@keyframes move1 {
  0% {
    transform: translateX(0%);
  }
  50% {
    transform: translateX(-50%) scaleY(2);
  }
  100% {
    transform: translateX(-100%);
  }
}

@keyframes move2 {
  0% {
    transform: translate(100%);
  }
  50% {
    transform: translateX(50%) scaleY(2);
  }
  100% {
    transform: translate(0%);
  }
}

.liquid-button span {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  color: #ffffff;
  font-size: 16px;
  font-weight: 800;
  letter-spacing: 1px;
  transition: 0.5s;
}

.liquid-button:hover span {
  font-size: 20px;
  letter-spacing: 3px;
}

@keyframes move5 {
  0% {
    transform: scaleY(1.5) translateX(0%);
  }
  50% {
    transform: scaleY(1.5) translateX(-50%);
  }
  100% {
    transform: scaleY(1.5) translateX(-100%);
  }
}

@keyframes move6 {
  0% {
    transform: scaleY(1.5) translate(100%);
  }
  50% {
    transform: scaleY(1.5) translateX(50%);
  }
  100% {
    transform: scaleY(1.5) translateX(0%);
  }
}

</style>
<button class="liquid-button">
  <svg viewBox="0 0 1440 320">
    <path
      d="M0,128L80,154.7C160,181,320,235,480,213.3C640,192,800,96,960,69.3C1120,43,1280,85,1360,106.7L1440,128L1440,320L1360,320C1280,320,1120,320,960,320C800,320,640,320,480,320C320,320,160,320,80,320L0,320Z"
    ></path>
  </svg>
  <svg viewBox="0 0 1440 320">
    <path
      d="M0,128L80,154.7C160,181,320,235,480,213.3C640,192,800,96,960,69.3C1120,43,1280,85,1360,106.7L1440,128L1440,320L1360,320C1280,320,1120,320,960,320C800,320,640,320,480,320C320,320,160,320,80,320L0,320Z"
    ></path>
  </svg>
  <svg viewBox="0 0 1440 320">
    <path
      d="M0,128L80,154.7C160,181,320,235,480,213.3C640,192,800,96,960,69.3C1120,43,1280,85,1360,106.7L1440,128L1440,320L1360,320C1280,320,1120,320,960,320C800,320,640,320,480,320C320,320,160,320,80,320L0,320Z"
    ></path>
  </svg>
  <svg viewBox="0 0 1440 320">
    <path
      d="M0,128L80,154.7C160,181,320,235,480,213.3C640,192,800,96,960,69.3C1120,43,1280,85,1360,106.7L1440,128L1440,320L1360,320C1280,320,1120,320,960,320C800,320,640,320,480,320C320,320,160,320,80,320L0,320Z"
    ></path>
  </svg>
  <span>Liquid</span>
</button>
