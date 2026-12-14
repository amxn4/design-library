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
Component by escannord: https://uiverse.io/escannord/short-snail-67
*/

.loader {
  transform: rotateX(70deg);
}

.loader .element {
  display: block;
  border-left: 5px solid rgb(120, 47, 255);
  border-right: 5px solid rgb(120, 47, 255);
  border-top: dotted 2px rgb(92, 5, 114);
  width: 10rem;
  height: 1rem;
  margin-top: 0.5rem;
  perspective: 1000px;
  animation: rotate 5s infinite linear;
  animation-delay: calc(var(--i) * 0.2s);
}

@keyframes rotate {
  100% {
    transform: rotateY(360deg);
  }
}

</style>
<div class="loader">
  <span style="--i:1" class="element"></span>
  <span style="--i:2" class="element"></span>
  <span style="--i:3" class="element"></span>
  <span style="--i:4" class="element"></span>
  <span style="--i:5" class="element"></span>
  <span style="--i:6" class="element"></span>
  <span style="--i:7" class="element"></span>
  <span style="--i:8" class="element"></span>
  <span style="--i:9" class="element"></span>
  <span style="--i:10" class="element"></span>
  <span style="--i:11" class="element"></span>
  <span style="--i:12" class="element"></span>
  <span style="--i:13" class="element"></span>
  <span style="--i:14" class="element"></span>
  <span style="--i:15" class="element"></span>
</div>
