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
Component by Thomas-Cabrit: https://uiverse.io/Thomas-Cabrit/mighty-squid-78
*/

.card-1 {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  perspective: 900px;
  margin: 34px 0;
}

.card-1__holo {
  position: relative;
  width: 140px;
  height: 140px;
  border-radius: 26px;
  transform-style: preserve-3d;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  animation: card1-wobble 6.2s ease-in-out infinite;
}

@keyframes card1-wobble {
  0% {
    transform: rotateX(16deg) rotateY(-18deg);
  }
  50% {
    transform: rotateX(18deg) rotateY(18deg);
  }
  100% {
    transform: rotateX(16deg) rotateY(-18deg);
  }
}

.card-1__layer {
  position: absolute;
  font-weight: 900;
  font-size: 108px;
  letter-spacing: -6px;
  line-height: 1;

  -webkit-text-stroke: 1px rgba(250, 204, 21, 0.65);

  background: linear-gradient(
    90deg,
    rgba(250, 204, 21, 0.18) 0%,
    rgba(250, 204, 21, 0.86) 35%,
    rgba(254, 240, 138, 0.7) 60%,
    rgba(250, 204, 21, 0.22) 100%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;

  filter: drop-shadow(0 10px 22px rgba(0, 0, 0, 0.55));
  opacity: 0.95;
  transform-style: preserve-3d;
}

.card-1__layer--back {
  opacity: 0.18;
  filter: blur(1px);
  transform: translateZ(-70px);
  -webkit-text-stroke: 1px rgba(250, 204, 21, 0.4);
}
.card-1__layer--mid {
  opacity: 0.42;
  filter: blur(0.4px);
  transform: translateZ(-34px);
  -webkit-text-stroke: 1px rgba(250, 204, 21, 0.5);
}
.card-1__layer--front {
  opacity: 0.98;
  transform: translateZ(0px);
  -webkit-text-stroke: 1px rgba(250, 204, 21, 0.72);
}

.card-1__holo::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 26px;
  background: radial-gradient(
    circle at 40% 35%,
    rgba(250, 204, 21, 0.12),
    rgba(0, 0, 0, 0) 62%
  );
  filter: blur(8px);
  opacity: 0.9;
  transform: translateZ(-80px);
}

.card-1__holo::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 26px;
  border: 1px solid rgba(250, 204, 21, 0.16);
  background: linear-gradient(
    120deg,
    rgba(255, 255, 255, 0.05),
    rgba(255, 255, 255, 0.01) 45%,
    rgba(0, 0, 0, 0)
  );
  opacity: 0.55;
  transform: translateZ(-45px);
}

@media (max-width: 600px) {
  .card-1__holo {
    width: 128px;
    height: 128px;
    border-radius: 24px;
  }
  .card-1__layer {
    font-size: 96px;
    letter-spacing: -5px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .card-1__holo {
    animation: none !important;
  }
}

</style>
<div class="card-1" aria-hidden="true">
  <div class="card-1__holo">
    <div class="card-1__layer card-1__layer--back">1</div>
    <div class="card-1__layer card-1__layer--mid">1</div>
    <div class="card-1__layer card-1__layer--front">1</div>
  </div>
</div>
