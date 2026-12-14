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
Component by PriyanshuGupta28: https://uiverse.io/PriyanshuGupta28/nasty-otter-89
*/

.card-container {
  perspective: 1500px;
}

.card {
  position: relative;
  width: 320px;
  height: 480px;
  border-radius: 20px;
  background: linear-gradient(145deg, #1a1a2e 0%, #0f0f1a 100%);
  box-shadow:
    0 0 40px rgba(0, 255, 255, 0.3),
    0 0 80px rgba(255, 0, 128, 0.2),
    inset 0 0 60px rgba(0, 0, 0, 0.5);
  transform-style: preserve-3d;
  transition: transform 0.6s cubic-bezier(0.23, 1, 0.32, 1);
  cursor: pointer;
  overflow: hidden;
}

.card:hover {
  transform: rotateY(-8deg) rotateX(5deg) scale(1.08);
  box-shadow:
    0 0 60px rgba(0, 255, 255, 0.5),
    0 0 100px rgba(255, 0, 128, 0.4),
    0 30px 60px rgba(0, 0, 0, 0.5),
    inset 0 0 80px rgba(0, 0, 0, 0.3);
}

/* CSS-only tilt zones for interactive feel */
.card::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  pointer-events: none;
}

/* Floating animation when idle */
.card {
  animation: cardFloat 4s ease-in-out infinite;
}

@keyframes cardFloat {
  0%,
  100% {
    transform: translateY(0) rotateX(0) rotateY(0);
  }
  25% {
    transform: translateY(-8px) rotateX(2deg) rotateY(-2deg);
  }
  50% {
    transform: translateY(-12px) rotateX(0deg) rotateY(0deg);
  }
  75% {
    transform: translateY(-8px) rotateX(-2deg) rotateY(2deg);
  }
}

.card:hover {
  animation: none;
}

/* Holographic overlay */
.card::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    125deg,
    transparent 0%,
    rgba(255, 0, 128, 0.1) 25%,
    rgba(0, 255, 255, 0.1) 50%,
    rgba(255, 255, 0, 0.1) 75%,
    transparent 100%
  );
  opacity: 0;
  transition: opacity 0.3s;
  pointer-events: none;
  z-index: 10;
}

.card:hover::before {
  opacity: 1;
  animation: holographic 3s linear infinite;
}

@keyframes holographic {
  0% {
    background-position: 0% 0%;
  }
  100% {
    background-position: 200% 200%;
  }
}

/* Card border glow */
.card-border {
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  bottom: 4px;
  border-radius: 16px;
  border: 2px solid transparent;
  background:
    linear-gradient(145deg, #1a1a2e, #0f0f1a) padding-box,
    linear-gradient(135deg, #ff0080, #00ffff, #ff0080) border-box;
  animation: borderGlow 4s linear infinite;
}

@keyframes borderGlow {
  0%,
  100% {
    filter: drop-shadow(0 0 8px #ff0080);
  }
  50% {
    filter: drop-shadow(0 0 15px #00ffff);
  }
}

/* Rarity indicator */
.rarity {
  position: absolute;
  top: 12px;
  right: 16px;
  display: flex;
  gap: 4px;
  z-index: 5;
}

.rarity-gem {
  width: 12px;
  height: 12px;
  background: linear-gradient(135deg, #ffd700, #ff8c00);
  clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
  animation: gemPulse 2s ease-in-out infinite;
  box-shadow: 0 0 10px #ffd700;
}

.rarity-gem:nth-child(2) {
  animation-delay: 0.2s;
}
.rarity-gem:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes gemPulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.8;
  }
}

/* Card type badge */
.card-type {
  position: absolute;
  top: 10px;
  left: 14px;
  background: linear-gradient(135deg, #ff0080, #7b00ff);
  padding: 4px 12px;
  border-radius: 12px;
  font-family: "Orbitron", sans-serif;
  font-size: 10px;
  font-weight: 700;
  color: #fff;
  text-transform: uppercase;
  letter-spacing: 1px;
  z-index: 5;
  box-shadow: 0 0 15px rgba(255, 0, 128, 0.5);
}

/* Character art container */
.art-frame {
  position: absolute;
  top: 40px;
  left: 16px;
  right: 16px;
  height: 180px;
  background: linear-gradient(180deg, #0a0a15 0%, #1a1a30 100%);
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(0, 255, 255, 0.3);
}

/* CSS Art - Cyberpunk Character */
.character {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 120px;
  height: 160px;
}

/* Character head */
.head {
  position: absolute;
  top: 10px;
  left: 50%;
  transform: translateX(-50%);
  width: 50px;
  height: 55px;
  background: linear-gradient(180deg, #2a2a40, #1a1a2a);
  border-radius: 25px 25px 20px 20px;
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.3);
}

/* Helmet visor */
.visor {
  position: absolute;
  top: 18px;
  left: 5px;
  width: 40px;
  height: 12px;
  background: linear-gradient(90deg, #ff0080, #00ffff, #ff0080);
  border-radius: 6px;
  animation: visorGlow 2s ease-in-out infinite;
}

@keyframes visorGlow {
  0%,
  100% {
    box-shadow:
      0 0 10px #ff0080,
      0 0 20px #ff0080;
  }
  50% {
    box-shadow:
      0 0 15px #00ffff,
      0 0 30px #00ffff;
  }
}

/* Body */
.body {
  position: absolute;
  top: 60px;
  left: 50%;
  transform: translateX(-50%);
  width: 70px;
  height: 80px;
  background: linear-gradient(180deg, #1a1a2e 0%, #0f0f1a 100%);
  clip-path: polygon(15% 0%, 85% 0%, 100% 100%, 0% 100%);
}

/* Shoulder pads */
.shoulder {
  position: absolute;
  top: 55px;
  width: 25px;
  height: 20px;
  background: linear-gradient(135deg, #ff0080, #7b00ff);
  border-radius: 8px 8px 0 0;
}

.shoulder.left {
  left: 15px;
}
.shoulder.right {
  right: 15px;
}

/* Chest core */
.core {
  position: absolute;
  top: 80px;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 20px;
  background: radial-gradient(circle, #00ffff, #0088aa);
  border-radius: 50%;
  animation: corePulse 1.5s ease-in-out infinite;
  box-shadow: 0 0 20px #00ffff;
}

@keyframes corePulse {
  0%,
  100% {
    transform: translateX(-50%) scale(1);
  }
  50% {
    transform: translateX(-50%) scale(1.1);
  }
}

/* Energy particles in art frame */
.particle {
  position: absolute;
  width: 4px;
  height: 4px;
  background: #00ffff;
  border-radius: 50%;
  animation: float 3s ease-in-out infinite;
}

.particle:nth-child(1) {
  left: 20%;
  top: 30%;
  animation-delay: 0s;
}
.particle:nth-child(2) {
  left: 80%;
  top: 50%;
  animation-delay: 0.5s;
}
.particle:nth-child(3) {
  left: 15%;
  top: 70%;
  animation-delay: 1s;
}
.particle:nth-child(4) {
  left: 85%;
  top: 20%;
  animation-delay: 1.5s;
}
.particle:nth-child(5) {
  left: 50%;
  top: 15%;
  animation-delay: 2s;
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0) scale(1);
    opacity: 0.5;
  }
  50% {
    transform: translateY(-10px) scale(1.5);
    opacity: 1;
  }
}

/* Card name */
.card-name {
  position: absolute;
  top: 228px;
  left: 0;
  right: 0;
  text-align: center;
  font-family: "Orbitron", sans-serif;
  font-size: 22px;
  font-weight: 900;
  color: #fff;
  text-transform: uppercase;
  letter-spacing: 2px;
  text-shadow:
    0 0 10px #00ffff,
    0 0 20px #00ffff,
    0 2px 4px rgba(0, 0, 0, 0.8);
}

/* Stats bar */
.stats-bar {
  position: absolute;
  top: 260px;
  left: 16px;
  right: 16px;
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-top: 1px solid rgba(0, 255, 255, 0.3);
  border-bottom: 1px solid rgba(0, 255, 255, 0.3);
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stat-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}

.stat-value {
  font-family: "Orbitron", sans-serif;
  font-size: 16px;
  font-weight: 700;
  color: #fff;
}

.stat-label {
  font-size: 9px;
  color: rgba(255, 255, 255, 0.5);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.stat.attack .stat-value {
  color: #ff4757;
}
.stat.defense .stat-value {
  color: #00ffff;
}
.stat.speed .stat-value {
  color: #ffd700;
}
.stat.energy .stat-value {
  color: #7b00ff;
}

/* Ability section */
.ability {
  position: absolute;
  top: 320px;
  left: 16px;
  right: 16px;
  background: rgba(0, 0, 0, 0.4);
  border-radius: 10px;
  padding: 12px;
  border: 1px solid rgba(255, 0, 128, 0.3);
}

.ability-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.ability-icon {
  width: 28px;
  height: 28px;
  background: linear-gradient(135deg, #ff0080, #7b00ff);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  box-shadow: 0 0 10px rgba(255, 0, 128, 0.5);
}

.ability-name {
  font-family: "Orbitron", sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: #ff0080;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.ability-cost {
  margin-left: auto;
  background: rgba(123, 0, 255, 0.3);
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 11px;
  color: #bf7fff;
  font-weight: 600;
}

.ability-desc {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.5;
}

.ability-desc strong {
  color: #00ffff;
}

/* Flavor text */
.flavor {
  position: absolute;
  bottom: 40px;
  left: 20px;
  right: 20px;
  font-size: 10px;
  font-style: italic;
  color: rgba(255, 255, 255, 0.4);
  text-align: center;
  line-height: 1.4;
}

/* Card ID */
.card-id {
  position: absolute;
  bottom: 12px;
  left: 16px;
  font-family: "Orbitron", sans-serif;
  font-size: 8px;
  color: rgba(255, 255, 255, 0.3);
  letter-spacing: 2px;
}

/* Set symbol */
.set-symbol {
  position: absolute;
  bottom: 8px;
  right: 16px;
  width: 24px;
  height: 24px;
  background: linear-gradient(
    135deg,
    rgba(255, 0, 128, 0.3),
    rgba(0, 255, 255, 0.3)
  );
  clip-path: polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%);
}

/* Scanlines effect */
.scanlines {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(0, 0, 0, 0.1) 2px,
    rgba(0, 0, 0, 0.1) 4px
  );
  pointer-events: none;
  border-radius: 20px;
  opacity: 0.3;
}

/* Glow effect on hover */
.card:hover .visor {
  animation: visorGlow 0.5s ease-in-out infinite;
}

.card:hover .core {
  animation: corePulse 0.5s ease-in-out infinite;
}

/* Card shine effect */
.shine {
  position: absolute;
  top: 0;
  left: -100%;
  width: 50%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.1),
    transparent
  );
  transform: skewX(-20deg);
  transition: left 0.7s ease;
  pointer-events: none;
}

.card:hover .shine {
  left: 150%;
}

/* Enhanced holographic rainbow effect - CSS only */
.holographic {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    45deg,
    rgba(255, 0, 0, 0.1) 0%,
    rgba(255, 154, 0, 0.1) 10%,
    rgba(208, 222, 33, 0.1) 20%,
    rgba(79, 220, 74, 0.1) 30%,
    rgba(63, 218, 216, 0.1) 40%,
    rgba(47, 201, 226, 0.1) 50%,
    rgba(28, 127, 238, 0.1) 60%,
    rgba(95, 21, 242, 0.1) 70%,
    rgba(186, 12, 248, 0.1) 80%,
    rgba(251, 7, 217, 0.1) 90%,
    rgba(255, 0, 0, 0.1) 100%
  );
  background-size: 400% 400%;
  border-radius: 20px;
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
  z-index: 8;
  mix-blend-mode: color-dodge;
}

.card:hover .holographic {
  opacity: 1;
  animation: holoShift 3s ease infinite;
}

@keyframes holoShift {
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

/* Glitch effect on hover */
.glitch-layer {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: transparent;
  border-radius: 20px;
  pointer-events: none;
  z-index: 9;
}

.card:hover .glitch-layer {
  animation: glitch 0.3s ease infinite;
}

@keyframes glitch {
  0%,
  90%,
  100% {
    clip-path: none;
    transform: translate(0);
  }
  92% {
    clip-path: inset(40% 0 50% 0);
    transform: translate(-2px, 0);
  }
  94% {
    clip-path: inset(10% 0 80% 0);
    transform: translate(2px, 0);
  }
  96% {
    clip-path: inset(70% 0 10% 0);
    transform: translate(-1px, 0);
  }
  98% {
    clip-path: inset(30% 0 60% 0);
    transform: translate(1px, 0);
  }
}

/* Energy pulse rings */
.energy-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100px;
  height: 100px;
  border: 2px solid rgba(0, 255, 255, 0.3);
  border-radius: 50%;
  opacity: 0;
  pointer-events: none;
}

.card:hover .energy-ring {
  animation: ringPulse 2s ease-out infinite;
}

.energy-ring:nth-child(2) {
  animation-delay: 0.5s;
}
.energy-ring:nth-child(3) {
  animation-delay: 1s;
}

@keyframes ringPulse {
  0% {
    transform: translate(-50%, -50%) scale(0.5);
    opacity: 0.8;
  }
  100% {
    transform: translate(-50%, -50%) scale(3);
    opacity: 0;
  }
}

/* Neon text flicker for card name */
.card:hover .card-name {
  animation: neonFlicker 2s ease-in-out infinite;
}

@keyframes neonFlicker {
  0%,
  19%,
  21%,
  23%,
  25%,
  54%,
  56%,
  100% {
    text-shadow:
      0 0 10px #00ffff,
      0 0 20px #00ffff,
      0 0 40px #00ffff,
      0 2px 4px rgba(0, 0, 0, 0.8);
  }
  20%,
  24%,
  55% {
    text-shadow:
      0 0 5px #00ffff,
      0 2px 4px rgba(0, 0, 0, 0.8);
  }
}

/* Stat bars animation on hover */
.card:hover .stat-value {
  animation: statPop 0.5s ease forwards;
}

.card:hover .stat.attack .stat-value {
  animation-delay: 0s;
}
.card:hover .stat.defense .stat-value {
  animation-delay: 0.1s;
}
.card:hover .stat.speed .stat-value {
  animation-delay: 0.2s;
}
.card:hover .stat.energy .stat-value {
  animation-delay: 0.3s;
}

@keyframes statPop {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.3);
  }
}

/* Ability glow pulse on hover */
.card:hover .ability {
  animation: abilityGlow 1.5s ease-in-out infinite;
}

@keyframes abilityGlow {
  0%,
  100% {
    box-shadow: 0 0 5px rgba(255, 0, 128, 0.3);
    border-color: rgba(255, 0, 128, 0.3);
  }
  50% {
    box-shadow: 0 0 20px rgba(255, 0, 128, 0.6);
    border-color: rgba(255, 0, 128, 0.8);
  }
}

/* Data stream effect in background */
.data-stream {
  position: absolute;
  width: 2px;
  height: 100%;
  background: linear-gradient(
    to bottom,
    transparent,
    rgba(0, 255, 255, 0.8),
    transparent
  );
  opacity: 0;
  pointer-events: none;
}

.data-stream:nth-child(1) {
  left: 10%;
  animation: dataFlow 2s linear infinite;
  animation-delay: 0s;
}
.data-stream:nth-child(2) {
  left: 30%;
  animation: dataFlow 2.5s linear infinite;
  animation-delay: 0.5s;
}
.data-stream:nth-child(3) {
  left: 50%;
  animation: dataFlow 1.8s linear infinite;
  animation-delay: 1s;
}
.data-stream:nth-child(4) {
  left: 70%;
  animation: dataFlow 2.2s linear infinite;
  animation-delay: 0.3s;
}
.data-stream:nth-child(5) {
  left: 90%;
  animation: dataFlow 2s linear infinite;
  animation-delay: 0.8s;
}

.card:hover .data-stream {
  opacity: 1;
}

@keyframes dataFlow {
  0% {
    transform: translateY(-100%);
  }
  100% {
    transform: translateY(100%);
  }
}

/* Energy circuit lines */
.circuit {
  position: absolute;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(0, 255, 255, 0.3),
    transparent
  );
  height: 1px;
}

.circuit-1 {
  top: 255px;
  left: 16px;
  width: 80px;
}

.circuit-2 {
  top: 255px;
  right: 16px;
  width: 80px;
}

</style>
<div class="card-container">
  <div class="card">
    <div class="card-border"></div>

    <div class="rarity">
      <div class="rarity-gem"></div>
      <div class="rarity-gem"></div>
      <div class="rarity-gem"></div>
    </div>

    <div class="card-type">Legendary</div>

    <div class="art-frame">
      <div class="particle"></div>
      <div class="particle"></div>
      <div class="particle"></div>
      <div class="particle"></div>
      <div class="particle"></div>

      <div class="character">
        <div class="head">
          <div class="visor"></div>
        </div>
        <div class="shoulder left"></div>
        <div class="shoulder right"></div>
        <div class="body"></div>
        <div class="core"></div>
      </div>
    </div>

    <div class="card-name">Neon Phantom</div>

    <div class="stats-bar">
      <div class="stat attack">
        <div class="stat-icon">⚔️</div>
        <div class="stat-value">85</div>
        <div class="stat-label">Attack</div>
      </div>
      <div class="stat defense">
        <div class="stat-icon">🛡️</div>
        <div class="stat-value">60</div>
        <div class="stat-label">Defense</div>
      </div>
      <div class="stat speed">
        <div class="stat-icon">⚡</div>
        <div class="stat-value">95</div>
        <div class="stat-label">Speed</div>
      </div>
      <div class="stat energy">
        <div class="stat-icon">💠</div>
        <div class="stat-value">4</div>
        <div class="stat-label">Cost</div>
      </div>
    </div>

    <div class="circuit circuit-1"></div>
    <div class="circuit circuit-2"></div>

    <div class="ability">
      <div class="ability-header">
        <div class="ability-icon">⚡</div>
        <div class="ability-name">Neural Override</div>
        <div class="ability-cost">3 Energy</div>
      </div>
      <div class="ability-desc">
        Deal <strong>45 damage</strong> and steal <strong>2 energy</strong> from
        target. If this kills the enemy, gain <strong>+15 speed</strong> until
        end of turn.
      </div>
    </div>

    <div class="flavor">
      "In the neon shadows of Neo-Tokyo, they say the Phantom exists only in the
      split-second before you flatline."
    </div>

    <div class="card-id">NPH-001 • SERIES ONE</div>

    <div class="set-symbol"></div>

    <div class="scanlines"></div>
    <div class="shine"></div>
    <div class="holographic"></div>
    <div class="glitch-layer"></div>

    <div class="energy-ring"></div>
    <div class="energy-ring"></div>
    <div class="energy-ring"></div>

    <div class="data-stream"></div>
    <div class="data-stream"></div>
    <div class="data-stream"></div>
    <div class="data-stream"></div>
    <div class="data-stream"></div>
  </div>
</div>
