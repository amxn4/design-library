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
Component by duck_5906: https://uiverse.io/duck_5906/quick-octopus-84
*/

/* Terminal Input Styling */
.terminal-input-container {
  max-width: 500px;
  margin: 2rem;
  font-family: "Courier New", monospace;
}

.input-wrapper {
  position: relative;
  background: #001122;
  border-radius: 4px;
  padding: 4px;
  box-shadow: 0 0 30px rgba(0, 100, 255, 0.2);
  overflow: hidden;
}

.terminal-input {
  width: 100%;
  padding: 15px 30px;
  background: rgba(0, 20, 40, 0.8);
  border: 1px solid #0044ff;
  color: #00ffff;
  font-size: 1.2em;
  letter-spacing: 2px;
  outline: none;
  position: relative;
  z-index: 2;
  text-shadow: 0 0 10px rgba(0, 255, 255, 0.3);
  background: linear-gradient(
    90deg,
    rgba(0, 68, 255, 0.2) 0%,
    rgba(0, 20, 40, 0.8) 10%,
    rgba(0, 20, 40, 0.8) 90%,
    rgba(0, 68, 255, 0.2) 100%
  );
  background-size: 200% auto;
  animation: energy-flow 3s linear infinite;
}

@keyframes energy-flow {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -100% 0;
  }
}

.terminal-input::placeholder {
  color: #0066ff;
  letter-spacing: 3px;
}

.terminal-input:focus {
  box-shadow: 0 0 15px rgba(0, 68, 255, 0.5);
  border-color: #00ffff;
}

.terminal-line {
  position: absolute;
  left: 30px;
  top: 50%;
  transform: translateY(-50%);
  width: 2px;
  height: 70%;
  background: linear-gradient(to bottom, transparent, #00ff88, transparent);
  animation: typing 1s infinite;
  opacity: 0.8;
}

@keyframes typing {
  0% {
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}

.circuit-lines .horizontal {
  background: linear-gradient(90deg, transparent, #00ffff, transparent);
  height: 1px;
  opacity: 0.5;
  animation: line-glow 2s infinite;
}

@keyframes line-glow {
  0%,
  100% {
    opacity: 0.2;
  }
  50% {
    opacity: 1;
  }
}

.terminal-label {
  color: #00ffff;
  text-shadow: 0 0 15px rgba(0, 255, 255, 0.3);
  font-size: 1.1em;
  letter-spacing: 4px;
}

/* Blinking cursor effect */
.terminal-input:focus::after {
  content: "|";
  position: absolute;
  right: 10px;
  color: #00ff88;
  animation: blink 1s step-end infinite;
}

@keyframes blink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0;
  }
}

/* Circuit connection dots */
.input-wrapper::before {
  content: "";
  position: absolute;
  width: 8px;
  height: 8px;
  background: radial-gradient(#00ffff, #001122);
  border-radius: 50%;
  top: -4px;
  left: -4px;
  box-shadow: 0 0 10px #00ffff;
}

</style>
<div class="terminal-input-container">
  <div class="circuit-header"></div>
  <div class="input-wrapper">
    <input type="text" class="terminal-input" placeholder="> _" />
    <div class="circuit-lines">
      <div class="line horizontal top"></div>
      <div class="line horizontal bottom"></div>
    </div>
    <div class="terminal-line"></div>
  </div>
</div>
