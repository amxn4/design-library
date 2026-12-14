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
Component by mithrodin_7781: https://uiverse.io/mithrodin_7781/good-bullfrog-46
*/

.button-wrapper {
  position: relative;
  height: 10em;
  width: 25em;
}
.button {
  height: 6em;
  width: 26em;
  background-color: #24242a;
  border-radius: 3em;
  position: absolute;
  z-index: 2;
  border: 1px solid #343438;
}
.button-inner {
  height: 90%;
  width: 97%;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: black;
  border-radius: 3em;
  position: absolute;
  z-index: 3;
  border: 1px solid #343438;
  overflow: hidden;
}

.button-3d-down {
  background: rgb(20, 20, 24);
  background: radial-gradient(
    circle,
    rgba(20, 20, 24, 1) 0%,
    rgba(36, 36, 42, 1) 150%
  );
  height: 6em;
  width: 26em;
  border-radius: 3em;
  position: absolute;
  top: 0.8em;
  z-index: 1;
}

/* Checkbox styles */
.invisible-checkbox {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 100%;
  width: 33.33%;
  z-index: 10;
  margin: 0;
}

.replay-checkbox {
  left: 0;
}

.play-checkbox {
  left: 33.33%;
}

.rec-checkbox {
  left: 66.66%;
}

/* Play/Stop Text Styles */
.play-text,
.stop-text {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  transition: opacity 0.3s ease;
}

.stop-text {
  opacity: 0;
}

.play-checkbox:checked ~ .play .play-text {
  opacity: 0;
}

.play-checkbox:checked ~ .play .stop-text {
  opacity: 1;
}

.replay-checkbox:checked ~ .replay .replayIcon {
  fill: lime;
}

.rec-checkbox:checked ~ .rec .recText {
  color: red;
}

.rec-checkbox:checked ~ .rec .blink {
  --light: red;
}

.play {
  --play: #00d0ff;
  background-color: #0f141d;
  height: 90%;
  width: 40%;
  left: 50%;
  top: 4px;
  transform: translateX(-50%);
  z-index: 5;
  border-radius: 3em 6px 3em 6px;
  border: 3px solid #242528;
  position: absolute;
  color: var(--play);
  font-size: 1.5rem;
  text-shadow:
    var(--play) 1px 0 0.5em,
    var(--play) 1px 0 1em,
    var(--play) 1px 0 1.5em,
    var(--play) 1px 0 2em,
    var(--play) 1px 0 2.5em,
    var(--play) 1px 0 3em,
    var(--play) 1px 0 3.5em,
    var(--play) 1px 0 4em,
    var(--play) 1px 0 4.5em,
    var(--play) 1px 0 5em,
    var(--play) 1px 0 5.5em,
    var(--play) 1px 0 6em,
    var(--play) 1px 0 6.5em,
    var(--play) 1px 0 7em;
  transition: all 0.5s ease;
}

.play::before {
  background: none;
  border: 5px solid black;
  z-index: 4;
  content: "";
  display: block;
  position: absolute;
  top: -7px;
  left: -7px;
  right: -7px;
  bottom: -7px;
  pointer-events: none;
  border-radius: inherit;
  box-shadow:
    3px 0 5px #25262a,
    -3px 0 5px #25262a;
}

.replay {
  background-color: #17171b;
  left: 6px;
  top: 6px;
  height: calc(100% - 12px);
  width: 50%;
  border-radius: 3em 0 0 3em;
  border: 2px solid #161b21;
  position: absolute;
}

.rec {
  background-color: #17171b;
  left: calc(50% - 6px);
  top: 6px;
  height: calc(100% - 12px);
  width: 50%;
  border-radius: 0 3em 3em 0;
  border: 2px solid #161b21;
  position: absolute;
  font-size: 1.5rem;
}

.recText {
  position: absolute;
  right: 50px;
  top: 50%;
  transform: translateY(-50%);
  color: #535365;
  transition: all 0.5s ease;
}

.blink {
  --light: #ffa017;
  position: absolute;
  right: 30px;
  top: 50%;
  transform: translateY(-50%);
  height: 10px;
  width: 10px;
  border-radius: 50%;
  border: 1px solid black;
  background: var(--light);
  background: linear-gradient(
    210deg,
    rgba(255, 255, 255, 1) 0%,
    var(--light) 50%
  );
  box-shadow: 0 0 10px var(--light);
  animation: blink 2s infinite ease-in-out;
}

@keyframes blink {
  from {
  }
  to {
    --light: #3a3a3a;
  }
}

.replayIcon {
  position: absolute;
  left: 60px;
  top: 50%;
  transform: translateY(-50%);
  fill: #535365;
  transition: all 0.5s ease;
}

.replay-checkbox:hover ~ .replay .replayIcon {
  fill: #00ff00;
}

.rec-checkbox:hover ~ .rec .recText {
  color: red;
}

.play-checkbox:hover ~ .play {
  --play: #00ff00;
}

.play-checkbox:checked:hover ~ .play {
  --play: red;
}

.play-checkbox:not(:checked):hover ~ .play {
  --play: #00ff00;
}

</style>
<div class="button-wrapper">
  <div class="button-3d-down"></div>
  <div class="button">
    <div class="button-inner">
      <input
        type="checkbox"
        id="replayCheck"
        class="invisible-checkbox replay-checkbox"
      />
      <input
        type="checkbox"
        id="recCheck"
        class="invisible-checkbox rec-checkbox"
      />
      <input
        type="checkbox"
        id="playCheck"
        class="invisible-checkbox play-checkbox"
      />

      <button class="replay">
        <svg
          class="replayIcon"
          height="2em"
          width="2em"
          version="1.1"
          id="Capa_1"
          xmlns="http://www.w3.org/2000/svg"
          xmlns:xlink="http://www.w3.org/1999/xlink"
          viewBox="0 0 489.698 489.698"
          xml:space="preserve"
        >
          <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
          <g
            id="SVGRepo_tracerCarrier"
            stroke-linecap="round"
            stroke-linejoin="round"
          ></g>
          <g id="SVGRepo_iconCarrier">
            <g>
              <g>
                <path
                  d="M468.999,227.774c-11.4,0-20.8,8.3-20.8,19.8c-1,74.9-44.2,142.6-110.3,178.9c-99.6,54.7-216,5.6-260.6-61l62.9,13.1 c10.4,2.1,21.8-4.2,23.9-15.6c2.1-10.4-4.2-21.8-15.6-23.9l-123.7-26c-7.2-1.7-26.1,3.5-23.9,22.9l15.6,124.8 c1,10.4,9.4,17.7,19.8,17.7c15.5,0,21.8-11.4,20.8-22.9l-7.3-60.9c101.1,121.3,229.4,104.4,306.8,69.3 c80.1-42.7,131.1-124.8,132.1-215.4C488.799,237.174,480.399,227.774,468.999,227.774z"
                ></path>
                <path
                  d="M20.599,261.874c11.4,0,20.8-8.3,20.8-19.8c1-74.9,44.2-142.6,110.3-178.9c99.6-54.7,216-5.6,260.6,61l-62.9-13.1 c-10.4-2.1-21.8,4.2-23.9,15.6c-2.1,10.4,4.2,21.8,15.6,23.9l123.8,26c7.2,1.7,26.1-3.5,23.9-22.9l-15.6-124.8 c-1-10.4-9.4-17.7-19.8-17.7c-15.5,0-21.8,11.4-20.8,22.9l7.2,60.9c-101.1-121.2-229.4-104.4-306.8-69.2 c-80.1,42.6-131.1,124.8-132.2,215.3C0.799,252.574,9.199,261.874,20.599,261.874z"
                ></path>
              </g>
            </g>
          </g>
        </svg>
      </button>
      <button class="play">
        <span class="play-text">PLAY</span>
        <span class="stop-text">STOP</span>
      </button>
      <button class="rec">
        <p class="recText">REC</p>
        <span class="blink"></span>
      </button>
    </div>
  </div>
</div>
