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
Component by Pankaj-Meharchandani: https://uiverse.io/Pankaj-Meharchandani/fresh-lion-92
*/

/* Background Container */
.button-container {
  display: flex;
  align-items: center;
  gap: 0;
  background: #0d0d0d;
  padding: 12px;
  border-radius: 40px;
  box-shadow:
    -4px -4px 6px rgba(255, 255, 255, 0.05),
    6px 6px 10px rgba(0, 0, 0, 0.6),
    inset 3px 3px 8px rgba(0, 0, 0, 0.6),
    inset -3px -3px 8px rgba(255, 255, 255, 0.03);
  position: relative;
  width: 220px;
  height: 50px;
  border: 2px solid rgba(0, 0, 0, 0.9);
}

/* Individual Buttons */
.button {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  background: linear-gradient(to bottom, #121212, #0a0a0a);
  border: none;
  position: relative;
}

/* Refresh Button */
.refresh-button {
  width: 50px;
  border-radius: 30px 0 0 30px;
  .refresh-button {
    width: 50px;
    height: 50px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 30px 0 0 30px;
    position: relative;
    background: linear-gradient(to bottom, #121212, #0a0a0a);
    box-shadow:
      inset 0 0 8px rgba(255, 255, 255, 0.05),
      3px 3px 8px rgba(0, 0, 0, 0.6),
      -3px -3px 8px rgba(255, 255, 255, 0.03);
  }

  /* Refresh Icon */
  .refresh-icon {
    width: 24px;
    height: 24px;
    transition: transform 0.3s ease-in-out;
  }

  /* Button Press Effect */
  .refresh-button:active {
    transform: translateY(2px);
    box-shadow: inset 0 0 8px rgba(255, 255, 255, 0.1);
  }
}

/* Play Button */
.play-button {
  width: 100px;
  background: linear-gradient(to bottom, #000, #0a0a0a);
  box-shadow: inset 0 0 10px rgba(0, 98, 255, 0.3);
  clip-path: polygon(0% 0%, 100% 0%, 90% 100%, 10% 100%);
}

/* Play Button Text */
.play-label {
  font-size: 14px;
  color: #00a2ff;
  text-shadow: 0 0 12px rgba(0, 98, 255, 0.8);
  animation: flicker 2.5s infinite;
}

/* REC Button */
.rec-button {
  width: 60px;
  border-radius: 0 30px 30px 0;
  flex-direction: column;
  gap: 4px;
}

/* REC Label */
.rec-label {
  font-size: 10px;
  color: #666;
  letter-spacing: 1px;
}

/* REC Indicator Light */
.indicator {
  width: 8px;
  height: 8px;
  background: #ff5500;
  border-radius: 50%;
  opacity: 0.8;
  box-shadow: 0 0 8px rgba(255, 85, 0, 0.8);
  animation: pulse 1.8s infinite;
}

/* Button Press Effect */
.button:active {
  transform: translateY(2px);
  box-shadow: inset 0 0 10px rgba(0, 98, 255, 0.5);
}

/* Flicker Animation */
@keyframes flicker {
  0%,
  100% {
    opacity: 0.9;
    text-shadow: 0 0 10px rgba(0, 98, 255, 0.9);
  }
  50% {
    opacity: 1;
    text-shadow: 0 0 16px rgba(0, 98, 255, 1);
  }
}

/* Pulse Animation */
@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 0.8;
  }
  50% {
    transform: scale(1.3);
    opacity: 1;
  }
}

</style>
<div class="button-container">
  <div class="button refresh-button">
    <svg fill="none" viewBox="0 0 32 32" class="refresh-icon">
      <path
        stroke-linecap="square"
        stroke-width="2.5"
        stroke="#666"
        d="M16 6.919V2m-8.485 8.485L16 2"
      ></path>
      <path
        stroke-linecap="square"
        stroke-width="2.5"
        stroke="#666"
        d="M16 25.081V30m8.485-8.485L16 30"
      ></path>
      <path
        stroke-linecap="square"
        stroke-width="2.5"
        stroke="#666"
        d="M6.919 16H2m8.485 8.485L2 16"
      ></path>
      <path
        stroke-linecap="square"
        stroke-width="2.5"
        stroke="#666"
        d="M25.081 16H30m-8.485-8.485L30 16"
      ></path>
    </svg>
  </div>

  <div class="button play-button">
    <span class="play-label">PLAY</span>
  </div>

  <div class="button rec-button">
    <span class="rec-label">REC</span>
    <div class="indicator"></div>
  </div>
</div>
