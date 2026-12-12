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
Component by Danishrehman786: https://uiverse.io/Danishrehman786/terrible-bullfrog-54
*/

.card {
  width: 370px;
  border-radius: 20px;
  position: relative;
  padding: 2rem 2rem;
  background: rgba(40, 40, 40, 0.4);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow:
    0 10px 30px rgba(0, 0, 0, 0.6),
    inset 0 1px 1px rgba(255, 255, 255, 0.1);
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.card:hover {
  transform: translateY(-5px);
  box-shadow:
    0 20px 40px rgba(0, 0, 0, 0.8),
    inset 0 1px 1px rgba(255, 255, 255, 0.1);
}

.card:hover .glow {
  animation: rotateGlow 12s linear infinite;
}

.glow {
  position: absolute;
  inset: -25%;
  pointer-events: none;
  filter: blur(40px) contrast(150%) saturate(150%);
  opacity: 1;
  transform-origin: center center;
}

.glow .g1 {
  position: absolute;
  left: -20%;
  top: 30%;
  width: 60%;
  height: 80%;
  background: radial-gradient(
    closest-side,
    rgba(147, 51, 234, 0.9),
    rgba(126, 34, 206, 0.5) 40%,
    transparent 70%
  );
  z-index: 1;
}

.glow .g2 {
  position: absolute;
  top: -30%;
  left: 20%;
  width: 50%;
  height: 60%;
  background: radial-gradient(
    closest-side,
    rgba(249, 115, 22, 0.9),
    rgba(234, 88, 12, 0.5) 40%,
    transparent 70%
  );
  z-index: 2;
}

.glow .g3 {
  position: absolute;
  right: -15%;
  top: 20%;
  width: 40%;
  height: 100%;
  background: radial-gradient(
    closest-side,
    rgba(168, 85, 247, 0.8),
    rgba(139, 92, 246, 0.5) 35%,
    transparent 70%
  );
  z-index: 1;
}

.glow .g4 {
  position: absolute;
  right: -10%;
  bottom: -15%;
  width: 50%;
  height: 50%;
  background: radial-gradient(
    closest-side,
    rgba(56, 189, 248, 1),
    rgba(59, 130, 246, 0.7) 45%,
    transparent 80%
  );
  filter: blur(30px);
  opacity: 1;
  z-index: 1;
}

.glow .g5 {
  position: absolute;
  right: 10%;
  bottom: 20%;
  width: 55%;
  height: 55%;
  background: radial-gradient(
    closest-side,
    rgba(236, 72, 153, 0.9),
    rgba(219, 39, 119, 0.5) 45%,
    transparent 80%
  );
  filter: blur(35px);
  opacity: 1;
  z-index: 3;
}

@keyframes rotateGlow {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.title {
  font-size: 0.9rem;
  font-weight: 900;
  letter-spacing: 0.7px;
  margin-bottom: 8px;
  background: linear-gradient(90deg, #a0d4ff, #ffffff, #ffa07a, #f5c4ff);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 0 2px rgba(255, 255, 255, 0.7);
  text-align: left;
  animation: gradientShift 5s linear infinite;
}
@keyframes gradientShift {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.subtitle {
  color: #cccccc;
  font-size: 0.8rem;
  margin-bottom: 1.6rem;
  line-height: 3.5;
  text-align: left;
}

.input-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(145deg, #202020, #1d1d1d);
  border-radius: 12px;
  padding: 0.75rem;
  height: 40px;
  width: 300px;
  border-top: 1px solid rgba(255, 255, 255, 0.09);
  border-left: 2px solid rgba(0, 0, 0, 0.6);
  border-right: 2px solid rgba(0, 0, 0, 0.6);
  border-bottom: 2px solid rgba(0, 0, 0, 0.7);
  box-shadow:
    inset 1px 1px 2px rgba(255, 255, 255, 0.05),
    0 2px 6px rgba(0, 0, 0, 0.3);
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  position: relative;
  overflow: hidden;
  cursor: pointer;
}

.input-box::before {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.1),
    transparent
  );
  transition: left 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.input-box:hover::before {
  left: 100%;
}

.input-box:hover {
  background: linear-gradient(145deg, #222, #1a1a1a);
  transform: translateY(-2px);
  box-shadow:
    inset 1px 1px 2px rgba(255, 255, 255, 0.15),
    0 4px 8px rgba(0, 0, 0, 0.6);
}

.input-label {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  color: #ddd;
  font-size: 0.4rem;
  font-weight: 300;
  letter-spacing: 0.5px;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
}

.input-box:hover .input-label {
  color: #ffffff;
  text-shadow: 0 0 8px rgba(255, 255, 255, 0.5);
}

.label-star {
  width: 20px;
  height: 20px;
  display: grid;
  place-items: center;
  font-size: 16px;
  line-height: 1;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  animation: starRotate 4s linear infinite;
  flex-shrink: 0;
}

.input-box:hover .label-star {
  animation-duration: 1s;
  transform: scale(1.2);
}

@keyframes starRotate {
  0% {
    transform: rotate(0deg) scale(1);
  }
  50% {
    transform: rotate(180deg) scale(1.1);
  }
  100% {
    transform: rotate(360deg) scale(1);
  }
}

.label-star::before {
  content: "✻";
  color: #999;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.input-box:hover .label-star::before {
  color: #fff;
  text-shadow: 0 0 12px rgba(255, 255, 255, 0.8);
}

.request-text {
  font-size: 0.7rem;
  flex: 1;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  animation: wave 1s ease-in-out infinite;
  animation-delay: calc(var(--i) * 0.05s);
}

@keyframes wave {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-3px);
  }
}

.counter-container {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.number-display {
  width: 2.3rem;
  height: 1.6rem;
  display: inline-grid;
  place-items: center;
  font-weight: 700;
  color: #111;
  background: linear-gradient(180deg, #ffffff, #f0f0f0);
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 6px;
  font-size: 0.9rem;
  user-select: none;
  text-align: center;
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.2),
    inset 0 1px 1px rgba(255, 255, 255, 0.8);
}

.counter-wrapper {
  background: #3c3c3c;
  border-radius: 8px;
  padding: 0.2rem;
  display: flex;
  align-items: center;
  border-top: 1px solid rgba(0, 0, 0, 0.8);
}

.counter {
  display: inline-flex;
  align-items: center;
  gap: 0;
}

.counter-input {
  display: none;
}

.counter-label {
  all: unset;
  width: 2.3rem;
  height: 1.3rem;
  display: inline-grid;
  place-items: center;
  font-size: 0.9rem;
  line-height: 1;
  color: #ddd;
  cursor: pointer;
  user-select: none;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  background: transparent;
  font-weight: 700;
}

.minus-label {
  border-radius: 5px 0 0 5px;
  border-right: 1px solid rgba(255, 255, 255, 0.2);
}

.plus-label {
  border-radius: 0 5px 5px 0;
  border-left: 1px solid rgba(255, 255, 255, 0.2);
}

.counter-label:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  transform: translateY(-1px);
}

.counter-label:active {
  animation: buttonPress 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

@keyframes buttonPress {
  0% {
    transform: scale(1);
    background: transparent;
  }
  50% {
    transform: scale(0.85);
    background: rgba(255, 255, 255, 0.2);
  }
  100% {
    transform: scale(1);
    background: transparent;
  }
}

.counter-state-1:checked ~ .input-box .number-display::before {
  content: "1" !important;
}

.counter-state-2:checked ~ .input-box .number-display::before {
  content: "2" !important;
}

.number-display::before {
  content: "1";
}

.counter-state-2:checked ~ .input-box .number-display,
.counter-state-1:checked ~ .input-box .number-display {
  animation: numberBounce 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

@keyframes numberBounce {
  0% {
    transform: scale(1);
    background: linear-gradient(180deg, #ffffff, #f0f0f0);
  }
  25% {
    transform: scale(1.3);
    background: linear-gradient(180deg, #f8f8f8, #e8e8e8);
  }
  50% {
    transform: scale(0.9);
    background: linear-gradient(180deg, #ffffff, #f5f5f5);
  }
  75% {
    transform: scale(1.1);
    background: linear-gradient(180deg, #f8f8f8, #e8e8e8);
  }
  100% {
    transform: scale(1);
    background: linear-gradient(180deg, #ffffff, #f0f0f0);
  }
}

.counter-state-1:checked ~ .input-box .minus-label {
  pointer-events: none;
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
}

.counter-state-2:checked ~ .input-box .plus-label {
  pointer-events: none;
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
}

.success-toggle:checked ~ .success-box {
  display: flex;
}

.counter-state-1:checked
  ~ .success-toggle:checked
  ~ .success-box
  .success-text::before {
  content: "1 Request Added Successfully!";
}

.counter-state-2:checked
  ~ .success-toggle:checked
  ~ .success-box
  .success-text::before {
  content: "2 Requests Added Successfully!";
}

.success-box {
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(10, 10, 10, 0.85);
  border-radius: 14px;
  padding: 1rem 1rem;
  width: 300px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow:
    0 10px 30px rgba(0, 0, 0, 0.7),
    inset 0 2px 6px rgba(255, 255, 255, 0.05);
  text-align: center;
  margin-top: 0.5rem;
  backdrop-filter: blur(10px);
  position: relative;
  overflow: hidden;
}

.svg-container {
  position: relative;
  display: inline-block;
  margin-bottom: 1rem;
}

.magic-glow {
  position: absolute;
  bottom: -15px;
  left: 50%;
  transform: translateX(-50%);
  width: 80px;
  height: 30px;
  background: radial-gradient(
    ellipse at center,
    rgba(147, 51, 234, 0.6),
    rgba(147, 51, 234, 0.4) 20%,
    rgba(147, 51, 234, 0.2) 40%,
    transparent 70%
  );
  filter: blur(12px);
  animation: magicPulse 3s ease-in-out infinite;
  z-index: 1;
}

@keyframes magicPulse {
  0%,
  100% {
    opacity: 0.7;
    transform: translateX(-50%) scale(1);
  }
  50% {
    opacity: 1;
    transform: translateX(-50%) scale(1.2);
  }
}

.magic-glow::before {
  content: "";
  position: absolute;
  bottom: -5px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 20px;
  background: radial-gradient(
    ellipse at center,
    rgba(59, 130, 246, 0.5),
    rgba(59, 130, 246, 0.3) 30%,
    transparent 70%
  );
  filter: blur(8px);
  animation: olorShift 4s ease-in-out infinite;
}

.magic-glw::after {
  content: "";
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 70px;
  height: 25px;
  background: radial-gradient(
    ellipse at center,
    rgba(249, 115, 22, 0.4),
    rgba(249, 115, 22, 0.2) 25%,
    transparent 70%
  );
  filter: blur(10px);
  animation: colorShiftReverse 5s ease-in-out infinite;
}

@keyframes colorShift {
  0%,
  100% {
    opacity: 0.4;
    transform: translateX(-50%) scale(0.8);
  }
  50% {
    opacity: 0.8;
    transform: translateX(-50%) scale(1.1);
  }
}

@keyframes colorShiftReverse {
  0%,
  100% {
    opacity: 0.3;
    transform: translateX(-50%) scale(1.1);
  }
  50% {
    opacity: 0.6;
    transform: translateX(-50%) scale(0.9);
  }
}

.bucket-svg {
  width: 60px;
  height: 60px;
  position: relative;
  z-index: 2;
  filter: drop-shadow(0 0 8px rgba(232, 182, 127, 0.3));
  animation: bounce 2s ease infinite;
}

@keyframes bounce {
  0%,
  20%,
  50%,
  80%,
  100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-8px);
  }
  60% {
    transform: translateY(-4px);
  }
}

.success-text {
  color: #dcdce0;
  font-size: 0.9rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  position: relative;
  z-index: 2;
}

.success-subtext {
  color: rgba(225, 225, 230, 0.7);
  font-size: 0.6rem;
  line-height: 1.4;
  position: relative;
  z-index: 2;
}

@media (max-width: 768px) {
  .title {
    font-size: 0.8rem;
  }

  .subtitle {
    font-size: 0.7rem;
    line-height: 1.6;
    gap: 2.5px;
  }

  .input-box {
    width: 250px;
    height: 32px;
  }

  .input-label {
    font-size: 0.45rem;
    gap: 0.8rem;
  }

  .number-display {
    width: 1.4rem;
    height: 1rem;
    font-size: 0.65rem;
  }

  .counter-label {
    width: 1.9rem;
    height: 0.9rem;
    font-size: 0.5rem;
  }

  .success-box {
    width: 250px;
    padding: 0.5rem;
    margin-top: 0.3rem;
  }

  .success-text {
    font-size: 0.8rem;
  }

  .success-subtext {
    font-size: 0.6rem;
  }

  .request-text {
    font-size: 0.49rem;
    padding-right: 0.8rem;
  }
}

@media (max-width: 480px) {
  .success-text {
    font-size: 0.75rem;
  }

  .success-subtext {
    font-size: 0.5rem;
  }

  .input-label {
    gap: 0.6rem;
  }

  .request-text {
    font-size: 0.49rem;
    padding-right: 0.6rem;
  }
}

</style>
<div class="card">
  <div class="glow" aria-hidden="true">
    <div class="g1"></div>
    <div class="g2"></div>
    <div class="g3"></div>
    <div class="g4"></div>
  </div>

  <div>
    <div class="title">ADD ADDITIONAL REQUESTS</div>
    <div class="subtitle">Add up to 2 additional requests to your plan.</div>

    <input
      type="radio"
      name="counter"
      id="counter-state-1"
      class="counter-input counter-state-1"
      checked=""
    />
    <input
      type="radio"
      name="counter"
      id="counter-state-2"
      class="counter-input counter-state-2"
    />
    <input
      type="checkbox"
      id="success-toggle"
      class="counter-input success-toggle"
    />

    <div class="input-box">
      <label for="success-toggle" class="input-label">
        <span class="label-star"></span>
        <span class="request-text">ADD REQUEST</span>
      </label>
      <div class="counter-container">
        <div class="number-display"></div>
        <div class="counter-wrapper">
          <div class="counter">
            <label for="counter-state-1" class="counter-label minus-label"
              >−</label
            >
            <label for="counter-state-2" class="counter-label plus-label"
              >+</label
            >
          </div>
        </div>
      </div>
    </div>

    <div class="success-box">
      <div class="svg-container">
        <div class="magic-glow"></div>
        <svg class="bucket-svg" viewBox="0 0 256 256">
          <path
            fill="#E8B67F"
            d="M241.1 21.8L230 40.1l-45.4 18.9-2.5 1.1-40 37.3c-.8.8-1.3 1.9-1.4 2.5 0 .2-.2.1-.4.1-.2 0-.5.1-.5-.1 0-.8-.1-1.7-1.4-2.5L119.6 84.4 105 74.9 63.9 64.4 29.5 55.6 7.7 21.7l.3-.4.1-.1 81.8-21.3c.1 0 .1 0 .2.1l27.9 41.8.6.8c.6.9.7 1.4.7 1.8h.5c0-.1 0-.1 0-.2 0-.1 0-.2 0-.3 0 0 0-.1.1-.1 0-.1.1-.1.1-.2 0-.1.1-.1.1-.2 0-.1.1-.1.1-.2 0-.1.1-.1.1-.2 0-.1.1-.1.1-.2.1-.1.1-.2.2-.3.1-.2.2-.4.3-.6.1-.1.1-.1.2-.2.1-.2.2-.4.3-.6.1-.1.1-.1.2-.2.1-.2.2-.4.3-.6.1-.1.1-.1.2-.2l25.1-36.6c.1-.1.1-.1.2-.1l95-16.3.2.5z"
          ></path>
          <path
            fill="#BF9064"
            d="M140.2 191.8L44.3 156.1c-.5-.2-.6-.7-.6-1.3-.1-.6-4.1-82.3-4.1-82.3 0-.2.3-.3.3-.4-.1-.3-.7-1.5-.9-1.6L0 48.8l.3-.7 105 26.8 34.6 22.4c1.3.8 1.4 1.7 1.4 2.5 0 .2.3.1.4.1.2 0 .4.1.4-.1.1-.6.6-1.7 1.4-2.5l40-37.3 72.4-30.7.4.6-38.6 34.3c-.8.8-1.1 1.7-1 2.1l-4 80.1c-.1.5-.3.7-.8 1L141 191.7c-.2.1-.4.2-.6.2-.2 0-.2-.1-.2-.1z"
          ></path>
        </svg>
      </div>
      <div class="success-text"></div>
      <div class="success-subtext">
        Your additional request has been added to your plan
      </div>
    </div>
  </div>
</div>
