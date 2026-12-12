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
Component by egehan_1415: https://uiverse.io/egehan_1415/breezy-skunk-93
*/

.loader-liquid {
  width: 58px;
  height: 58px;
  border-radius: 999px;
  position: relative;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.45);
  overflow: hidden;
}

.loader-liquid::before {
  content: "";
  position: absolute;
  inset: -30%;
  border-radius: 999px;
  background: conic-gradient(
    from 180deg,
    rgba(110, 231, 255, 0),
    rgba(110, 231, 255, 0.85),
    rgba(176, 140, 255, 0.85),
    rgba(110, 231, 255, 0)
  );
  animation: liquidSpin 1s linear infinite;
  filter: blur(0.2px) saturate(1.15);
}

.loader-liquid::after {
  content: "";
  position: absolute;
  inset: 10px;
  border-radius: 999px;
  background: radial-gradient(
    circle at 30% 25%,
    rgba(255, 255, 255, 0.18),
    rgba(255, 255, 255, 0.04) 40%,
    rgba(0, 0, 0, 0.25) 100%
  );
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.25);
}

@keyframes liquidSpin {
  to {
    transform: rotate(360deg);
  }
}

</style>
<div class="loader-liquid" aria-label="Loading" role="status"></div>
