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
Component by surjeet_1490: https://uiverse.io/surjeet_1490/terrible-vampirebat-58
*/

/* Scoped styles with no global selectors */
.swipe-button-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 600px;
  background-color: #e8e8e8;
  font-family: Arial, sans-serif;
  padding: 20px;
  box-sizing: border-box;
}

.swipe-button-container {
  position: relative;
  width: 320px;
  height: 80px;
  perspective: 1000px;
}

.swipe-button-hidden-input {
  display: none;
}

.swipe-button-label {
  cursor: pointer;
}

.swipe-button {
  position: relative;
  width: 100%;
  height: 100%;
}

.swipe-button-slider-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 50px;
  background-color: #c4c9d4;
  border-radius: 25px;
  box-shadow:
    inset 7px 7px 14px #b1b5c0,
    inset -7px -7px 14px #dde1eb;
  z-index: 10;
  transition: opacity 0.3s ease;
}

.swipe-button-slider-text {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  color: #7a7f8c;
  font-size: 18px;
  line-height: 50px;
  text-align: center;
  pointer-events: none;
  user-select: none;
}

.swipe-button-slider-text::before {
  content: "Swipe to open";
}

.swipe-button-slider-button {
  position: absolute;
  top: 5px;
  left: 5px;
  width: 40px;
  height: 40px;
  background-color: #d0d3da;
  border-radius: 50%;
  box-shadow:
    7px 7px 15px #b1b5c0,
    -7px -7px 15px #dde1eb;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 11;
  cursor: pointer;
  transition: left 0.5s ease;
}

.swipe-button-slider-button-icon {
  width: 20px;
  height: 20px;
  fill: #7a7f8c;
}

.swipe-button-animated-button {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 26px;
  overflow: hidden;
  transform-style: preserve-3d;
}

.swipe-button-base {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: #c4c9d4;
  border-radius: 26px;
  box-shadow:
    inset 7px 7px 14px #b1b5c0,
    inset -7px -7px 14px #dde1eb;
  z-index: 1;
}

.swipe-button-cover {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(to bottom, #697d8d 0%, #b1b5c0 50%, #b1b5c0 100%);
  border-radius: 26px;
  transform-origin: top;
  transition: transform 0.7s ease;
  z-index: 5;
  box-shadow:
    inset 0 0 30px rgba(34, 124, 136, 0.3),
    0 5px 10px -2px rgba(0, 10, 20, 0.2);
}

.swipe-button-content {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3;
  overflow: hidden;
  border-radius: 26px;
}

.swipe-button-text {
  font-size: 18px;
  font-weight: 600;
  color: #3c5d7d;
  text-shadow: 0 1px 1px rgba(255, 255, 255, 0.7);
  letter-spacing: 1px;
}

/* Animation elements */
.swipe-button-gears,
.swipe-button-wave,
.swipe-button-sparks {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 1s ease;
  z-index: 2;
}

.swipe-button-gears-svg {
  width: 80%;
  height: auto;
}

.swipe-button-gears-path {
  fill: #49b9c2;
  transform-origin: center;
  transform-box: fill-box;
}

.swipe-button-gear-small {
  animation: swipe-button-spin 2.5s infinite linear;
}

.swipe-button-gear-medium {
  animation: swipe-button-spin reverse 3.75s infinite linear;
}

.swipe-button-gear-large {
  animation: swipe-button-spin 5s infinite linear;
}

@keyframes swipe-button-spin {
  to {
    transform: rotate(359deg);
  }
}

.swipe-button-wave::before,
.swipe-button-wave::after {
  content: "";
  position: absolute;
  border-radius: 70px;
  width: 110%;
  height: 150%;
  left: 50%;
  top: 56%;
  transform: translate(-50%, -50%);
  border-bottom: 3px solid white;
  border-top: 3px solid white;
  filter: blur(3px);
}

.swipe-button-wave::before {
  animation: swipe-button-wave 1.5s linear infinite;
}

.swipe-button-wave::after {
  animation: swipe-button-wave 1.5s linear infinite;
  animation-delay: 0.4s;
}

@keyframes swipe-button-wave {
  0% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0;
    box-shadow: 0 0 30px white;
  }

  35% {
    transform: translate(-50%, -50%) scale(1.3);
    opacity: 1;
  }

  70%,
  100% {
    transform: translate(-50%, -50%) scale(1.6);
    opacity: 0;
    box-shadow: 0 0 100px #45f8f8;
  }
}

.swipe-button-sparks-svg {
  width: 100%;
  height: 100%;
}

.swipe-button-sparks-path {
  stroke: rgba(255, 153, 0, 1);
  stroke-width: 5px;
  stroke-dasharray: 30 150;
  stroke-dashoffset: 30;
  fill: none;
  animation: swipe-button-sparks 0.6s ease infinite;
}

@keyframes swipe-button-sparks {
  0% {
    stroke-dasharray: 30 150;
  }

  50%,
  100% {
    stroke-dashoffset: -150;
  }
}

.swipe-button-reflex {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 26px;
  overflow: hidden;
  z-index: 7;
}

.swipe-button-reflex::before {
  content: "";
  position: absolute;
  width: 300px;
  height: 200%;
  background: linear-gradient(
    to right,
    rgba(221, 249, 255, 0.2) 10%,
    rgba(221, 245, 255, 0.5) 60%,
    rgba(221, 246, 255, 0.4) 60%,
    rgba(221, 255, 254, 0.2) 90%
  );
  top: -40%;
  left: -132%;
  transform: translateX(0) skew(-30deg);
  transition: all 0.7s ease;
}

.swipe-button-container:hover .swipe-button-reflex::before {
  transform: translate(192%, 0) skew(-30deg);
}

/* Click interaction using checkbox hack */
.swipe-button-container
  .swipe-button-hidden-input:checked
  ~ .swipe-button-label
  .swipe-button
  .swipe-button-slider-button {
  left: 270px;
  /* Right position */
}

.swipe-button-container
  .swipe-button-hidden-input:checked
  ~ .swipe-button-label
  .swipe-button
  .swipe-button-slider-text::after {
  content: "Opened!";
}

.swipe-button-container
  .swipe-button-hidden-input:checked
  ~ .swipe-button-label
  .swipe-button
  .swipe-button-slider-text::before {
  content: "";
}

.swipe-button-container
  .swipe-button-hidden-input:checked
  ~ .swipe-button-label
  .swipe-button
  .swipe-button-cover {
  transform: translate3d(0, 0, 10px) rotateX(70deg);
  box-shadow:
    rgb(121, 133, 147) 0px 5px 1px -1px,
    rgb(77, 97, 118) 0px 9px 0 -2px,
    rgb(0, 0, 0) 0px 60px 40px -30px;
}

.swipe-button-container
  .swipe-button-hidden-input:checked
  ~ .swipe-button-label
  .swipe-button
  .swipe-button-gears,
.swipe-button-container
  .swipe-button-hidden-input:checked
  ~ .swipe-button-label
  .swipe-button
  .swipe-button-wave,
.swipe-button-container
  .swipe-button-hidden-input:checked
  ~ .swipe-button-label
  .swipe-button
  .swipe-button-sparks {
  opacity: 1;
}

/* Instructions */
.swipe-button-instructions {
  position: absolute;
  bottom: -60px;
  left: 0;
  width: 100%;
  text-align: center;
  color: #546e7a;
  font-size: 16px;
}

/* Feature cards */
.swipe-button-features {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 20px;
  margin-top: 100px;
  max-width: 800px;
}

.swipe-button-feature-card {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  width: 240px;
  box-sizing: border-box;
}

.swipe-button-feature-title {
  display: flex;
  align-items: center;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 10px;
  font-size: 18px;
}

.swipe-button-feature-icon {
  width: 32px;
  height: 32px;
  background-color: #f0f7ff;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  color: #3b82f6;
}

.swipe-button-feature-text {
  color: #64748b;
  font-size: 14px;
  line-height: 1.5;
}

</style>
<div class="swipe-button-wrapper">
  <div class="swipe-button-container">
    <input
      type="checkbox"
      id="swipe-toggle"
      class="swipe-button-hidden-input"
    />

    <label for="swipe-toggle" class="swipe-button-label">
      <div class="swipe-button">
        <div class="swipe-button-slider-container">
          <div class="swipe-button-slider-text"></div>
          <div class="swipe-button-slider-button">
            <svg class="swipe-button-slider-button-icon" viewBox="0 0 24 24">
              <path
                d="M12 17a2 2 0 0 0 2-2v-2a2 2 0 1 0-4 0v2a2 2 0 0 0 2 2zM18 10h-1V7a5 5 0 0 0-10 0v3H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zM8 7a4 4 0 0 1 8 0v3H8V7z"
              ></path>
            </svg>
          </div>
        </div>

        <div class="swipe-button-animated-button">
          <div class="swipe-button-base"></div>
          <div class="swipe-button-cover"></div>
          <div class="swipe-button-gears">
            <svg class="swipe-button-gears-svg" viewBox="0 0 635 523">
              <path
                class="swipe-button-gears-path swipe-button-gear-large"
                d="M635 184V163L606 159C605 149 603 140 600 131L625 117L617 98L589 105C584 97 579 89 573 81L592 58L577 43L554 60C547 54 539 49 530 44L537 16L518 8L504 33C495 30 486 28 476 27L472 0H451L447 29C437 30 428 32 419 35L405 9L386 17L393 45C385 50 377 55 369 61L346 44L331 58L348 81C342 88 337 96 332 105L304 98L296 117L321 131C318 140 316 149 315 159L286 163V184L315 188C316 198 318 207 321 216L296 230L304 249L332 242C337 250 342 258 348 266L331 289L346 304L369 287C376 293 384 298 393 303L386 331L405 339L419 314C428 317 437 319 447 320L451 349H472L476 320C486 319 495 317 504 314L518 339L537 331L530 303C538 298 546 293 554 287L577 304L592 289L575 266C581 259 586 251 591 242L619 249L627 230L602 216C605 207 607 198 608 188L635 184ZM461 284C400 284 351 235 351 174C351 113 401 64 461 64C521 64 571 113 571 174C571 235 522 284 461 284Z"
              ></path>
              <path
                class="swipe-button-gears-path swipe-button-gear-medium"
                d="M392 390V369L364 365C363 355 360 346 357 337L380 320L369 302L342 313C336 305 329 299 322 293L333 267L315 256L298 279C289 275 280 273 270 272L266 244H245L241 272C231 273 222 276 213 279L196 256L178 267L189 293C181 299 175 306 169 313L143 302L132 320L155 337C151 346 149 355 148 365L120 369V390L148 394C149 404 152 413 155 422L132 439L143 457L169 446C175 454 182 460 189 466L178 492L196 503L213 480C222 484 231 486 241 487L245 515H266L270 487C280 486 289 483 298 480L315 503L333 492L322 466C330 460 336 453 342 446L368 457L379 439L356 422C360 413 362 404 363 394L392 390ZM255 453C214 453 181 420 181 379C181 338 214 305 255 305C296 305 329 338 329 379C328 420 295 453 255 453Z"
              ></path>
              <path
                class="swipe-button-gears-path swipe-button-gear-small"
                d="M200 236V215L171 211C169 201 165 193 160 185L178 162L163 147L140 165C132 160 123 156 114 154L110 125H90L86 154C76 156 68 160 60 165L37 147L22 162L40 185C35 193 31 202 29 211L0 215V236L29 240C31 250 35 258 40 266L22 289L37 304L60 286C68 291 77 295 86 297L90 326H111L115 297C125 295 133 291 141 286L164 304L179 289L161 266C166 258 170 249 172 240L200 236ZM100 262C80 262 63 245 63 225C63 205 80 188 100 188C120 188 137 205 137 225C137 245 121 262 100 262Z"
              ></path>
            </svg>
          </div>
          <div class="swipe-button-wave"></div>
          <div class="swipe-button-sparks">
            <svg class="swipe-button-sparks-svg" viewBox="0 0 478 224">
              <path
                class="swipe-button-sparks-path"
                stroke-linecap="round"
                d="M172.675 130.318C176.079 94.8544 183.101 52.6838 262.101 32.6837"
              ></path>
              <path
                class="swipe-button-sparks-path"
                stroke-linecap="round"
                d="M286.569 127.661C299.204 94.3501 317.096 55.5231 398.574 57.0604"
              ></path>
              <path
                class="swipe-button-sparks-path"
                stroke-linecap="round"
                d="M335.954 194.26C370.153 182.301 412.468 170.335 474.474 222.038"
              ></path>
              <path
                class="swipe-button-sparks-path"
                stroke-linecap="round"
                d="M265.974 116.351C261.897 79.6629 253.871 36.3728 169.162 24.4022"
              ></path>
              <path
                class="swipe-button-sparks-path"
                stroke-linecap="round"
                d="M131.475 153.296C107.914 126.572 77.4904 96.5377 1.77821 126.682"
              ></path>
              <path
                class="swipe-button-sparks-path"
                stroke-linecap="round"
                d="M153.453 170.383C161.298 135.631 167.803 93.3778 99.0048 49.6985"
              ></path>
              <path
                class="swipe-button-sparks-path"
                stroke-linecap="round"
                d="M309.315 154.41C341.202 155.086 380.493 154.234 434.104 111.701"
              ></path>
              <path
                class="swipe-button-sparks-path"
                d="M109 193C54.6 140.2 66.3333 99 79 85"
              ></path>
            </svg>
          </div>
          <div class="swipe-button-reflex"></div>
          <div class="swipe-button-content">
            <div class="swipe-button-text">GETSTARTED</div>
          </div>
        </div>
      </div>
    </label>

    <div class="swipe-button-instructions">
      Click the slider button to swipe it open
    </div>
  </div>
</div>
