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
Component by chrissie_6564: https://uiverse.io/chrissie_6564/angry-fish-8
*/

.loader {
  border: 2px solid rgba(0, 0, 0, 0.1);
  border-left-color: #385170;
  border-radius: 90%;
}

.loader {
  border: 2px solid rgba(0, 0, 0, 0.1);
  border-left-color: #385170;
  width: 36px;
  height: 36px;
}

.loader {
  border: 2px solid rgba(0, 0, 0, 0.1);
  border-left-color: #385170;
  width: 120px;
  height: 120px;
  animation: outeranim 1s linear infinite;
}

.inner {
  border: 2px solid #142d4c;
  border-radius: 5px;
  width: 30px;
  height: 30px;
  margin-top: 43px;
  margin-left: 43px;
  animation: inneranim 1s ease-in-out infinite;
}

@keyframes outeranim {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

@keyframes inneranim {
  0% {
    scale: 1;
    border-radius: 5px;
  }

  50% {
    scale: 1.2;
    border-radius: 12px;
  }

  100% {
    scale: 1;
    border-radius: 5px;
  }
}

</style>
<div class="loader">
  <div class="inner"></div>
</div>
