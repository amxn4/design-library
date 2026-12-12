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
Component by JackStefen1: https://uiverse.io/JackStefen1/smart-parrot-30
*/

.button {
  background-color: #5a1ea8; /* Darker purple for the button */
  color: #fff;
  border: none;
  padding: 15px 30px;
  font-size: 18px;
  font-weight: bold;
  border-radius: 12px;
  box-shadow:
    0px 10px 20px rgba(0, 0, 0, 0.3),
    inset 0px -3px 0px rgba(0, 0, 0, 0.5);
  transition:
    transform 0.2s,
    box-shadow 0.2s;
  cursor: pointer;
  font-family: Arial, sans-serif;
}

.button:hover {
  transform: translateY(-8px);
  box-shadow:
    0px 18px 25px rgba(0, 0, 0, 0.4),
    inset 0px -3px 0px rgba(0, 0, 0, 0.5);
}

.button:active {
  transform: translateY(0px);
  box-shadow:
    0px 10px 20px rgba(0, 0, 0, 0.3),
    inset 0px -3px 0px rgba(0, 0, 0, 0.5);
}

</style>
<button class="button">JOIN TODAY →</button>
