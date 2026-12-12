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
Component by Quezaquo: https://uiverse.io/Quezaquo/dry-mule-53
*/

.palette {
  --blob-1: #ff007b;
  --blob-2: #00faff;
  --blob-3: #ff00ff;
  --blob-4: #00ff9d;
}

.orb-glass {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(2.5rem) saturate(250%);
  -webkit-backdrop-filter: blur(2.5rem) saturate(250%);
  box-shadow:
    inset 0 0 80px rgba(255, 255, 255, 0.06),
    0 0 120px rgba(255, 255, 255, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: orbBreath 10s infinite ease-in-out;
}

@keyframes orbBreath {
  0%,
  100% {
    transform: scale(1);
    box-shadow:
      inset 0 0 80px rgba(255, 255, 255, 0.06),
      0 0 120px rgba(255, 255, 255, 0.15);
  }
  50% {
    transform: scale(1.05);
    box-shadow:
      inset 0 0 120px rgba(255, 255, 255, 0.1),
      0 0 180px rgba(255, 255, 255, 0.3);
  }
}

.blobs {
  width: 90%;
  height: 90%;
  position: relative;
}
.blobs svg {
  width: 100%;
  height: 100%;
  mix-blend-mode: screen;
}

.blob {
  animation:
    rotate 30s infinite alternate ease-in-out,
    blobPulse 4s infinite ease-in-out;
  transform-origin: 50% 50%;
  opacity: 0.7;
}
.blob path {
  transform-origin: 50% 50%;
  transform: scale(0.8);
}

.blob-1 path {
  fill: var(--blob-1);
  filter: blur(2rem) drop-shadow(0 0 25px var(--blob-1));
  animation: blob-anim-1 7s infinite alternate ease-in-out;
}
.blob-2 path {
  fill: var(--blob-2);
  filter: blur(1.5rem) drop-shadow(0 0 25px var(--blob-2));
  transform: scale(0.75);
  animation: blob-anim-2 9s infinite alternate ease-in-out;
}
.blob-3 path {
  fill: var(--blob-3);
  filter: blur(1.2rem) drop-shadow(0 0 30px var(--blob-3));
  transform: scale(0.72);
  animation: blob-anim-3 11s infinite alternate ease-in-out;
}
.blob-4 path {
  fill: var(--blob-4);
  filter: blur(5rem) drop-shadow(0 0 50px var(--blob-4));
  transform: scale(0.5);
  animation: blob-anim-4 13s infinite alternate ease-in-out;
}

@keyframes blob-anim-1 {
  0% {
    d: path("M 100 600 q 0 -500, 500 -500 t 500 500 t -500 500 T 100 600 z");
  }
  50% {
    d: path("M 100 600 q -80 -500, 500 -500 t 480 550 t -520 520 T 100 600 z");
  }
  100% {
    d: path("M 150 600 q 0 -600, 500 -500 t 500 550 t -500 500 T 150 600 z");
  }
}
@keyframes blob-anim-2 {
  0% {
    d: path("M 100 600 q 0 -400, 500 -500 t 400 500 t -500 500 T 100 600 z");
  }
  50% {
    d: path("M 150 600 q 0 -650, 500 -500 t 550 580 t -520 500 T 150 600 z");
  }
  100% {
    d: path("M 100 600 q 150 -600, 500 -500 t 420 500 t -500 500 T 100 600 z");
  }
}
@keyframes blob-anim-3 {
  0% {
    d: path("M 100 600 q -50 -400, 500 -500 t 450 550 t -500 500 T 100 600 z");
  }
  50% {
    d: path("M 150 600 q 0 -650, 500 -500 t 500 600 t -500 500 T 150 600 z");
  }
  100% {
    d: path("M 100 600 q 120 -600, 500 -500 t 400 500 t -500 500 T 100 600 z");
  }
}
@keyframes blob-anim-4 {
  0% {
    d: path("M 150 600 q 0 -650, 500 -500 t 500 580 t -500 500 T 150 600 z");
  }
  50% {
    d: path("M 100 600 q 100 -600, 500 -500 t 480 520 t -480 500 T 100 600 z");
  }
  100% {
    d: path("M 150 600 q 0 -650, 500 -500 t 500 550 t -500 500 T 150 600 z");
  }
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
@keyframes blobPulse {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

</style>
<div class="container palette">
  <div class="orb-glass">
    <div class="blobs">
      <svg viewBox="0 0 1200 1200">
        <g class="blob blob-1"><path></path></g>
        <g class="blob blob-2"><path></path></g>
        <g class="blob blob-3"><path></path></g>
        <g class="blob blob-4"><path></path></g>
      </svg>
    </div>
  </div>
</div>
