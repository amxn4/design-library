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
Component by Shammy2002: https://uiverse.io/Shammy2002/pretty-kangaroo-85
*/

.inner-glow-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
  gap: 20px;

  padding: 10px 10px 10px 24px;
  height: 56px;

  background: #a8ff1b;
  box-shadow:
    inset 0 4px 6px rgba(0, 0, 0, 0.2),
    inset 0 2px 4px rgba(255, 255, 255, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 9999px;

  color: #0f172a;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  cursor: pointer;
  overflow: visible;
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.inner-glow-btn__text {
  position: relative;
  z-index: 1;
  line-height: 1;
}

.inner-glow-btn__icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: rgba(15, 23, 42, 0.12);
  border-radius: 50%;
  transition:
    transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
    border-radius 0.4s ease,
    background 0.4s ease,
    width 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.inner-glow-btn__icon {
  width: 18px;
  height: 18px;
  stroke: #0f172a;
  transition: none;
}

.inner-glow-btn:hover {
  background: #c8ff00;
  color: #0f172a;
  border-color: rgba(255, 255, 255, 0.6);
  box-shadow:
    inset 0 4px 8px rgba(0, 0, 0, 0.15),
    inset 0 2px 6px rgba(255, 255, 255, 0.4);
  transform: translateY(-1px);
}

.inner-glow-btn:hover .inner-glow-btn__icon-wrapper {
  background: rgba(15, 23, 42, 0.2);
  width: 50px;
  border-radius: 18px;
  transform: translateX(4px);
}

.inner-glow-btn:active {
  background: #a3e635;
  color: #0f172a;
  transform: scale(0.98);
  box-shadow: inset 0 6px 10px rgba(0, 0, 0, 0.3);
}

.inner-glow-btn:active .inner-glow-btn__icon-wrapper {
  width: 36px;
  border-radius: 50%;
  transform: translateX(0);
  background: rgba(15, 23, 42, 0.12);
}

</style>
<button class="inner-glow-btn" type="button">
  <span class="inner-glow-btn__text">Explore Universe</span>
  <span class="inner-glow-btn__icon-wrapper">
    <svg
      class="inner-glow-btn__icon"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M5 12H19M19 12L12 5M19 12L12 19"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      ></path>
    </svg>
  </span>
</button>
