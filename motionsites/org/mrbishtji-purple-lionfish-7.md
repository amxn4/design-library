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
Component by MrBishtji: https://uiverse.io/MrBishtji/purple-lionfish-7
*/

.searchBox {
  width: 70%;
  max-width: 500px;
  background-color: rgb(64, 63, 65);
  position: relative;
  border-radius: 12px;
}

.inputText {
  width: 100%;
  height: 70px;
  border-radius: 12px;
  background-color: transparent;
  color: #fffefe;
  padding-left: 10px;
  padding-right: 50px;
  font-size: 16px;
  border: 4px solid rgb(135, 134, 134);
  outline: none;
  transition: all 0.4s ease-in-out;
}

.inputText::placeholder {
  color: #ffffffcb;
}

.inputText:hover {
  border: 4px solid rgb(135, 134, 134);
  outline: none;
  box-shadow: 0 0 4px #fff;
}

.inputText:focus {
  border: 4px solid rgb(135, 134, 134);
  outline: none;
  box-shadow:
    0 0 7px #fff,
    0 0 12px #fff;
}

.send {
  width: 30px;
  height: 30px;
  padding: 2px;
  background: rgb(222, 222, 222);
  position: absolute;
  top: 20px;
  right: -5px;
  transform: translate(-50%);
  border-radius: 50%;
  cursor: pointer;
}

</style>
<div class="searchBox">
  <input placeholder="What you want know ?" class="inputText" type="text" />
  <svg
    style="fill: rgba(0, 0, 0, 1);"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
    class="send"
  >
    <path
      d="M11 8.414V18h2V8.414l4.293 4.293 1.414-1.414L12 4.586l-6.707 6.707 1.414 1.414z"
    ></path>
  </svg>
</div>
