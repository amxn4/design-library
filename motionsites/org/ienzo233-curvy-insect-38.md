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
Component by iEnzO233: https://uiverse.io/iEnzO233/curvy-insect-38
*/

.swipe-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  width: 100%;
  font-family: "Poppins", sans-serif;
  overflow: hidden;
}

.swipe-checkbox {
  display: none;
}

.swipe-container {
  position: relative;
  width: 320px;
  height: 70px;
  cursor: pointer;
  user-select: none;
  border-radius: 35px;
  overflow: hidden;
  transition: box-shadow 0.4s ease-out;
}

.swipe-container:hover {
  box-shadow: 0 0 40px rgba(0, 150, 255, 0.2);
}

.swipe-track {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 35px;
  background: linear-gradient(145deg, #dedede, #ffffff);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);

  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.5s ease-in-out;
  border: 2px solid rgb(206, 206, 206);
  box-shadow:
    inset 4px 4px 10px #bcbcbc,
    inset -4px -4px 10px #ffffff;
}

.swipe-track:hover {
  box-shadow:
    inset 2px 2px 5px #bcbcbc,
    inset -2px -2px 5px #ffffff,
    2px 2px 5px #bcbcbc,
    -2px -2px 5px #ffffff;
}

.swipe-text-initial,
.swipe-text-confirmed {
  position: absolute;
  font-size: 16px;
  font-weight: 500;
  letter-spacing: 1px;
  transition:
    opacity 0.5s ease,
    transform 0.5s ease;
}

.swipe-text-initial {
  color: #757678;
}

.swipe-text-confirmed {
  opacity: 0;
  transform: translateY(10px);
  color: #c8ffde;
  font-weight: 600;
}

.swipe-handle {
  position: absolute;
  top: 3px;
  left: 4px;
  width: 60px;
  height: 60px;
  background: #ffffff;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.2);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  transition:
    transform 0.5s cubic-bezier(0.25, 0.8, 0.25, 1),
    background 0.5s ease;
  z-index: 2;
}

.lock-icon {
  width: 28px;
  height: 28px;
  color: #757678;
  position: relative;
}

.icon-locked,
.icon-unlocked {
  position: absolute;
  transition:
    opacity 0.4s ease-in-out,
    transform 0.4s ease-in-out;
}

.icon-unlocked {
  opacity: 0;
  transform: rotate(-15deg) scale(0.8);
  color: #fff;
}

.neon-glow {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 200%;
  height: 200%;
  background: conic-gradient(
    from 180deg at 50% 50%,
    #00c2ff 0%,
    #00ffc2 15%,
    #ff00f5 35%,
    #8400ff 60%,
    #00c2ff 100%
  );
  transform: translate(-50%, -50%);
  filter: blur(40px);
  opacity: 0;
  animation: rotate-glow 8s linear infinite;
  transition: opacity 0.7s ease;
  z-index: -1;
}

@keyframes rotate-glow {
  from {
    transform: translate(-50%, -50%) rotate(0deg);
  }
  to {
    transform: translate(-50%, -50%) rotate(360deg);
  }
}

.swipe-checkbox:checked + .swipe-container .swipe-handle {
  transform: translateX(250px);
  background: rgba(142, 255, 182, 0.5);
  box-shadow: 0 5px 20px rgba(46, 204, 113, 0.4);
}

.swipe-checkbox:checked + .swipe-container .swipe-text-initial {
  opacity: 0;
  transform: translateY(-10px);
}
.swipe-checkbox:checked + .swipe-container .swipe-text-confirmed {
  opacity: 1;
  transform: translateY(0);
}

.swipe-checkbox:checked + .swipe-container .icon-locked {
  opacity: 0;
  transform: rotate(15deg) scale(0.8);
}
.swipe-checkbox:checked + .swipe-container .icon-unlocked {
  opacity: 1;
  transform: rotate(0deg) scale(1);
}

.swipe-checkbox:checked + .swipe-container .neon-glow {
  opacity: 0.5;
}

.swipe-checkbox:checked + .swipe-container .swipe-track {
  background: rgba(46, 204, 113, 0.2);
  border-color: rgba(46, 204, 113, 0.4);
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.15);
}

</style>
<div class="swipe-wrapper">
  <input type="checkbox" id="swipe-toggle" class="swipe-checkbox" />

  <label for="swipe-toggle" class="swipe-container">
    <div class="neon-glow"></div>

    <div class="swipe-track">
      <span class="swipe-text-initial">Swipe to confirm</span>
      <span class="swipe-text-confirmed">Unlocked!</span>

      <div class="swipe-handle">
        <svg
          class="lock-icon"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path
            class="icon-locked"
            d="M19 11H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2zM7 11V7a5 5 0 0 1 10 0v4"
          ></path>
          <path
            class="icon-unlocked"
            d="M19 11H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2zM7 11V7a5 5 0 0 1 5-5v0a5 5 0 0 1 5 5"
          ></path>
        </svg>
      </div>
    </div>
  </label>
</div>
