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
Component by SivarajRathinam: https://uiverse.io/SivarajRathinam/silly-cobra-30
*/

.glow-button {
  display: inline-flex;
  box-shadow:
    inset 0 0px 0px 0.5px rgba(0, 0, 0, 0.3),
    rgba(0, 0, 0, 0.03) 0px 4px 2px -1px,
    rgba(0, 0, 0, 0.02) 0px 2px 3px -1px;
  border: none;
  z-index: 2;
  padding: 8px;
  border-radius: 12px;
  position: relative;
  cursor: pointer;
  transition: all 1s ease;
  scale: 1;
  width: 200px;
}

.glow-button span {
  padding: 16px 34px;
  border-radius: 8px;
  position: relative;
  box-shadow:
    rgba(0, 0, 0, 0.2) 0px 0.25em 0.3em -1px,
    rgba(0, 0, 0, 0.12) 0px 0.15em 0.25em -1px;
  z-index: 1;
  background-image: linear-gradient(#434350, #2a2a2b);
  color: white;
  font-size: 16px;
  width: 100%;
}

.glow-button span::before {
  content: "";
  position: absolute;
  background-image: linear-gradient(#2e2e2e, #474747);
  border-radius: 32px;
  z-index: -1;
  inset: 8px 12px;
  transition: all 1s ease;
  transform: rotate(0deg);
}

.glow-button:hover span::before {
  background-image: #2e2e2e;
  inset: 7px 8px;
}

.glow-button:hover,
.glow-button:focus {
  scale: 1.05;
  width: 220px;
}

.glow-button:before {
  content: "";
  position: absolute;
  inset: 0;
  background-image: conic-gradient(
    from 50deg at 70% 60%,
    #3c64ff 0%,
    #c03afc 11%,
    #22ffff 22%,
    #ff5959 33%,
    #ff9a07ff 44%,
    #ff54e8 55%,
    #feff07ff 66%,
    #58ff07ff 77%,
    #07ff77ff 88%,
    #22ffff 100%
  );
  filter: blur(8px);
  z-index: -1;
  opacity: 0.4;
  border-radius: 12px;
  transition: transform 0.3s ease;
}

.glow-button::after {
  content: "";
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.2);
  box-shadow:
    inset 0 1px 0px 0px rgba(255, 255, 255, 0.2),
    inset 0 -1px 0px 0px rgba(255, 255, 255, 0.6);
  border-radius: 12px;
}

</style>
<div class="button-container">
  <button class="glow-button">
    <span>+ Add to cart</span>
  </button>
</div>
