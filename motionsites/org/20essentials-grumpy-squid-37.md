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
Component by 20essentials: https://uiverse.io/20essentials/grumpy-squid-37
*/

.menu-tooltip {
  --toggle-color: #fff;
  --item-1-gradient: linear-gradient(45deg, #62daca, #10d4a9);
  --item-2-gradient: linear-gradient(45deg, #f97d98, #d41f46);
  --item-3-gradient: linear-gradient(45deg, aliceblue, #d169d1);
  width: 200px;
  height: 200px;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 16px;
  -webkit-tap-highlight-color: transparent;
  user-select: none;

  .toggle {
    width: 60px;
    height: 60px;
    background-color: var(--toggle-color);
    text-align: center;
    line-height: 60px;
    border-radius: 50%;
    font-size: 1.8em;
    z-index: 999;
    position: absolute;
    transition: transform 1.2s ease-in-out;
    cursor: pointer;
    box-shadow:
      inset -2px -2px 4px 0 #0006,
      inset 2px 2px 4px 0 #0008;

    &:before {
      content: "";
      position: absolute;
      inset: 0px;
      background-color: var(--toggle-color);
      z-index: -1;
      filter: blur(30px) saturate(900%) opacity(0.5);
    }
  }

  #toggle {
    appearance: none;
    visibility: hidden;
    &:checked + .toggle {
      transform: rotate(315deg);
    }

    &:checked ~ .circle-box {
      transform: rotate(calc(360deg / 8 * var(--i)));
    }
  }

  .circle-box {
    position: absolute;
    left: 0;
    list-style-type: none;
    transition: 0.5s;
    transform-origin: 100px;
    transition-delay: calc(0.1s * var(--i));
    transform: rotate(0deg) translateX(70px);

    &:nth-of-type(1) .anchor {
      background: var(--item-1-gradient);
    }

    &:nth-of-type(2) .anchor {
      background: var(--item-2-gradient);
    }

    &:nth-of-type(3) .anchor {
      background: var(--item-3-gradient);
    }

    &:nth-of-type(4),
    &:nth-of-type(5),
    &:nth-of-type(6),
    &:nth-of-type(7) {
      visibility: hidden;
    }

    .anchor {
      width: 50px;
      height: 50px;
      display: flex;
      justify-content: center;
      line-height: 50px;
      border-radius: 50%;
      font-size: 1.5em;
      text-decoration: none;
      transform: rotate(calc(360deg / -8 * var(--i)));

      &:hover {
        &::before {
          inset: -7px;
        }
      }

      &:before {
        content: "";
        position: absolute;
        inset: 0px;
        background-image: inherit;
        border-radius: inherit;
        z-index: -1;
        filter: blur(30px) saturate(900%);
        transition: inset 0.2s ease;
      }
    }
  }
}

</style>
<aside class="menu-tooltip">
  <input type="checkbox" id="toggle" />
  <label for="toggle" class="toggle">➕</label>
  <li style="--i: 0" class="circle-box">
    <a href="#" class="anchor">👾</a>
  </li>
  <li style="--i: 1" class="circle-box">
    <a href="#" class="anchor">🤖</a>
  </li>
  <li style="--i: 2" class="circle-box">
    <a href="#" class="anchor">🪼</a>
  </li>
  <li style="--i: 3" class="circle-box">
    <a href="#" class="anchor"></a>
  </li>
  <li style="--i: 4" class="circle-box">
    <a href="#" class="anchor"></a>
  </li>
  <li style="--i: 5" class="circle-box">
    <a href="#" class="anchor"></a>
  </li>
  <li style="--i: 6" class="circle-box">
    <a href="#" class="anchor"></a>
  </li>
  <li style="--i: 7" class="circle-box">
    <a href="#" class="anchor"></a>
  </li>
</aside>
