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
Component by chase2k25: https://uiverse.io/chase2k25/lovely-jellyfish-59
*/

.electric-pulse {
  width: 100%;
  height: 100%;
  background: linear-gradient(
    135deg,
    rgba(34, 0, 255, 0.831) 0%,
    rgba(0, 22, 65, 0.6) 50%,
    rgba(0, 0, 50, 0.4) 100%
  );
  filter: url(#pulse-texture);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.electric-pulse::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0);
  pointer-events: none;
}

</style>
<div class="electric-pulse">
  <span class="overlay"></span>
  <svg class="texture-filter">
    <filter id="pulse-texture">
      <feTurbulence
        result="noise"
        numOctaves="2"
        baseFrequency="0.06"
        type="turbulence"
      ></feTurbulence>
      <feColorMatrix
        result="colored"
        values="0 0 0 0 0
                0 0 0 0 0
                0 0 1 0 0.5
                0 0 0 1 0"
        type="matrix"
        in="noise"
      ></feColorMatrix>
      <feSpecularLighting
        result="specular"
        lighting-color="#33ccff"
        specularExponent="10"
        specularConstant="0.7"
        surfaceScale="4"
        in="colored"
      >
        <feDistantLight elevation="60" azimuth="90"></feDistantLight>
      </feSpecularLighting>
      <feComposite
        result="lit"
        operator="over"
        in2="SourceGraphic"
        in="specular"
      ></feComposite>
      <feBlend mode="screen" in2="lit" in="SourceGraphic"></feBlend>
    </filter>
  </svg>
</div>
