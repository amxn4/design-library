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
Component by germany_1862: https://uiverse.io/germany_1862/helpless-monkey-96
*/

.button {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  padding-right: 0;
  font-size: 21px;
  font-weight: 700;
  font-family: "Stack Sans Text", sans-serif;
  padding: 10px 20px;
  background-color: white;
  border-radius: 15px;
  position: relative;
  letter-spacing: 1px;
  border: none;
  box-shadow: 0 0 2px rgba(0, 0, 0, 0.3);
  position: relative;
  height: 56px;
  transition: all ease 0.5s;
}
.button .start {
  text-shadow: 0px -1px 1px rgb(255, 251, 251);
  color: rgba(39, 39, 39, 0.705);
  transition: all ease 1s;
  z-index: 10000000000;
}
.shadow::before {
  content: "";
  position: absolute;
  inset: 0;
  width: 20%;
  left: 80%;
  height: 30px;
  transform: translateY(10px);
  box-shadow:
    10px -25px 40px#FF93D7,
    10px -25px 100px#FF93D7,
    10px 25px 40px #ffed48,
    10px 25px 100px #ffed48,
    -20px 25px 40px #a75fe4,
    -20px 25px 1000px #a75fe4,
    -20px -20px 40px #00d4ff,
    -20px -20px 100px #00d4ff;
  z-index: -1;
}
.arrow1 {
  width: 40px;
  color: white;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(
    65deg,
    rgba(255, 147, 215, 1) 0%,
    rgba(255, 237, 72, 1) 100%
  );
  padding: 5px;
  border: 1.3px solid greenyellow;
  border-radius: 10px;
  margin-right: -15px;
  transition: all ease 0.5s;
  z-index: 10000000000000;
}
.button:focus .arrow1 {
  animation: frist-svg 0.5s ease forwards;
  transform: translateX(180px);
}
.button:focus .start {
  transform: translateX(10px);
  animation:
    first-text 2s ease-in forwards 0.5s,
    first-text-speed 3s ease 1s;
}
.button:focus {
  animation: shadow 5s ease-in infinite;
}
@keyframes shadow {
  0% {
    box-shadow:
      -20px -10px 40px #00d4ff,
      -20px -10px 100px #00d4ff,
      10px 10px 40px #ffed48,
      10px 10px 100px #ffed48;
  }
  25% {
    box-shadow:
      15px -10px 40px#FF93D7,
      15px -10px 100px#FF93D7,
      10px 10px 40px #ffed48,
      10px 10px 100px #ffed48;
  }
  50% {
    box-shadow:
      -20px 10px 40px #a75fe4,
      -20px 10px 100px #a75fe4,
      -20px -10px 40px #00d4ff,
      -20px -10px 100px #00d4ff;
  }
  75% {
    box-shadow:
      15px -10px 40px#FF93D7,
      15px -10px 100px#FF93D7,
      10px 10px 40px #ffed48,
      10px 10px 100px #ffed48,
      -20px 10px 40px #a75fe4,
      -20px 10px 100px #a75fe4,
      -20px -10px 40px #00d4ff,
      -20px -10px 100px #00d4ff;
  }
  100% {
    box-shadow:
      -20px 10px 50px #ffefc1,
      -20px 10px 100px #ffefc1,
      -20px -10px 50px #971c1c,
      -20px -10px 100px #971c1c;
  }
}
.button:focus .a1::before {
  width: 230px;

  animation: showHide1 6s ease forwards 1.6s;
}
.a1::before {
  content: "";
  inset: 0;
  visibility: hidden;
  position: absolute;
  background-color: black;
  border-radius: 15px;
  transform-origin: left;
  width: 0;
  opacity: 0;
}
.button:focus .arrow3 {
  animation:
    text-an 2.8s linear 4s,
    text-an1 2.35s ease 2s;
}
.arrow3 {
  color: white;
  position: absolute;
  top: 50%;
  opacity: 0;
  transform: translateY(-50%);
}
.button:focus .text1 {
  animation:
    text-an 2.8s linear 4s,
    text-an1 2.35s ease 2s;
}
.text1 {
  color: white;
  position: absolute;
  top: 50%;
  left: 25%;
  opacity: 0;
  letter-spacing: 10px;
  text-transform: capitalize;
  font-size: 24px;
  transform: translateY(-50%);
}
@keyframes text-an {
  0% {
    transform: translateY(-50%);
  }

  20% {
    transform: translateY(-40px);
  }

  80% {
    transform: translateY(-80px);
  }

  100% {
    transform: translatey(-100px);

    visibility: hidden;
  }
}
@keyframes text-an1 {
  0% {
    opacity: 0;
    visibility: hidden;
  }

  20% {
    opacity: 1;
    visibility: visible;
  }

  80% {
    opacity: 1;
    visibility: visible;
  }

  100% {
    opacity: 0;

    visibility: hidden;
  }
}
.button:focus .arrow2 {
  opacity: 1;
  animation: showHide3 1.1s linear forwards 4.4s;
}
.arrow2 {
  position: absolute;
  top: 25%;
  left: 0%;
  opacity: 0;
  transition: opacity ease 2s 4s;
  color: rgb(255, 255, 255);
}
.button:focus .a2::before {
  width: 210px;
  animation: showHide2 3s linear forwards 5s;
}
.a2::before {
  content: "";
  inset: 0;
  position: absolute;
  background-color: rgb(255, 255, 255);
  border-radius: 15px;
  transform-origin: left;
  width: 0;
  opacity: 0;
}
.button:focus .t1 {
  animation: anime 2s ease forwards;
  animation-delay: calc(var(--i) * 1.05s);
}
.t1 {
  opacity: 0;
  color: rgb(0, 0, 0);
}
.t11 {
  position: absolute;
  top: 25%;
  left: 32%;
}
.t12 {
  position: absolute;
  top: 25%;
  left: 42%;
}
.t13 {
  position: absolute;
  top: 25%;
  left: 52%;
}
.t14 {
  position: absolute;
  top: 25%;
  left: 62%;
}

@keyframes anime {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes frist-svg {
  0% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
@keyframes first-text {
  0%,
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
@keyframes first-text-speed {
  from {
    transform: translateX(10px);
  }
  to {
    transform: translateX(125px);
  }
}

@keyframes showHide1 {
  0% {
    opacity: 0;
    visibility: hidden;
    width: 0;
    transform-origin: left;
  }

  20% {
    opacity: 1;
    visibility: visible;
    width: 210px;
  }

  80% {
    opacity: 1;
    visibility: visible;
    width: 210px;
  }

  100% {
    opacity: 0;
    visibility: hidden;
    width: 0;
    transform-origin: right;
  }
}

@keyframes showHide2 {
  0% {
    opacity: 0;
    visibility: hidden;
    width: 0;
    transform-origin: left;
  }

  20% {
    opacity: 1;
    visibility: visible;
    width: 210px;
  }

  80% {
    opacity: 1;
    visibility: visible;
    width: 210px;
  }

  100% {
    opacity: 0;
    visibility: hidden;
    width: 0;
    transform-origin: right;
  }
}
@keyframes showHide3 {
  0% {
    opacity: 0;
    visibility: hidden;
    transform: translateX(0px);
  }

  20% {
    opacity: 1;
    visibility: visible;
  }

  80% {
    opacity: 1;
    visibility: visible;
  }

  100% {
    opacity: 0;
    transform: translateX(180px);

    visibility: hidden;
  }
}
.c3 {
  position: absolute;
  top: 0%;
  height: 100%;
  width: 25%;
  left: 25%;
  background: linear-gradient(
    178deg,
    rgba(0, 212, 255, 0.64) 0%,
    rgba(167, 95, 228, 0.72) 100%
  );
  z-index: 1000000000000000000000;
  opacity: 0;
  transition: all ease 1s;
}
.c4 {
  position: absolute;
  top: 0%;
  left: 50%;
  height: 100%;
  width: 25%;
  background: linear-gradient(
    178deg,
    rgba(0, 212, 255, 0.64) 0%,
    rgba(167, 95, 228, 0.72) 100%
  );
  opacity: 0;
  z-index: 1000000000000000000000;
  transition: all ease 1s;
}
.c5 {
  position: absolute;
  top: 0%;
  height: 100%;
  width: 25%;
  left: 75%;
  border-radius: 0px 15px 15px 0px;
  background: linear-gradient(
    178deg,
    rgba(0, 212, 255, 0.64) 0%,
    rgba(167, 95, 228, 0.72) 100%
  );
  opacity: 0;
  z-index: 1000000000000000000000;
  transition: all ease 1s;
}
.c6 {
  position: absolute;
  top: 0%;
  left: 0%;
  height: 100%;
  width: 25%;
  border-radius: 15px 0px 0px 15px;
  background: linear-gradient(
    178deg,
    rgba(0, 212, 255, 0.64) 0%,
    rgba(167, 95, 228, 0.72) 100%
  );
  opacity: 0;
  z-index: 1;
  transition: all ease 1s;
}

.c4:hover {
  opacity: 1;
}
.c3:hover {
  opacity: 1;
}
.c5:hover {
  opacity: 1;
}
.c6:hover {
  opacity: 1;
}
.star1 {
  position: absolute;
  top: 0;
  right: 0;
  color: #ffcc00;
  opacity: 0;
  animation: star-anim 4s ease forwards 8s;
}
@keyframes star-anim {
  0% {
    opacity: 0;
    transform: translateY(0px);
    filter: drop-shadow(0 0 20px #ffcc00);
  }
  20% {
    opacity: 0.5;
    transform: translateY(-70px);
    filter: drop-shadow(0 0 20px #ffcc00, 0 0 50px #ffcc00);
  }
  80% {
    opacity: 1;
    transform: translateY(-70px);
    transform: translateX(-10px);
    filter: drop-shadow(0 0 20px #ffcc00, 0 0 50px #ffcc00, 0 0 100px #ffcc00);
  }
  100% {
    opacity: 0;
    transform: translateY(-80px);
    filter: drop-shadow(0 0 20px #ffcc00, 0 0 50px #ffcc00, 0 0 100px #ffcc00);
  }
}
.star2 {
  position: absolute;
  top: 0;
  right: 180px;
  color: #ffcc00;
  animation: star-anim1 3s ease forwards 8s;
  opacity: 0;
}
@keyframes star-anim1 {
  0% {
    opacity: 0;
    transform: translateY(0px);
    filter: drop-shadow(0 0 20px #ffcc00);
  }
  20% {
    opacity: 0.5;
    transform: translateY(-70px);
    filter: drop-shadow(0 0 20px #ffcc00, 0 0 50px #ffcc00);
  }
  80% {
    opacity: 1;
    transform: translateY(-70px);
    transform: translateX(10px);
    filter: drop-shadow(0 0 20px #ffcc00, 0 0 50px #ffcc00, 0 0 100px #ffcc00);
  }
  100% {
    opacity: 0;
    transform: translateY(-80px);
    filter: drop-shadow(0 0 20px #ffcc00, 0 0 50px #ffcc00, 0 0 100px #ffcc00);
  }
}

</style>
<button class="button">
  <div class="col c3"></div>
  <div class="col c4"></div>
  <div class="col c5"></div>
  <div class="col c6"></div>
  <div class="a1"></div>
  <div class="text1"><span>bruh</span></div>
  <div class="arrow3">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="30"
      height="30"
      viewBox="0 0 24 24"
    >
      <defs>
        <mask id="lineMdLightDark0">
          <circle cx="7.5" cy="7.5" r="5.5" fill="#fff"></circle>
          <circle cx="7.5" cy="7.5" r="5.5"></circle>
        </mask>
        <mask id="lineMdLightDark1">
          <g fill="#fff">
            <circle cx="12" cy="9" r="5.5"></circle>
            <g fill-opacity="0"></g>
          </g>
          <path d="M0 10h26v5h-26z"></path>
          <path
            fill="none"
            stroke="#fff"
            stroke-dasharray="26"
            stroke-dashoffset="26"
            stroke-linecap="round"
            stroke-width="2"
            d="M1 12h22"
          ></path>
        </mask>
        <symbol id="lineMdLightDark2">
          <path d="M0 0"></path>
        </symbol>
      </defs>
      <g fill="currentColor">
        <rect
          width="13"
          height="13"
          x="1"
          y="1"
          mask="url(#lineMdLightDark0)"
        ></rect>
        <path
          d="M-2 11h28v13h-28z"
          mask="url(#lineMdLightDark1)"
          transform="rotate(-45 12 12)"
        ></path>
      </g>
    </svg>
  </div>
  <div class="a2"></div>
  <div class="arrow2">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="30"
      height="30"
      viewBox="0 0 24 24"
    >
      <mask id="lineMdCarLight0">
        <g
          fill="none"
          stroke="#fff"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
        >
          <path stroke-dasharray="8" stroke-dashoffset="8" d="M11 6h-6"></path>
          <path stroke-dasharray="8" stroke-dashoffset="8" d="M11 10h-6"></path>
          <path stroke-dasharray="8" stroke-dashoffset="8" d="M11 14h-6"></path>
          <path stroke-dasharray="8" stroke-dashoffset="8" d="M11 18h-6"></path>
          <path
            stroke="#000"
            stroke-width="6"
            d="M21 12c0 -3.31 -3.5 -6.25 -8.25 -6.25c-0.5 0 -1.75 2.75 -1.75 6.25c0 3.5 1.25 6.25 1.75 6.25c4.75 0 8.25 -2.94 8.25 -6.25Z"
          ></path>
          <path
            stroke-dasharray="40"
            stroke-dashoffset="40"
            d="M21 12c0 -3.31 -3.5 -6.25 -8.25 -6.25c-0.5 0 -1.75 2.75 -1.75 6.25c0 3.5 1.25 6.25 1.75 6.25c4.75 0 8.25 -2.94 8.25 -6.25Z"
          ></path>
        </g>
      </mask>
      <rect
        width="24"
        height="24"
        fill="currentColor"
        mask="url(#lineMdCarLight0)"
      ></rect>
    </svg>
  </div>

  <span style="--i:6;" class="t1 t11">D</span>
  <span style="--i:6.4;" class="t1 t12">O</span>
  <span style="--i:6.8;" class="t1 t13">N</span>
  <span style="--i:7.2;" class="t1 t14">E</span>
  <span class="start">Get start</span>
  <div class="shadow"></div>
  <div class="arrow1">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="30"
      height="30"
      viewBox="0 0 24 24"
    >
      <g transform="translate(24 0) scale(-1 1)">
        <g
          fill="none"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
        >
          <path
            stroke-dasharray="14"
            stroke-dashoffset="14"
            d="M19 12H5.5"
          ></path>
          <path
            stroke-dasharray="8"
            stroke-dashoffset="8"
            d="M5 12L10 17M5 12L10 7"
          ></path>
        </g>
      </g>
    </svg>
  </div>
  <div class="star1">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="30"
      height="30"
      viewBox="0 0 24 24"
    >
      <path
        fill="currentColor"
        fill-opacity="0"
        stroke="currentColor"
        stroke-dasharray="64"
        stroke-dashoffset="64"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        d="M12 3L14.35 8.76L20.56 9.22L15.8 13.24L17.29 19.28L12 16L6.71 19.28L8.2 13.24L3.44 9.22L9.65 8.76Z"
      ></path>
    </svg>
  </div>
  <div class="star2">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="30"
      height="30"
      viewBox="0 0 24 24"
    >
      <path
        fill="currentColor"
        fill-opacity="0"
        stroke="currentColor"
        stroke-dasharray="64"
        stroke-dashoffset="64"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        d="M12 3L14.35 8.76L20.56 9.22L15.8 13.24L17.29 19.28L12 16L6.71 19.28L8.2 13.24L3.44 9.22L9.65 8.76Z"
      ></path>
    </svg>
  </div>
</button>
