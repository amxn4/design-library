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
Component by chase2k25: https://uiverse.io/chase2k25/modern-wombat-61
*/

.canvas {
  --bg-void: #05070a;
  --theme: #00f2ff;
  --glass: rgba(255, 255, 255, 0.03);
  --rx: 0deg;
  --ry: 0deg;
  --tx: 0px;
  --ty: 0px;
  --glide: 0px;
  --op: 0.1;
  --z-pull: 0px;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100%;
  width: 100%;
  background: #010103;
  margin: 0;
  overflow: hidden;
  font-family: "Space Grotesk", sans-serif;
}

.anchor {
  position: relative;
  width: 320px;
  height: 480px;
  perspective: 2500px;
}

.sensors {
  position: absolute;
  inset: -80px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
  z-index: 100;
}

.anchor:has(.s1:hover) {
  --rx: 12deg;
  --ry: -12deg;
  --tx: 10px;
  --ty: 10px;
  --glide: -30px;
  --theme: #00f2ff;
  --op: 0.6;
  --z-pull: 40px;
}
.anchor:has(.s2:hover) {
  --rx: 12deg;
  --ry: 0deg;
  --tx: 0px;
  --ty: 10px;
  --glide: -40px;
  --theme: #00ffaa;
  --op: 0.4;
  --z-pull: 20px;
}
.anchor:has(.s3:hover) {
  --rx: 12deg;
  --ry: 12deg;
  --tx: -10px;
  --ty: 10px;
  --glide: -30px;
  --theme: #ff00ea;
  --op: 0.6;
  --z-pull: 40px;
}
.anchor:has(.s4:hover) {
  --rx: 0deg;
  --ry: -12deg;
  --tx: 15px;
  --ty: 0px;
  --glide: 0px;
  --theme: #9d00ff;
  --op: 0.5;
  --z-pull: 50px;
}
.anchor:has(.s5:hover) {
  --rx: 0deg;
  --ry: 0deg;
  --tx: 0px;
  --ty: 0px;
  --glide: 0px;
  --theme: #ffffff;
  --op: 0.1;
  --z-pull: 0px;
}
.anchor:has(.s6:hover) {
  --rx: 0deg;
  --ry: 12deg;
  --tx: -15px;
  --ty: 0px;
  --glide: 0px;
  --theme: #ff4500;
  --op: 0.5;
  --z-pull: 50px;
}
.anchor:has(.s7:hover) {
  --rx: -12deg;
  --ry: -12deg;
  --tx: 10px;
  --ty: -10px;
  --glide: 30px;
  --theme: #00ff00;
  --op: 0.6;
  --z-pull: 40px;
}
.anchor:has(.s8:hover) {
  --rx: -12deg;
  --ry: 0deg;
  --tx: 0px;
  --ty: -10px;
  --glide: 40px;
  --theme: #ffff00;
  --op: 0.4;
  --z-pull: 20px;
}
.anchor:has(.s9:hover) {
  --rx: -12deg;
  --ry: 12deg;
  --tx: -10px;
  --ty: -10px;
  --glide: 30px;
  --theme: #ff0055;
  --op: 0.6;
  --z-pull: 40px;
}

.assembly {
  position: relative;
  width: 100%;
  height: 100%;
  transform: rotateX(var(--rx)) rotateY(var(--ry))
    translate(var(--tx), var(--ty));
  transition: transform 0.8s cubic-bezier(0.15, 0.85, 0.35, 1);
  transform-style: preserve-3d;
  display: flex;
  justify-content: center;
  align-items: center;
}

.aura {
  position: absolute;
  inset: -50%;
  background: radial-gradient(
    circle at center,
    var(--theme) 0%,
    transparent 70%
  );
  opacity: var(--op);
  filter: blur(150px);
  pointer-events: none;
  z-index: -1;
  transition: background 0.5s ease;
}

.monolith {
  position: absolute;
  width: 160px;
  height: 440px;
  background: var(--bg-void);
  border: 1px solid rgba(255, 255, 255, 0.1);
  transform: translateZ(10px);
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 40px 100px rgba(0, 0, 0, 0.8);
  z-index: 5;
  overflow: hidden;
}

.monolith::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 100%;
  background: linear-gradient(to bottom, transparent 60%, rgba(0, 0, 0, 0.8));
  pointer-events: none;
}

.band {
  position: absolute;
  width: 320px;
  background: rgba(10, 12, 18, 0.9);
  backdrop-filter: blur(15px);
  -webkit-backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  transition:
    transform 0.8s cubic-bezier(0.15, 0.85, 0.35, 1),
    border-color 0.4s ease;
  z-index: 10;
  padding: 20px;
  box-sizing: border-box;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6);
}

.band-top {
  top: 40px;
  height: 110px;
  transform: translateZ(calc(var(--z-pull) + 40px)) translateY(var(--glide));
  clip-path: polygon(0 0, 100% 0, 100% 85%, 90% 100%, 0 100%);
}

.band-bot {
  bottom: 40px;
  height: 200px;
  transform: translateZ(calc(var(--z-pull) + 40px)) translateY(var(--glide));
  clip-path: polygon(0 0, 90% 0, 100% 15%, 100% 100%, 0 100%);
  display: flex;
  flex-direction: column;
}

.aperture {
  width: 100px;
  height: 100px;
  background: #080a12;
  border: 1px solid rgba(255, 255, 255, 0.1);
  margin-top: 170px;
  display: flex;
  justify-content: center;
  align-items: center;
  clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
  position: relative;
  z-index: 2;
}

.core-light {
  width: 30px;
  height: 30px;
  background: var(--theme);
  border-radius: 50%;
  filter: blur(15px);
  box-shadow:
    0 0 30px var(--theme),
    0 0 60px var(--theme);
  transition: background 0.4s ease;
  animation: corePulse 3s ease-in-out infinite alternate;
}

@keyframes corePulse {
  from {
    transform: scale(0.7);
    opacity: 0.3;
  }
  to {
    transform: scale(1.4);
    opacity: 1;
  }
}

.label {
  font-size: 0.55rem;
  color: var(--theme);
  letter-spacing: 3px;
  font-weight: 800;
  text-transform: uppercase;
  margin-bottom: 4px;
  transition: color 0.4s ease;
}

.title {
  font-size: 1.6rem;
  font-weight: 900;
  text-transform: uppercase;
  color: #fff;
  margin: 0;
  background: linear-gradient(to right, #fff, var(--theme));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  line-height: 1;
}

.desc {
  font-size: 0.8rem;
  color: #cbd5e1;
  line-height: 1.5;
  margin-top: 12px;
}

.hl {
  color: #fff;
  font-weight: bold;
  border-bottom: 2px solid var(--theme);
}

.actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: auto;
}

.btn {
  background: #000;
  border: 1px solid var(--theme);
  color: var(--theme);
  padding: 12px;
  font-size: 0.7rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: 0.2s;
  clip-path: polygon(0 0, 100% 0, 100% 75%, 80% 100%, 0 100%);
}

.btn:hover {
  background: var(--theme);
  color: #000;
  box-shadow: 0 0 25px var(--theme);
}

.status-hud {
  position: absolute;
  bottom: 0;
  width: 100%;
  height: 50px;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: space-around;
  align-items: center;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  z-index: 10;
}

.hud-cell {
  text-align: center;
}
.hud-v {
  display: block;
  font-size: 1rem;
  font-weight: 900;
  color: #fff;
  line-height: 1;
}
.hud-l {
  font-size: 0.5rem;
  color: #64748b;
  text-transform: uppercase;
  font-weight: 800;
  letter-spacing: 1px;
}

.glare {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle at 50% 0%,
    rgba(255, 255, 255, 0.1) 0%,
    transparent 70%
  );
  pointer-events: none;
  z-index: 50;
}

.monolith::before {
  content: "";
  position: absolute;
  inset: 0;
  border: 1px solid transparent;
  background: linear-gradient(
      to bottom,
      var(--theme),
      transparent,
      var(--theme)
    )
    border-box;
  mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  mask-composite: exclude;
  opacity: 0.2;
  transition: background 0.4s ease;
}

.rarity-tag {
  position: absolute;
  top: 15px;
  right: 15px;
  font-size: 0.5rem;
  font-weight: 900;
  padding: 2px 8px;
  background: var(--theme);
  color: #000;
  transform: skewX(-20deg);
}

</style>
<main class="canvas">
  <div class="anchor">
    <div class="sensors">
      <div class="s1"></div>
      <div class="s2"></div>
      <div class="s3"></div>
      <div class="s4"></div>
      <div class="s5"></div>
      <div class="s6"></div>
      <div class="s7"></div>
      <div class="s8"></div>
      <div class="s9"></div>
    </div>

    <div class="assembly">
      <div class="aura"></div>

      <main class="monolith">
        <div class="glare"></div>
        <div class="aperture">
          <div class="core-light"></div>
        </div>

        <div class="status-hud">
          <div class="hud-cell">
            <span class="hud-v">1450</span>
            <span class="hud-l">HP</span>
          </div>
          <div class="hud-cell">
            <span class="hud-v">60</span>
            <span class="hud-l">ATK</span>
          </div>
          <div class="hud-cell">
            <span class="hud-v">9</span>
            <span class="hud-l">COST</span>
          </div>
        </div>
      </main>

      <header class="band band-top">
        <div class="glare"></div>
        <div class="rarity-tag">LEGENDARY</div>
        <div class="label">Zenith Unit // Class 04</div>
        <p class="title">Void Stalker</p>
      </header>

      <footer class="band band-bot">
        <div class="glare"></div>
        <div class="label">Ability: Chronos Sink</div>
        <div class="desc">
          <p>
            When played, trigger <span class="hl">Singularity</span>. All units
            lose 20% total HP. Gain <span class="hl">+5 Attack</span>
            for every enemy destroyed this turn.
          </p>
        </div>

        <div class="actions">
          <button class="btn">Summon</button>
          <button class="btn" style="border-color: #fff; color: #fff;">
            Transcend
          </button>
        </div>
      </footer>
    </div>
  </div>
</main>
