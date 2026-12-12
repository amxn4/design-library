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
Component by AatreyuShau: https://uiverse.io/AatreyuShau/little-dingo-13
*/

.notebook-checkbox .text {
  filter: url(#handDrawnNoise);
}

.notebook-checkbox {
  position: relative;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  user-select: none;
  font-family: "Courier New", monospace;
  font-size: 1.5rem;
  font-weight: bold;
  padding-left: 2em;
}

.notebook-checkbox input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  filter: url(#handDrawnNoise);
}

.notebook-checkbox .checkmark {
  position: absolute;
  left: 0;
  top: 0.1em;
  height: 1em;
  width: 1em;
  border-radius: 10px;
  border: 3px solid #33333366;
  filter: url(#handDrawnNoise);
  background: radial-gradient(#333333f1 65%, #33333300 70%);
  animation: unmark 0.2s forwards;
  animation-delay: 0.5s;
}

.notebook-checkbox input:checked ~ .checkmark {
  filter: url(#handDrawnNoise);
  animation: mark 0.3s forwards;
}

@keyframes mark {
  0% {
    background: radial-gradient(#3333333d 0%, #33333300 35%);
  }
  50% {
    background: radial-gradient(#3333333d 0%, #33333300 35%);
  }
  75% {
    background: radial-gradient(#333333f1 35%, #33333300 60%);
  }
  100% {
    background: radial-gradient(#333333f1 65%, #33333300 70%);
  }
}

@keyframes unmark {
  0% {
    background: radial-gradient(#333333f1 65%, #33333300 70%);
  }
  50% {
    background: linear-gradient(#333333f1 35%, #33333300 60%);
  }
  100% {
    background: radial-gradient(#3333333d 0%, #33333300 35%);
  }
}

.notebook-checkbox .text {
  position: relative;
  z-index: 1;
  transition: color 0.3s ease;
  display: inline-block;
  filter: url(#handDrawnNoise);
}

.notebook-checkbox .text .cut-line {
  position: absolute;
  left: 0em;
  right: 0;
  bottom: 15%;
  height: 1em;
  width: calc(100% + 15px);
  pointer-events: none;
  stroke: #333;
  stroke-width: 2;
  fill: none;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.3s ease;
}

.notebook-checkbox input:checked ~ .text .cut-line {
  transform: scaleX(1);
}

.notebook-checkbox input:checked ~ .text {
  color: #222222aa;
}

</style>
<label class="notebook-checkbox">
  <input type="checkbox" />
  <span class="checkmark"></span>
  <span class="text">
    <span class="text-content">Lorem Ipsum</span>
    <svg preserveAspectRatio="none" viewBox="0 0 400 20" class="cut-line">
      <path d="M0,10 H400"></path>
    </svg>
  </span>
</label>

<svg height="0" width="0">
  <filter id="handDrawnNoise">
    <feTurbulence
      result="noise"
      numOctaves="8"
      baseFrequency="0.1"
      type="fractalNoise"
    ></feTurbulence>
    <feDisplacementMap
      yChannelSelector="G"
      xChannelSelector="R"
      scale="3"
      in2="noise"
      in="SourceGraphic"
    ></feDisplacementMap>
  </filter>
</svg>
