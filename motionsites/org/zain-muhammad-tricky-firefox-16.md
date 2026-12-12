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
Component by Zain-Muhammad: https://uiverse.io/Zain-Muhammad/tricky-firefox-16
*/

/* === Card Container === */
.glass-card {
  width: 380px;
  padding: 28px;
  border-radius: 30px;
  display: flex;
  flex-direction: column;
  row-gap: 20px;
  background: rgba(255, 255, 255, 0.21);
  backdrop-filter: blur(13px);
  -webkit-backdrop-filter: blur(13px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.5),
    inset 0 -1px 0 rgba(255, 255, 255, 0.1),
    inset 0 0 32px 16px rgba(255, 255, 255, 1.6);
  position: relative;
  overflow: hidden;
  transition: all 0.4s ease;
}

.glass-card::before {
  content: "";
  position: absolute;
  inset: -50%;
  background: linear-gradient(120deg, #ff6a00, #ff007a, #0077ff, #00ffcc);
  filter: blur(80px);
  opacity: 0.4;
  animation: gradientMove 8s linear infinite;
  z-index: 0;
}
@keyframes gradientMove {
  0% {
    transform: rotate(0deg);
  }
  50% {
    transform: rotate(180deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
.glass-card::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 1px;
  height: 100%;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.8),
    transparent,
    rgba(255, 255, 255, 0.3)
  );
}
.glass-card:hover {
  transform: scale(1.06);
}

.glass-card * {
  position: relative;
  z-index: 1;
}
.heading-title-wrapper {
  display: flex;
  flex-direction: column;
  row-gap: 8px;
}
.card-heading {
  font-size: 18px;
  font-weight: 600;
}
.card-title {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

/* === Request Box === */
.request-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(25, 25, 25, 0.85);
  border-radius: 16px;
  padding: 10px 14px;
  box-shadow:
    inset 0 1px 2px rgba(255, 255, 255, 0.05),
    0 3px 8px rgba(0, 0, 0, 0.5);
  transition: all 0.3s ease;
  color: #ffffff;
  font-size: 18px;
  margin-top: 16px;
}
.request-wrapper {
  display: flex;
  align-items: center;
  column-gap: 8px;
}
.request-box:hover {
  background: rgba(35, 35, 35, 0.9);
  transform: translateY(-2px);
  box-shadow: 0 0 16px rgba(0, 120, 255, 0.25);
}
.icon {
  margin-right: 8px;
  display: flex;
}
.label {
  flex: 1;
  font-size: 13px;
  opacity: 0.85;
  letter-spacing: 0.4px;
}

/* === Counter === */
.counter {
  display: flex;
  align-items: center;
  gap: 12px;
}
.counter input {
  display: none;
}

/* Number display with animation */
.display {
  position: relative;
  width: 32px;
  text-align: center;
  font-weight: 600;
  font-size: 15px;
  color: #fff;
  height: 22px;
  overflow: hidden;
}

.num {
  position: absolute;
  inset: 0;
  opacity: 0;
  transform: translateY(10px);
  transition: all 0.4s ease;
  background: #ffffff;
  color: #000000;
  border-radius: 6px;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Fade/slide number in */
#count0:checked ~ .display .num0 {
  opacity: 1;
  transform: translateY(0);
}
#count1:checked ~ .display .num1 {
  opacity: 1;
  transform: translateY(0);
}
/* === Buttons === */
.buttons {
  display: flex;
  gap: 0px;
}
.buttons label {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 35px;
  height: 20px;
  color: #fff;
  font-size: 18px;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.06);
  transition: all 0.25s ease;
  box-shadow: inset 1px 0px 1px rgba(255, 255, 255, 0.1);
}
.buttons label:hover,
.plan-buttons:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: scale(1.07);
}
.buttons label:active,
.plan-buttons:active {
  transform: scale(0.9);
  background: rgba(255, 255, 255, 0.25);
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
}
.plan-buttons {
  display: flex;
  justify-content: center;
  align-items: cente;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.11);
  transition: all 0.25s ease;
  box-shadow: inset 1px 0px 1px rgba(255, 255, 255, 0.1);
  padding: 8px 16px;
  border-radius: 8px;
  width: max-content;
  align-items: self-start;
  margin-left: auto;
}
.minus {
  border-radius: 6px 0px 0px 6px;
}
.plus {
  border-radius: 0px 6px 6px 0px;
}

</style>
<div class="glass-card">
  <div class="heading-title-wrapper">
    <div class="card-heading">ADD ADDITIONAL REQUESTS</div>
    <div class="card-title">Add up to 2 additional requests to your plan.</div>
  </div>
  <div class="request-box">
    <div class="request-wrapper">
      *
      <span class="label">ADD REQUEST</span>
    </div>
    <div class="counter">
      <input type="radio" name="count" id="count0" checked="" />
      <input type="radio" name="count" id="count1" />

      <div class="display">
        <span class="num num0">1</span>
        <span class="num num1">2</span>
      </div>

      <div class="buttons">
        <label for="count0" class="minus">−</label>
        <label for="count1" class="plus">+</label>
      </div>
    </div>
  </div>
  <div class="plan-buttons">Purchase Plan</div>
</div>
