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
Component by musashi-13: https://uiverse.io/musashi-13/great-robin-10
*/

.container {
  width: 100%;
  height: 100%;
}

.container div {
  position: absolute;
  height: 196px;
  width: 132px;
  background-color: #ebebeb;
  border: 5px solid #ffffff;
  border-bottom: 40px solid #ffffff;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  border-radius: 8%;
  box-shadow: #c7c7c7 -2px 2px 4px;
  transform-origin: bottom left;
  scale: 1;
  transition-duration: 200ms;
}

.container div:hover {
  scale: 1.1;
}

.container div:nth-child(n) {
  transform: rotate(0deg) translate(0px, -8px);
}

.container:hover div:nth-child(1) {
  transform: rotate(-54deg) translate(0px, -8px);
}
.container:hover div:nth-child(2) {
  transform: rotate(-36deg) translate(0px, -8px);
}
.container:hover div:nth-child(3) {
  transform: rotate(-18deg) translate(0px, -8px);
}
.container:hover div:nth-child(4) {
  transform: rotate(0deg) translate(0px, -8px);
}
.container:hover div:nth-child(5) {
  transform: rotate(18deg) translate(0px, -8px);
}
.container:hover div:nth-child(6) {
  transform: rotate(36deg) translate(0px, -8px);
}
.container:hover div:nth-child(7) {
  transform: rotate(54deg) translate(0px, -8px);
}

</style>
<div class="container">
  <div></div>
  <div></div>
  <div></div>
  <div></div>
  <div></div>
  <div></div>
  <div></div>
</div>
