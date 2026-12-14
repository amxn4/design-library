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
Component by Muhammad-Usman-911: https://uiverse.io/Muhammad-Usman-911/curvy-lionfish-75
*/

.btn-container {
  width: max-content;
  height: max-content;
  position: relative;
}

.btn {
  padding: 15px 20px;
  background: linear-gradient(180deg, #dadce0 30%, #babec4);
  color: #3d5f7d;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 2px;
  border: none;
  border-radius: 15px;
  border-bottom: 2px solid grey;
  box-shadow: 0 3px 3px #85d0dc;
  position: relative;
  z-index: 2;
  transition: 0.3s ease;
  cursor: pointer;
}

.btn-cover {
  position: absolute;
  top: 0;
  left: -2%;
  width: 102%;
  height: 110%;
  background: #858e9c;
  border: 1px solid darkgrey;
  border-radius: 20px;
  box-shadow: 2px 4px 7px #515151;
  z-index: 1;
}

.btn:active {
  box-shadow:
    0 3px 3px #85d0dc,
    inset 20px 20px 60px #bebebe,
    inset -20px -20px 60px #ffffff;
}

</style>
<div class="btn-container">
  <div class="btn-cover"></div>
  <button class="btn">GET STARTED</button>
</div>
