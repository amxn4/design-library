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
Component by tarantino421: https://uiverse.io/tarantino421/foolish-walrus-75
*/

.box {
  --clr-shadow__border: #5987a3;
  --clr-text: #F6F4EB;
  --clr-rain: #192333;
  --clr-raindrop: #E9F8F9;
  --size: 3rem;
  position: relative;
  outline: 1px solid var(--clr-shadow__border);
}

.button {
  font-weight: 600;
  font-size: 1.5rem;
  background: transparent;
  padding: calc(var(--size) / 3) var(--size);
  border: none;
  cursor: pointer;
  color: var(--clr-text);
  letter-spacing: 0.2rem;
  text-shadow: 2px 0px var(--clr-shadow__border), 0px 2px var(--clr-shadow__border),
  -2px 0px var(--clr-shadow__border), 0px -2px var(--clr-shadow__border);
}

.rain {
  width: 100%;
  height: 100%;
  bottom: 0%;
  gap: 0.6rem;
  z-index: -1;
  opacity: 0;
  transition: 0.5s ease-in-out;
  overflow: hidden;
  position: absolute;
  display: flex;
  background: var(--clr-rain);
}

.box:hover .rain {
  opacity: 1;
}

.raindrop {
  height: 1.4rem;
  min-width: 0.1rem;
  box-shadow: 60px 100px var(--clr-raindrop),-40px -90px var(--clr-raindrop);
  background-color: var(--clr-raindrop);
  animation: rain-animation calc(0.05s * var(--i)) linear infinite;
  opacity: .3;
}

@keyframes rain-animation {
  0% {
    transform: rotate(20deg) translateY(calc(-100% * var(--i)));
  }

  100% {
    transform: rotate(20deg) translateY(calc(100% * var(--i)));
  }
}








</style>
<div class="box">
  <button class="button">RAIN</button>
  <div class="rain">
    <span style="--i: 15" class="raindrop"></span>
    <span style="--i: 8" class="raindrop"></span>
    <span style="--i: 19" class="raindrop"></span>
    <span style="--i: 9" class="raindrop"></span>
    <span style="--i: 12" class="raindrop"></span>
    <span style="--i: 14" class="raindrop"></span>
    <span style="--i: 11" class="raindrop"></span>
    <span style="--i: 18" class="raindrop"></span>
    <span style="--i: 16" class="raindrop"></span>
    <span style="--i: 9" class="raindrop"></span>
    <span style="--i: 19" class="raindrop"></span>
    <span style="--i: 17" class="raindrop"></span>
    <span style="--i: 9" class="raindrop"></span>
    <span style="--i: 20" class="raindrop"></span>
  </div>
</div>