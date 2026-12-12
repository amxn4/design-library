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
Component by AatreyuShau: https://uiverse.io/AatreyuShau/breezy-turkey-82
*/

.island {
  position: absolute;
  opacity: 0.65;
  width: 100%;
  height: 100%;
  transform: scale(1);
  background: rgb(52, 65, 73);
  filter: url(#octave1) brightness(20) contrast(1);
}

.islandt {
  position: absolute;
  opacity: 0.5;
  width: 100%;
  height: 100%;
  transform: scale(1);
  /* Add your background pattern here */
  background: rgb(52, 65, 73);
  filter: url(#octave2) brightness(20) contrast(1);
}

</style>
<div class="island"></div>
<div class="islandt"></div>
<div class="hatch"></div>

<svg height="0" width="0">
  <filter id="octave1">
    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.0004"
      numOctaves="8"
      seed="4"
      result="o1"
    ></feTurbulence>
    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.0008"
      numOctaves="8"
      seed="4"
      result="o2"
    ></feTurbulence>
    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.0001"
      numOctaves="8"
      seed="4"
      result="o3"
    ></feTurbulence>
    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.0018"
      numOctaves="8"
      seed="4"
      result="o4"
    ></feTurbulence>

    <feMerge result="finalIsland">
      <feMergeNode in="o1"></feMergeNode>
      <feMergeNode in="o3"></feMergeNode>
      <feMergeNode in="o1"></feMergeNode>
      <feMergeNode in="o3"></feMergeNode>
    </feMerge>

    <feGaussianBlur
      in="finalIsland"
      stdDeviation="5"
      result="noiseo"
    ></feGaussianBlur>

    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.0008"
      numOctaves="8"
      seed="4"
      result="o1"
    ></feTurbulence>
    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.0016"
      numOctaves="8"
      seed="4"
      result="o2"
    ></feTurbulence>

    <feMerge result="noiseo">
      <feMergeNode in="o2"></feMergeNode>
      <feMergeNode in="o4"></feMergeNode>
      <feMergeNode in="noiseo"></feMergeNode>
    </feMerge>

    <feGaussianBlur
      in="noiseo"
      stdDeviation="5"
      result="noiseo"
    ></feGaussianBlur>

    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.0016"
      numOctaves="8"
      seed="4"
      result="o1"
    ></feTurbulence>
    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.002"
      numOctaves="8"
      seed="4"
      result="o2"
    ></feTurbulence>

    <feMerge result="noiseo">
      <feMergeNode in="o1"></feMergeNode>
      <feMergeNode in="o1"></feMergeNode>
      <feMergeNode in="noiseo"></feMergeNode>
    </feMerge>

    <feGaussianBlur
      in="noiseo"
      stdDeviation="5"
      result="noiseo"
    ></feGaussianBlur>

    <feDiffuseLighting
      in="noiseo"
      surfaceScale="12"
      diffuseConstant="1"
      lighting-color="#d7bb98"
      result="lit"
    >
      <feDistantLight azimuth="90" elevation=""></feDistantLight>
    </feDiffuseLighting>

    <feBlend in="lit" in2="SourceGraphic" mode="normal"></feBlend>
  </filter>

  <filter id="octave2">
    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.0004"
      numOctaves="8"
      seed="4"
      result="o1"
    ></feTurbulence>
    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.0008"
      numOctaves="8"
      seed="4"
      result="o2"
    ></feTurbulence>
    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.0001"
      numOctaves="8"
      seed="4"
      result="o3"
    ></feTurbulence>
    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.0018"
      numOctaves="8"
      seed="4"
      result="o4"
    ></feTurbulence>

    <feMerge result="finalIsland">
      <feMergeNode in="o1"></feMergeNode>
      <feMergeNode in="o3"></feMergeNode>
      <feMergeNode in="o1"></feMergeNode>
      <feMergeNode in="o3"></feMergeNode>
    </feMerge>

    <feGaussianBlur
      in="finalIsland"
      stdDeviation="5"
      result="noiseo"
    ></feGaussianBlur>

    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.0008"
      numOctaves="8"
      seed="4"
      result="o1"
    ></feTurbulence>
    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.0016"
      numOctaves="8"
      seed="4"
      result="o2"
    ></feTurbulence>

    <feMerge result="noiseo">
      <feMergeNode in="o2"></feMergeNode>
      <feMergeNode in="o4"></feMergeNode>
      <feMergeNode in="noiseo"></feMergeNode>
    </feMerge>

    <feGaussianBlur
      in="noiseo"
      stdDeviation="5"
      result="noiseo"
    ></feGaussianBlur>

    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.0016"
      numOctaves="8"
      seed="4"
      result="o1"
    ></feTurbulence>
    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.002"
      numOctaves="8"
      seed="4"
      result="o2"
    ></feTurbulence>

    <feMerge result="noiseo">
      <feMergeNode in="o1"></feMergeNode>
      <feMergeNode in="o1"></feMergeNode>
      <feMergeNode in="noiseo"></feMergeNode>
    </feMerge>

    <feGaussianBlur
      in="noiseo"
      stdDeviation="5"
      result="noiseo"
    ></feGaussianBlur>

    <feDiffuseLighting
      in="noiseo"
      surfaceScale="12"
      diffuseConstant="1"
      lighting-color="#d1bf96"
      result="lit"
    >
      <feDistantLight azimuth="-90" elevation=""></feDistantLight>
    </feDiffuseLighting>

    <feBlend in="lit" in2="SourceGraphic" mode="normal"></feBlend>
  </filter>
</svg>
