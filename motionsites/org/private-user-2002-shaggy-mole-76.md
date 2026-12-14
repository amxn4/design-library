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
Component by Private-user-2002: https://uiverse.io/Private-user-2002/shaggy-mole-76
*/

.radio-container {
  background-color: white;
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px;
  border-radius: 12px;
}

.radio-container input[type="radio"] {
  display: none;
}

.radio-container label {
  display: flex;
  align-items: center;
  cursor: pointer;
  font-size: 1rem /* 20px */;
}

.radio-container .custom-radio {
  width: 25px; /* Increased size */
  height: 25px; /* Increased size */
  border: 2px solid #b0b0b0; /* Adjusted thickness */
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    border-color 0.3s,
    background-color 0.3s;
}

.radio-container .custom-radio::after {
  content: "";
  width: 15px;
  height: 15px;
  background-color: #b0b0b0;
  border-radius: 50%;
  display: none;
  transition: background-color 0.3s;
}

.radio-container input[type="radio"]:checked + label .custom-radio {
  border-color: #64d2b3;
}

.radio-container input[type="radio"]:checked + label .custom-radio::after {
  display: block;
  background-color: #64d2b3;
}

.radio-container label span {
  margin-left: 5px;
  color: #b0b0b0;
  transition: color 0.3s;
}

.radio-container input[type="radio"]:checked + label span {
  color: #64d2b3;
}

</style>
<div class="radio-container mt-2">
  <div>
    <input
      checked=""
      class="text-xl"
      name="status"
      id="unconfirmed"
      type="radio"
    />
    <label for="unconfirmed">
      <div class="custom-radio"></div>
      <span class="">Try</span>
    </label>
  </div>
  <div>
    <input name="status" id="repair" type="radio" />
    <label for="repair">
      <div class="custom-radio"></div>
      <span>This</span>
    </label>
  </div>
  <div>
    <input name="status" id="replacement" type="radio" />
    <label for="replacement">
      <div class="custom-radio"></div>
      <span>One</span>
    </label>
  </div>
</div>
