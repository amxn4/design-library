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
Component by SnyDeTreves: https://uiverse.io/SnyDeTreves/green-duck-75
*/

/**********/
/* Config */
/**********/

.tooltip {
  --color-background: 88, 101, 242;
  --color-text: #fff;
  --size-diameter: 5rem;
  --size-shadow: 5px;
}

/*************/
/* Container */
/*************/

/* Container - Base */
.tooltip {
  --size: var(--size-diameter);

  align-items: center;
  border: none;
  border-radius: var(--size);
  cursor: pointer;
  display: flex;
  fill: var(--color-text);
  height: var(--size);
  justify-content: center;
  position: relative;
  width: var(--size);
}
.tooltip::before,
.tooltip::after {
  border-radius: inherit;
  height: var(--size);
  position: absolute;
  width: var(--size);
}
/* Container - Darken */
.tooltip::before {
  background: rgba(var(--color-background), 1);
  box-shadow: 0 0 var(--size-shadow) #000;
  content: "";
  z-index: 1;
}
/* Container - Darken */
.tooltip::after {
  background: rgba(0, 0, 0, 0.2);
  z-index: 2;
}

/* Container - Interactions */
.tooltip:hover::after {
  content: "";
}
.tooltip:active::before {
  border: 1px solid #000;
  box-shadow: none;
}
.tooltip:active::after {
  background: rgba(0, 0, 0, 0.4);
}

/***********/
/* Content */
/***********/

/* Content - Base */
.tooltip__content {
  --size: calc(0.8 * var(--size-diameter));

  border-radius: var(--size);
  height: var(--size);
  position: relative;
  width: var(--size);
  z-index: 3;
}

/*********/
/* Label */
/*********/

/* Label - Base */
.tooltip__label {
  --size: calc(1 * var(--size-diameter));

  background: radial-gradient(
    circle at center,
    transparent 45%,
    rgb(var(--color-background)) 46%
  );
  border-radius: var(--size);
  font-size: calc(0.2 * var(--size-diameter));
  height: var(--size);
  left: calc(50% - var(--size) / 2);
  pointer-events: none;
  position: absolute;
  top: calc(50% - var(--size) / 2);
  transition: all 0.3s linear;
  width: var(--size);
}
/* Label - Path */
.tooltip__label #circlePath {
  display: none;
}
/* Label - Text */
.tooltip__label text {
  dominant-baseline: middle;
  font-weight: 600;
  text-anchor: middle;
}

/* Label - Interactions */
.tooltip:hover .tooltip__label {
  --size: calc(var(--size-diameter) + 6em);

  box-shadow: 0 0 var(--size-shadow) #000;
}

</style>
<button class="tooltip">
  <svg
    class="tooltip__label"
    viewBox="0 0 100 100"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path id="circlePath" d="M 10 50 A 40 40 0 0 1 90 50"></path>
    <text>
      <textPath href="#circlePath" startOffset="50%">Discord</textPath>
    </text>
  </svg>
  <svg
    class="tooltip__content"
    viewBox="0 0 640 512"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M524.5 69.8a1.5 1.5 0 0 0 -.8-.7A485.1 485.1 0 0 0 404.1 32a1.8 1.8 0 0 0 -1.9 .9 337.5 337.5 0 0 0 -14.9 30.6 447.8 447.8 0 0 0 -134.4 0 309.5 309.5 0 0 0 -15.1-30.6 1.9 1.9 0 0 0 -1.9-.9A483.7 483.7 0 0 0 116.1 69.1a1.7 1.7 0 0 0 -.8 .7C39.1 183.7 18.2 294.7 28.4 404.4a2 2 0 0 0 .8 1.4A487.7 487.7 0 0 0 176 479.9a1.9 1.9 0 0 0 2.1-.7A348.2 348.2 0 0 0 208.1 430.4a1.9 1.9 0 0 0 -1-2.6 321.2 321.2 0 0 1 -45.9-21.9 1.9 1.9 0 0 1 -.2-3.1c3.1-2.3 6.2-4.7 9.1-7.1a1.8 1.8 0 0 1 1.9-.3c96.2 43.9 200.4 43.9 295.5 0a1.8 1.8 0 0 1 1.9 .2c2.9 2.4 6 4.9 9.1 7.2a1.9 1.9 0 0 1 -.2 3.1 301.4 301.4 0 0 1 -45.9 21.8 1.9 1.9 0 0 0 -1 2.6 391.1 391.1 0 0 0 30 48.8 1.9 1.9 0 0 0 2.1 .7A486 486 0 0 0 610.7 405.7a1.9 1.9 0 0 0 .8-1.4C623.7 277.6 590.9 167.5 524.5 69.8zM222.5 337.6c-29 0-52.8-26.6-52.8-59.2S193.1 219.1 222.5 219.1c29.7 0 53.3 26.8 52.8 59.2C275.3 311 251.9 337.6 222.5 337.6zm195.4 0c-29 0-52.8-26.6-52.8-59.2S388.4 219.1 417.9 219.1c29.7 0 53.3 26.8 52.8 59.2C470.7 311 447.5 337.6 417.9 337.6z"
    ></path>
  </svg>
</button>
