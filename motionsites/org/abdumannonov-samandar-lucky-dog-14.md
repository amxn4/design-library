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
Component by Abdumannonov-Samandar: https://uiverse.io/Abdumannonov-Samandar/lucky-dog-14
*/

.retro-button {
  width: 300px;
  height: 150px;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  overflow: hidden;
  position: relative;
  box-shadow: 0 0 20px rgba(255, 0, 255, 0.3);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease,
    filter 0.3s ease;
}

.retro-button:hover {
  transform: scale(1.05) translateY(-5px);
  box-shadow: 0 5px 30px rgba(255, 0, 255, 0.7);
  filter: brightness(1.1);
}

.retro-button:active {
  transform: scale(0.98) translateY(2px);
  box-shadow: 0 2px 15px rgba(255, 0, 255, 0.5);
}

.scene {
  width: 100%;
  height: 100%;
  position: relative;
  background: linear-gradient(to bottom, #120458 0%, #2b0b54 50%, #4b0082 100%);
  overflow: hidden;
}

.grid {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 50%;
  background-image: linear-gradient(
      to right,
      rgba(255, 105, 180, 0.2) 1px,
      transparent 1px
    ),
    linear-gradient(to bottom, rgba(255, 105, 180, 0.2) 1px, transparent 1px);
  background-size: 20px 20px;
  transform: rotateX(60deg) scale(1.5);
  transform-origin: bottom;
  animation: gridMove 10s linear infinite;
}

@keyframes gridMove {
  from {
    background-position: 0 0;
  }
  to {
    background-position: 0 40px;
  }
}

.mountains {
  position: absolute;
  bottom: 30%;
  left: 0;
  right: 0;
  height: 40%;
}

.mountain {
  position: absolute;
  bottom: 0;
  width: 0;
  height: 0;
  border-left: 25px solid transparent;
  border-right: 25px solid transparent;
  border-bottom: 50px solid;
  filter: blur(0.5px);
  opacity: 0.8;
  transition: transform 0.3s ease;
}

.mountain:nth-child(1) {
  left: -2%;
  border-bottom-color: #1a0533;
  transform: scale(0.8);
}
.mountain:nth-child(2) {
  left: 15%;
  border-bottom-color: #2b0f54;
  transform: scale(1.2);
}
.mountain:nth-child(3) {
  left: 30%;
  border-bottom-color: #1f0740;
  transform: scale(0.9);
}
.mountain:nth-child(4) {
  right: 30%;
  border-bottom-color: #2b0f54;
  transform: scale(1.1);
}
.mountain:nth-child(5) {
  right: 15%;
  border-bottom-color: #1a0533;
  transform: scale(0.7);
}
.mountain:nth-child(6) {
  right: -2%;
  border-bottom-color: #150533;
  transform: scale(1);
}

.retro-button:hover .mountain {
  transform: translateY(-5px) scale(1.05);
}

.sun {
  position: absolute;
  top: 20%;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 60px;
  background: radial-gradient(
    circle,
    #ff00ff 0%,
    #ff69b4 70%,
    transparent 100%
  );
  border-radius: 50%;
  box-shadow:
    0 0 20px #ff00ff,
    0 0 40px #ff00ff,
    0 0 60px #ff00ff;
  animation: sunPulse 4s ease-in-out infinite;
}

@keyframes sunPulse {
  0%,
  100% {
    transform: translateX(-50%) scale(1);
  }
  50% {
    transform: translateX(-50%) scale(1.1);
  }
}

.stars {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 50%;
  overflow: hidden;
}

.star {
  position: absolute;
  background-color: #fff;
  width: 2px;
  height: 2px;
  border-radius: 50%;
  opacity: 0.5;
  animation: twinkle 2s infinite;
}

@keyframes twinkle {
  0%,
  100% {
    opacity: 0.5;
  }
  50% {
    opacity: 1;
  }
}

.button-text {
  position: absolute;
  bottom: 15px;
  left: 50%;
  transform: translateX(-50%);
  color: #fff;
  font-family: "Arial", sans-serif;
  font-size: 18px;
  text-transform: uppercase;
  letter-spacing: 3px;
  text-shadow: 0 0 10px rgba(255, 105, 180, 0.7);
  font-weight: bold;
  opacity: 0.9;
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}

.retro-button:hover .button-text {
  opacity: 1;
  transform: translateX(-50%) scale(1.1);
}

</style>
<button
  aria-label="Retro style button with animated stars and mountains"
  class="retro-button"
>
  <div class="scene">
    <div class="stars">
      <div aria-hidden="true" style="top: 10%; left: 20%;" class="star"></div>
      <div aria-hidden="true" style="top: 15%; left: 50%;" class="star"></div>
      <div aria-hidden="true" style="top: 25%; left: 80%;" class="star"></div>
      <div aria-hidden="true" style="top: 30%; left: 30%;" class="star"></div>
      <div aria-hidden="true" style="top: 40%; left: 70%;" class="star"></div>
    </div>
    <div aria-hidden="true" class="sun"></div>
    <div class="mountains">
      <div aria-hidden="true" class="mountain"></div>
      <div aria-hidden="true" class="mountain"></div>
      <div aria-hidden="true" class="mountain"></div>
      <div aria-hidden="true" class="mountain"></div>
      <div aria-hidden="true" class="mountain"></div>
      <div aria-hidden="true" class="mountain"></div>
    </div>
    <div aria-hidden="true" class="grid"></div>
    <div class="button-text">Click Me</div>
  </div>
</button>
