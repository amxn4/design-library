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
Component by 3HugaDa3: https://uiverse.io/3HugaDa3/wicked-dodo-69
*/

.btn-mastery-container {
  min-height: 700px;
  min-width: 900px;
  background-color: #1a1a1a;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  overflow: hidden;
}

/* Corner ports */
.btn-mastery-container::before,
.btn-mastery-container::after {
  content: "";
  position: absolute;
  width: 24px;
  height: 24px;
  background: radial-gradient(circle at center, #666, #333);
  border-radius: 50%;
  box-shadow:
    inset 0 2px 4px rgba(255, 255, 255, 0.2),
    0 2px 4px rgba(0, 0, 0, 0.3);
}

.btn-mastery-container::before {
  top: 20px;
  left: 20px;
}

.btn-mastery-container::after {
  bottom: 20px;
  right: 20px;
}

.btn-mastery-shipping-button {
  position: relative;
  padding: 16px 32px;
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
  background: linear-gradient(145deg, #ffb700, #ffa200);
  border: none;
  border-radius: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transform-style: preserve-3d;
  transform: perspective(1000px);
  transition: all 0.3s ease;
  box-shadow:
    0 0 20px rgba(255, 183, 0, 0.3),
    0 8px 0 #cc9200,
    0 0 0 1px rgba(255, 183, 0, 0.3);
}

.btn-mastery-button-text {
  transform: translateZ(20px);
}

.btn-mastery-bolt-icon {
  width: 20px;
  height: 20px;
  transform: translateZ(20px);
}

.btn-mastery-glow {
  position: absolute;
  inset: -2px;
  background: linear-gradient(145deg, #ffb700, #ffa200);
  filter: blur(20px);
  opacity: 0;
  transition: opacity 0.3s ease;
  border-radius: 14px;
  z-index: -1;
}

.btn-mastery-circuit-lines {
  position: absolute;
  inset: -100px;
  background:
    linear-gradient(
        90deg,
        transparent 49%,
        rgba(255, 183, 0, 0.1) 50%,
        transparent 51%
      )
      0 0 / 50px 50px,
    linear-gradient(
        0deg,
        transparent 49%,
        rgba(255, 183, 0, 0.1) 50%,
        transparent 51%
      )
      0 0 / 50px 50px;
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: -2;
}

/* Hover Effects */
.btn-mastery-shipping-button:hover {
  transform: perspective(1000px) translateY(-5px) translateZ(10px);
  box-shadow:
    0 0 30px rgba(255, 183, 0, 0.5),
    0 12px 0 #cc9200,
    0 0 0 1px rgba(255, 183, 0, 0.3);
}

.btn-mastery-shipping-button:hover .btn-mastery-glow {
  opacity: 0.7;
}

.btn-mastery-shipping-button:hover .btn-mastery-circuit-lines {
  opacity: 1;
}

/* Active State */
.btn-mastery-shipping-button:active {
  transform: perspective(1000px) translateY(2px) translateZ(5px);
  box-shadow:
    0 0 15px rgba(255, 183, 0, 0.4),
    0 4px 0 #cc9200,
    0 0 0 1px rgba(255, 183, 0, 0.3);
}

/* Circuit Animation */
@keyframes btn-mastery-circuit-glow {
  0% {
    opacity: 0.1;
  }
  50% {
    opacity: 0.3;
  }
  100% {
    opacity: 0.1;
  }
}

.btn-mastery-shipping-button:hover .btn-mastery-circuit-lines {
  animation: btn-mastery-circuit-glow 2s infinite;
}

/* Focus State */
.btn-mastery-shipping-button:focus {
  outline: none;
  box-shadow:
    0 0 30px rgba(255, 183, 0, 0.5),
    0 8px 0 #cc9200,
    0 0 0 3px rgba(255, 183, 0, 0.5);
}

/* Additional 3D effects */
.btn-mastery-shipping-button::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 12px;
  background: linear-gradient(
    145deg,
    rgba(255, 255, 255, 0.4) 0%,
    rgba(255, 255, 255, 0.1) 30%,
    rgba(255, 255, 255, 0) 100%
  );
  transform: translateZ(1px);
}

/* Responsive Design */
@media (max-width: 768px) {
  .btn-mastery-shipping-button {
    padding: 14px 28px;
    font-size: 16px;
  }

  .btn-mastery-bolt-icon {
    width: 18px;
    height: 18px;
  }
}

</style>
<div class="btn-mastery-container">
  <button class="btn-mastery-shipping-button">
    <span class="btn-mastery-button-text">Start Shipping</span>
    <svg
      class="btn-mastery-bolt-icon"
      viewBox="0 0 24 24"
      width="24"
      height="24"
    >
      <path d="M13 10V3L4 14H11V21L20 10H13Z" fill="currentColor"></path>
    </svg>
    <div class="btn-mastery-glow"></div>
    <div class="btn-mastery-circuit-lines"></div>
  </button>
</div>
