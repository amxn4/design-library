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
Component by faelpatrick: https://uiverse.io/faelpatrick/wonderful-wombat-61
*/

.button {
  border: none;
  background-color: #0000;
}

.base1 {
  width: 310px;
  height: 90px;
  background: #eeeeeef0;
  border-radius: 80px;
  display: flex;
  justify-content: center;
  align-items: center;
  box-sizing: border-box;
  transition: all 0.4s ease-in-out;
  z-index: 20;
}

.base2 {
  width: 280px;
  height: 78px;
  position: relative;
  box-sizing: border-box;
  display: flex;
  /* display: none; */
  justify-content: center;
  align-items: center;
  border-radius: 40px;
  z-index: 200;
  transition: all 0.4s ease-in-out;
  background: linear-gradient(to bottom, #bee451aa, #faf33faa),
    linear-gradient(to right, #00000020 0%, rgba(0, 0, 0, 1) 100%);
  box-shadow:
    15px 49px 15px 0 #0000,
    6px 18px 10px 0 rgba(0, 0, 0, 0.08),
    3px 8px 8px 0 rgba(0, 0, 0, 0.13),
    3px 8px 8px 0 rgba(0, 0, 0, 0.015),
    inset 0 0.5px 0 0 rgba(255, 255, 184, 0.5),
    0.2px 0.2px 1px 0.5px rgba(0, 0, 0, 0.1),
    1px 1px 0.5px 0.5px rgba(255, 255, 255, 0.1),
    -1px -1px 0.5px 0.5px rgba(0, 0, 0, 0.15),
    0px 5px 2px 0px #878787,
    0px 7px 1px 0px #ffffff,
    0px 6px 10px 1px rgba(0, 0, 0, 0.006),
    9px 31px 13px 0px rgba(0, 0, 0, 0.006);
}
.base3 {
  box-sizing: border-box;
  width: 280px;
  height: 80px;
  position: relative;
  top: -8px;
  display: flex;
  z-index: 300;
  justify-content: center;
  align-items: center;
  border-radius: 40px;
  background: linear-gradient(to bottom, #bee451, #faf33f);
  transition: all 0.4s ease-in-out;
  box-shadow: inset 0 1px 0 0 rgba(255, 252, 184, 0.5);
}
.base4 {
  box-sizing: border-box;
  cursor: pointer;
  font-family: "Bookman-Medium";
  width: 260px;
  height: 60px;
  position: relative;
  border: none;
  z-index: 400;
  border-radius: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(45deg, #ffffff20, #fcff54);
  box-shadow:
    0 2px 0 0 #ffffff,
    inset 0 4px 10px 0 #97bf4480,
    inset 6px 12px 2px 0 rgba(0, 0, 0, 0.08),
    inset 0 5px 1px 0 #97bf44,
    inset 3px 12px 20px 0 #97bf4460;
}

.svg {
  filter: drop-shadow(0 1px 0 #fff8);
  margin-top: 8px;
}

.button:active .base2 {
  box-shadow:
    15px 49px 15px 0 #0000,
    0px 5px 2px 0px #878787,
    0px 7px 1px 0px #ffffff;
}
.button:active .base3 {
  top: 0px;
  height: 80px;
  width: 278px;
  box-shadow:
    6px 6px 6px 0 rgba(0, 0, 0, 0.05),
    3px 6px 6px 0 rgba(0, 0, 0, 0.1),
    3px 6px 6px 0 rgba(0, 0, 0, 0.12),
    inset 0 0.5px 0 0 rgba(255, 255, 184, 0.5),
    0.2px 0.2px 0.5px 0.5px rgba(0, 0, 0, 0.25),
    1px 1px 0.5px 0.5px rgba(255, 255, 255, 0.5),
    -1px -1px 0.5px 0.5px rgba(0, 0, 0, 0.12),
    9px 31px 13px 0px rgba(174, 22, 22, 0.02);
}
.button:active .base4 {
  top: -4px;
  box-shadow:
    0 2px 0 0 #ffffff,
    inset 0 4px 10px 0 #97bf4480,
    inset 6px 12px 2px 0 rgba(0, 0, 0, 0.08),
    inset 0 5px 1px 0 #97bf44;
  transition: all 0.4s ease-in-out;
}
/* Conners */
.container {
  /* background-color: #c3c3c3; */
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: auto;
  border-radius: 10px;
  width: 310px;
  height: 90px;
  /* padding-bottom: 4px; */
  position: relative;
  box-sizing: border-box;
  transition: all 0.4s ease-in-out;
}

.corner {
  /* background-color: #c3c3c3; */
  width: 26px;
  height: 26px;
  border-radius: 6px;
  position: absolute;

  background-size: cover;
  background-repeat: no-repeat;
}
.corner {
  background: #c3c3c320;
  border-radius: 20% 4% 100% 3% / 20% 1% 100% 3%;
  box-shadow:
    inset 1px 1px 7px rgba(0, 0, 0, 0.25),
    3px 3px 4px rgba(255, 255, 255, 0.75);
  z-index: -1;
}
.corner svg {
  display: none;
}
/* Posições */
.p-tl {
  top: 0;
  left: 0;
  /* transform: rotate(-90deg); */
}
.p-tr {
  top: 0;
  right: 0;
  transform: rotate(-270deg);
}
.p-bl {
  bottom: 0;
  left: 0;
  transform: rotate(270deg);
}
.p-br {
  bottom: 0;
  right: 0;
  transform: rotate(-180deg);
}

</style>
<div class="container">
  <button class="button">
    <div class="base1">
      <div class="base2">
        <div class="base3">
          <div class="base4">
            <div class="content">
              <svg
                class="svg"
                width="120"
                height="30"
                viewBox="0 0 50 9"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g filter="url(#filter0_d_4605_2426)">
                  <path
                    d="M0.517059 7.461V0.979511H1.47076V6.59063H4.54484V7.461H0.517059ZM7.17165 7.54433C5.70869 7.54433 4.75498 6.47026 4.75498 5.08137C4.75498 3.67396 5.71795 2.60914 7.16239 2.60914C8.56054 2.60914 9.44017 3.71099 9.44017 4.97026V5.40544H5.69017C5.81054 6.31285 6.42165 6.711 7.17165 6.711C7.93091 6.711 8.42165 6.24803 8.5698 5.83137L9.28276 6.211C9.07906 6.73878 8.43091 7.54433 7.17165 7.54433ZM5.71795 4.62766H8.47721C8.46795 4.03507 7.96795 3.42396 7.15313 3.42396C6.44943 3.42396 5.87535 3.84062 5.71795 4.62766ZM11.9211 7.55359C10.9674 7.55359 10.2729 6.94248 10.2729 6.07211C10.2729 5.23877 10.8563 4.63692 11.9303 4.56285L13.3377 4.47025V4.4147C13.3377 3.961 12.9211 3.44248 12.1618 3.44248C11.4303 3.44248 11.0877 3.9147 10.9674 4.26655L10.2359 3.89618C10.4489 3.30359 11.0414 2.60914 12.1711 2.60914C13.5229 2.60914 14.2544 3.54433 14.2544 4.45174V7.461H13.3377V6.9147C13.0877 7.29433 12.5322 7.55359 11.9211 7.55359ZM11.1989 6.05359C11.1989 6.47952 11.5507 6.73878 12.0137 6.73878C12.8563 6.73878 13.3563 6.1647 13.3563 5.54433V5.24803L11.9952 5.34063C11.5414 5.3684 11.1989 5.59989 11.1989 6.05359ZM15.733 7.461V2.69248H16.6589V3.54433L18.4645 2.59062V3.59062L16.6589 4.48877V7.461H15.733ZM19.5307 7.461V2.69248H20.4567V3.28507C20.7067 2.88692 21.1789 2.60914 21.827 2.60914C22.8826 2.60914 23.6233 3.39618 23.6233 4.42396V7.461H22.6974V4.64618C22.6974 3.90544 22.2067 3.47951 21.577 3.47951C20.9382 3.47951 20.4567 3.94248 20.4567 4.64618V7.461H19.5307ZM27.4539 7.461V0.979511H28.7502L30.7132 6.1647L32.6762 0.979511H33.9632V7.461H33.0373V2.56285L31.1669 7.461H30.241L28.3799 2.56285V7.461H27.4539ZM37.7186 7.54433C36.2556 7.54433 35.2093 6.50729 35.2093 5.08137C35.2093 3.65544 36.2648 2.60914 37.7186 2.60914C39.1723 2.60914 40.2278 3.65544 40.2278 5.08137C40.2278 6.49803 39.1815 7.54433 37.7186 7.54433ZM36.1445 5.08137C36.1445 6.02581 36.8389 6.69248 37.7186 6.69248C38.6074 6.69248 39.2926 6.02581 39.2926 5.08137C39.2926 4.13692 38.6074 3.47025 37.7186 3.47025C36.8297 3.47025 36.1445 4.13692 36.1445 5.08137ZM41.3859 7.461V2.69248H42.3118V3.54433L44.1174 2.59062V3.59062L42.3118 4.48877V7.461H41.3859ZM47.048 7.54433C45.585 7.54433 44.6313 6.47026 44.6313 5.08137C44.6313 3.67396 45.5943 2.60914 47.0387 2.60914C48.4369 2.60914 49.3165 3.71099 49.3165 4.97026V5.40544H45.5665C45.6869 6.31285 46.298 6.711 47.048 6.711C47.8073 6.711 48.298 6.24803 48.4461 5.83137L49.1591 6.211C48.9554 6.73878 48.3073 7.54433 47.048 7.54433ZM45.5943 4.62766H48.3535C48.3443 4.03507 47.8443 3.42396 47.0295 3.42396C46.3258 3.42396 45.7517 3.84062 45.5943 4.62766Z"
                    fill="#404040"
                  ></path>
                </g>
                <defs>
                  <filter
                    id="filter0_d_4605_2426"
                    x="0.51709"
                    y="0.979523"
                    width="48.7993"
                    height="7.08847"
                    filterUnits="userSpaceOnUse"
                    color-interpolation-filters="sRGB"
                  >
                    <feFlood
                      flood-opacity="0"
                      result="BackgroundImageFix"
                    ></feFlood>
                    <feColorMatrix
                      in="SourceAlpha"
                      type="matrix"
                      values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                      result="hardAlpha"
                    ></feColorMatrix>
                    <feOffset dy="0.514404"></feOffset>
                    <feComposite in2="hardAlpha" operator="out"></feComposite>
                    <feColorMatrix
                      type="matrix"
                      values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.7 0"
                    ></feColorMatrix>
                    <feBlend
                      mode="normal"
                      in2="BackgroundImageFix"
                      result="effect1_dropShadow_4605_2426"
                    ></feBlend>
                    <feBlend
                      mode="normal"
                      in="SourceGraphic"
                      in2="effect1_dropShadow_4605_2426"
                      result="shape"
                    ></feBlend>
                  </filter>
                </defs>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  </button>
  <div class="corner p-tl">
    <svg viewBox="0 0 8 7" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M5.81884 0.172577H1.14524C0.655452 0.172577 0.442813 0.792323 0.829431 1.09303L0.940934 1.17975C2.96329 2.7527 4.78193 4.57133 6.35488 6.5937L6.4416 6.7052C6.74231 7.09182 7.36205 6.87918 7.36205 6.38938V1.71579C7.36205 0.863496 6.67113 0.172577 5.81884 0.172577Z"
        fill="url(#paint0_linear_4605_2415)"
      ></path>
      <defs>
        <linearGradient
          id="paint0_linear_4605_2415"
          x1="-0.354004"
          y1="-1.51531"
          x2="6.39755"
          y2="5.71849"
          gradientUnits="userSpaceOnUse"
        >
          <stop stop-color="#C3C3C3"></stop>
          <stop offset="1" stop-color="#D9D9D9"></stop>
        </linearGradient>
      </defs>
    </svg>
  </div>
  <div class="corner p-tr">
    <svg viewBox="0 0 8 7" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M5.81884 0.172577H1.14524C0.655452 0.172577 0.442813 0.792323 0.829431 1.09303L0.940934 1.17975C2.96329 2.7527 4.78193 4.57133 6.35488 6.5937L6.4416 6.7052C6.74231 7.09182 7.36205 6.87918 7.36205 6.38938V1.71579C7.36205 0.863496 6.67113 0.172577 5.81884 0.172577Z"
        fill="url(#paint0_linear_4605_2415)"
      ></path>
      <defs>
        <linearGradient
          id="paint0_linear_4605_2415"
          x1="-0.354004"
          y1="-1.51531"
          x2="6.39755"
          y2="5.71849"
          gradientUnits="userSpaceOnUse"
        >
          <stop stop-color="#C3C3C3"></stop>
          <stop offset="1" stop-color="#D9D9D9"></stop>
        </linearGradient>
      </defs>
    </svg>
  </div>
  <div class="corner p-bl">
    <svg viewBox="0 0 8 7" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M5.81884 0.172577H1.14524C0.655452 0.172577 0.442813 0.792323 0.829431 1.09303L0.940934 1.17975C2.96329 2.7527 4.78193 4.57133 6.35488 6.5937L6.4416 6.7052C6.74231 7.09182 7.36205 6.87918 7.36205 6.38938V1.71579C7.36205 0.863496 6.67113 0.172577 5.81884 0.172577Z"
        fill="url(#paint0_linear_4605_2415)"
      ></path>
      <defs>
        <linearGradient
          id="paint0_linear_4605_2415"
          x1="-0.354004"
          y1="-1.51531"
          x2="6.39755"
          y2="5.71849"
          gradientUnits="userSpaceOnUse"
        >
          <stop stop-color="#C3C3C3"></stop>
          <stop offset="1" stop-color="#D9D9D9"></stop>
        </linearGradient>
      </defs>
    </svg>
  </div>
  <div class="corner p-br">
    <svg viewBox="0 0 8 7" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M5.81884 0.172577H1.14524C0.655452 0.172577 0.442813 0.792323 0.829431 1.09303L0.940934 1.17975C2.96329 2.7527 4.78193 4.57133 6.35488 6.5937L6.4416 6.7052C6.74231 7.09182 7.36205 6.87918 7.36205 6.38938V1.71579C7.36205 0.863496 6.67113 0.172577 5.81884 0.172577Z"
        fill="url(#paint0_linear_4605_2415)"
      ></path>
      <defs>
        <linearGradient
          id="paint0_linear_4605_2415"
          x1="-0.354004"
          y1="-1.51531"
          x2="6.39755"
          y2="5.71849"
          gradientUnits="userSpaceOnUse"
        >
          <stop stop-color="#C3C3C3"></stop>
          <stop offset="1" stop-color="#D9D9D9"></stop>
        </linearGradient>
      </defs>
    </svg>
  </div>
</div>
