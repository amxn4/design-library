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
Component by ChandrakantDewangan: https://uiverse.io/ChandrakantDewangan/purple-chicken-88
*/

.button {
  padding: 20px 60px;
  font-size: 24px;
  font-family: "Orbitron", sans-serif; /* Futuristic font */
  color: #fff;
  background: linear-gradient(135deg, #06b3ff, #001f3f);
  border: 2px solid #00d1ff;
  border-radius: 50px;
  position: relative;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.4s ease;
  box-shadow:
    0 0 20px rgba(6, 179, 255, 0.6),
    0 0 40px rgba(6, 179, 255, 0.4);
}

/* Pulsating animation around the button */
.button:before {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 120%;
  height: 120%;
  background: radial-gradient(circle, rgba(0, 209, 255, 0.3), transparent 70%);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  animation: pulse 2s infinite ease-in-out;
  pointer-events: none;
}

@keyframes pulse {
  0%,
  100% {
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    transform: translate(-50%, -50%) scale(1.2);
  }
}

/* Hover effect */
.button:hover {
  color: #00d1ff;
  background: linear-gradient(135deg, #001f3f, #06b3ff);
  box-shadow:
    0 0 30px rgba(0, 209, 255, 0.8),
    0 0 60px rgba(0, 209, 255, 0.6);
}

/* Click animation */
.button:active {
  animation: startGame 1s forwards;
}

@keyframes startGame {
  0% {
    transform: scale(1);
    border-radius: 50px;
  }
  50% {
    transform: scale(1.2);
    background: linear-gradient(135deg, #ff0066, #ff0000);
    box-shadow:
      0 0 40px rgba(255, 0, 102, 0.8),
      0 0 80px rgba(255, 0, 102, 0.6);
  }
  100% {
    transform: scale(30);
    border-radius: 0;
    background-color: #000000;
    box-shadow: none;
  }
}

</style>
<button class="button">Button</button>
