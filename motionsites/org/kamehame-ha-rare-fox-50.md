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
Component by kamehame-ha: https://uiverse.io/kamehame-ha/rare-fox-50
*/

.gravity-switch {
  width: 4em;
  height: 2em;
  border-radius: 22px;
  position: relative;
  display: inline-block;
}

.gravity-switch input[type=checkbox] {
  opacity: 0;
  width: 0;
  height: 0;
}

.gravity-switch .slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition-delay: .4s;
  transition: .4s;
  border-radius: 30px;
}

.gravity-switch .slider:before {
  position: absolute;
  content: "";
  height: 1.4em;
  width: 1.4em;
  border-radius: 20px;
  left: 0.3em;
  bottom: 0.3em;
  background-color: white;
  transition-delay: .4s;
  transition: .4s;
}

.gravity-switch input:checked + .slider {
  transform: rotate(90deg);
  transform-origin: 25% 50%;
  background-color: #22c55e;
}

.gravity-switch input:checked+.slider:before {
  transition-delay: 400ms;
  transform: translateX(2em)
}
</style>
<label class="gravity-switch">
    <input type="checkbox">
    <span class="slider"></span>
</label>