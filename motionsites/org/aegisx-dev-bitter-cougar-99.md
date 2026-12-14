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
Component by AegisX-dev: https://uiverse.io/AegisX-dev/bitter-cougar-99
*/

/* Wrapper for extra effects */
.ai-input-wrapper {
  max-width: 700px;
  margin: 40px auto;
  position: relative;
}

/* Container for input and button */
.ai-input-container {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  background: linear-gradient(145deg, #1e1e3a, #2a2a50); /* Subtle gradient */
  border-radius: 30px;
  box-shadow:
    0 8px 25px rgba(0, 0, 0, 0.3),
    inset 0 0 10px rgba(255, 255, 255, 0.05);
}

/* Input field styling */
.ai-input {
  flex: 1;
  padding: 14px 25px;
  background: #252545;
  border: 2px solid transparent;
  border-radius: 25px;
  color: #d1d5db;
  font-size: 16px;
  font-family: "Roboto", sans-serif;
  outline: none;
  transition: all 0.4s ease;
  position: relative;
  z-index: 1;
}

/* Placeholder styling */
.ai-input::placeholder {
  color: #8b8bb5;
  font-style: italic;
  transition: opacity 0.3s ease;
}

.ai-input:focus::placeholder {
  opacity: 0.5;
}

/* Focus effect with pulse animation */
.ai-input:focus {
  border-color: #6366f1;
  background: #2a2a50;
  box-shadow:
    0 0 15px rgba(99, 102, 241, 0.6),
    inset 0 0 5px rgba(99, 102, 241, 0.3);
  animation: pulseGlow 1.5s infinite ease-in-out;
}

/* Pulse animation */
@keyframes pulseGlow {
  0%,
  100% {
    box-shadow: 0 0 15px rgba(99, 102, 241, 0.6);
  }
  50% {
    box-shadow: 0 0 20px rgba(99, 102, 241, 0.8);
  }
}

/* Hover effect */
.ai-input:hover {
  border-color: #818cf8;
}

/* Button styling */
.ai-submit {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 25px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6); /* Vibrant gradient */
  border: none;
  border-radius: 25px;
  color: #ffffff;
  font-size: 16px;
  font-weight: 600;
  font-family: "Roboto", sans-serif;
  cursor: pointer;
  transition: all 0.4s ease;
  position: relative;
  overflow: hidden;
  box-shadow: 0 6px 20px rgba(99, 102, 241, 0.4);
}

/* Button ripple effect */
.ai-submit::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  transition:
    width 0.6s ease,
    height 0.6s ease;
}

.ai-submit:hover::before {
  width: 200px;
  height: 200px;
}

/* Button hover */
.ai-submit:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 30px rgba(99, 102, 241, 0.6);
}

/* Button active */
.ai-submit:active {
  transform: translateY(1px);
  box-shadow: 0 4px 15px rgba(99, 102, 241, 0.3);
}

/* SVG icon styling */
.ai-icon {
  width: 20px;
  height: 20px;
  transition: transform 0.3s ease;
}

.ai-submit:hover .ai-icon {
  transform: translateX(5px); /* Slight arrow movement */
}

/* Responsive design */
@media (max-width: 480px) {
  .ai-input-container {
    flex-direction: column;
    padding: 10px;
  }

  .ai-submit {
    width: 100%;
    justify-content: center;
    margin-top: 12px;
  }
}

</style>
<div class="ai-input-wrapper">
  <div class="ai-input-container">
    <input placeholder="Enter your query..." class="ai-input" type="text" />
    <button class="ai-submit">
      <span>Send</span>
      <svg
        stroke-width="2"
        stroke="currentColor"
        fill="none"
        viewBox="0 0 24 24"
        class="ai-icon"
      >
        <path d="M5 12h14M12 5l7 7-7 7"></path>
      </svg>
    </button>
  </div>
</div>
