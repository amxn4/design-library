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
Component by swift_9148: https://uiverse.io/swift_9148/good-cat-95
*/

.spark-switch {
  display: inline-block;
  font-size: 20px;
}

.spark-switch input {
  display: none;
}

.spark-switch .track {
  position: relative;
  width: 5em;
  height: 2.5em;
  background: #080e27;
  border-radius: 1.25em;
  cursor: pointer;
  overflow: hidden;
  border: 0.1em solid rgba(255, 255, 255, 0.15);
  box-shadow:
    inset 0 0.2em 0.5em rgba(0, 0, 0, 0.6),
    0 0.2em 0.4em rgba(0, 0, 0, 0.2);
  transition: all 0.4s ease;
}

.spark-switch .track::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, #3478f6, #f5ba1f);
  opacity: 0;
  transition: opacity 0.4s ease;
}

.spark-switch .knob {
  position: absolute;
  top: 0.15em;
  left: 0.15em;
  width: 2em;
  height: 2em;
  background: #f7f7f7;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  box-shadow: 0 0.1em 0.3em rgba(0, 0, 0, 0.3);
}

.spark-switch .knob svg {
  width: 1.2em;
  height: 1.2em;
  color: #272727;
  transition:
    color 0.4s ease,
    transform 0.4s ease;
}

.spark-switch input:checked + .track {
  border-color: rgba(245, 186, 31, 0.8);
  box-shadow:
    inset 0 0.1em 0.3em rgba(0, 0, 0, 0.4),
    0 0 0.6em 0.1em rgba(245, 186, 31, 0.4);
}

.spark-switch input:checked + .track .knob {
  transform: translateX(2.5em);
}

.spark-switch input:checked + .track::before {
  opacity: 1;
}

.spark-switch input:checked + .track .knob svg {
  color: #f5ba1f;
  transform: scale(1.1);
}

.spark-switch .stars {
  position: absolute;
  inset: 0;
  z-index: 1;
}

.spark-switch .star {
  position: absolute;
  background: #f7f7f7;
  border-radius: 50%;
  transition:
    width 0.3s,
    height 0.3s,
    background 0.3s,
    border-radius 0.3s;
}

.spark-switch .star:nth-child(1) {
  top: 0.4em;
  left: 100%;
  width: 0.15em;
  height: 0.15em;
  animation: drift 3s linear infinite;
}

.spark-switch .star:nth-child(2) {
  top: 1.2em;
  left: 100%;
  width: 0.2em;
  height: 0.2em;
  animation: drift 4s linear infinite 1s;
}

.spark-switch .star:nth-child(3) {
  top: 2em;
  left: 100%;
  width: 0.1em;
  height: 0.1em;
  animation: drift 2.5s linear infinite 0.5s;
}

.spark-switch .star:nth-child(4) {
  top: 0.8em;
  left: 100%;
  width: 0.15em;
  height: 0.15em;
  animation: drift 5s linear infinite 2s;
}

.spark-switch input:checked + .track .star {
  width: 1.5em;
  height: 0.1em;
  border-radius: 0.05em;
  background: rgba(255, 255, 255, 0.9);
}

.spark-switch input:checked + .track .star:nth-child(1) {
  animation: warp 0.4s linear infinite;
}

.spark-switch input:checked + .track .star:nth-child(2) {
  animation: warp 0.6s linear infinite 0.1s;
}

.spark-switch input:checked + .track .star:nth-child(3) {
  animation: warp 0.3s linear infinite 0.2s;
}

.spark-switch input:checked + .track .star:nth-child(4) {
  animation: warp 0.5s linear infinite 0.15s;
}

@keyframes drift {
  0% {
    transform: translateX(0);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translateX(-6em);
    opacity: 0;
  }
}

@keyframes warp {
  0% {
    transform: translateX(0) scaleX(1);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  100% {
    transform: translateX(-6em) scaleX(2);
    opacity: 0;
  }
}

</style>
<label class="spark-switch">
  <input type="checkbox" />
  <div class="track">
    <div class="stars">
      <span class="star"></span>
      <span class="star"></span>
      <span class="star"></span>
      <span class="star"></span>
    </div>
    <div class="knob">
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" fill="currentColor"></path>
      </svg>
    </div>
  </div>
</label>
