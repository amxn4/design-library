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
Component by narmesh_sah: https://uiverse.io/narmesh_sah/foolish-swan-58
*/

.body {
  width: 100%;
  height: 100%;
  background: repeating-conic-gradient(#2a2a2a 0% 25%, #404040 0% 50%);
  background-size: 24px 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  image-rendering: pixelated;
  font-family: "Press Start 2P", monospace;
  overflow: hidden;
  position: relative;
}

/* Floating pixels animation */
.body::before {
  content: "";
  position: absolute;
  width: 100%;
  height: 100%;
  background-image: radial-gradient(2px 2px at 20px 30px, #00ff00, transparent),
    radial-gradient(2px 2px at 40px 70px, #ff0080, transparent),
    radial-gradient(1px 1px at 90px 40px, #00ffff, transparent),
    radial-gradient(1px 1px at 130px 80px, #ffff00, transparent),
    radial-gradient(2px 2px at 160px 30px, #ff4500, transparent);
  background-repeat: repeat;
  background-size: 200px 100px;
  animation: float 20s linear infinite;
  opacity: 0.6;
}

@keyframes float {
  0% {
    transform: translateY(100%) rotate(0deg);
  }
  100% {
    transform: translateY(-100%) rotate(360deg);
  }
}

/* CRT scanlines */
.body::after {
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
    rgba(0, 0, 0, 0.1) 2px,
    rgba(0, 0, 0, 0.1) 4px
  );
  pointer-events: none;
  z-index: 100;
}

/* Game container */
.game-container {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 30px;
  z-index: 10;
}

/* Hidden checkboxes for score tracking */
.input[type="checkbox"] {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

#click1:checked ~ .score-display::before {
  content: "SCORE: 100";
  color: #00ff00;
}

@keyframes glow-text {
  0% {
    text-shadow: 2px 2px 0 #000;
  }
  100% {
    text-shadow:
      2px 2px 0 #000,
      0 0 10px currentColor;
  }
}

@keyframes rainbow-text {
  0% {
    color: #ff0000;
  }
  16% {
    color: #ff8000;
  }
  33% {
    color: #ffff00;
  }
  50% {
    color: #00ff00;
  }
  66% {
    color: #0080ff;
  }
  83% {
    color: #8000ff;
  }
  100% {
    color: #ff0080;
  }
}

/* Main game button */
.button {
  background: linear-gradient(145deg, #ffd700 0%, #ffed4e 50%, #ffc107 100%);
  color: #000;
  padding: 20px 32px;
  font-size: 16px;
  font-family: "Press Start 2P", monospace;
  border: none;
  cursor: pointer;
  text-transform: uppercase;
  position: relative;
  letter-spacing: 2px;
  image-rendering: pixelated;
  text-decoration: none;
  display: inline-block;

  /* Pixel art shadow effect */
  box-shadow:
    0 0 0 4px #000,
    4px 0 0 4px #000,
    0 4px 0 4px #000,
    4px 4px 0 4px #000,
    8px 4px 0 4px #333,
    4px 8px 0 4px #333,
    8px 8px 0 4px #333,
    12px 8px 0 4px #222,
    8px 12px 0 4px #222,
    12px 12px 0 4px #222;

  transition: all 0.1s ease;
}

/* Button highlights */
.button::before {
  content: "";
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  height: 4px;
  background: #fff;
  opacity: 0.8;
}

.button::after {
  content: "";
  position: absolute;
  top: 4px;
  left: 4px;
  width: 4px;
  bottom: 4px;
  background: #fff;
  opacity: 0.6;
}

/* Hover state */
.button:hover {
  background: linear-gradient(145deg, #ffed4e 0%, #fff176 50%, #ffd54f 100%);
  transform: translate(-2px, -2px);
  box-shadow:
    0 0 0 4px #000,
    4px 0 0 4px #000,
    0 4px 0 4px #000,
    4px 4px 0 4px #000,
    8px 4px 0 4px #333,
    4px 8px 0 4px #333,
    8px 8px 0 4px #333,
    12px 8px 0 4px #333,
    8px 12px 0 4px #333,
    12px 12px 0 4px #333,
    16px 12px 0 4px #222,
    12px 16px 0 4px #222,
    16px 16px 0 4px #222;
}

/* Active state */
.button:active {
  background: linear-gradient(145deg, #ffb300 0%, #ffc107 50%, #ff8f00 100%);
  transform: translate(2px, 2px);
  box-shadow:
    0 0 0 4px #000,
    4px 0 0 4px #000,
    0 4px 0 4px #000,
    4px 4px 0 4px #000;
}

/* Button evolution based on score */
#click1:checked ~ .game-container .button {
  background: linear-gradient(145deg, #4caf50 0%, #66bb6a 50%, #43a047 100%);
}

@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

@keyframes glow {
  0% {
    box-shadow:
      0 0 0 4px #000,
      4px 0 0 4px #000,
      0 4px 0 4px #000,
      4px 4px 0 4px #000,
      8px 4px 0 4px #333,
      4px 8px 0 4px #333,
      8px 8px 0 4px #333,
      12px 8px 0 4px #222,
      8px 12px 0 4px #222,
      12px 12px 0 4px #222;
  }
  100% {
    box-shadow:
      0 0 20px #e91e63,
      0 0 0 4px #000,
      4px 0 0 4px #000,
      0 4px 0 4px #000,
      4px 4px 0 4px #000,
      8px 4px 0 4px #333,
      4px 8px 0 4px #333,
      8px 8px 0 4px #333,
      12px 8px 0 4px #222,
      8px 12px 0 4px #222,
      12px 12px 0 4px #222;
  }
}

@keyframes rainbow {
  0% {
    filter: hue-rotate(0deg);
  }
  100% {
    filter: hue-rotate(360deg);
  }
}

/* Coin effects */
.coin {
  position: absolute;
  width: 16px;
  height: 16px;
  background: radial-gradient(circle, #ffd700 30%, #ffed4e 70%);
  border: 2px solid #000;
  border-radius: 50%;
  opacity: 0;
  pointer-events: none;
  z-index: 5;
}

.coin1 {
  left: 40%;
  top: 50%;
}
.coin2 {
  left: 60%;
  top: 50%;
}
.coin3 {
  left: 50%;
  top: 40%;
}

.button:active ~ .coin1 {
  animation: collect-coin 1s ease-out;
}

.button:active ~ .coin2 {
  animation: collect-coin 1s ease-out 0.1s;
}

.button:active ~ .coin3 {
  animation: collect-coin 1s ease-out 0.2s;
}

@keyframes collect-coin {
  0% {
    opacity: 1;
    transform: translateY(0) scale(1) rotate(0deg);
  }
  100% {
    opacity: 0;
    transform: translateY(-100px) scale(0.3) rotate(720deg);
  }
}

/* Sound wave effect */
.sound-wave {
  position: absolute;
  width: 200px;
  height: 200px;
  border: 3px solid #00ff00;
  border-radius: 50%;
  opacity: 0;
  transform: scale(0);
  pointer-events: none;
  left: 50%;
  top: 50%;
  margin-left: -100px;
  margin-top: -100px;
}

.button:active ~ .sound-wave {
  animation: sound-wave 0.6s ease-out;
}

@keyframes sound-wave {
  0% {
    opacity: 0.8;
    transform: scale(0);
    border-color: #00ff00;
  }
  50% {
    border-color: #ffff00;
  }
  100% {
    opacity: 0;
    transform: scale(2);
    border-color: #ff0080;
  }
}

/* Achievement popup */
.achievement {
  position: absolute;
  top: 20px;
  right: -300px;
  background: linear-gradient(145deg, #4caf50, #66bb6a);
  color: #fff;
  padding: 12px 16px;
  border: 3px solid #000;
  font-size: 10px;
  text-shadow: 1px 1px 0 #000;
  transition: right 0.5s ease;
  z-index: 200;
  box-shadow: 4px 4px 0 #222;
}

.achievement::before {
  content: "🏆 ";
  font-size: 12px;
}

#click1:checked ~ .achievement-1 {
  right: 20px;
}

</style>
<div class="body">
  <input id="click1" class="input" type="checkbox" />

  <div class="game-container">
    <label class="button" for="click1">Power Up!</label>

    <div class="sound-wave"></div>
    <div class="coin coin1"></div>
    <div class="coin coin2"></div>
    <div class="coin coin3"></div>
  </div>

  <div class="achievement achievement-1">First Power!</div>
</div>
