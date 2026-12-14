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
Component by Armive: https://uiverse.io/Armive/cold-wombat-13
*/

.button {
  padding: 14px 30px;
  background: linear-gradient(to bottom, #f2f3f5, #e3e6e8);
  border: none;
  border-radius: 12px;
  box-shadow:
    inset 0 1px 2px rgba(255, 255, 255, 0.6),
    0 8px 0 #a7bbc8,
    0 12px 15px rgba(0, 0, 0, 0.2);
  color: #2b5d74;
  font-size: 14px;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.button:hover {
  background: linear-gradient(to bottom, #ffffff, #dee2e5);
  box-shadow:
    inset 0 1px 2px rgba(255, 255, 255, 0.8),
    0 6px 0 #8da3b1,
    0 10px 15px rgba(0, 0, 0, 0.25);
  transform: translateY(-1px);
}

.button:active {
  box-shadow:
    inset 0 2px 5px rgba(0, 0, 0, 0.2),
    0 3px 0 #8da3b1,
    0 6px 10px rgba(0, 0, 0, 0.2);
  transform: translateY(2px);
}

</style>
<button class="button">GET STARTED</button>
