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
Component by 20essentials: https://uiverse.io/20essentials/nice-bird-95
*/

.container {
  --size: 200px;
  --zoom: 0.5;
  --color-1: #0ff8;
  --color-2: #0f08;
  --color-3: #00f8;
  --color-4: #f008;
  width: var(--size);
  height: var(--size);
  top: 50%;
  left: 50%;
  animation: spinAround 10s linear infinite alternate both;
  zoom: var(--zoom);

  &:hover {
    --color-4: #0ff8;
    --color-1: #0f08;
    --color-2: #00f8;
    --color-3: #f008;
  }

  &,
  .rectangle,
  .side,
  .block {
    position: absolute;
    transform-style: preserve-3d;
    perspective: 10000px;
  }

  .block {
    width: 100%;
    height: 100%;

    &.second-block {
      bottom: 50%;
      left: -60px;
      transform: rotate(90deg);
    }

    &.third-block {
      bottom: -40px;
      transform: rotateX(-90deg) translateY(200px);
    }

    .rectangle {
      width: 100%;
      height: 40px;

      .side {
        width: 100%;
        height: 100%;

        &:nth-child(1) {
          background-color: var(--color-1);
          transform: rotateX(0deg);
        }
        &:nth-child(2) {
          background-color: var(--color-2);
          transform: rotateX(0deg) translateZ(-40px);
        }

        &:nth-child(3) {
          background-color: var(--color-3);
          transform-origin: 50% 0;
          transform: rotateX(-90deg);
        }

        &:nth-child(4) {
          background-color: var(--color-4);
          transform-origin: 50% 100%;
          transform: rotateX(90deg);
        }
      }
    }

    .rectangle-1 {
      left: 40px;
    }

    .rectangle-2 {
      transform: translateZ(-200px);
    }

    .rectangle-3 {
      transform-origin: 100% 0%;
      transform: rotateY(-90deg) translateX(-40px);
    }
    .rectangle-4 {
      left: 40px;
      transform-origin: 0% 0%;
      transform: rotateY(90deg);
    }
  }
}

@keyframes spinAround {
  0% {
    transform: translate(-50%, -50%) rotateX(15deg) rotateY(15deg);
  }
  100% {
    transform: translate(-50%, -50%) rotateX(375deg) rotateY(375deg);
  }
}

</style>
<section class="container">
  <aside class="block first-block">
    <section class="rectangle rectangle-1">
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
    </section>
    <section class="rectangle rectangle-2">
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
    </section>
    <section class="rectangle rectangle-3">
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
    </section>
    <section class="rectangle rectangle-4">
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
    </section>
  </aside>
  <aside class="block second-block">
    <section class="rectangle rectangle-1">
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
    </section>
    <section class="rectangle rectangle-2">
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
    </section>
    <section class="rectangle rectangle-3">
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
    </section>
    <section class="rectangle rectangle-4">
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
    </section>
  </aside>
  <aside class="block third-block">
    <section class="rectangle rectangle-1">
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
    </section>
    <section class="rectangle rectangle-2">
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
    </section>
    <section class="rectangle rectangle-3">
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
    </section>
    <section class="rectangle rectangle-4">
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
      <div class="side"></div>
    </section>
  </aside>
</section>
