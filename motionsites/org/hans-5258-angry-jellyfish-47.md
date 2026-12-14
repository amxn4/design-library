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
Component by hans_5258: https://uiverse.io/hans_5258/angry-jellyfish-47
*/

.cracked-earth {
  width: 100%;
  height: 100%;
  background-color: #191919;
  filter: url(#cracks);
}

</style>
<div class="cracked-earth"></div>

<svg width="0" height="0">
  <filter id="cracks">
    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.02"
      numOctaves="5"
      seed="10"
      result="noise"
    ></feTurbulence>

    <feColorMatrix
      type="luminanceToAlpha"
      in="noise"
      result="alphaNoise"
    ></feColorMatrix>

    <feComponentTransfer in="alphaNoise" result="plates">
      <feFuncA type="discrete" tableValues="0 1"></feFuncA>
    </feComponentTransfer>

    <feConvolveMatrix
      order="3 3"
      kernelMatrix="-1 -1 -1
        -1  3 -1
        -1 -1 -1"
      in="plates"
      result="edges"
    ></feConvolveMatrix>

    <feComponentTransfer in="edges" result="invertedEdges">
      <feFuncR type="table" tableValues="1 0"></feFuncR>
      <feFuncG type="table" tableValues="1 0"></feFuncG>
      <feFuncB type="table" tableValues="1 0"></feFuncB>
    </feComponentTransfer>

    <feFlood flood-color="#000" result="bgColor"></feFlood>
    <feComposite operator="in" in="bgColor" in2="invertedEdges"></feComposite>
  </filter>
</svg>
