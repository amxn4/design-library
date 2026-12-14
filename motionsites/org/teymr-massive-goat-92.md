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
Component by teymr: https://uiverse.io/teymr/massive-goat-92
*/

.checkbox input[type="checkbox"] {
  background-image:
    -webkit-linear-gradient(hsla(0, 0%, 0%, 0.1), hsla(0, 0%, 100%, 0.1)),
    -webkit-linear-gradient(left, #f66 50%, #6f6 50%);
  background-size:
    200% 100%,
    200% 100%;
  background-position:
    0 0,
    25px 0;
  border-radius: 25px;
  box-shadow:
    inset 0 1px 5px hsla(0, 0%, 0%, 0.5),
    inset 0 0 10px hsla(0, 0%, 0%, 0.5),
    0 0 0 1px hsla(0, 0%, 0%, 0.1),
    0 -1px 2px 2px hsla(0, 0%, 0%, 0.25),
    0 2px 2px 5px hsla(0, 0%, 100%, 0.75);
  cursor: pointer;
  height: 50px;
  padding-right: 25px;
  width: 100px;
  -webkit-appearance: none;
  -webkit-transition: 1s;
}

.checkbox input[type="checkbox"]:after {
  background-color: #eee;
  background-image: -webkit-linear-gradient(
    hsla(0, 0%, 100%, 0.1),
    hsla(0, 0%, 0%, 0.1)
  );
  border-radius: 25px;
  box-shadow:
    inset 0 1px 1px 1px hsla(0, 0%, 100%, 1),
    inset 0 -1px 1px 1px hsla(0, 0%, 0%, 0.25),
    0 0 0 1px hsla(0, 0%, 0%, 0.2),
    2px 0px 10px 0px hsla(0, 0%, 0%, 0.5),
    -2px 0px 10px 0px hsla(0, 0%, 0%, 0.5);
  content: "";
  display: block;
  height: 50px;
  width: 50px;
}

.checkbox input[type="checkbox"]:checked {
  background-position:
    0 0,
    75px 0;
  padding-left: 50px;
  padding-right: 0;
}

</style>
<div class="checkbox">
  <input type="checkbox" />
</div>
