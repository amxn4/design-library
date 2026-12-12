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
Component by Pankaj-Meharchandani: https://uiverse.io/Pankaj-Meharchandani/odd-skunk-52
*/

.liquid-button {
  position: relative;
  display: inline-block;
  padding: 20px 40px;
  font-size: 20px;
  font-family: Arial, sans-serif;
  color: #fff;
  background: linear-gradient(90deg, #0077be, #00bfff);
  border: none;
  border-radius: 50px;
  cursor: pointer;
  outline: none;
  overflow: hidden;
  box-shadow: 0px 5px 15px rgba(0, 0, 0, 0.2);
  transition: transform 0.3s ease;
}

.liquid-button:hover {
  transform: scale(1.1);
}

.liquid-button::before {
  content: "";
  position: absolute;
  top: 0;
  left: 50%;
  width: 300%;
  height: 300%;
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.4) 30%,
    rgba(0, 0, 0, 0) 70%
  );
  transition: 1.2s;
  transform: translate(-50%, -75%) scale(0.3);
  border-radius: 50%;
}

.liquid-button:hover::before {
  transform: translate(-50%, -75%) scale(1);
}

.liquid-button span {
  position: relative;
  z-index: 1;
}

.liquid-button .drip {
  position: absolute;
  top: 100%;
  left: 50%;
  width: 15px;
  height: 15px;
  background-color: rgba(255, 255, 255, 0.8);
  border-radius: 50%;
  opacity: 0;
  transform: translateX(-50%) translateY(-200%);
  animation: drip 2s infinite;
}

@keyframes drip {
  0%,
  100% {
    opacity: 0;
    transform: translateX(-50%) translateY(-200%);
  }
  40% {
    opacity: 1;
    transform: translateX(-50%) translateY(100%);
  }
  60% {
    opacity: 1;
    transform: translateX(-50%) translateY(110%);
  }
  80% {
    opacity: 0;
    transform: translateX(-50%) translateY(120%);
  }
}

@keyframes wave {
  0% {
    transform: translate(-50%, -75%) scale(0.3);
  }
  50% {
    transform: translate(-50%, -75%) scale(0.5);
  }
  100% {
    transform: translate(-50%, -75%) scale(0.3);
  }
}

</style>
<button class="liquid-button">Button</button>
