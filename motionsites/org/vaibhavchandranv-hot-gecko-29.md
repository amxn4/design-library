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
Component by vaibhavchandranv: https://uiverse.io/vaibhavchandranv/hot-gecko-29
*/

/* HUD Component + Grid + Frame remain unchanged */

.ai-hud-component {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100%;
  min-width: 100%;
  background: #050a1a;
  position: relative;
  overflow: hidden;
}

.ai-hud-grid {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: repeating-linear-gradient(
      0deg,
      rgba(0, 255, 255, 0.05) 0px,
      rgba(0, 255, 255, 0.05) 1px,
      transparent 1px,
      transparent 20px
    ),
    repeating-linear-gradient(
      90deg,
      rgba(0, 255, 255, 0.05) 0px,
      rgba(0, 255, 255, 0.05) 1px,
      transparent 1px,
      transparent 20px
    );
  animation: grid-move 2s linear infinite;
  z-index: 0;
}

.ai-hud-frame {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  position: relative;
  padding: 1.5rem;
  width: 24em;
  background: rgba(0, 255, 255, 0.05);
  border: 1px solid rgba(0, 255, 255, 0.2);
  box-shadow: 0 0 30px rgba(0, 255, 255, 0.1);
  backdrop-filter: blur(5px);
  z-index: 2;
  animation: frame-pulse 5s infinite ease-in-out;
}

.ai-hud-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  z-index: 3;
}

.ai-hud-input {
  flex: 1;
  background: transparent;
  border: 1px solid rgba(0, 255, 255, 0.2);
  outline: none;
  color: #00ffff;
  font-family: "Courier NEw", monospace;
  font-size: 1rem;
  letter-spacing: 0.1em;
  padding: 0.5rem 0.75rem;
  caret-color: #00ffff;
  transition:
    border 0.3s,
    box-shadow 0.3s;
}

.ai-hud-input:hover {
  border: 1px solid rgba(0, 255, 255, 0.5);
  box-shadow: 0 0 12px rgba(0, 255, 255, 0.3);
}

.ai-hud-input::placeholder {
  color: rgba(0, 255, 255, 0.4);
}

.ai-hud-btn {
  background: rgba(0, 255, 255, 0.05);
  border: 1px solid rgba(0, 255, 255, 0.4);
  padding: 0.5rem 1rem;
  cursor: pointer;
  margin-left: 0.75rem;
  transition: all 0.4s ease;
  clip-path: polygon(0 0, 100% 0, 85% 100%, 0% 100%);
  box-shadow: 0 0 8px rgba(0, 255, 255, 0.3);
  transform: rotate(-1deg);
}

.ai-hud-btn:hover {
  clip-path: polygon(0 0, 100% 0, 100% 100%, 0% 100%);
  box-shadow:
    0 0 25px rgba(0, 255, 255, 0.8),
    0 0 40px rgba(0, 255, 255, 0.5);
  background: rgba(0, 255, 255, 0.08);
  transform: rotate(-1deg) scale(1.1);
}

.ai-hud-btn:active {
  clip-path: polygon(0 0, 100% 0, 100% 100%, 0% 100%);
  box-shadow:
    0 0 25px rgba(0, 255, 255, 0.8),
    0 0 40px rgba(0, 255, 255, 0.5);
  background: rgba(0, 255, 255, 0.08);
  transform: rotate(-2deg) scale(1);
}

.ai-hud-icon {
  width: 1rem;
  height: 1rem;
  stroke: #00ffff;
}

/* Keep grid-move + frame-pulse since they’re still used */
@keyframes grid-move {
  0% {
    background-position:
      0 0,
      0 0;
  }
  100% {
    background-position:
      40px 40px,
      40px 40px;
  }
}

@keyframes frame-pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.95;
  }
}

</style>
<div class="ai-hud-component">
  <div class="ai-hud-frame">
    <div class="ai-hud-input-wrapper">
      <input
        placeholder="Ask Techno anything..."
        class="ai-hud-input"
        type="text"
      />
      <span class="ai-hud-caret"></span>
      <button class="ai-hud-btn">
        <svg
          stroke-width="2"
          stroke="currentColor"
          fill="none"
          viewBox="0 0 24 24"
          class="ai-hud-icon"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M22 2L11 13"></path>
          <path d="M22 2L15 22L11 13L2 9L22 2Z"></path>
        </svg>
      </button>
    </div>
  </div>
  <div class="ai-hud-grid"></div>
</div>
