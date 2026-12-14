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
Component by Cobp: https://uiverse.io/Cobp/wet-mayfly-67
*/

.button {
  cursor: pointer;
  font-size: 18px;
  font-weight: 600;
  outline: 2px solid rgba(225, 225, 225, 0.9);
  padding: 4px;
  border: 3px solid #bfbfbf;
  border-radius: 12px;
  box-shadow: 0px 30px 50px 10px rgba(0, 0, 0, 0.2);
}
.text {
  padding: 16px 10px;
  display: flex;
  aling-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 50px;
  box-shadow: 0px 10px 20px rgba(0, 0, 0, 0.1),
    inset 0px 5px 20px rgba(0, 0, 0, 0.1);
}

</style>
<button class="button">
  <span class="text">
    <svg viewBox="0 0 24 24" height="22px" width="22px">
      <g fill="none">
        <path
          d="m18.636 15.67l1.716-5.15c1.5-4.498 2.25-6.747 1.062-7.934c-1.187-1.187-3.436-.438-7.935 1.062L8.33 5.364C4.7 6.574 2.885 7.18 2.37 8.067a2.717 2.717 0 0 0 0 2.73c.515.888 2.33 1.493 5.96 2.704c.584.194.875.291 1.119.454c.236.158.439.361.597.597c.163.244.26.535.454 1.118c1.21 3.63 1.816 5.446 2.703 5.962a2.72 2.72 0 0 0 2.731 0c.887-.516 1.492-2.331 2.703-5.962Z"
          stroke-width="1.5"
          stroke="currentColor"
        ></path>
        <path
          d="M16.212 8.848a.75.75 0 0 0-1.055-1.066zm-5.55 5.488l5.55-5.488l-1.055-1.066l-5.55 5.488z"
          fill="currentColor"
        ></path>
      </g>
    </svg>
    Send Message
  </span>
</button>
