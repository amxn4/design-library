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
Component by Zain-Muhammad: https://uiverse.io/Zain-Muhammad/friendly-bat-41
*/

.package-container {
  display: flex;
  flex-direction: column;
  row-gap: 16px;
  font-family: "Poppins", sans-serif;
  --primary-color: #1da1f2;
  --secondary-color: #1da1f2;
  --tab-text-color: #ffffff;
}
.package-heading {
  font-size: 16px;
  font-weight: 500;
  color: var(--tab-text-color);
}
.package-tab-wrapper {
  display: flex;
  align-items: center;
  column-gap: 10px;
  border-radius: 8px;
  border: 1px solid var(--primary-color);
  padding: 8px;
}
.package-tab-wrapper .input {
  display: none;
}
.package-tab {
  flex-grow: 1;
  text-align: center;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 12px;
  background: var(--tab-text-color);
  color: var(--secondary-color);
  font-weight: 600;
  cursor: pointer;
  transition: 0.5s ease-in-out;
}
.package-tab:active {
  transform: scale(0.9);
}
.input:checked + label.package-tab {
  background: var(--primary-color);
  color: var(--tab-text-color);
  box-shadow: 0px 0px 10px 0px var(--primary-color);
}

</style>
<div class="package-container">
  <div class="package-heading">Please Choose a Package</div>
  <div class="package-tab-wrapper">
    <input
      type="radio"
      name="plan"
      value="daily"
      id="daily"
      class="input"
      checked=""
    />
    <label for="daily" class="package-tab"> Daily </label>
    <input type="radio" name="plan" value="weekly" id="weekly" class="input" />
    <label for="weekly" class="package-tab"> Weekly </label>
    <input
      type="radio"
      name="plan"
      value="monthly"
      id="monthly"
      class="input"
    />
    <label for="monthly" class="package-tab"> Monthly </label>
  </div>
</div>
