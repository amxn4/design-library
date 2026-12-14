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
Component by saritha_7555: https://uiverse.io/saritha_7555/witty-gecko-10
*/

:root {
  --bg: #070708;
  --card: #0f1315;
  --accent1: #00eaff;
  --accent2: #6d5dfc;
  --accent3: rgba(109, 93, 252, 0.16);
}

.listening-text {
  position: absolute;
  bottom: -32px; /* shows below the orb */
  left: 50%;
  transform: translateX(-50%);
  color: var(--accent1); /* matches blue */
  font-size: 20px;
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}

.orb:hover .listening-text {
  opacity: 6;
}

/ .voice-orb-section {
  align-items: center;
  max-width: 1100px;
  margin: 24px auto;
  padding: 36px;
  border-radius: 10px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.02), transparent);
  border: 1px solid rgba(255, 255, 255, 0.03);
  box-shadow:
    0 6px 30px rgba(3, 6, 12, 0.6),
    inset 0 1px 0 rgba(255, 255, 255, 0.02);
}

/* text content */
.content h1 {
  font-size: 28px;
  margin: 0 0 6px 0;
  letter-spacing: -0.02em;
  color: #f5f8fb;
}
.lead {
  margin: 0 0 12px 0;
  color: #cfe8ff;
  font-style: italic;
  opacity: 0.95;
}
.desc {
  margin: 0;
  color: #9fb3c8;
  line-height: 1.5;
  max-width: 56ch;
}

/* orb container */
.orb-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
}

/* orb base */
.orb {
  --size: 220px;
  position: relative;
  width: var(--size);
  height: var(--size);
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: radial-gradient(
      circle at 30% 30%,
      rgba(255, 255, 255, 0.06),
      transparent 25%
    ),
    linear-gradient(135deg, rgba(13, 16, 18, 0.55), rgba(6, 8, 10, 0.7));
  box-shadow:
    0 10px 40px rgba(45, 50, 70, 0.45),
    0 2px 8px rgba(0, 0, 0, 0.6),
    0 0 120px rgba(109, 93, 252, 0.06);
  overflow: visible;
  transition: transform 0.35s cubic-bezier(0.2, 0.9, 0.25, 1);
  cursor: pointer;
}

/* core glow */
.orb-core {
  width: 52%;
  height: 52%;
  border-radius: 50%;
  background: radial-gradient(
      circle at 30% 30%,
      #ffffff 0%,
      rgba(255, 255, 255, 0.85) 6%,
      rgba(0, 0, 0, 0) 12%
    ),
    radial-gradient(
      circle at 70% 70%,
      rgba(109, 93, 252, 0.95),
      rgba(70, 195, 219, 0.95) 40%
    );
  filter: blur(0.2px) saturate(1.2);
  box-shadow:
    0 0 40px rgba(0, 234, 255, 0.18),
    0 0 64px rgba(109, 93, 252, 0.14),
    inset 0 -6px 18px rgba(0, 0, 0, 0.25);
  animation: core-breathe 3.6s ease-in-out infinite;
  position: relative;
  z-index: 6;
}

/* animated shine overlay */
.orb-shine {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  pointer-events: none;
  background: conic-gradient(
    from 90deg at 50% 50%,
    rgba(255, 255, 255, 0.06),
    transparent 20%,
    rgba(255, 255, 255, 0.04) 40%,
    transparent 60%
  );
  mask-image: radial-gradient(
    circle at 30% 30%,
    rgba(0, 0, 0, 1) 0%,
    rgba(0, 0, 0, 0.1) 40%,
    transparent 80%
  );
  animation: slow-rotate 14s linear infinite;
  z-index: 4;
}

/* subtle outer glow ring */
.orb::before {
  content: "";
  position: absolute;
  inset: -18px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(0, 234, 255, 0.08),
    rgba(109, 93, 252, 0.06) 25%,
    transparent 60%
  );
  filter: blur(12px);
  z-index: 1;
}

/* ripples */
.ripple {
  position: absolute;
  border: 1px solid transparent;
  border-radius: 50%;
  z-index: 2;
  pointer-events: none;
}
.r1 {
  width: 120%;
  height: 120%;
  left: -10%;
  top: -10%;
  box-shadow: 0 0 24px rgba(0, 234, 255, 0.06);
  transform: scale(0.86);
  opacity: 0.6;
  animation: ripple-slow 6s infinite ease-in-out;
}
.r2 {
  width: 160%;
  height: 160%;
  left: -30%;
  top: -30%;
  box-shadow: 0 0 40px rgba(109, 93, 252, 0.05);
  transform: scale(0.7);
  opacity: 0.45;
  animation: ripple-slower 8s infinite ease-in-out;
}
.r3 {
  width: 220%;
  height: 220%;
  left: -60%;
  top: -60%;
  box-shadow: 0 0 90px rgba(70, 195, 219, 0.03);
  transform: scale(0.6);
  opacity: 0.25;
  animation: ripple-long 10s infinite ease-in-out;
}

/* hover / active interaction */
.orb:hover {
  transform: translateY(-6px) scale(1.02);
}
.orb:active {
  transform: translateY(-2px) scale(0.99);
}

.orb:hover .r1 {
  animation: ripple-trigger 1.6s ease-out;
  opacity: 1;
}
.orb:hover .r2 {
  animation: ripple-trigger 2.4s ease-out;
  opacity: 0.9;
}
.orb:hover .r3 {
  animation: ripple-trigger 3s ease-out;
  opacity: 0.85;
}

/* keyframes */
@keyframes core-breathe {
  0% {
    transform: scale(0.96);
    filter: blur(0.2px) drop-shadow(0 0 18px rgba(109, 93, 252, 0.12));
  }
  50% {
    transform: scale(1.06);
    filter: blur(0.2px) drop-shadow(0 0 26px rgba(0, 234, 255, 0.18));
  }
  100% {
    transform: scale(0.96);
    filter: blur(0.2px) drop-shadow(0 0 18px rgba(109, 93, 252, 0.12));
  }
}

@keyframes slow-rotate {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

@keyframes ripple-slow {
  0% {
    transform: scale(0.86);
    opacity: 0.6;
  }
  50% {
    transform: scale(0.92);
    opacity: 0.45;
  }
  100% {
    transform: scale(0.86);
    opacity: 0.6;
  }
}
@keyframes ripple-slower {
  0% {
    transform: scale(0.7);
    opacity: 0.45;
  }
  50% {
    transform: scale(0.78);
    opacity: 0.3;
  }
  100% {
    transform: scale(0.7);
    opacity: 0.45;
  }
}
@keyframes ripple-long {
  0% {
    transform: scale(0.6);
    opacity: 0.25;
  }
  50% {
    transform: scale(0.7);
    opacity: 0.15;
  }
  100% {
    transform: scale(0.6);
    opacity: 0.25;
  }
}

@keyframes ripple-trigger {
  0% {
    transform: scale(0.6);
    opacity: 0.1;
  }
  20% {
    transform: scale(1.05);
    opacity: 0.6;
  }
  60% {
    transform: scale(1.25);
    opacity: 0.25;
  }
  100% {
    transform: scale(1.5);
    opacity: 0;
  }
}

/* responsive */
@media (max-width: 880px) {
  .voice-orb-section {
    grid-template-columns: 1fr;
    gap: 18px;
    padding: 24px;
  }
  .orb {
    --size: 180px;
    margin: 0 auto;
  }
}

</style>
<section class="voice-orb-section">
  <div class="content"></div>

  <div class="orb-wrap" aria-hidden="true">
    <div class="orb">
      <div class="orb-core"></div>
      <div class="orb-shine"></div>
      <div class="ripple r1"></div>
      <div class="ripple r2"></div>
      <div class="ripple r3"></div>
      <span class="listening-text">Listening</span>
    </div>
  </div>
</section>
