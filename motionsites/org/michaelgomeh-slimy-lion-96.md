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
Component by michaelgomeh: https://uiverse.io/michaelgomeh/slimy-lion-96
*/

.content {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.text-desc {
  display: flex;
  flex-direction: column;
}

.desc {
  font-size: 10px;
  color: gray;
}

.text {
  color: white;
  font-weight: bold;
  cursor: pointer;
  font-size: 14px;
}

.content:hover {
  background-color: rgb(236, 232, 231, 0.1);
  border-radius: 16px;
  padding: 16px;
}

.checkBox {
  display: block;
  width: 30px;
  height: 30px;
  border: 3px solid rgba(255, 255, 255, 0);
  border-radius: 30px;
  position: relative;
  box-shadow: 0px 0px 0px 2px #fff;
  transition: 200ms all;
  cursor: pointer;
  overflow: hidden;
}

.checkBox .transition {
  width: 60px;
  height: 60px;
  background-color: #fff;
  top: -52px;
  left: -52px;
  position: absolute;
  transform: rotateZ(45deg);
  z-index: 100;
}

.checkBox input[type="checkbox"]:checked + div {
  left: -10px;
  top: -10px;
}

.checkBox input[type="checkbox"] {
  position: absolute;
  left: 50px;
  visibility: hidden;
}

.transition {
  transition: 300ms ease;
}

</style>
<div class="content">
  <label class="checkBox">
    <input type="checkbox" id="ch1" />
    <div class="transition"></div>
  </label>
  <div class="text-desc">
    <label for="ch1" class="text">
      Option 1
      <p class="desc">Lorem ipsum dolor</p>
    </label>
  </div>
</div>
