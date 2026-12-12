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
Component by patrick_2593: https://uiverse.io/patrick_2593/quick-wasp-64
*/

.holo-card {
  width: 20em;
  height: 28em;
  perspective: 1000px;
  position: relative;
  font-family:
    system-ui,
    -apple-system,
    sans-serif;
}

.holo-card__inner {
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease;
  border-radius: 1em;
  background: linear-gradient(
      135deg,
      rgba(20, 20, 40, 0.95) 0%,
      rgba(10, 10, 30, 0.98) 100%
    ),
    radial-gradient(circle at 50% 0%, rgba(138, 43, 226, 0.1), transparent 50%);
  box-shadow:
    0 2em 4em rgba(0, 0, 0, 0.9),
    inset 0 0 0 1px rgba(255, 255, 255, 0.1);
  overflow: visible;
}

.holo-card__hover-grid {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
  z-index: 50;
  pointer-events: none;
}

.holo-card__hover-point {
  cursor: pointer;
  pointer-events: all;
  z-index: 51;
}

.holo-card__hover-point--center {
  grid-column: 2;
  grid-row: 2;
}

/* 3x3 Tilt Effects */
.holo-card__hover-point:nth-child(1):hover ~ .holo-card__inner {
  transform: rotateX(12deg) rotateY(-12deg) scale(1.07);
  box-shadow:
    0 0 2em rgba(138, 43, 226, 0.6),
    0 0 3em rgba(138, 43, 226, 0.4),
    0 3em 5em rgba(0, 0, 0, 0.9),
    inset 0 0 0 1px rgba(255, 255, 255, 0.2);
}

.holo-card__hover-point:nth-child(2):hover ~ .holo-card__inner {
  transform: rotateX(12deg) scale(1.07);
  box-shadow:
    0 0 2em rgba(138, 43, 226, 0.6),
    0 0 3em rgba(138, 43, 226, 0.4),
    0 3em 5em rgba(0, 0, 0, 0.9),
    inset 0 0 0 1px rgba(255, 255, 255, 0.2);
}

.holo-card__hover-point:nth-child(3):hover ~ .holo-card__inner {
  transform: rotateX(12deg) rotateY(12deg) scale(1.07);
  box-shadow:
    0 0 2em rgba(138, 43, 226, 0.6),
    0 0 3em rgba(138, 43, 226, 0.4),
    0 3em 5em rgba(0, 0, 0, 0.9),
    inset 0 0 0 1px rgba(255, 255, 255, 0.2);
}

.holo-card__hover-point:nth-child(4):hover ~ .holo-card__inner {
  transform: rotateY(-12deg) scale(1.07);
  box-shadow:
    0 0 2em rgba(138, 43, 226, 0.6),
    0 0 3em rgba(138, 43, 226, 0.4),
    0 3em 5em rgba(0, 0, 0, 0.9),
    inset 0 0 0 1px rgba(255, 255, 255, 0.2);
}

.holo-card__hover-point:nth-child(5):hover ~ .holo-card__inner {
  transform: scale(1.09);
  box-shadow:
    0 0 2em rgba(138, 43, 226, 0.6),
    0 0 3em rgba(138, 43, 226, 0.4),
    0 3em 5em rgba(0, 0, 0, 0.9),
    inset 0 0 0 1px rgba(255, 255, 255, 0.2);
}

.holo-card__hover-point:nth-child(6):hover ~ .holo-card__inner {
  transform: rotateY(12deg) scale(1.07);
  box-shadow:
    0 0 2em rgba(138, 43, 226, 0.6),
    0 0 3em rgba(138, 43, 226, 0.4),
    0 3em 5em rgba(0, 0, 0, 0.9),
    inset 0 0 0 1px rgba(255, 255, 255, 0.2);
}

.holo-card__hover-point:nth-child(7):hover ~ .holo-card__inner {
  transform: rotateX(-12deg) rotateY(-12deg) scale(1.07);
  box-shadow:
    0 0 2em rgba(138, 43, 226, 0.6),
    0 0 3em rgba(138, 43, 226, 0.4),
    0 3em 5em rgba(0, 0, 0, 0.9),
    inset 0 0 0 1px rgba(255, 255, 255, 0.2);
}

.holo-card__hover-point:nth-child(8):hover ~ .holo-card__inner {
  transform: rotateX(-12deg) scale(1.07);
  box-shadow:
    0 0 2em rgba(138, 43, 226, 0.6),
    0 0 3em rgba(138, 43, 226, 0.4),
    0 3em 5em rgba(0, 0, 0, 0.9),
    inset 0 0 0 1px rgba(255, 255, 255, 0.2);
}

.holo-card__hover-point:nth-child(9):hover ~ .holo-card__inner {
  transform: rotateX(-12deg) rotateY(12deg) scale(1.07);
  box-shadow:
    0 0 2em rgba(138, 43, 226, 0.6),
    0 0 3em rgba(138, 43, 226, 0.4),
    0 3em 5em rgba(0, 0, 0, 0.9),
    inset 0 0 0 1px rgba(255, 255, 255, 0.2);
}

/* Shine/Glare/Sparkles activation */
.holo-card__hover-point:hover ~ .holo-card__shine,
.holo-card__hover-point:hover ~ .holo-card__glare,
.holo-card__hover-point:hover ~ .holo-card__sparkles {
  opacity: 1;
}

.holo-card__shine {
  position: absolute;
  inset: -50%;
  z-index: 2;
  pointer-events: none;
  background: repeating-linear-gradient(
      0deg,
      transparent 0%,
      rgba(255, 119, 115, 0.9) 5%,
      rgba(255, 237, 95, 0.9) 10%,
      rgba(168, 255, 95, 0.9) 15%,
      rgba(131, 255, 247, 0.9) 20%,
      rgba(120, 148, 255, 0.9) 25%,
      rgba(216, 117, 255, 0.9) 30%,
      transparent 35%
    ),
    repeating-linear-gradient(
      133deg,
      transparent 0%,
      rgba(255, 255, 255, 0.15) 2.5%,
      rgba(255, 255, 255, 0.3) 3.5%,
      rgba(255, 255, 255, 0.15) 4.5%,
      transparent 6%
    );
  background-size:
    200% 400%,
    400% 400%;
  background-position: 50% 50%;
  mix-blend-mode: color-dodge;
  opacity: 0;
  filter: brightness(1.8) contrast(2.5);
  transition:
    opacity 0.15s ease,
    transform 0.25s ease,
    background-position 0.25s ease;
}

.holo-card__glare {
  position: absolute;
  inset: -50%;
  z-index: 3;
  pointer-events: none;
  background: radial-gradient(
    circle at 50% 50%,
    rgba(255, 255, 255, 1) 0%,
    rgba(255, 255, 255, 0.6) 3%,
    rgba(255, 255, 255, 0.3) 8%,
    transparent 25%
  );
  mix-blend-mode: overlay;
  opacity: 0;
  transition:
    opacity 0.1s ease,
    transform 0.25s ease;
}

.holo-card__sparkles {
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
  opacity: 0;
  background-image: radial-gradient(
      circle at 50% 50%,
      rgba(255, 255, 255, 1) 0%,
      transparent 2px
    ),
    radial-gradient(
      circle at 50% 50%,
      rgba(255, 255, 255, 0.9) 0%,
      transparent 1.5px
    ),
    radial-gradient(
      circle at 50% 50%,
      rgba(255, 255, 255, 0.85) 0%,
      transparent 1.8px
    ),
    radial-gradient(
      circle at 50% 50%,
      rgba(255, 255, 255, 0.75) 0%,
      transparent 1.3px
    ),
    radial-gradient(
      circle at 50% 50%,
      rgba(255, 255, 255, 0.7) 0%,
      transparent 1.6px
    );
  background-size: 100% 100%;
  background-repeat: no-repeat;
  mix-blend-mode: screen;
  transition:
    opacity 0.2s ease,
    background-position 0.25s ease;
}

.holo-card__content {
  position: relative;
  z-index: 4;
  width: 100%;
  height: 100%;
  padding: 1.2em;
  display: flex;
  flex-direction: column;
  gap: 0.8em;
  pointer-events: none;
}

.holo-card__content > * {
  pointer-events: none;
}

.holo-card__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.holo-card__name {
  font-size: 1.3em;
  font-weight: 800;
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 50%, #ffd700 100%);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  letter-spacing: 0.05em;
  margin: 0;
  filter: drop-shadow(0 0 0.5em rgba(255, 215, 0, 0.6));
}

.holo-card__cost {
  display: flex;
  gap: 0.3em;
}

.holo-card__energy-icon {
  width: 1.2em;
  height: 1.2em;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #ff8fab, #ff6b9d 30%, #c44569);
  box-shadow:
    inset -2px -2px 4px rgba(0, 0, 0, 0.3),
    inset 2px 2px 4px rgba(255, 255, 255, 0.3),
    0 4px 8px rgba(196, 69, 105, 0.4);
  position: relative;
}

.holo-card__energy-icon::before {
  content: "";
  position: absolute;
  inset: 15%;
  border-radius: 50%;
  background: radial-gradient(
    circle at 30% 30%,
    rgba(255, 255, 255, 0.6),
    transparent 60%
  );
}

.holo-card__artwork {
  position: relative;
  flex: 1;
  background: radial-gradient(
      ellipse at 50% 30%,
      rgba(138, 43, 226, 0.4),
      transparent 60%
    ),
    linear-gradient(135deg, #667eea 0%, #764ba2 30%, #f093fb 60%, #764ba2 100%);
  border-radius: 0.8em;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-shadow:
    inset 0 0 3em rgba(138, 43, 226, 0.5),
    inset 0 -1em 2em rgba(0, 0, 0, 0.3),
    0 0.5em 1.5em rgba(0, 0, 0, 0.4);
}

.holo-card__artwork::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    135deg,
    transparent 0%,
    rgba(255, 255, 255, 0.1) 50%,
    transparent 100%
  );
  opacity: 0.5;
}

.holo-card__dragon-silhouette {
  width: 80%;
  height: 80%;
  filter: drop-shadow(0 0 1em rgba(138, 43, 226, 0.8))
    drop-shadow(0 0.5em 2em rgba(138, 43, 226, 0.5));
}

.holo-card__energy-particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.6;
}

.holo-card__energy-particles::before,
.holo-card__energy-particles::after {
  content: "";
  position: absolute;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 1),
    rgba(255, 255, 255, 0)
  );
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.8);
  animation: holo-particle 4s ease-in-out infinite;
}

.holo-card__energy-particles::before {
  top: 20%;
  left: 30%;
}
.holo-card__energy-particles::after {
  bottom: 30%;
  right: 25%;
  animation-delay: 2s;
}

@keyframes holo-particle {
  0%,
  100% {
    opacity: 0;
    transform: translateY(0) scale(0.5);
  }
  50% {
    opacity: 1;
    transform: translateY(-3em) scale(1);
  }
}

.holo-card__stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5em;
}

.holo-card__stat-box {
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.15) 0%,
    rgba(255, 255, 255, 0.05) 100%
  );
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 0.5em;
  padding: 0.5em;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2em;
  backdrop-filter: blur(10px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.2),
    0 2px 8px rgba(0, 0, 0, 0.2);
}

.holo-card__stat-label {
  font-size: 0.65em;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.7);
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.holo-card__stat-value {
  font-size: 1.2em;
  font-weight: 800;
  color: #ffd700;
  text-shadow:
    0 0 10px rgba(255, 215, 0, 0.8),
    0 2px 4px rgba(0, 0, 0, 0.5);
}

.holo-card__abilities {
  display: flex;
  flex-direction: column;
  gap: 0.6em;
}

.holo-card__ability {
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.1) 0%,
    rgba(255, 255, 255, 0.03) 100%
  );
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 0.6em;
  padding: 0.6em;
  backdrop-filter: blur(10px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.1),
    0 2px 6px rgba(0, 0, 0, 0.2);
}

.holo-card__ability-header {
  display: flex;
  align-items: center;
  gap: 0.5em;
  margin-bottom: 0.3em;
}

.holo-card__ability-icon {
  width: 1em;
  height: 1em;
  background: linear-gradient(135deg, #ff6b9d 0%, #c44569 100%);
  border-radius: 0.2em;
  box-shadow:
    0 0 10px rgba(255, 107, 157, 0.6),
    inset 0 -2px 4px rgba(0, 0, 0, 0.3);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.holo-card__ability-icon::before {
  content: "⚡";
  font-size: 0.6em;
  color: #fff;
  filter: drop-shadow(0 0 2px rgba(0, 0, 0, 0.5));
}

.holo-card__ability-name {
  font-size: 0.85em;
  font-weight: 700;
  color: #fff;
  text-shadow: 0 0 10px rgba(138, 43, 226, 0.6);
  margin: 0;
}

.holo-card__ability-description {
  font-size: 0.65em;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.85);
  margin: 0;
}

.holo-card__footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
}

.holo-card__rarity-indicator {
  display: flex;
  gap: 0.2em;
}

.holo-card__star {
  width: 0.8em;
  height: 0.8em;
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 50%, #ffd700 100%);
  clip-path: polygon(
    50% 0%,
    61% 35%,
    98% 35%,
    68% 57%,
    79% 91%,
    50% 70%,
    21% 91%,
    32% 57%,
    2% 35%,
    39% 35%
  );
  filter: drop-shadow(0 0 6px rgba(255, 215, 0, 1));
}

.holo-card__number {
  font-size: 0.7em;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.6);
  letter-spacing: 0.05em;
}

</style>
<div class="holo-card">
  <div class="holo-card__inner">
    <div class="holo-card__hover-grid">
      <span class="holo-card__hover-point"></span>
      <span class="holo-card__hover-point"></span>
      <span class="holo-card__hover-point"></span>
      <span class="holo-card__hover-point"></span>
      <span
        class="holo-card__hover-point holo-card__hover-point--center"
      ></span>
      <span class="holo-card__hover-point"></span>
      <span class="holo-card__hover-point"></span>
      <span class="holo-card__hover-point"></span>
      <span class="holo-card__hover-point"></span>
    </div>

    <div class="holo-card__shine"></div>
    <div class="holo-card__glare"></div>
    <div class="holo-card__sparkles"></div>

    <div class="holo-card__content">
      <div class="holo-card__header">
        <div class="holo-card__name">PLASMA DRAGON</div>
        <div class="holo-card__cost">
          <span class="holo-card__energy-icon"></span>
          <span class="holo-card__energy-icon"></span>
          <span class="holo-card__energy-icon"></span>
        </div>
      </div>

      <div class="holo-card__artwork">
        <div class="holo-card__dragon-silhouette">
          <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient
                id="dragonGrad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop
                  offset="0%"
                  style="stop-color:#ff6b9d;stop-opacity:1"
                ></stop>
                <stop
                  offset="50%"
                  style="stop-color:#c44569;stop-opacity:1"
                ></stop>
                <stop
                  offset="100%"
                  style="stop-color:#6a1b9a;stop-opacity:1"
                ></stop>
              </linearGradient>
            </defs>
            <path
              d="M100,30 Q120,50 140,60 L150,70 Q155,85 150,95 L140,110 Q130,120 115,125 L100,130 L85,125 Q70,120 60,110 L50,95 Q45,85 50,70 L60,60 Q80,50 100,30 Z"
              fill="url(#dragonGrad)"
              opacity="0.9"
            ></path>
            <circle cx="85" cy="70" r="8" fill="#fff" opacity="0.8"></circle>
            <circle cx="115" cy="70" r="8" fill="#fff" opacity="0.8"></circle>
            <circle cx="85" cy="70" r="4" fill="#000"></circle>
            <circle cx="115" cy="70" r="4" fill="#000"></circle>
            <path
              d="M70,50 Q60,40 55,45 L60,55 Z M130,50 Q140,40 145,45 L140,55 Z"
              fill="url(#dragonGrad)"
            ></path>
            <path
              d="M100,95 Q95,100 90,95 Q95,98 100,98 Q105,98 110,95 Q105,100 100,95 Z"
              fill="#fff"
              opacity="0.6"
            ></path>
          </svg>
        </div>
        <div class="holo-card__energy-particles"></div>
      </div>

      <div class="holo-card__stats">
        <div class="holo-card__stat-box">
          <span class="holo-card__stat-label">HP</span>
          <span class="holo-card__stat-value">280</span>
        </div>
        <div class="holo-card__stat-box">
          <span class="holo-card__stat-label">ATK</span>
          <span class="holo-card__stat-value">95</span>
        </div>
        <div class="holo-card__stat-box">
          <span class="holo-card__stat-label">DEF</span>
          <span class="holo-card__stat-value">88</span>
        </div>
      </div>

      <div class="holo-card__abilities">
        <div class="holo-card__ability">
          <div class="holo-card__ability-header">
            <span class="holo-card__ability-icon"></span>
            <div class="holo-card__ability-name">Plasma Burst</div>
          </div>
          <p class="holo-card__ability-description">
            Deal 120 damage. This attack's damage isn't affected by resistance.
          </p>
        </div>

        <div class="holo-card__ability">
          <div class="holo-card__ability-header">
            <span class="holo-card__ability-icon"></span>
            <div class="holo-card__ability-name">Dragon Surge</div>
          </div>
          <p class="holo-card__ability-description">
            This Pokemon's attacks do 30 more damage for each energy attached to
            it.
          </p>
        </div>
      </div>

      <div class="holo-card__footer">
        <div class="holo-card__rarity-indicator">
          <span class="holo-card__star"></span>
          <span class="holo-card__star"></span>
          <span class="holo-card__star"></span>
        </div>
        <span class="holo-card__number">045/100</span>
      </div>
    </div>
  </div>
</div>
