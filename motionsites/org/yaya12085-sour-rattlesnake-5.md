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
Component by Yaya12085: https://uiverse.io/Yaya12085/sour-rattlesnake-5
*/

.button {
  --animation-duration: 1.5s;
  --button-bg: #353435;
  --button-success: #17a34a;
  --button-width: 180px;
  --button-height: 60px;
  --button-border-radius: 13px;
  position: relative;
  border: none;
  outline: none;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: var(--button-bg);
  width: var(--button-width);
  height: var(--button-height);
  font-size: 18px;
  color: #fff;
  font-weight: 600;
  border-radius: var(--button-border-radius);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.state-checkbox {
  display: none;
}

.button::before,
.button::after {
  content: "";
  position: absolute;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.button::before {
  background: rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.2);
  width: 106%;
  height: 120%;
  z-index: -1;
  border-radius: inherit;
  overflow: hidden;
}

.button::after {
  inset: 0;
  border-radius: inherit;
  z-index: -2;
  background-image: linear-gradient(
    90deg,
    #a6b8ff,
    #d3a6ff,
    #ffa6d3,
    #ffa6a6,
    #ffe3a6,
    #d3ffa6,
    #a6ffa6,
    #a6ffd3
  );
  filter: blur(10px);
}

.button-content {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.text {
  width: 90%;
  height: 70%;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: calc(var(--button-border-radius) + 9px);
  background-color: rgba(43, 43, 43, 1);
  background-image: linear-gradient(
    180deg,
    rgb(43, 43, 43) 0%,
    rgb(68, 68, 68) 100%
  );
  transition: all 0.3s;
}

.loading,
.confirm {
  position: absolute;
  opacity: 0;
  scale: 0;
  transition: all 0.3s;
}

.loading-svg {
  width: 30px;
  height: 30px;
  animation: spin 0.6s linear infinite;
}

.loading-circle {
  stroke-dasharray: 60;
  stroke-dashoffset: 60;
  animation: dash var(--animation-duration) ease-in-out infinite;
}

.checkmark-path {
  stroke-dasharray: 30;
  stroke-dashoffset: 30;
}

.state-checkbox:checked ~ .button-content .checkmark-path {
  animation: drawCheck 0.4s ease forwards;
  animation-delay: var(--animation-duration);
}

.state-checkbox:checked ~ .button-content .text {
  opacity: 0;
  scale: 0;
}

.button:has(.state-checkbox:checked)::before,
.button:has(.state-checkbox:checked)::after {
  opacity: 0;
  transform: scale(0);
}

.state-checkbox:checked ~ .button-content .loading {
  opacity: 1;
  scale: 1;
  animation: showLoading var(--animation-duration) forwards;
}

.button:has(.state-checkbox:checked) {
  width: var(--button-height);
  height: var(--button-height);
  border-radius: 50%;
}

@keyframes showLoading {
  0%,
  80% {
    opacity: 1;
    scale: 1;
  }
  100% {
    opacity: 0;
    scale: 0;
  }
}

.state-checkbox:checked ~ .button-content .confirm {
  animation: showConfirm var(--animation-duration) forwards;
}

@keyframes showConfirm {
  0%,
  80% {
    opacity: 0;
    scale: 0;
  }
  100% {
    opacity: 1;
    scale: 1;
  }
}

.button:has(.state-checkbox:checked) {
  animation: changeColor var(--animation-duration) forwards;
}

@keyframes changeColor {
  0%,
  80% {
    background-color: var(--button-bg);
  }
  100% {
    background-color: var(--button-success);
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes dash {
  0% {
    stroke-dashoffset: 60;
  }
  50% {
    stroke-dashoffset: 30;
  }
  100% {
    stroke-dashoffset: 60;
  }
}

@keyframes drawCheck {
  from {
    stroke-dashoffset: 30;
  }
  to {
    stroke-dashoffset: 0;
  }
}

</style>
<label class="button">
  <input class="state-checkbox" type="checkbox" />
  <div class="button-content">
    <span class="text">+ Add to cart</span>
    <span class="loading">
      <svg class="loading-svg" height="30" width="30" viewBox="0 0 24 24">
        <circle
          class="loading-circle"
          stroke-width="3"
          stroke="white"
          fill="none"
          r="10"
          cy="12"
          cx="12"
        ></circle>
      </svg>
    </span>
    <span class="confirm">
      <svg class="checkmark" height="30" width="30" viewBox="0 0 24 24">
        <path
          class="checkmark-path"
          d="M4,12 l5,5 l11,-11"
          stroke-width="3"
          stroke="white"
          fill="none"
        ></path>
      </svg>
    </span>
  </div>
</label>
