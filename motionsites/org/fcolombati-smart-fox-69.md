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
Component by FColombati: https://uiverse.io/FColombati/smart-fox-69
*/

.button-wrapper {
  position: relative;
  width: 430px;
  height: 100px;
  border: 12px solid #292e32;
  border-radius: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  -webkit-box-shadow: 0px 8px 0px 0px rgba(25, 29, 39, 1);
  -moz-box-shadow: 0px 8px 0px 0px rgba(25, 29, 39, 1);
  box-shadow: 0px 8px 0px 0px rgba(25, 29, 39, 1);
  filter: drop-shadow(0 0 1rem #292e32);
}

.button-wrapper-shadow {
  position: absolute;
  width: 106%;
  height: 129%;
  background: transparent;
  pointer-events: none;
  border-top: 1px solid #484c50;
  border-bottom: 2px solid #35383a;
  border-radius: 50px;
  z-index: 0;
}

.button-inside {
  width: 100%;
  height: 100%;
  background: #171d21;
  background: transparent;
  border: 4px solid black;
  border-radius: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}

.button-repeat {
  position: relative;
  width: 30%;
  height: 100%;
  background: #171d21;
  border-top-left-radius: 35px;
  border-top-right-radius: 0px;
  border-bottom-left-radius: 35px;
  -webkit-box-shadow: inset 1px 2px 1px 0px rgba(61, 65, 69, 1);
  -moz-box-shadow: inset 1px 2px 1px 0px rgba(61, 65, 69, 1);
  box-shadow: inset 1px 2px 1px 0px rgba(61, 65, 69, 1);
  transition: transform 0.2s ease;
}
.button-repeat:after {
  content: "";
  position: absolute;
  width: 70px;
  height: 66px;
  background: #171d21;
  border-top: 2px solid #3d4145;
  right: -40px;
  top: 0;
  z-index: -1;
}
.button-repeat:hover {
  cursor: pointer;
  transform: scale(1.05);
}
.button-repeat:active {
  transform: scale(0.9);
}
.repeat-icon {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  transform: translateX(5px);
}
.repeatShadow {
  position: absolute;
  width: 80%;
  height: 80%;
  top: 50%;
  left: 55%;
  transform: translate(-50%, -50%);
  background: #0fbd0f;
  filter: blur(30px);
  z-index: 0;
  opacity: 0;
}

.button-play {
  position: relative;
  width: 40%;
  height: 120%;
  border-radius: 42% 0% 37% 0% / 100% 0% 88% 0%;
  background: #171d21;
  border: 5px solid black;
  -webkit-box-shadow: inset 1px 2px 1px 0px rgba(61, 65, 69, 1);
  -moz-box-shadow: inset 1px 2px 1px 0px rgba(61, 65, 69, 1);
  box-shadow: inset 3px 2px 0px 1px rgba(61, 65, 69, 1);
  overflow: hidden;
  transition: all 0.2s ease;
  z-index: 2;
}
.button-play:hover {
  cursor: pointer;
  transform: scale(1.05);
}
.button-play:active {
  transform: scale(0.95);
}
.play-icon {
  height: 100%;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 20px;
  color: #00c2f6;
  color: #75849c;
}
.playShadow {
  position: absolute;
  width: 70%;
  height: 70%;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: #0095be;
  filter: blur(30px);
  z-index: 0;
  opacity: 0;
}

.button-rec {
  position: relative;
  width: 30%;
  height: 100%;
  background: #171d21;
  border-bottom-right-radius: 35px;
  border-top-right-radius: 35px;
  -webkit-box-shadow: inset 1px 2px 1px 0px rgba(61, 65, 69, 1);
  -moz-box-shadow: inset 1px 2px 1px 0px rgba(61, 65, 69, 1);
  box-shadow: inset 0px 2px 0px 0px rgba(61, 65, 69, 1);
  transition: all 0.2s ease;
}
.button-rec:before {
  content: "";
  position: absolute;
  width: 53px;
  height: 68px;
  background: #3d4145;
  border-bottom: 2px solid #3d4145;
  border-radius: 100% 0% 100% 0% / 100% 0% 100% 0%;
  left: -49px;
  bottom: -4px;
  z-index: 1;
}
.button-rec:after {
  content: "";
  position: absolute;
  width: 50px;
  height: 50px;
  bottom: 0;
  left: -30px;
  background: #171d21;
  z-index: 0;
}
.button-rec:hover {
  cursor: pointer;
  transform: scale(1.05);
}
.button-rec:hover:before {
  transform: scale(1.05);
  transform-origin: center; /* Adjust if needed */
}
.button-rec:active {
  transform: scale(0.9);
}
.rec-icon {
  font-size: 20px;
  color: #75849c;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  transform: translateX(-5px);
}
.rec-light {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: black;
  border: 1px solid grey;
  margin-left: 5px;
}
.recShadow {
  position: absolute;
  width: 90%;
  height: 70%;
  top: 50%;
  left: 50%;
  transform: translate(-55%, -50%);
  background: #790a20;
  filter: blur(30px);
  z-index: 1;
  opacity: 0;
}

/* When .button-play is focused, trigger animation */
.button-wrapper:has(.button-repeat:focus) .repeat-icon {
  animation: repeatAnimation 1.5s ease-in-out infinite;
}
.button-wrapper:has(.button-repeat:focus)
  .repeat-icon
  .repeatSvg
  .repeatSvgPath {
  animation: repeatColorAnimation 1.5s ease-in-out infinite;
}
.button-wrapper:has(.button-repeat:focus) .repeatShadow {
  animation: repeatShadowAnimation 3s ease-in-out infinite;
  animation-delay: 1.5s;
}
.button-wrapper:has(.button-play:focus) .play-icon {
  animation: playAnimation 1.5s ease-in-out forwards;
}
.button-wrapper:has(.button-play:focus) .playShadow {
  animation: playShadowAnimation 3s ease-in-out infinite;
  animation-delay: 1.5s;
}
.button-wrapper:has(.button-rec:focus) .rec-icon .rec-light {
  animation: recAnimation 3s ease-in-out forwards;
}
.button-wrapper:has(.button-rec:focus) .rec-icon {
  animation: recIconAnimation 3s ease-in-out forwards;
}
.button-wrapper:has(.button-rec:focus) .recShadow {
  animation: recShadowAnimation 3s ease-in-out infinite;
  animation-delay: 1.5s;
}
.button-wrapper:has(.button-repeat:focus) {
  animation: repeatWrapperAnimation 3s ease-in-out infinite;
}
.button-wrapper:has(.button-play:focus) {
  animation: playWrapperAnimation 3s ease-in-out infinite;
}
.button-wrapper:has(.button-rec:focus) {
  animation: recWrapperAnimation 3s ease-in-out infinite;
}

@keyframes repeatAnimation {
  0% {
    transform: translateX(5px) rotate(0deg);
  }
  100% {
    transform: translateX(5px) rotate(360deg);
  }
}
@keyframes repeatColorAnimation {
  0% {
    stroke: #75849c;
    fill: #75849c;
  }
  50% {
    stroke: #0fbd0f;
    fill: #0fbd0f;
  }
  100% {
    stroke: #75849c;
    fill: #75849c;
  }
}
@keyframes repeatShadowAnimation {
  0% {
    opacity: 0;
  }
  50% {
    opacity: 0.8;
  }
  100% {
    opacity: 0;
  }
}

@keyframes playAnimation {
  0% {
    color: #75849c;
  }
  15% {
    color: #00c2f6;
  }
  30% {
    color: #75849c;
  }
  45% {
    color: #00c2f6;
  }
  75% {
    color: #75849c;
  }
  100% {
    color: #00c2f6;
  }
}
@keyframes playShadowAnimation {
  0% {
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}

@keyframes recAnimation {
  0% {
    background: #f7fbce;
    filter: drop-shadow(0 0 1rem crimson);
    box-shadow: 0px 0px 10px 0px rgba(255, 146, 66, 1);
  }
  15% {
    background: black;
    filter: none;
    box-shadow: none;
  }
  30% {
    background: #f7fbce;
    filter: drop-shadow(0 0 1rem crimson);
    box-shadow: 0px 0px 10px 0px rgba(255, 146, 66, 1);
  }
  45% {
    background: black;
    filter: none;
    box-shadow: none;
  }
  75% {
    background: #f7fbce;
    filter: drop-shadow(0 0 1rem crimson);
    box-shadow: 0px 0px 10px 0px rgba(255, 146, 66, 1);
  }
  100% {
    background: #f7fbce;
    filter: drop-shadow(0 0 1rem crimson);
    box-shadow: 0px 0px 10px 0px rgba(255, 146, 66, 1);
  }
}

@keyframes recIconAnimation {
  0% {
    filter: drop-shadow(0 0 2rem crimson);
    color: crimson;
  }
  15% {
    filter: none;
    color: #75849c;
  }
  30% {
    filter: drop-shadow(0 0 2rem crimson);
    color: crimson;
  }
  45% {
    filter: none;
    color: #75849c;
  }
  75% {
    filter: drop-shadow(0 0 2rem crimson);
    color: crimson;
  }
  100% {
    color: crimson;
    filter: drop-shadow(0 0 2rem crimson);
  }
}

@keyframes recShadowAnimation {
  0% {
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}

@keyframes repeatWrapperAnimation {
  0% {
    filter: drop-shadow(0 0 1rem #292e32);
  }
  50% {
    filter: drop-shadow(0 0 1rem #0fbd0f);
  }
  100% {
    filter: drop-shadow(0 0 1rem #292e32);
  }
}

@keyframes playWrapperAnimation {
  0% {
    filter: drop-shadow(0 0 1rem #292e32);
  }
  50% {
    filter: drop-shadow(0 0 1rem #00c2f6);
  }
  100% {
    filter: drop-shadow(0 0 1rem #292e32);
  }
}

@keyframes recWrapperAnimation {
  0% {
    filter: drop-shadow(0 0 1rem #292e32);
  }
  50% {
    filter: drop-shadow(0 0 1rem #790a20);
  }
  100% {
    filter: drop-shadow(0 0 1rem #292e32);
  }
}

</style>
<div class="button-wrapper">
  <div class="button-wrapper-shadow"></div>
  <div class="button-inside">
    <div class="button-repeat" tabindex="0">
      <div class="repeatShadow"></div>
      <div class="repeat-icon">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          class="repeatSvg"
        >
          <path
            stroke="#75849c"
            fill="#75849c"
            d="M20.944 12.979c-.489 4.509-4.306 8.021-8.944 8.021-2.698 0-5.112-1.194-6.763-3.075l1.245-1.633c1.283 1.645 3.276 2.708 5.518 2.708 3.526 0 6.444-2.624 6.923-6.021h-2.923l4-5.25 4 5.25h-3.056zm-15.864-1.979c.487-3.387 3.4-6 6.92-6 2.237 0 4.228 1.059 5.51 2.698l1.244-1.632c-1.65-1.876-4.061-3.066-6.754-3.066-4.632 0-8.443 3.501-8.941 8h-3.059l4 5.25 4-5.25h-2.92z"
            class="repeatSvgPath"
          ></path>
        </svg>
      </div>
    </div>
    <div class="button-play" tabindex="0">
      <div class="playShadow"></div>
      <div class="play-icon">
        <div>P</div>
        <div>L</div>
        <div>A</div>
        <div>Y</div>
      </div>
    </div>
    <div class="button-rec" tabindex="0">
      <div class="recShadow"></div>
      <div class="rec-icon">
        REC
        <div class="rec-light"></div>
      </div>
    </div>
  </div>
</div>
