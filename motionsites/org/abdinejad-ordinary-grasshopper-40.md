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
Component by abdinejad: https://uiverse.io/abdinejad/ordinary-grasshopper-40
*/

.container {
  display: flex;
  align-content: center;
  justify-content: center;
  height: 100%;
  align-items: center;
}
.btn {
  background: linear-gradient(180deg, #ffffff, #e5e5e5);
  color: #4b6ba9;
  font-size: 1em;
  font-weight: 600;
  font-family: sans-serif;
  text-decoration: none;
  padding: 14px 18px;
  border-radius: 10px;
  box-shadow: 0 7px 2px -5px #84e2ff;
  position: relative;
  border-color: #bfbfbf;
  border-style: solid;
  border-width: 0px 0px 2px 0px;
}
.btn:before {
  content: "";
  position: absolute;
  background: #bbbbbb;
  border-radius: 12px;
  width: 100%;
  height: 100%;
  top: 5px;
  left: -2px;
  z-index: -1;
  padding: 0 2px;
  box-shadow: 0 4px 13px -6px #000000a3;
  border-width: 0 0px 2px 0px;
  border-style: solid;
  border-color: #7c7c7c;
}
.btn:hover {
  border-color: #84e2ff;
  box-shadow: none;
  top: 6px;
  cursor: pointer;
  background: radial-gradient(#84e2ff82, #ffffff);
}
.btn:hover::before {
  top: -1px;
  box-shadow: none;
  transition: 0.5s;
  opacity: 0;
  visibility: hidden;
}

</style>
<div class="container">
  <button class="btn">GET STARTED</button>
</div>
