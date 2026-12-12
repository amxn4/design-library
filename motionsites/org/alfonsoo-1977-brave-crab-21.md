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
Component by alfonsoo_1977: https://uiverse.io/alfonsoo_1977/brave-crab-21
*/

.card-container {
  position: relative;
  width: 380px;
  height: 380px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ambient-glow {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 120%;
  height: 120%;
  background: radial-gradient(
    circle at 50% 40%,
    rgba(246, 175, 255, 0.25) 0%,
    rgba(230, 160, 255, 0.1) 40%,
    transparent 70%
  );
  filter: blur(40px);
  z-index: 0;
  pointer-events: none;
}

.glass-card {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(30px);
  -webkit-backdrop-filter: blur(30px);
  border-radius: 36px;

  border: 1px solid rgba(255, 255, 255, 0.7);
  box-shadow:
    0 30px 60px rgba(0, 0, 0, 0.04),
    0 10px 20px rgba(220, 180, 255, 0.05),
    inset 0 1px 0 rgba(255, 255, 255, 0.9),
    inset 0 -1px 1px rgba(255, 255, 255, 0.3);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.graphic-section {
  flex: 1;
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.graphic-section svg {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
}

.floating-badge {
  position: absolute;
  top: 45px;
  right: 55px;
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, #f081ed, #df6ad4);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12px 24px rgba(223, 106, 212, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.4);
  z-index: 2;
}

.floating-badge svg {
  position: relative;
  width: 20px;
  height: 20px;
  fill: #ffffff;
}

.text-section {
  padding: 0 32px 36px 32px;
  position: relative;
  z-index: 2;
}

.card-title {
  margin: 0 0 8px 0;
  font-size: 21px;
  font-weight: 600;
  color: #111111;
  letter-spacing: -0.4px;
  line-height: 1.2;
}

.card-subtitle {
  margin: 0;
  font-size: 15px;
  color: #a09ea6;
  font-weight: 400;
  line-height: 1.4;
  letter-spacing: -0.1px;
}

</style>
<div class="card-container">
  <div class="ambient-glow"></div>

  <div class="glass-card">
    <div class="graphic-section">
      <svg viewBox="0 0 380 250" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#f29df0" stop-opacity="0.3"></stop>
            <stop offset="50%" stop-color="#ea73e8" stop-opacity="0.8"></stop>
            <stop offset="100%" stop-color="#df5bdc" stop-opacity="0.2"></stop>
          </linearGradient>

          <linearGradient id="topFace" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.9"></stop>
            <stop offset="100%" stop-color="#fae3ff" stop-opacity="0.7"></stop>
          </linearGradient>
          <linearGradient id="leftFace" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#f7b7fb" stop-opacity="0.9"></stop>
            <stop offset="100%" stop-color="#ec8eef" stop-opacity="0.9"></stop>
          </linearGradient>
          <linearGradient id="rightFace" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#ed93f0" stop-opacity="0.9"></stop>
            <stop offset="100%" stop-color="#d96ad9" stop-opacity="0.9"></stop>
          </linearGradient>
        </defs>

        <path
          d="M -20 120 C 60 90, 100 160, 180 120 C 260 80, 280 160, 400 130"
          stroke="url(#lineGrad)"
          stroke-width="1.5"
          stroke-dasharray="4 5"
          fill="none"
        ></path>

        <path
          d="M 200 150 C 250 180, 300 130, 400 130"
          stroke="#df5bdc"
          stroke-width="1"
          stroke-dasharray="2 4"
          fill="none"
          opacity="0.4"
        ></path>

        <g
          transform="translate(190, 130)"
          stroke="rgba(255,255,255,0.4)"
          stroke-width="0.5"
        >
          <g transform="translate(-40, 20)">
            <polygon
              points="0,0 25,-14.5 50,0 25,14.5"
              fill="url(#topFace)"
            ></polygon>
            <polygon
              points="0,0 25,14.5 25,40 0,25.5"
              fill="url(#leftFace)"
            ></polygon>
            <polygon
              points="25,14.5 50,0 50,25.5 25,40"
              fill="url(#rightFace)"
            ></polygon>
            <ellipse
              cx="15"
              cy="-2"
              rx="4"
              ry="2"
              fill="#ffffff"
              opacity="0.6"
            ></ellipse>
            <ellipse
              cx="35"
              cy="-2"
              rx="4"
              ry="2"
              fill="#ffffff"
              opacity="0.6"
            ></ellipse>
          </g>

          <g transform="translate(-15, -10)">
            <polygon
              points="0,0 25,-14.5 50,0 25,14.5"
              fill="url(#topFace)"
            ></polygon>
            <polygon
              points="0,0 25,14.5 25,40 0,25.5"
              fill="url(#leftFace)"
            ></polygon>
            <polygon
              points="25,14.5 50,0 50,25.5 25,40"
              fill="url(#rightFace)"
            ></polygon>
          </g>

          <g transform="translate(-15, -35)">
            <polygon
              points="0,0 25,-14.5 50,0 25,14.5"
              fill="url(#topFace)"
            ></polygon>
            <polygon
              points="0,0 25,14.5 25,40 0,25.5"
              fill="url(#leftFace)"
            ></polygon>
            <polygon
              points="25,14.5 50,0 50,25.5 25,40"
              fill="url(#rightFace)"
            ></polygon>
          </g>

          <g transform="translate(-65, -55)">
            <polygon
              points="0,0 25,-14.5 50,0 25,14.5"
              fill="url(#topFace)"
            ></polygon>
            <polygon
              points="0,0 25,14.5 25,40 0,25.5"
              fill="url(#leftFace)"
            ></polygon>
            <polygon
              points="25,14.5 50,0 50,25.5 25,40"
              fill="url(#rightFace)"
            ></polygon>
            <ellipse
              cx="15"
              cy="-2"
              rx="4"
              ry="2"
              fill="#ffffff"
              opacity="0.6"
            ></ellipse>
            <ellipse
              cx="35"
              cy="-2"
              rx="4"
              ry="2"
              fill="#ffffff"
              opacity="0.6"
            ></ellipse>
          </g>

          <g transform="translate(35, 20)">
            <polygon
              points="0,0 20,-11.5 40,0 20,11.5"
              fill="url(#topFace)"
            ></polygon>
            <polygon
              points="0,0 20,11.5 20,32 0,20.5"
              fill="url(#leftFace)"
            ></polygon>
            <polygon
              points="20,11.5 40,0 40,20.5 20,32"
              fill="url(#rightFace)"
            ></polygon>
          </g>
        </g>
      </svg>

      <div class="floating-badge">
        <svg viewBox="0 0 24 24">
          <path d="M8 5v14l11-7z" stroke-linejoin="round"></path>
          <path d="M7 5h2v14H7z"></path>
        </svg>
      </div>
    </div>

    <div class="text-section">
      <div class="card-title">Smart hiring starts with one link</div>
      <p class="card-subtitle">
        Share a link — receive voice answers, instantly scored.
      </p>
    </div>
  </div>
</div>
