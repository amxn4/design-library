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
Component by danish_5376: https://uiverse.io/danish_5376/itchy-baboon-17
*/

.space-core {
  position: relative;
  padding: 2.6rem 3.2rem;
  border-radius: 22px;
  background: radial-gradient(circle at top, #1e2a3a, #080b12 70%);
  color: #e8f7ff;
  font-family: system-ui, sans-serif;
  overflow: hidden;
  display: inline-block;
  box-shadow:
    0 0 80px rgba(0, 180, 255, 0.22),
    inset 0 0 40px rgba(255, 255, 255, 0.03);
}

/* ambient glow */
.cosmic-glow {
  position: absolute;
  inset: -40%;
  background: radial-gradient(
    circle,
    rgba(0, 200, 255, 0.45),
    rgba(0, 120, 255, 0.15),
    transparent 65%
  );
  filter: blur(40px);
  animation: breathe 7s ease-in-out infinite;
}

.flow-line {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    transparent,
    rgba(0, 255, 255, 0.18),
    transparent
  );
  animation: drift 5.5s linear infinite;
}

.error-num {
  position: relative;
  font-size: 3.4rem;
  font-weight: 900;
  letter-spacing: 0.25rem;
  text-shadow: 0 0 20px rgba(0, 220, 255, 0.9);
}

.error-num::after {
  content: attr(data-text);
  position: absolute;
  inset: 0;
  color: #8ff6ff;
  opacity: 0.25;
  filter: blur(10px);
}

.error-label {
  margin-top: 0.35rem;
  font-size: 0.78rem;
  letter-spacing: 0.3rem;
  text-transform: uppercase;
  color: #9adfff;
}

.error-desc {
  margin-top: 0.9rem;
  font-size: 0.82rem;
  opacity: 0.78;
  max-inline-size: 34ch;
  line-height: 1.5;
}

.home-btn {
  display: inline-flex;
  margin-top: 1.4rem;
  padding: 0.6rem 1.4rem;
  border-radius: 999px;
  text-decoration: none;
  font-size: 0.78rem;
  color: #00131b;
  background: linear-gradient(135deg, #00eaff, #6aa8ff);
  box-shadow: 0 0 25px rgba(0, 234, 255, 0.6);
  transition:
    transform 0.35s ease,
    box-shadow 0.35s ease,
    filter 0.35s ease;
}

.home-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 0 45px rgba(0, 234, 255, 0.9);
  filter: brightness(1.1);
}

.particle-field i {
  position: absolute;
  background: white;
  border-radius: 50%;
  opacity: 0.6;
  animation: float 4s ease-in-out infinite alternate;
}

.particle-field i:nth-child(1) {
  inset: 18% 70% auto auto;
  padding: 1.5px;
}
.particle-field i:nth-child(2) {
  inset: 35% auto auto 22%;
  padding: 1px;
}
.particle-field i:nth-child(3) {
  inset: auto 30% 25% auto;
  padding: 2px;
}
.particle-field i:nth-child(4) {
  inset: auto auto 35% 40%;
  padding: 1.2px;
}
.particle-field i:nth-child(5) {
  inset: 12% auto auto 45%;
  padding: 1px;
}

@keyframes breathe {
  0%,
  100% {
    opacity: 0.45;
  }
  50% {
    opacity: 0.75;
  }
}

@keyframes drift {
  0% {
    transform: translateY(-120%);
  }
  100% {
    transform: translateY(120%);
  }
}

@keyframes float {
  from {
    opacity: 0.3;
    transform: translateY(0);
  }
  to {
    opacity: 0.85;
    transform: translateY(-6px);
  }
}

</style>
<div class="space-core">
  <div class="cosmic-glow"></div>
  <div class="flow-line"></div>

  <div class="error-num" data-text="404">404</div>
  <div class="error-label">Lost in Space</div>

  <div class="error-desc">This signal no longer exists in our universe.</div>

  <a href="/" class="home-btn">Return Home</a>

  <div class="particle-field"><i></i><i></i><i></i><i></i><i></i></div>
</div>
