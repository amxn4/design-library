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
Component by Zain-Muhammad: https://uiverse.io/Zain-Muhammad/smooth-lionfish-30
*/

.battery-widget-wrapper {
  position: relative;
  transition: all 0.3s ease-in-out;
  cursor: pointer;
  padding: 20px;
}
.battery-widget-wrapper svg path {
  stroke: url(#animatedWhiteGradient);
  stroke-dasharray: 1200;
  stroke-dashoffset: 1200;
  animation: drawPath 3s infinite;
}

@keyframes drawPath {
  0% {
    stroke-dashoffset: 1200;
  }
  100% {
    stroke-dashoffset: 0;
  }
}
.battery-widget-wrapper:hover svg path {
  stroke: url(#hoverGradient);
  filter: drop-shadow(0 0 4px #4caf50);
  animation: drawFast 1.5s forwards;
}
@keyframes drawFast {
  from {
    stroke-dashoffset: 1200;
  }
  to {
    stroke-dashoffset: 0;
  }
}
.battery-widget-wrapper:hover {
  transform: scale(1.05) rotate(2deg);
  transition: all 0.3s ease-in-out;
}
.battery-card {
  height: 205px;
  width: 205px;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -51%);
  background: D9D9D9;
  background: linear-gradient(
    70deg,
    rgba(0, 0, 0, 0.6) 0%,
    rgba(0, 0, 0, 0.8) 22%,
    rgba(0, 0, 0, 0.9) 43%,
    rgba(0, 0, 0, 0.8) 71%,
    rgba(0, 0, 0, 0.8) 99%
  );
  border: 1px solid #ffffff;
  color: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  padding: 20px;
  row-gap: 16px;
  border-radius: 30px;
  transition: 0.3s ease-in-out;
}
.battery-widget-wrapper:hover .battery-card {
  border: 1px solid #4caf50;
}
.battery-card:hover > div {
  color: #4caf50;
  transition: 0.3s ease-in-out;
}
.other-metrics {
  display: flex;
  flex-direction: column;
  row-gap: 10px;
}
.battery-percentage {
  font-size: 30px;
  font-weight: 500;
}
.battery-charged {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  column-gap: 4px;
  width: 100%;
}
.battery-metrics {
  display: flex;
  align-items: center;
  column-gap: 4px;
  font-size: 12px;
  text-transform: uppercase;
}
.battery-status {
  appearance: none; /* reset default styling */
}
/* WebKit (Chrome, Edge, Safari) */
.battery-status::-webkit-progress-bar {
  background-color: rgb(106, 99, 99);
  border-radius: 4px;
  height: 4px;
}
.battery-status::-webkit-progress-value {
  background-color: #4caf50; /* fill color */
  border-radius: 4px;
}
/* Firefox */
.battery-status::-moz-progress-bar {
  background-color: #4caf50; /* fill color */
  border-radius: 4px;
  height: 4px;
}

</style>
<div class="battery-widget-wrapper">
  <svg
    width="274"
    height="274"
    viewBox="0 0 274 274"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient
        id="animatedWhiteGradient"
        x1="0%"
        y1="0%"
        x2="100%"
        y2="0%"
      >
        <stop offset="0%" stop-color="white"></stop>
        <stop offset="100%" stop-color="white"></stop>
      </linearGradient>

      <linearGradient id="hoverGradient" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#4caf50"></stop>
        <stop offset="100%" stop-color="#4caf50"></stop>
      </linearGradient>

      <filter
        id="filter0_d_41_4"
        x="0"
        y="0"
        width="274"
        height="274"
        filterUnits="userSpaceOnUse"
        color-interpolation-filters="sRGB"
      >
        <feFlood flood-opacity="0" result="BackgroundImageFix"></feFlood>
        <feColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        ></feColorMatrix>
        <feOffset></feOffset>
        <feGaussianBlur stdDeviation="7"></feGaussianBlur>
        <feComposite in2="hardAlpha" operator="out"></feComposite>
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"
        ></feColorMatrix>
        <feBlend
          mode="normal"
          in2="BackgroundImageFix"
          result="effect1_dropShadow_41_4"
        ></feBlend>
        <feBlend
          mode="normal"
          in="SourceGraphic"
          in2="effect1_dropShadow_41_4"
          result="shape"
        ></feBlend>
      </filter>
    </defs>

    <g filter="url(#filter0_d_41_4)">
      <path
        d="M17 103.076V53C17 33.1178 33.1178 17 53 17H221C240.882 17 257 33.1178 257 53V90.8505C257 108.871 243.676 124.116 225.817 126.527L48.183 150.511C30.3244 152.922 17 168.167 17 186.187V221C17 240.882 33.1178 257 53 257H221C240.882 257 257 240.882 257 221V178.013"
        stroke="url(#animatedWhiteGradient)"
        stroke-width="6"
        stroke-linecap="round"
        stroke-dasharray="1200"
        stroke-dashoffset="1200"
      ></path>
    </g>
  </svg>
  <div class="battery-card">
    <div class="battery-percentage">69%</div>
    <div class="battery-metrics">
      <svg
        fill="currentColor"
        width="24px"
        viewBox="0 -960 960 960"
        height="16px"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="m422-232 207-248H469l29-227-185 267h139l-30 208ZM320-80l40-280H160l360-520h80l-40 320h240L400-80h-80Zm151-390Z"
        ></path>
      </svg>
      Charging
    </div>
    <div class="other-metrics">
      <div class="battery-metrics">
        <svg
          fill="currentColor"
          width="24px"
          viewBox="0 -960 960 960"
          height="16px"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M640-290h80v-380h-80v380Zm-480 80q-33 0-56.5-23.5T80-290v-380q0-33 23.5-56.5T160-750h560q33 0 56.5 23.5T800-670v90h20q25 0 42.5 17.5T880-520v80q0 26-17.5 43T820-380h-20v90q0 33-23.5 56.5T720-210H160Z"
          ></path>
        </svg>
        96% Battery Health
      </div>
      <div class="battery-metrics">
        <svg
          fill="currentColor"
          width="24px"
          viewBox="0 -960 960 960"
          height="16px"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M482-160q-134 0-228-93t-94-227v-7l-64 64-56-56 160-160 160 160-56 56-64-64v7q0 100 70.5 170T482-240q26 0 51-6t49-18l60 60q-38 22-78 33t-82 11Zm278-161L600-481l56-56 64 64v-7q0-100-70.5-170T478-720q-26 0-51 6t-49 18l-60-60q38-22 78-33t82-11q134 0 228 93t94 227v7l64-64 56 56-160 160Z"
          ></path>
        </svg>
        215 Cycles
      </div>
    </div>
    <div class="battery-charged">
      <progress max="100" value="100" class="battery-status"></progress>
      <progress max="100" value="100" class="battery-status"></progress>
      <progress max="100" value="100" class="battery-status"></progress>
      <progress max="100" value="100" class="battery-status"></progress>
      <progress max="100" value="32" class="battery-status"></progress>
      <progress max="100" value="0" class="battery-status"></progress>
    </div>
  </div>
</div>
