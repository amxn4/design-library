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
Component by narmesh_sah: https://uiverse.io/narmesh_sah/clever-eagle-8
*/

.btn-container {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  padding: 4px;
  width: 224px;
  height: 55px;
  background-color: #000;
  border-radius: 36px;
  border: 6px solid#212326;
  box-shadow: 0 6px#101011;
  transform: scale(1.24);
  cursor: pointer;
  transition: all 0.2s ease;
}
.btn-container:active {
  top: 6px;
  box-shadow: 0 0 2px#ff5900;
}

.btn {
  height: 100%;
  background-color: #131314;
  border: none;
  border-radius: 36px;
  cursor: pointer;
}

.btn1 {
  width: 100%;
  box-shadow:
    inset 1px 1px 1px#212326,
    inset 24px 24px 48px #121213,
    inset -1px -2px 2px#212326;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.reload {
  margin-left: 11%;
  transition: all 0.3s ease;
}
.reload:hover {
  transform: scale(1.024) rotate(-180deg);
  filter: drop-shadow(0 0 6px #000);
}
.reload:hover .reload-clr {
  fill: #ff5900;
}

.rec {
  position: relative;
  color: #606274;
  font-weight: bold;
  margin-right: 11%;
}
.rec::after,
.rec::before {
  content: "";
  position: absolute;
  top: 7px;
  right: -10px;
  width: 4px;
  height: 4px;
  background: #ffb65a;
  border-radius: 50%;
  box-shadow: 0 0 6px #ff5900;
}
.rec::before {
  width: 4.8px;
  height: 4.8px;
  filter: blur(12px);
}

.btn2 {
  position: absolute;
  background: #07090c;
  width: 44%;
  height: 98%;
  border: 4px solid#000;
  border-radius: 36px 6px;
  box-shadow:
    inset 0 1px 2px#212326,
    inset 0 -1px 2px#212326,
    1px 0 2px#212326,
    -1px 0 2px#212326;
  transition: all 0.3s ease;
}
.play {
  position: relative;
  background: none;
  color: #00c3ef;
  font-weight: bolder;
  filter: drop-shadow(0 0 1px#00d0ff);
  transition: all 0.3s ease;
}
.play::after {
  content: "";
  position: absolute;
  left: 0;
  top: 2px;
  width: 100%;
  height: 72%;
  background: rgba(1, 84, 160, 0.48);
  filter: blur(12px);
  transition: all 0.3s ease;
}
.play-btn {
  position: absolute;
  top: 10px;
  opacity: 0;
  transition: all 0.3s ease;
}
.btn2:hover .play-btn {
  opacity: 1;
  left: 64%;
}

.btn2:hover {
  width: 100%;
  border-radius: 36px;
}
.btn2:hover .play {
  letter-spacing: 6px;
  color: #ff5900;
  filter: drop-shadow(0 0 1px#ff5900);
}
.btn2:hover .play::after {
  background: rgba(255, 89, 0, 0.6);
  filter: blur(36px);
}

</style>
<div class="btn-container">
  <button class="btn btn1">
    <svg
      class="reload"
      width="18px"
      height="18px"
      viewBox="0 0 17 17"
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
      xmlns:xlink="http://www.w3.org/1999/xlink"
      fill="#000000"
    >
      <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
      <g
        id="SVGRepo_tracerCarrier"
        stroke-linecap="round"
        stroke-linejoin="round"
      ></g>
      <g id="SVGRepo_iconCarrier">
        <path
          d="M6 8h-6v-6h1v4.109c1.013-3.193 4.036-5.484 7.5-5.484 3.506 0 6.621 2.36 7.574 5.739l-0.963 0.271c-0.832-2.95-3.551-5.011-6.611-5.011-3.226 0.001-6.016 2.276-6.708 5.376h4.208v1zM11 9v1h4.208c-0.693 3.101-3.479 5.375-6.708 5.375-3.062 0-5.78-2.061-6.611-5.011l-0.963 0.271c0.952 3.379 4.067 5.739 7.574 5.739 3.459 0 6.475-2.28 7.5-5.482v4.108h1v-6h-6z"
          fill="#565868"
          class="reload-clr"
        ></path>
      </g>
    </svg>
    <span class="rec">REC</span>
  </button>
  <button class="btn btn2">
    <span class="play">PLAY</span>
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      height="16px"
      width="16px"
      class="play-btn"
    >
      <g stroke-width="0" id="SVGRepo_bgCarrier"></g>
      <g
        stroke-linejoin="round"
        stroke-linecap="round"
        id="SVGRepo_tracerCarrier"
      ></g>
      <g id="SVGRepo_iconCarrier">
        <path
          stroke-linecap="round"
          stroke-width="1.5"
          stroke="#ff5900"
          d="M3 12L3 18.9671C3 21.2763 5.53435 22.736 7.59662 21.6145L10.7996 19.8727M3 8L3 5.0329C3 2.72368 5.53435 1.26402 7.59661 2.38548L20.4086 9.35258C22.5305 10.5065 22.5305 13.4935 20.4086 14.6474L14.0026 18.131"
        ></path>
      </g>
    </svg>
  </button>
</div>
