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
Component by rb_1711: https://uiverse.io/rb_1711/fluffy-fox-24
*/

.playshadow {
  text-shadow:
    0 0 10px #51d1f4,
    0 0 20px #428ef3,
    0 0 30px #4583df,
    0 0 40px #00bfff,
    0 0 70px #00bfff,
    0 0 80px #00bfff,
    0 0 100px #00bfff,
    0 0 150px #00bfff;
  color: #00bfff;
}

.button-container {
  border-top-left-radius: 52px;
  border-bottom-left-radius: 52px;
  border-top-right-radius: 52px;
  border-bottom-right-radius: 52px;
  display: flex;
  border: solid 8.5px #5b5858;
  gap: 0;
}
.btn {
  height: 80px;
  padding: 10px 20px;
  font-size: 15px;
  border: none;
  cursor: pointer;
  transition:
    background-color 0.3s,
    transform 0.2s;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0;
}
.icon {
  margin-right: -25px;
  text-shadow:
    0 0 10px #f47c51,
    0 0 20px #f0722e,
    0 0 30px #ee3810,
    0 0 40px #ff3c00,
    0 0 70px #e73010,
    0 0 80px #ff6200,
    0 0 100px #ff6f00,
    0 0 150px #ff5900;
  color: #ff3700;
}
.repeat-icon {
  margin-right: 40px;
}
.repeat-btn {
  background-color: #363131;
  border-top-left-radius: 40px;
  border-bottom-left-radius: 40px;
  border: solid 8px #090909;
  width: 140px;
  text-align: left;
  margin-right: -80px;
}
.play-btn {
  background-color: #363131;
  border-top-left-radius: 130px;
  border-bottom-right-radius: 130px;
  border: solid 8px #090909;
  width: 143px;
  position: sticky;
}
.rec-btn {
  border: solid 8px #090909;
  width: 150px;
  margin-left: -80px;
  background-color: #363131;
  border-top-right-radius: 40px;
  border-bottom-right-radius: 40px;
}

</style>
<div class="button-container">
  <button class="btn repeat-btn">
    <span class="repeat-icon"><b>⟳</b></span>
  </button>
  <button class="btn play-btn">
    <span class="playshadow"><b>PLAY</b></span>
  </button>
  <button class="btn rec-btn">
    &nbsp;&nbsp;&nbsp;&nbsp;<b>REC</b> <span class="icon">&nbsp;●</span>
  </button>
</div>
