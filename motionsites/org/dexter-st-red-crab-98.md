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
Component by dexter-st: https://uiverse.io/dexter-st/red-crab-98
*/

.btn {
  cursor: pointer;

  position: relative;
  width: 160px;
  height: 48px;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 5px;
  border: solid 2px #bda049;
  border-style: outset;

  background-color: #37363e;

  overflow: visible;

  box-shadow:
    inset 1px 1px 3px #0002,
    inset 2px 2px 6px #0002,
    inset 4px 4px 12px #0002,
    inset 6px 6px 24px #0002,
    1px 1px 2px 0px #000,
    1px 1px 3px 0px #fff6,
    2px 2px 4px 1px #fb02,
    -1px -1px 2px -1px #000,
    -2px -2px 4px 1px #000;
}

.fabric {
  position: absolute;
  inset: 0;
  border-radius: inherit;

  background: inherit;

  filter: url(#linen);

  pointer-events: none;
}

.btn::before {
  content: "";

  position: absolute;
  inset: -18px;

  border-radius: 14px;

  background-color: rgb(24, 26, 26);

  filter: url(#bump);

  z-index: -1;
}

.btn::after {
  content: "";
  position: absolute;
  inset: -19px;
  border-radius: 15px;
  border: 1px solid #0004;
  border-bottom-color: #0008;
  box-shadow:
    inset 1px 1px 1px #ffc6,
    inset 1px 3px 3px #ffc6,
    inset 1px 5px 5px #0006,
    inset 1px 7px 7px #0006,
    0 4px 6px -3px #0004,
    0 12px 8px -8px #0007;
  z-index: -1;
}

.txt {
  position: absolute;
  z-index: 2;

  color: white;
  font-family: Garamond, serif;
  font-size: 1.5em;
  font-weight: bold;
  font-style: italic;
  text-shadow: 0 1px 1px #555;
  transition: opacity 300ms ease;
  opacity: 1;
}

.txt:nth-child(3) {
  opacity: 0;
}

.filter {
  position: absolute;
  width: 0;
  height: 0;
}

.shadow {
  z-index: -2;
  position: absolute;
  bottom: -36px;
  width: 120%;
  height: 12px;
  background: linear-gradient(to bottom, #000, 50%, #0000);
  filter: blur(7px);
  opacity: 0.25;
  transition:
    opacity 300ms ease,
    transform 300ms ease;
}

.shadow::before {
  content: "";
  position: absolute;
  inset: -4px;
  background-color: #00000015;
}

.shadow.left {
  background-color: #aa001555;
  transform: skewX(-70deg) translateX(-18px);
}
.shadow.right {
  transform: skewX(70deg) translateX(18px) scaleY(1);
}

.light {
  position: absolute;
  left: 20%;
  top: -32px;
  width: 150px;
  height: 48px;
  border-radius: 50%;
  background-color: #fa5;
  filter: blur(24px);
  z-index: 1;
  mix-blend-mode: color-dodge;
  opacity: 0;
  transition: opacity 300ms ease;
}

.dot {
  position: absolute;
  top: -11px;
  right: 0px;
  width: 6px;
  height: 4px;
  border-radius: 1px;
  border: 1px solid #fff5;
  box-shadow:
    0 0 1px 0px rgba(255, 42, 9, 0),
    0 0 6px 0px rgba(255, 42, 9, 0),
    0 0 12px 1px rgba(255, 42, 9, 0);
  background-color: #fff1;
}

.btn:hover {
  .light {
    opacity: 0.5;
  }
  .shadow.left {
    transform: skewX(-75deg) translateX(-34px);
  }
  .shadow.right {
    transform: skewX(75deg) translateX(34px) scaleY(1.1);
  }
  .shadow {
    opacity: 0.4;
  }
}

.btn:focus {
  .txt {
    opacity: 0;
  }
  .txt:nth-child(3) {
    opacity: 1;
  }
  .dot {
    animation: pulse 1s ease infinite;
  }
}

@keyframes pulse {
  50% {
    box-shadow:
      0 0 1px 0px rgba(255, 42, 9, 1),
      0 0 6px 0px rgba(255, 42, 9, 1),
      0 0 12px 1px rgba(255, 42, 9, 1);
    background-color: rgb(255, 42, 9);
  }
}

</style>
<button class="btn">
  <div class="fabric"></div>

  <span class="txt">Play</span>
  <span class="txt">Stop</span>

  <div class="shadow left"></div>
  <div class="shadow right"></div>

  <div class="dot"></div>

  <div class="light"></div>
</button>

<svg class="filter">
  <filter id="bump">
    <feTurbulence
      result="noise"
      numOctaves="4"
      baseFrequency="0.678"
      type="fractalNoise"
    ></feTurbulence>
    <feSpecularLighting
      result="specular"
      lighting-color="#fffffa"
      specularExponent="15"
      specularConstant="0.7"
      surfaceScale="0.22"
      in="noise"
    >
      <fePointLight z="210" y="-50" x="40"></fePointLight>
    </feSpecularLighting>
    <feComposite
      result="noise2"
      operator="in"
      in="specular"
      in2="SourceGraphic"
    ></feComposite>
    <feBlend
      mode="difference"
      in2="noise2"
      in="SourceGraphic"
      result="out"
    ></feBlend>
    <feBlend mode="overlay" in2="out" in="SourceGraphic"></feBlend>
  </filter>
</svg>

<svg class="filter">
  <defs>
    <filter id="linen">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.9 0.03"
        numOctaves="2"
        seed="8"
        result="verticalNoise"
      ></feTurbulence>

      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.03 0.9"
        numOctaves="2"
        seed="12"
        result="horizontalNoise"
      ></feTurbulence>

      <feBlend
        in="verticalNoise"
        in2="horizontalNoise"
        mode="multiply"
        result="woven"
      ></feBlend>

      <feComponentTransfer in="woven" result="threadContrast">
        <feFuncR type="gamma" amplitude="1.3" exponent="2.4"></feFuncR>

        <feFuncG type="gamma" amplitude="1.3" exponent="2.4"></feFuncG>

        <feFuncB type="gamma" amplitude="1.3" exponent="2.4"></feFuncB>
      </feComponentTransfer>

      <feGaussianBlur
        in="threadContrast"
        stdDeviation="0.22"
        result="softThreads"
      ></feGaussianBlur>

      <feComposite
        in="softThreads"
        in2="SourceGraphic"
        operator="in"
        result="textureMask"
      ></feComposite>

      <feBlend in="SourceGraphic" in2="textureMask" mode="color-burn"></feBlend>
    </filter>
  </defs>
</svg>
