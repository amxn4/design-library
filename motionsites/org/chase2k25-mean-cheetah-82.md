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
Component by chase2k25: https://uiverse.io/chase2k25/mean-cheetah-82
*/

.cosmic-plasma {
  width: 100%;
  height: 100%;
  background: conic-gradient(
    from 45deg,
    rgba(255, 0, 0, 0.4),
    rgba(0, 0, 255, 0.4),
    rgba(255, 0, 255, 0.4),
    rgba(0, 255, 0, 0.4),
    rgba(255, 0, 0, 0.4)
  );
  filter: url(#plasma-texture);
  position: relative;
}

.plasma-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.2) 0%,
    transparent 70%
  );
}

</style>
<div class="cosmic-plasma">
  <span class="plasma-overlay"></span>
  <svg class="texture-filter">
    <filter id="plasma-texture">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.02"
        numOctaves="4"
        result="noise"
      ></feTurbulence>
      <feColorMatrix type="hueRotate" values="0" result="hue"></feColorMatrix>
      <feGaussianBlur in="hue" stdDeviation="2" result="blur"></feGaussianBlur>
      <feBlend in="SourceGraphic" in2="blur" mode="multiply"></feBlend>
    </filter>
  </svg>
</div>
