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
Component by anand_4957: https://uiverse.io/anand_4957/dangerous-grasshopper-61
*/

.switch__input {
  color: #1c1717;
  font: 1em/1.5 sans-serif;
  transition:
    background-color 0.4s,
    color 0.4s;
}

.switch,
.switch__input {
  -webkit-tap-highlight-color: transparent;
}
.switch {
  display: flex;
  align-items: center;
  margin: auto;
}
.switch__input {
  background: #a72828;
  border-radius: 50px;
  box-shadow:
    inset 0 1px 1px 1px rgba(0, 0, 0, 0.5),
    0 1px 0 0 rgba(255, 255, 255, 0.1);
  outline: none;
  position: relative;
  width: 70px;
  height: 40px;
  transition:
    background-color 0.4s cubic-bezier(0.65, 0, 0.35, 1),
    box-shadow 0.2s ease,
    transform 0.4s cubic-bezier(0.68, -0.6, 0.32, 1.6);
  -webkit-appearance: none;
  appearance: none;
}

.switch__input:before {
  background-color: #e8e3e3;
  border-radius: 50%;
  content: "";
  display: block;
  position: absolute;
  top: 8px;
  left: 8px;
  transition:
    background-color 0.4s,
    transform 0.4s cubic-bezier(0.68, -0.6, 0.32, 1.6);
  width: 25px;
  height: 25px;
}
.switch__letters,
.switch__letter {
  transition: transform 0.4s cubic-bezier(0.68, -0.6, 0.32, 1.6);
}
.switch__letters {
  margin-left: 8px;
  overflow: visible;
  pointer-events: none;
  width: 1.5em;
  height: 1.5em;
  font-size: 34px;
}
.switch__letter:last-child {
  transform: translateX(14px);
}
.switch__letter-stroke {
  stroke: #a72828;
  transition:
    stroke 0.4s cubic-bezier(0.65, 0, 0.35, 1),
    stroke-dashoffset 0.4s cubic-bezier(0.68, -0.6, 0.32, 1.6),
    transform 0.4s cubic-bezier(0.68, -0.6, 0.32, 1.6);
}
.switch__letter-stroke:nth-child(2) {
  transform-origin: 2px 2px;
}
.switch__text {
  overflow: hidden;
  position: absolute;
  width: 1px;
  height: 1px;
}
/* “on” state */
.switch__input:checked {
  background-color: #1fad3e;
}
.switch__input:checked,
.switch__input:checked + .switch__letters {
  transform: translateX(0.375em);
}
.switch__input:checked:before {
  transform: translateX(30px);
}
.switch__input:checked ~ .switch__letters .switch__letter-stroke {
  stroke: #1fad3e;
}
.switch__input:checked ~ .switch__letters .switch__letter-stroke:nth-child(2) {
  stroke-dashoffset: 6;
}
.switch__input:checked ~ .switch__letters .switch__letter-stroke:last-child {
  stroke-dashoffset: 4;
}
.switch__input:checked
  ~ .switch__letters
  .switch__letter:first-child
  .switch__letter-stroke:nth-child(2) {
  stroke-dashoffset: 0;
  transform: rotate(56.5deg);
}
.switch__input:checked ~ .switch__letters .switch__letter:last-child {
  stroke-dashoffset: 0;
  transform: translateX(8px);
}

</style>
<label class="switch">
  <input class="switch__input" type="checkbox" role="switch" />
  <svg
    class="switch__letters"
    viewBox="0 0 24 24"
    width="24px"
    height="24px"
    aria-hidden="true"
  >
    <g
      stroke="currentcolor"
      stroke-linecap="round"
      stroke-width="4"
      transform="translate(0,4)"
    >
      <g class="switch__letter">
        <polyline class="switch__letter-stroke" points="2 2,2 14"></polyline>
        <polyline
          class="switch__letter-stroke"
          points="2 2,16 2"
          stroke-dasharray="14 16"
          stroke-dashoffset="8"
          transform="rotate(0,2,2)"
        ></polyline>
        <polyline
          class="switch__letter-stroke"
          points="2 8,6 8"
          stroke-dasharray="4 6"
        ></polyline>
      </g>
      <g class="switch__letter" transform="translate(14,0)">
        <polyline class="switch__letter-stroke" points="2 2,2 14"></polyline>
        <polyline
          class="switch__letter-stroke"
          points="2 2,8 2"
          stroke-dasharray="6 8"
        ></polyline>
        <polyline
          class="switch__letter-stroke"
          points="2 8,6 8"
          stroke-dasharray="4 6"
        ></polyline>
      </g>
    </g>
  </svg>
</label>
