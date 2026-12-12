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
Component by dexter-st: https://uiverse.io/dexter-st/happy-fly-37
*/

.wrapper {
  --anim: 3.5s;
  position: relative;
  display: flex;
  place-items: center;
}

.txt-wrapper {
  position: relative;
  display: flex;
  z-index: 1;
  animation: scale-txt var(--anim) ease-in-out infinite;
}

.wrapper .txt-wrapper .txt {
  user-select: none;
  text-transform: uppercase;
  z-index: 1;
  justify-self: center;
  font-family: "Inter", sans-serif;
  font-weight: 700;
  font-size: 1.15rem;
  color: #0005;
  animation: letter calc(var(--anim) * 0.75) ease-in infinite;
  animation-delay: calc(var(--i) * 0.095s);
}

.wrapper .layer {
  --h: 48px;
  --x-pad: 32px;
  --deg-rot: 1.4deg;

  position: absolute;
  z-index: 0;
  inset: calc(1.15rem - 0.66 * var(--h)) calc(-1 * var(--x-pad));
  border-radius: var(--h) / calc(2.2 * var(--h));
  border: dashed 3.5px #000c;
  background-color: hsl(calc(var(--i) * 30deg), 75%, 50%);
  transform: rotate(calc(var(--i) * var(--deg-rot)));
  animation: rotate var(--anim) ease-in-out infinite;
  mix-blend-mode: screen;
  filter: blur(1px);
}

@keyframes rotate {
  50% {
    transform: rotate(calc(var(--i) * -1 * var(--deg-rot)));
  }
}
@keyframes letter {
  35% {
    filter: blur(2px);
  }
}
@keyframes scale-txt {
  50% {
    transform: scale(1.1);
  }
}

</style>
<div class="wrapper">
  <div class="txt-wrapper">
    <div class="txt" style="--i:0;">g</div>
    <div class="txt" style="--i:1;">e</div>
    <div class="txt" style="--i:2;">n</div>
    <div class="txt" style="--i:3;">e</div>
    <div class="txt" style="--i:4;">r</div>
    <div class="txt" style="--i:5;">a</div>
    <div class="txt" style="--i:6;">t</div>
    <div class="txt" style="--i:7;">i</div>
    <div class="txt" style="--i:8;">n</div>
    <div class="txt" style="--i:9;">g</div>
  </div>

  <div class="layer" style="--i:0;"></div>
  <div class="layer" style="--i:1;"></div>
  <div class="layer" style="--i:2;"></div>
  <div class="layer" style="--i:3;"></div>
  <div class="layer" style="--i:4;"></div>
  <div class="layer" style="--i:5;"></div>
  <div class="layer" style="--i:6;"></div>
  <div class="layer" style="--i:7;"></div>
  <div class="layer" style="--i:8;"></div>
</div>
