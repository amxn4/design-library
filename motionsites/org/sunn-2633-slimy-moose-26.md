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
Component by sunn_2633: https://uiverse.io/sunn_2633/slimy-moose-26
*/

.btn-iridescent {
  position: relative;
  /* Assuming a base font size, using em for perfect scaling */
  font-size: 1.1em;
  padding: 0.8em 2.5em;
  font-weight: 500;
  color: #ffffff;
  cursor: pointer;
  border-radius: 50em;
  border: 0.15em solid transparent;
  outline: none;
  overflow: hidden;
  background: 
    /* Inner Padding Box */
    linear-gradient(
        105deg,
        #0e071e 0%,
        #2f1747 22%,
        #f1cd81 42%,
        #8ce2ee 52%,
        #b0287a 72%,
        #0e071e 100%
      )
      padding-box,
    /* Outer Border Box */
      linear-gradient(
        115deg,
        #ffffff 0%,
        #362554 20%,
        #ffffff 50%,
        #46346b 80%,
        #ffffff 100%
      )
      border-box;

  /* Toned down but crisp shadows for Uiverse compliance */
  box-shadow:
    0 0.8em 1.5em -0.5em rgba(0, 0, 0, 0.3),
    0 0.4em 1em -0.2em rgba(176, 40, 122, 0.2),
    inset 0 0.2em 0.5em rgba(255, 255, 255, 0.4),
    inset 0 -0.2em 0.6em rgba(0, 0, 0, 0.7);

  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.btn-iridescent::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50em;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.5) 0%, transparent 40%);
  pointer-events: none;
  z-index: 1;
}

.btn-glare {
  position: absolute;
  inset: 0;
  border-radius: 50em;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.7) 0%,
    rgba(255, 255, 255, 0.1) 40%,
    rgba(255, 255, 255, 0) 60%
  );
  clip-path: polygon(0 0, 100% 0, 100% 35%, 55% 55%, 0 35%);
  pointer-events: none;
  z-index: 2;
}

.btn-text {
  position: relative;
  z-index: 3;
  text-shadow: 0 0.1em 0.2em rgba(0, 0, 0, 0.6);
  letter-spacing: 0.05em;
}

.btn-shimmer {
  position: absolute;
  top: 0;
  left: -150%;
  width: 50%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.6),
    transparent
  );
  transform: skewX(-25deg);
  z-index: 4;
  pointer-events: none;
}

/* Hover, Active, and Focus states required by Uiverse */
.btn-iridescent:hover {
  transform: translateY(-0.15em) scale(1.02);
  box-shadow:
    0 1em 2em -0.5em rgba(0, 0, 0, 0.35),
    0 0.6em 1.2em -0.2em rgba(176, 40, 122, 0.4),
    inset 0 0.2em 0.5em rgba(255, 255, 255, 0.5),
    inset 0 -0.2em 0.6em rgba(0, 0, 0, 0.8);
}

.btn-iridescent:hover .btn-shimmer {
  animation: sweep 1.5s infinite;
}

.btn-iridescent:active {
  transform: translateY(0.05em) scale(0.98);
  box-shadow:
    0 0.4em 0.8em -0.2em rgba(0, 0, 0, 0.3),
    0 0.2em 0.5em -0.1em rgba(176, 40, 122, 0.2),
    inset 0 0.3em 0.8em rgba(0, 0, 0, 0.6),
    inset 0 -0.1em 0.3em rgba(255, 255, 255, 0.3);
}

.btn-iridescent:focus-visible {
  outline: 0.15em solid #8ce2ee;
  outline-offset: 0.2em;
  box-shadow:
    0 0 1.5em 0.5em rgba(140, 226, 238, 0.4),
    0 0.8em 1.5em -0.5em rgba(0, 0, 0, 0.3);
}

@keyframes sweep {
  0% {
    left: -150%;
  }
  100% {
    left: 200%;
  }
}

</style>
<button class="btn-iridescent">
  <span class="btn-glare"></span>
  <span class="btn-text">Get Started</span>
  <span class="btn-shimmer"></span>
</button>
