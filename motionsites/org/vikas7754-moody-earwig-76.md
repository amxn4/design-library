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
Component by vikas7754: https://uiverse.io/vikas7754/moody-earwig-76
*/

.container {
  background-color: transparent;
  border-radius: 16px;
  z-index: -1;
  box-shadow:
    inset 0px 0px 0px 1px rgba(255, 255, 255, 0.57),
    0px 4px 9px -3px rgb(40 40 40 / 32%),
    0 0 5px rgba(0, 0, 0, 0.25);
  transition: 100ms ease;
  padding: 10px;
  overflow: hidden;
}

.container:hover {
  transform: scale(1.05);
}

.button {
  position: relative;
  cursor: pointer;
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 1.2rem;
  letter-spacing: 0.05rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border: none;
  background-color: #333;
  color: white;
  box-shadow: 0px 4px 9px -3px rgba(40, 40, 40, 0.2);
  font-family: "Pixelify Sans", sans-serif;
  font-optical-sizing: auto;
  font-weight: 300;
  font-style: normal;
}

.button::after {
  display: block;
  content: "";
  position: absolute;
  width: calc(100% + 8px);
  height: calc(100% + 8px);
  border-radius: 12px;
  filter: blur(20px);
  z-index: -2;
  opacity: 0.75;
  transition: 100ms ease;
  background: conic-gradient(
    from 90deg,
    violet,
    indigo,
    blue,
    green,
    yellow,
    orange,
    red,
    violet
  );
  animation: rotate 5s infinite;
}

@keyframes rotate {
  50% {
    transform: rotate(180deg);
  }
}

.text {
  line-height: 1;
  border-radius: 999px;
  background-color: red;
  padding: 0.75rem 1rem;
  background: linear-gradient(to bottom, #212121, rgb(70 70 70 / 90%));
}

.button:hover::before {
  transition: 100ms ease;
  width: calc(100% + 21px);
  height: calc(100% + 21px);
  backdrop-filter: blur(5px);
}

</style>
<div class="container">
  <button class="button">
    <span class="text">+ Add to cart</span>
  </button>
</div>
