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
Component by turbo_8123: https://uiverse.io/turbo_8123/giant-goose-90
*/

.terminal-container {
  background-color: #101729;
  border-radius: 10px;
  border: 1px solid #1a222f;
  display: flex;
  flex-direction: column;
  padding: 20px;
  max-width: 320px;
  font-family: "Courier New", monospace;
}

.top-side {
  display: flex;
  flex-direction: row;
  align-items: center;
  border-bottom: 1px solid #212b3f;
  padding-bottom: 10px;
  margin-bottom: 20px;
}

.red-circle {
  width: 12px;
  height: 12px;
  background-color: #ef4444;
  border-radius: 50%;
  margin-right: 7px;
}

.yellow-circle {
  width: 12px;
  height: 12px;
  background-color: #eab308;
  border-radius: 50%;
  margin-right: 7px;
}

.green-circle {
  width: 12px;
  height: 12px;
  background-color: #22c55e;
  border-radius: 50%;
  margin-right: 15px;
}

.terminal-title {
  color: #fff;
  margin: 0;
}

.line {
  color: #fff;
}

.line:not(:last-child) {
  margin-bottom: 12px;
}

.dollar {
  color: #2282f4;
  margin-right: 15px;
}

.green-line {
  margin-bottom: 12px;
  color: #46cf79;
}

.line-1 {
  animation: green-color 3s infinite;
}

.line-2 {
  animation: green-color 3.5s infinite;
}

.line-3 {
  animation: green-color 2s infinite;
}

@keyframes green-color {
  0% {
    color: #2a7151;
  }

  50% {
    color: #46cf79;
  }

  100% {
    color: #2a7151;
  }
}

</style>
<div class="terminal-container">
  <div class="top-side">
    <div class="red-circle"></div>
    <div class="yellow-circle"></div>
    <div class="green-circle"></div>
    <p class="terminal-title">terminal</p>
  </div>
  <div class="main-side">
    <div class="line"><span class="dollar">$</span>npm create next-app</div>
    <div class="green-line line-1">✓ Creating project...</div>
    <div class="green-line line-2">✓ Installing depensencies...</div>
    <div class="green-line line-3">✓ Project ready!</div>
    <div class="line"><span class="dollar">$</span>npm run dev</div>
  </div>
</div>
