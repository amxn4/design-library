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
Component by M-Arbaz: https://uiverse.io/M-Arbaz/new-bat-5
*/

.button-container {
  font-family: "Doto";
  display: flex;
  width: fit-content;
  align-items: center;
  background: #383838;
  outline: 5px solid grey;
  border-radius: 40px;
  box-shadow: 1px 8px 6px #707070;
  border: 5px solid #000;
  position: relative;
  overflow: hidden;
  transform: rotateX(15deg);
}
.button {
  text-transform: uppercase;
  font-size: 18px;
  padding: 12px 25px;
  border-radius: 20px;
  cursor: pointer;
  border: none;
  outline: none;
  transition: 0.3s;
  letter-spacing: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.restart {
  background: none;
  color: white;
  flex: 0.8;
  border-radius: 20px 0 0 20px;
  text-align: center;
  font-size: 20px;
}
.restart:hover {
  color: white;
}
.play {
  background: linear-gradient(to right, #0a0a0a, #222);
  color: cyan;
  transform: scaleY(1.2);
  text-shadow:
    0 0 5px cyan,
    0 0 10px cyan;
  flex: 1;
  border-radius: 36px 0px 36px 0px;
  box-shadow: inset 0 -2px 6px rgba(255, 255, 255, 0.1);
  outline: 5px solid #000;
}
.rec {
  background: none;
  color: white;
  flex: 0.8;
  position: relative;
  border-radius: 20px;
  text-align: center;
}
.rec::after {
  content: "";
  width: 8px;
  height: 8px;
  background: #ff8d00;
  border-radius: 50%;
  position: absolute;
  top: 50%;
  right: 10px;
  transform: translateY(-50%);
  box-shadow:
    0 0 5px rgb(255, 145, 0),
    0 0 10px red;
}
.play:hover {
  color: white;
  text-shadow:
    0 0 10px cyan,
    0 0 20px cyan;
  background: linear-gradient(to right, #111, #333);
}
.rec:hover {
  color: white;
}
.icon {
  margin-right: 8px;
  font-size: 18px;
}

</style>
<div class="button-container">
  <button class="button restart">↻</button>
  <button class="button play">Play</button>
  <button class="button rec">Rec</button>
</div>
