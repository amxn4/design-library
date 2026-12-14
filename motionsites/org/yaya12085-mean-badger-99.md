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
Component by Yaya12085: https://uiverse.io/Yaya12085/mean-badger-99
*/

.loader {
  transform: rotate(80deg);
  max-width: 30px;
  max-height: 30px;
}

.loader .stripe {
  display: inline-block;
  width: 3px;
  height: 14px;
  outline: 1px solid transparent;
  animation: loader 1.2s ease-in-out infinite;
}

.loader .stripe:nth-child(1) {
  background-color: #4285f4;
  animation-delay: 0.15s;
  margin-bottom: -5px;
}

.loader .stripe:nth-child(2) {
  background-color: #db4437;
  animation-delay: 0.3s;
  margin-bottom: 5px;
}
.loader .stripe:nth-child(3) {
  background-color: #f4b400;
  animation-delay: 0.45s;
  margin-bottom: -7px;
}
.loader .stripe:nth-child(4) {
  background-color: #0f9d58;
  animation-delay: 0.6s;
  margin-bottom: 7px;
}

@keyframes loader {
  20% {
    transform: scale(1, 2.2);
  }
  40% {
    transform: scale(1);
  }
}

</style>
<div class="loader">
  <div class="stripe"></div>
  <div class="stripe"></div>
  <div class="stripe"></div>
  <div class="stripe"></div>
</div>
