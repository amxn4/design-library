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
Component by javierBarroso: https://uiverse.io/javierBarroso/light-pig-3
*/

/* Hide the default checkbox */
.container input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
}

.label {
  color: #888;
  font-size: 1.3rem;
  margin-left: 10px;
  cursor: pointer;
}

.container {
  display: flex;
  position: relative;
  cursor: pointer;
  user-select: none;
  justify-content: center;
  align-items: center;
  gap: 10px;
  color: #888;
}

/* Create a custom checkbox */
.checkmark {
  position: relative;
  top: 0;
  left: 0;
  height: 25px;
  width: 25px;
  background-color: #555;
  border-radius: 50px;
  transition-duration: 0.5s;
  overflow: hidden;
}

/* When the checkbox is checked, add a blue background */
.container input:checked ~ .checkmark {
  background-color: #49be5c;
  box-shadow: 0 0px 10px #49be5cdc;
}

.container .off {
  position: absolute;
  width: 25px;
  height: 25px;
  transition-duration: 0.5s;
}

.container .on {
  position: absolute;
  width: 25px;
  height: 25px;
  transform: translateY(25px);
  transition-duration: 0.5s;
}

.container .on::before {
  content: "";
  height: 16px;
  width: 16px;
  border-radius: 50px;
  background-color: transparent;
  border: #fff solid 2px;
  transition-duration: 0.2s;
  position: absolute;
  transform: translate(2.5px, 2.5px);
}

.container .off::before {
  content: "";
  height: 15px;
  width: 3px;
  background-color: #fff;
  transition-duration: 0.2s;
  position: absolute;
  transform: translate(-1.5px, -7.5px);
  left: 50%;
  top: 50%;
}

.container input:checked ~ .checkmark .on {
  transform: translateX(0%);
}

.container input:checked ~ .checkmark .off {
  transform: translateY(-100%);
}

</style>
<label class="container">
  <input type="checkbox" checked="checked" id="checkbox" />
  <div class="checkmark">
    <span class="off"></span>
    <span class="on"></span>
  </div>
</label>
<label class="label" for="checkbox">CheckBox</label>
