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
Component by bociKond: https://uiverse.io/bociKond/tidy-panda-85
*/

.button {
  --clr: #DA5552;
  --clr-white: #e3e3e3;
  padding: .75rem 3rem;
  border: 4px dashed var(--clr);
  background-color: transparent;
  color: var(--clr);
  font-weight: bold;
  position: relative;
  transition: 200ms;
  cursor: pointer;
}

.tooltip {
  position: absolute;
  top: calc(-100% - .75rem);
  left: 50%;
  transform: translateX(-50%);
  background-color: var(--clr);
  color: var(--clr-white);
  padding: .5rem 2rem;
  cursor: auto;
  display: none;
  animation: showTooltip 300ms ease-in-out;
  transform-origin: bottom;
}

.tooltip::after {
  content: '';
  position: absolute;
  width: 0;
  height: 0;
  border-style: solid;
  border-width: 10px 8px 0 8px;
  border-color: var(--clr) transparent transparent transparent;
  bottom: -9px;
  left: 50%;
  transform: translate(-50%);
}

.button:hover {
  background-color: var(--clr);
  color: var(--clr-white);
  border-color: transparent;
}

.button:hover .tooltip {
  display: block;
}

@keyframes showTooltip {
  0% {
    opacity: 0;
    transform: scaleY(0) translateX(-50%);
  }

  100% {
    opacity: 1;
    transform: scaleY(1) translateX(-50%);
  }
}
</style>
<button class="button">
  <span class="button-text">Button</span>
  <span class="tooltip">Tooltip</span>
</button>