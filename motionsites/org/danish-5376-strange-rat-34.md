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
Component by danish_5376: https://uiverse.io/danish_5376/strange-rat-34
*/

.game-card-container {
  position: relative;
  width: 16em;
  height: 22em;
  perspective: 1000px;
}

.card-toggle {
  display: none;
}

.game-card {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 100%;
  height: 100%;
  border-radius: 12px;
  transform-style: preserve-3d;
  transition: transform 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.1);
  cursor: pointer;
  overflow: hidden;
  box-shadow:
    0 6px 20px rgba(0, 0, 0, 0.5),
    0 0 0 1px rgba(255, 215, 0, 0.05);
}

#card-front {
  background: radial-gradient(
    circle at 30% 20%,
    #7b1fa2 0%,
    #4a0072 50%,
    #2d004d 100%
  );
  transform: translate(-50%, -50%) rotateY(0deg) scale(1);
  backface-visibility: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1.5em;
  opacity: 1;
}

#card-back {
  background: linear-gradient(
    160deg,
    #1a0b2e 0%,
    #2d1b69 40%,
    #3d2b8a 80%,
    #1a0b2e 100%
  );
  transform: translate(-50%, -50%) rotateY(-180deg);
  backface-visibility: hidden;
  padding: 1em;
  opacity: 0;
  display: flex;
  flex-direction: column;
}

.card-toggle:checked ~ #card-front {
  transform: translate(-50%, -50%) rotateY(180deg) scale(0.95);
  opacity: 0;
}

.card-toggle:checked ~ #card-back {
  transform: translate(-50%, -50%) rotateY(0deg) scale(1);
  opacity: 1;
}

.card-icon {
  width: 55px;
  height: 55px;
  background: radial-gradient(circle, #ffd700, #daa520);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1em;
  box-shadow:
    0 0 15px rgba(255, 215, 0, 0.3),
    inset 0 0 10px rgba(255, 255, 255, 0.1);
  font-size: 1.7em;
  color: #4b0082;
  font-weight: 900;
}

.card-title {
  font-family: "Cinzel", serif;
  font-size: 1.3em;
  font-weight: 900;
  color: #ffd700;
  text-shadow:
    0 0 6px rgba(255, 215, 0, 0.3),
    0 2px 2px rgba(0, 0, 0, 0.4);
  margin-bottom: 0.3em;
  letter-spacing: 0.3px;
}

.card-type {
  font-size: 0.7em;
  color: #b19cd9;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  margin-bottom: 1.2em;
  font-weight: 500;
}

.flip-hint {
  font-size: 0.7em;
  color: rgba(255, 255, 255, 0.5);
  margin-top: 1.2em;
  padding: 0.3em 0.6em;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  border: 1px solid rgba(255, 215, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.8em;
  padding-bottom: 0.5em;
  border-bottom: 1px solid rgba(255, 215, 0, 0.2);
}

.card-name {
  font-family: "Cinzel", serif;
  font-size: 1em;
  font-weight: 900;
  color: #ffd700;
  text-shadow: 0 0 4px rgba(255, 215, 0, 0.2);
}

.mana-cost {
  width: 30px;
  height: 30px;
  background: radial-gradient(circle, #00bfff, #0077be);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 900;
  font-size: 0.9em;
  box-shadow:
    0 0 8px rgba(0, 191, 255, 0.3),
    inset 0 0 6px rgba(255, 255, 255, 0.1);
}

.card-art {
  height: 90px;
  background: linear-gradient(
    135deg,
    rgba(123, 31, 162, 0.4) 0%,
    rgba(74, 0, 114, 0.6) 50%,
    rgba(45, 0, 77, 0.8) 100%
  );
  border-radius: 6px;
  margin-bottom: 0.8em;
  border: 1px solid rgba(255, 215, 0, 0.1);
  position: relative;
  overflow: hidden;
}

.art-overlay {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle at 70% 30%,
    rgba(255, 215, 0, 0.05) 0%,
    transparent 70%
  );
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2em;
  color: rgba(255, 215, 0, 0.1);
}

.card-stats {
  display: flex;
  justify-content: space-around;
  margin: 0.6em 0;
  padding: 0.5em;
  background: rgba(0, 0, 0, 0.15);
  border-radius: 6px;
  border: 1px solid rgba(255, 215, 0, 0.05);
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 1.3em;
  font-weight: 900;
  color: #ffd700;
  text-shadow: 0 0 6px rgba(255, 215, 0, 0.3);
}

.stat-label {
  font-size: 0.6em;
  color: #b19cd9;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  margin-top: 0.1em;
}

.card-ability {
  background: rgba(0, 0, 0, 0.2);
  padding: 0.6em;
  border-radius: 6px;
  margin-bottom: 0.6em;
  border-left: 2px solid #00bfff;
}

.ability-title {
  color: #00bfff;
  font-weight: 700;
  margin-bottom: 0.3em;
  font-size: 0.75em;
  display: flex;
  align-items: center;
  gap: 0.3em;
}

.ability-text {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.7em;
  line-height: 1.3;
}

.card-flavor {
  font-size: 0.6em;
  color: rgba(255, 255, 255, 0.4);
  font-style: italic;
  text-align: center;
  margin-top: auto;
  padding-top: 0.6em;
  border-top: 1px solid rgba(255, 215, 0, 0.05);
}

.play-button {
  width: 100%;
  padding: 0.6em;
  background: linear-gradient(to bottom, #ffd700, #daa520);
  border: none;
  border-radius: 5px;
  color: #4b0082;
  font-family: "Cinzel", serif;
  font-weight: 900;
  font-size: 0.8em;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 0.6em;
  letter-spacing: 0.3px;
  box-shadow:
    0 2px 5px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.play-button:hover {
  transform: translateY(-1px);
  box-shadow:
    0 3px 8px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.play-button:active {
  transform: translateY(0);
}

@media (max-width: 768px) {
  .game-card-container {
    transform: scale(0.85);
  }
}

@media (max-width: 480px) {
  .game-card-container {
    transform: scale(0.75);
  }
}

</style>
<div class="game-card-container">
  <input type="checkbox" id="cardToggle" class="card-toggle" />

  <label for="cardToggle" class="game-card" id="card-front">
    <div class="card-icon">⚔️</div>
    <p class="card-title">Mystic Warrior</p>
    <p class="card-type">Creature • Epic</p>
    <p class="flip-hint">Click to inspect</p>
  </label>

  <div class="game-card" id="card-back">
    <div class="card-header">
      <p class="card-name">Mystic Warrior</p>
      <div class="mana-cost">5</div>
    </div>

    <div class="card-art">
      <div class="art-overlay">⚔️</div>
    </div>

    <div class="card-stats">
      <div class="stat">
        <div class="stat-value">6</div>
        <div class="stat-label">ATK</div>
      </div>
      <div class="stat">
        <div class="stat-value">5</div>
        <div class="stat-label">HP</div>
      </div>
      <div class="stat">
        <div class="stat-value">3</div>
        <div class="stat-label">SPD</div>
      </div>
    </div>

    <div class="card-ability">
      <div class="ability-title"><span>✨</span> Divine Strike</div>
      <div class="ability-text">
        When attacking, deal +2 damage to target and adjacent enemies. Defeating
        an enemy grants +1/+1.
      </div>
    </div>

    <p class="card-flavor">"Strength flows like ancient rivers."</p>

    <label for="cardToggle" class="play-button"> PLAY CARD </label>
  </div>
</div>
