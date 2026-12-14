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
Component by Quezaquo: https://uiverse.io/Quezaquo/silent-falcon-73
*/

.liquid_shape {
  cursor: pointer;
  background: linear-gradient(45deg, #ff9154 0%, #ff0059 100%);
  width: 10em;
  height: 5em;
  box-shadow:
    0 0 20px rgba(0, 0, 0, 0.2),
    0 0 40px rgba(255, 0, 89, 0.5);
  border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%;
  border: 0;
  position: relative;
  overflow: hidden;
  color: white;
  font-size: 1.5em;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  animation:
    liquid 6s ease-in-out infinite,
    float 3s ease-in-out infinite;
  transition:
    transform 0.5s ease,
    box-shadow 0.5s ease;
  outline: none;
}

.liquid_shape::before,
.liquid_shape::after {
  content: "";
  position: absolute;
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.5) 20%,
    transparent 80%
  );
  width: 200%;
  height: 200%;
  border-radius: 45%;
  animation: ripple 6s ease-in-out infinite;
}

.liquid_shape:hover {
  transform: scale(1.2);
  box-shadow:
    0 0 30px rgba(0, 0, 0, 0.3),
    0 0 50px rgba(255, 0, 89, 0.6);
  animation-duration: 12s, 6s;
}

.liquid_shape:active {
  transform: scale(0.9);
  box-shadow:
    0 0 15px rgba(0, 0, 0, 0.7),
    0 0 30px rgba(255, 0, 89, 0.8);
}

@keyframes liquid {
  0% {
    border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%;
    background-size: 100% 100%;
  }
  55% {
    border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%;
    background-size: 300% 150%;
  }
  100% {
    border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%;
    background-size: 100% 100%;
  }
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

@keyframes ripple {
  0% {
    transform: scale(0.5);
  }
  50% {
    transform: scale(1.5);
  }
  100% {
    transform: scale(0.5);
  }
}

</style>
<button class="liquid_shape">Button</button>
