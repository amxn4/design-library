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
Component by c0d3hdz: https://uiverse.io/c0d3hdz/wet-liger-76
*/

.button_container {
  border-left: solid 1px #c1c1c117;
  border-right: solid 1px #75757519;
  background-image: linear-gradient(90deg, #202020 0%, #212121 40%);
  width: 270px;
  height: 65px;
  border-radius: 1000px;
  position: relative;
  box-shadow: 0 4px 5px rgba(1, 1, 1, 0.326);
}
.button_container::after {
  content: "";
  z-index: -1;
  position: absolute;
  left: 0;
  top: 8px;
  width: 270px;
  height: 65px;
  background-image: linear-gradient(90deg, #1b1a1a 0%, #1d1d1d, #1b1a1a 100%);
  border-radius: 1000px;
}
.buttons {
  display: flex;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 260px;
  height: 55px;
  border-radius: 1000px;
  background-color: #020202;
  overflow: hidden;
  border-left: solid 1px #7d7c7c46;
  border-right: solid 1px #7d7c7c61;
  position: relative;
  padding: 5px 4px;
  box-sizing: border-box;
}
.button-behind {
  width: 100%;
  height: 100%;
  border-radius: 1000px;
  background-color: #141516;
  position: relative;
  left: 0;
  top: 0;
  text-align: start;
  display: flex;
  justify-content: space-between;
  overflow: hidden;
}

.button-1 {
  text-align: start;
  padding-left: 15px;
  box-sizing: border-box;
}
#toggle-button:checked + .button-1 path {
  overflow: visible;
  fill: rgb(0, 149, 255);
  animation: shadow 1s infinite;
}
.button-3:focus + .button-behind .button-2 .circle {
  background-image: linear-gradient(180deg, #f6b07a 0%, #ff6200 100%);
  box-shadow:
    0 0 5px #ff4000,
    0 0 10px #ff4000,
    0 0 20px #ff4000,
    0 0 40px #ff4000,
    0 0 80px #ff4000,
    0 0 160px #ff4000,
    0 0 320px #ff4000;
}
.button-3:focus + .button-behind .button-2 {
  background-image: linear-gradient(90deg, #525252 50%, #ff62007c 100%);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
}
.button-2 {
  display: flex;
  justify-content: end;
  align-items: center;
  flex-direction: row;
  gap: 5px;
  padding: 15px;
}
.button-3 {
  z-index: 1;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: calc(100% / 2);
  height: 100%;
  border-radius: 50% 20% / 100% 4%;
  cursor: pointer;
  border: 5px solid rgb(0, 0, 0);
  font-family: monospace;
  font-size: 18px;
  color: #525252;
  text-shadow:
    0 0 10px #525252,
    0 0 20px #525252,
    0 0 40px #525252,
    0 0 80px #525252,
    0 0 160px #525252,
    0 0 320px #525252,
    0 0 640px #525252;
  background-image: linear-gradient(
    0deg,
    #0f0f0f85 0%,
    #f3f3f300,
    #0f0f0f96 100%
  );
  box-shadow:
    0 0 2px #5353535f,
    inset 0 0 10px #202020f0;
  background-color: #0e0e0e;
  transition: all 0.2s ease;
}
.button-3:focus {
  scale: 0.99;
  border: 7px solid rgb(0, 0, 0);
  color: rgb(75, 174, 255);
  text-shadow:
    0 0 5px rgb(110, 226, 255),
    0 0 10px rgb(75, 174, 255),
    0 0 25px rgb(75, 174, 255),
    0 0 25px rgb(75, 174, 255),
    0 0 30px rgb(75, 174, 255);
}
.circle {
  width: 6px;
  height: 6px;
  background-image: linear-gradient(180deg, #626262 0%, #343434 100%);
  box-shadow: 0 0 10px #383838;
  border-radius: 50%;
}
.button {
  width: calc(100% / 2);
  cursor: pointer;
  background-color: transparent;
  border: none;
  color: #525252;
  box-sizing: content-box;
  font-family: monospace;
  font-size: 18px;
  box-sizing: border-box;
  box-shadow:
    inset 0 0 2px #6e6e6e5f,
    inset 0 0 10px #191919f0;
  background-image: linear-gradient(
    0deg,
    #0f0f0f85 0%,
    #f3f3f300,
    #0f0f0f96 100%
  );
  border-radius: 1000px;
  .repeat {
    fill: #525252;
  }
}
@keyframes shadow {
  0% {
    filter: drop-shadow(0 0 7px rgba(0, 149, 255, 0.378))
      drop-shadow(0 0 4px rgba(0, 149, 255, 0.543));
  }
  100% {
    filter: drop-shadow(0 0 7px rgb(0, 149, 255))
      drop-shadow(0 0 4px rgb(0, 149, 255));
  }
}

</style>
<div class="button_container">
  <div class="buttons">
    <button class="button-3">PLAY</button>
    <div class="button-behind">
      <input type="checkbox" id="toggle-button" hidden="" />
      <label for="toggle-button" class="button button-1">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          xml:space="preserve"
          viewBox="0 0 60 50"
          y="0px"
          id="repeat"
          width="40"
          height="40"
        >
          <path
            d="M38.243 28.251c-.006-.011-.016-.018-.022-.028-.027-.049-.066-.087-.101-.13-.044-.055-.086-.111-.14-.154-.039-.032-.084-.052-.128-.078a.952.952 0 0 0-.207-.097c-.019-.006-.033-.02-.052-.025-.035-.009-.068 0-.102-.005a.919.919 0 0 0-.403.025c-.027.008-.055.004-.082.015l-5.647 2.108a.999.999 0 1 0 .7 1.873l3.688-1.376c-1.844 4.298-6.017 7.159-10.737 7.159-5.338 0-10.006-3.686-11.35-8.964a1 1 0 1 0-1.939.494c1.57 6.164 7.034 10.47 13.288 10.47 5.497 0 10.359-3.306 12.533-8.279l1.793 3.484a.998.998 0 0 0 1.347.431 1 1 0 0 0 .432-1.347l-2.871-5.576zM25.008 13.536c5.164 0 9.664 3.386 11.199 8.426a1 1 0 0 0 1.913-.582c-1.793-5.888-7.063-9.844-13.112-9.844-5.269 0-9.939 2.998-12.244 7.658l-1.637-3.438a1 1 0 1 0-1.806.859l2.622 5.504c.004.009.011.015.015.023.012.023.029.042.043.065a.98.98 0 0 0 .248.275c.087.065.181.119.284.153.008.003.014.01.023.012l.007.001a.994.994 0 0 0 .283.042h.003a.992.992 0 0 0 .263-.036l5.698-1.572a.999.999 0 1 0-.532-1.927l-3.78 1.043c1.952-4.05 5.973-6.662 10.51-6.662z"
            class="repeat"
          ></path>
        </svg>
      </label>
      <button class="button-2 button">
        <span>REC</span>
        <span class="circle"></span>
      </button>
    </div>
  </div>
</div>
