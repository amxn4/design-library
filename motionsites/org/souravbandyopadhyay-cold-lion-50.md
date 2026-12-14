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
Component by SouravBandyopadhyay: https://uiverse.io/SouravBandyopadhyay/cold-lion-50
*/

.glowing-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.75rem 1.5rem;
  border-radius: 9999px;
  background: linear-gradient(90deg, #ffffff33, #ffffff1a);
  border: 1px solid #ffffff1a;
  box-shadow: 0 4px 15px rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(5px);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  font-family: Arial, sans-serif;
  font-size: 1rem;
  font-weight: 300;
  color: #fff;
  text-shadow:
    0 0 5px #ffd700,
    0 0 10px #ffd700;
}

.lightbulb-icon {
  margin-right: 0.5rem;
  font-size: 1.2em;
  animation: pulse 1.5s infinite alternate;
}

.button-text {
  position: relative;
  z-index: 2;
}

.glowing-button::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 20%;
  width: 30%;
  height: 60%;
  background: radial-gradient(
    circle,
    #ffd700 0%,
    #ffec80 70%,
    transparent 100%
  );
  filter: blur(10px);
  opacity: 0.8;
  transform: translateY(-50%);
  animation: glow 2s infinite alternate;
  z-index: 1;
}

.glowing-button:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(255, 215, 0, 0.3);
  background: linear-gradient(90deg, #ffffff4d, #ffffff2d);
}

.glowing-button:active {
  transform: scale(0.95);
}

@keyframes glow {
  0% {
    opacity: 0.6;
    transform: translateY(-50%) scale(0.9);
  }
  100% {
    opacity: 0.9;
    transform: translateY(-50%) scale(1.1);
  }
}

@keyframes pulse {
  0% {
    transform: scale(1);
    text-shadow:
      0 0 5px #ffd700,
      0 0 10px #ffd700;
  }
  100% {
    transform: scale(1.1);
    text-shadow:
      0 0 10px #ffd700,
      0 0 20px #ffd700;
  }
}

</style>
<button class="glowing-button">
  <span class="lightbulb-icon">💡</span>
  <span class="button-text">Get Started</span>
</button>
