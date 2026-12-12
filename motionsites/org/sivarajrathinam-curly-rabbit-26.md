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
Component by SivarajRathinam: https://uiverse.io/SivarajRathinam/curly-rabbit-26
*/

.accordion {
  width: 300px;
  margin: 0 auto;
}

.accordion-item {
  margin-bottom: 5px;
}

.accordion-item .content {
  font-size: 12px;
}

.accordion input[type="radio"] {
  display: none;
}

.accordion .content {
  height: 0px;
  padding: 0px;
  background-color: #fafafa;
  border-top: 1px solid #ccc;
  overflow: hidden;
  transition: all 0.3s ease;
}
.accordion input[type="radio"]:checked + .accordion-header + .content {
  height: auto;
  padding: 15px;
}
.accordion-icon {
  display: flex;
  align-items: center;
  transition: all 0.5s ease;
}
.accordion input[type="radio"]:checked + .accordion-header .accordion-icon {
  transform: rotate(180deg);
}
.accordion-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px;
  background-color: #f1f1f1;
  cursor: pointer;
  font-weight: bold;
  text-align: left;
}
.accordion-header .accordion-title {
  font-size: 14px;
}

</style>
<div class="accordion">
  <div class="accordion-item">
    <input type="radio" id="section1" name="accordion" />
    <label for="section1" class="accordion-header">
      <label class="accordion-title">Section 1</label>
      <div class="accordion-icon">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          height="16"
          width="16"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4.293 5.293a1 1 0 0 1 1.414 0L8 7.586l2.293-2.293a1 1 0 0 1 1.414 1.414l-3 3a1 1 0 0 1-1.414 0l-3-3a1 1 0 0 1 0-1.414z"
            fill="currentColor"
          ></path>
        </svg>
      </div>
    </label>
    <div class="content">
      <p>This is the content for Section 1.</p>
    </div>
  </div>

  <div class="accordion-item">
    <input checked="" type="radio" id="section2" name="accordion" />
    <label for="section2" class="accordion-header">
      <label class="accordion-title">Section 2</label>
      <div class="accordion-icon">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          height="16"
          width="16"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4.293 5.293a1 1 0 0 1 1.414 0L8 7.586l2.293-2.293a1 1 0 0 1 1.414 1.414l-3 3a1 1 0 0 1-1.414 0l-3-3a1 1 0 0 1 0-1.414z"
            fill="currentColor"
          ></path>
        </svg>
      </div>
    </label>
    <div class="content">
      <p>This is the content for Section 2.</p>
    </div>
  </div>
  <div class="accordion-item">
    <input type="radio" id="section3" name="accordion" />
    <label for="section3" class="accordion-header">
      <label class="accordion-title">Section 3</label>
      <div class="accordion-icon">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          height="16"
          width="16"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4.293 5.293a1 1 0 0 1 1.414 0L8 7.586l2.293-2.293a1 1 0 0 1 1.414 1.414l-3 3a1 1 0 0 1-1.414 0l-3-3a1 1 0 0 1 0-1.414z"
            fill="currentColor"
          ></path>
        </svg>
      </div>
    </label>
    <div class="content">
      <p>This is the content for Section 3.</p>
    </div>
  </div>
</div>
