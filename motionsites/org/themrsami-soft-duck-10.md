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
Component by themrsami: https://uiverse.io/themrsami/soft-duck-10
*/

.container {
  width: 100%;
  height: 100%;
  background-color: #0f172a;
  background-image: linear-gradient(
      45deg,
      rgba(59, 130, 246, 0.08) 25%,
      transparent 25%,
      transparent 75%,
      rgba(59, 130, 246, 0.08) 75%
    ),
    linear-gradient(
      -45deg,
      rgba(59, 130, 246, 0.08) 25%,
      transparent 25%,
      transparent 75%,
      rgba(59, 130, 246, 0.08) 75%
    ),
    linear-gradient(
      45deg,
      transparent 40%,
      rgba(99, 102, 241, 0.1) 40%,
      rgba(99, 102, 241, 0.1) 60%,
      transparent 60%
    ),
    linear-gradient(
      -45deg,
      transparent 40%,
      rgba(99, 102, 241, 0.1) 40%,
      rgba(99, 102, 241, 0.1) 60%,
      transparent 60%
    ),
    radial-gradient(circle at 50% 50%, #1e293b 0%, #0f172a 100%);
  background-size:
    60px 60px,
    60px 60px,
    120px 120px,
    120px 120px,
    100% 100%;
  background-position:
    0 0,
    30px 30px,
    0 0,
    60px 60px,
    0 0;
  position: relative;
}

.container::before {
  content: "";
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
      45deg,
      rgba(255, 255, 255, 0.03) 0px,
      rgba(255, 255, 255, 0.03) 1px,
      transparent 1px,
      transparent 10px
    ),
    repeating-linear-gradient(
      -45deg,
      rgba(255, 255, 255, 0.03) 0px,
      rgba(255, 255, 255, 0.03) 1px,
      transparent 1px,
      transparent 10px
    );
  background-size: 20px 20px;
  filter: blur(0.5px);
}

</style>
<div class="container"></div>
