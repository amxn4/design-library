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
Component by shota_7165: https://uiverse.io/shota_7165/brown-crab-55
*/

.main {
  background: #0e0e0e;
  font-family: "Segoe UI", sans-serif;
  color: white;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  width: 100%;
}

.s-curve {
  position: absolute;
}

.cycles {
  display: flex;
  align-items: center;
  gap: 6px;
}

.charging-path {
  stroke-dasharray: 3000;
  stroke-dashoffset: 3000;
  animation: draw 2s linear forwards;
  filter: drop-shadow(0px 0px 30px #c4c4c4);
}

@keyframes draw {
  to {
    stroke-dashoffset: 0;
  }
}

.battery-percentage {
  position: relative;
  display: flex;
}

.battery-percentage > * {
  font-size: 73px;
}

.digit {
  width: 44px;
  height: 55px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.percent {
  width: 70px;
}

.d1::after {
  content: "0 1 2 3 4 5 6 7";
  position: relative;
}

.d2::after {
  content: "0 1 2 3 4 5 6 7 8 9";
  position: relative;
}

.digit.d1::after {
  animation: animate-1 1s steps(50) forwards;
  display: flex;
  flex-direction: column;
}

.digit.d2::after {
  animation: animate-2 1.2s steps(50) forwards;
}

@keyframes animate-1 {
  0% {
    top: 200px;
  }

  80% {
    top: -300px;
  }

  100% {
    top: -272px;
  }
}

@keyframes animate-2 {
  0% {
    top: 300px;
  }

  80% {
    top: -500px;
  }

  100% {
    top: -492px;
  }
}

.card {
  background: rgba(10, 10, 10, 0.7);
  box-shadow:
    0 4px 20px rgba(0, 0, 0, 0.4),
    inset 0 1px 4px rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 44px;
  padding: 34px;
  width: 300px;
  height: 300px;
}

.bar,
.charging {
  font-size: 21px;
}

.charging {
  color: #989898;
  margin-top: 30px;
  margin-bottom: 16px;
}

.info {
  color: #989898;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.bar {
  height: 6px;
  background: #2a2a2a;
  border-radius: 10px;
  overflow: hidden;
}

.bar-fill {
  width: 0%;
  height: 100%;
  background: linear-gradient(90deg, #00ffcc, #1c6d47, #00ffcc);
  background-size: 200% 100%;
  animation:
    bar-fill-anim 2s ease-in-out forwards,
    animated-gradient 3s linear infinite;
  position: relative;
  border-radius: 12px;
}

@keyframes bar-fill-anim {
  0% {
    width: 0%;
  }

  100% {
    width: 70%;
  }
}

@keyframes animated-gradient {
  0% {
    background-position: 0% 0;
  }

  50% {
    background-position: 100% 0;
  }

  100% {
    background-position: 0% 0;
  }
}

.dynamic-island {
  position: absolute;
  display: flex;
  align-items: center;
  background: rgba(10, 10, 10, 0.7);
  border-radius: 26px;
  box-shadow:
    0 4px 20px rgba(0, 0, 0, 0.4),
    inset 0 1px 4px rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  gap: 12px;
  width: 300px;
  left: 0;
  right: 0;
  margin: auto;
  top: 0;
  opacity: 0;
  transition: 0.3s ease-in;
  padding: 10px 12px;
}

.timer-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  color: #ff9500;
  font-weight: 500;
}

.islend-title {
  font-size: 12px;
  color: #fff;
  margin-top: 4px;
}

.timer-time {
  font-size: 20px;
  margin-top: -2px;
}

.islend-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.off-btn {
  background-color: #2c2c2d;
  color: #fff;
  border-radius: 50px;
  padding: 6px;
  width: 56px;
  text-align: center;
}

.card:hover .dynamic-island {
  opacity: 1;
  top: -100px;
}

</style>
<div class="main">
  <svg
    class="s-curve"
    width="641"
    height="540"
    viewBox="0 0 641 540"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M78.9464 177.699V147.863C78.9464 109.076 115.797 77.6336 161.254 77.6336H479.746C525.203 77.6336 562.054 109.076 562.054 147.863V188.557C562.054 227.344 525.203 258.786 479.746 258.786H161.254C115.797 258.786 78.9464 290.229 78.9464 329.015V392.137C78.9464 430.924 115.797 462.366 161.254 462.366H487.24C528.558 462.366 562.054 433.786 562.054 398.531"
      stroke="#212121"
      stroke-width="10"
      stroke-linecap="round"
    ></path>
    <path
      class="charging-path"
      d="M78.9464 177.699V147.863C78.9464 109.076 115.797 77.6336 161.254 77.6336H479.746C525.203 77.6336 562.054 109.076 562.054 147.863V188.557C562.054 227.344 525.203 258.786 479.746 258.786H161.254C115.797 258.786 78.9464 290.229 78.9464 329.015V392.137C78.9464 430.924 115.797 462.366 161.254 462.366"
      stroke="white"
      stroke-width="10"
      stroke-linecap="round"
    ></path>
  </svg>

  <div class="card">
    <div class="battery-percentage">
      <div class="digit d1"></div>
      <div class="digit d2"></div>
      <span class="digit percent">%</span>
    </div>
    <div class="charging">
      <svg
        width="15"
        height="20"
        viewBox="0 0 15 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M13.1859 8.7209H10.0959V1.52087C10.0959 -0.159126 9.18589 -0.499126 8.07589 0.760874L7.27589 1.67087L0.50589 9.3709C-0.42411 10.4209 -0.03411 11.2809 1.36589 11.2809H4.45589V18.4809C4.45589 20.1609 5.36589 20.5009 6.47589 19.2409L7.27589 18.3309L14.0459 10.6309C14.9759 9.5809 14.5859 8.7209 13.1859 8.7209Z"
          fill="#979797"
        ></path>
      </svg>
      Charging
    </div>
    <div class="info">
      <span>
        <svg
          width="23"
          height="12"
          viewBox="0 0 23 12"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M2.66699 0.5H18.333C19.5296 0.5 20.5 1.47038 20.5 2.66699V9.33301C20.5 10.5296 19.5296 11.5 18.333 11.5H2.66699C1.47038 11.5 0.5 10.5296 0.5 9.33301V2.66699L0.510742 2.44531C0.621597 1.35265 1.54509 0.5 2.66699 0.5Z"
            stroke="#979797"
          ></path>
          <path
            d="M21 4V8C21.8047 7.66122 22.328 6.87313 22.328 6C22.328 5.12687 21.8047 4.33878 21 4"
            fill="#979797"
          ></path>
          <path
            d="M2 2.7C2 2.09249 2.49249 1.6 3.1 1.6H16.9C17.5075 1.6 18 2.09249 18 2.7V9.1C18 9.70751 17.5075 10.2 16.9 10.2H10H3.1C2.49249 10.2 2 9.70751 2 9.1V2.7Z"
            fill="#979797"
          ></path>
        </svg>

        96% Battery Health
      </span>
      <span class="cycles">
        <svg
          width="22"
          height="20"
          viewBox="0 0 22 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M2.66 14.9314C2.47 14.9314 2.28 14.8614 2.13 14.7114C0.76 13.3314 0 11.5114 0 9.5814C0 5.57139 3.25 2.31139 7.25 2.31139L13.32 2.33139L12.23 1.29139C11.93 1.00139 11.92 0.531393 12.21 0.231393C12.5 -0.068607 12.97 -0.078607 13.27 0.211393L15.71 2.55139C15.93 2.76139 16 3.09139 15.89 3.37139C15.78 3.65139 15.5 3.84139 15.19 3.84139L7.25 3.82139C4.08 3.82139 1.5 6.41139 1.5 9.5914C1.5 11.1214 2.1 12.5714 3.19 13.6614C3.48 13.9514 3.48 14.4314 3.19 14.7214C3.04 14.8614 2.85 14.9314 2.66 14.9314Z"
            fill="#979797"
          ></path>
          <path
            d="M8.7499 19.5C8.5599 19.5 8.3799 19.43 8.2299 19.29L5.7899 16.95C5.5699 16.74 5.4999 16.41 5.6099 16.13C5.7299 15.85 6.0099 15.7 6.3099 15.66L14.2599 15.68C17.4299 15.68 20.0099 13.09 20.0099 9.91C20.0099 8.38 19.4099 6.93 18.3199 5.84C18.0299 5.55 18.0299 5.07 18.3199 4.78C18.6099 4.49 19.0899 4.49 19.3799 4.78C20.7499 6.16 21.5099 7.98 21.5099 9.91C21.5099 13.92 18.2599 17.18 14.2599 17.18L8.1899 17.16L9.2799 18.2C9.5799 18.49 9.5899 18.96 9.2999 19.26C9.1399 19.42 8.9499 19.5 8.7499 19.5Z"
            fill="#979797"
          ></path>
        </svg>
        215 Cycles
      </span>
    </div>
    <div class="bar">
      <div class="bar-fill"></div>
    </div>

    <div class="dynamic-island">
      <svg
        width="24"
        height="33"
        viewBox="0 0 24 33"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M21.7473 14.1562H16.651V2.63716C16.651 -0.0505994 15.1501 -0.594551 13.3194 1.42127L12 2.87714L0.834356 15.1961C-0.699477 16.8759 -0.056257 18.2518 2.25274 18.2518H7.34902V29.7708C7.34902 32.4586 8.84987 33.0025 10.6806 30.9867L12 29.5308L23.1656 17.2119C24.6995 15.5321 24.0563 14.1562 21.7473 14.1562Z"
          fill="#FB8B28"
        ></path>
      </svg>
      <div class="islend-wrapper">
        <div class="timer-info">
          <span class="islend-title">Power saving mode</span>
          <span class="timer-time">On</span>
        </div>
        <div class="off-btn">Off</div>
      </div>
    </div>
  </div>
</div>

<p hidden="">Created in 2 hours, code needs improvements!</p>
