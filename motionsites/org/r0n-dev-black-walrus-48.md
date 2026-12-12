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
Component by r0n-dev: https://uiverse.io/r0n-dev/black-walrus-48
*/

.custom-body {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  margin: 0;
  background-color: #e0e0e0;
  font-family: Arial, sans-serif;
}

.custom-button-container {
  display: flex;
  justify-content: center;
  align-items: center;
}

.custom-glow-button {
  background: #1a1a1a;
  color: #fff;
  font-size: 1rem;
  font-family: "Courier New", Courier, monospace;
  text-transform: uppercase;
  padding: 10px 20px;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  position: relative;
  outline: none;
  box-shadow: 0 0 0 4px rgba(0, 0, 0, 0.5);
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}

.custom-glow-button:before {
  content: "";
  position: absolute;
  top: -5px;
  bottom: -5px;
  left: -5px;
  right: -5px;
  background: linear-gradient(
    45deg,
    #ff0000,
    #ff7300,
    #ffeb00,
    #47ff00,
    #00ffee,
    #2b65ff,
    #8000ff,
    #ff0080,
    #ff0000
  );
  background-size: 300%;
  border-radius: 15px;
  filter: blur(5px);
  z-index: -1;
  animation: custom-glow-animation 3s infinite;
}

.custom-glow-button:hover {
  transform: scale(1.05);
  box-shadow: 0 0 10px 5px rgba(255, 255, 255, 0.5);
}

@keyframes custom-glow-animation {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

</style>
<div class="custom-button-container">
  <button class="custom-glow-button">+ Add to cart</button>
</div>
