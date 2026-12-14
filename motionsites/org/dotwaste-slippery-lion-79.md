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
Component by DotWaste: https://uiverse.io/DotWaste/slippery-lion-79
*/

.button {
  display: flex;
  flex-direction: row;
  align-items: center;
  text-align: center;
  font-size: 2em;
  cursor: pointer;
  padding: 15px 20px;
  background: radial-gradient(ellipse, #dfba54 1%, #ffb83a 5%, #f59b18 90%);
  border-radius: 15px;
  border: solid 3px #000;
  animation: light 2600ms ease-in-out infinite alternate;
}

.doodle {
  height: 32px;
  width: 32px;
  margin-left: 5px;
}

.button:hover {
  border: solid 5px #000;
  filter: brightness(130%);
}

@keyframes light {
  from {
    text-shadow:
      0 0 40px #fff,
      0 0 50px #fff,
      0 0 60px #dfba54,
      0 0 70px #dfba54,
      0 0 80px #dfba54,
      0 0 90px #dfba54,
      0 0 400px #dfba54;
  }
  to {
    text-shadow:
      0 0 50px #fff,
      0 0 60px #fff,
      0 0 70px #f59b18,
      0 0 80px #f59b18,
      0 0 90px #f59b18,
      0 0 100px #f59b18,
      0 0 110px #f59b18;
  }
}

</style>
<button class="button">
  <p>Start shipping</p>
  <svg viewBox="0 0 32px 32px" class="doodle">
    <path
      d="M 24.957031 2.789062 C 25.378906 1.929688 25.0625 0.929688 24.199219 0.382812 C 23.335938 -0.167969 22.15625 -0.117188 21.351562 0.492188 L 3.0625 14.492188 C 2.351562 15.042969 2.09375 15.925781 2.429688 16.699219 C 2.765625 17.476562 3.621094 18 4.570312 18 L 12.535156 18 L 7.042969 29.210938 C 6.621094 30.070312 6.9375 31.070312 7.800781 31.617188 C 8.664062 32.167969 9.84375 32.117188 10.648438 31.507812 L 28.9375 17.507812 C 29.648438 16.957031 29.90625 16.074219 29.570312 15.300781 C 29.234375 14.523438 28.386719 14.007812 27.429688 14.007812 L 19.464844 14.007812 Z M 24.957031 2.789062"
      style="stroke:none;fill-rule:nonzero;fill:rgb(0%,0%,0%);fill-opacity:1;"
    ></path>
  </svg>
</button>
