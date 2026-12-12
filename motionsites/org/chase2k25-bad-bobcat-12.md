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
Component by chase2k25: https://uiverse.io/chase2k25/bad-bobcat-12
*/

.button-container {
  position: relative;
  background: linear-gradient(145deg, #ffffff, #f0fbff);
  padding: 8px 12px;
  border: none;
  border-radius: 18px;
  overflow: hidden;
  box-shadow:
    5px 5px 5px rgba(0, 0, 0, 0.2) inset,
    -10px -10px 15px rgba(255, 255, 255, 1) inset;
  transition: all 0.4s ease-in-out;
  z-index: 1;
  cursor: pointer;
}

.button-container::before,
.button-container::after {
  content: "";
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border-radius: 18px;
  z-index: -1;
  background: linear-gradient(
    45deg,
    #ff00ff25,
    #00ffff1e,
    #ffff002b,
    #ff95002b,
    #ff00ff2f
  );
  animation: glowing-border 6s linear infinite;
  filter: blur(10px);
  opacity: 0.7;
}

.button-container::before {
  background: linear-gradient(
    45deg,
    #ff00ff41,
    #00ffff3a,
    #ffff0060,
    #ff950055,
    #ff00ff39
  );
}

.button-container:hover {
  transform: scale(1.05);
  box-shadow:
    0 0 15px rgba(255, 255, 255, 0.3),
    0px 0px 35px rgba(255, 0, 255, 0.138),
    0px 0px 45px rgba(0, 255, 255, 0.196);
  transition: all 0.4s ease-in-out;
}

.button-container:active {
  transform: scale(0.95);
  box-shadow: 0 0 20px rgba(255, 255, 255, 0.2);
  transition: all 0.1s ease-in-out;
}

.glowing-button {
  position: relative;
  font-size: 18px;
  color: #fff;
  font-family: "Poppins", sans-serif;
  letter-spacing: 1px;
  background: linear-gradient(90deg, #222, #555);
  border: none;
  border-radius: 12px;
  padding: 24px 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 0 20px rgba(255, 255, 255, 0.2);
  overflow: hidden;
  z-index: 1;
}

.button-container:hover .glowing-button {
  background: linear-gradient(90deg, #000000, #202020, #0e0e0e);
  color: #000;
  transition: all 0.4s ease-in-out;
}

.glowing-button::before {
  content: "";
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.4), transparent);
  opacity: 0;
  transition: all 0.3s ease;
  z-index: -1;
}

.button-container:hover .glowing-button::before {
  opacity: 1;
  transform: rotate(360deg);
  transition: all 0.5s ease;
}

.text {
  padding: 14px 20px;
  font-size: 18px;
  color: #fff;
  text-shadow: 0 0 5px rgba(255, 255, 255, 0.8);
  background: transparent;
  border-radius: 30px;
  cursor: pointer;
  box-shadow:
    11px 11px 20px rgba(7, 7, 7, 0.5) inset,
    -5px -5px 12px rgba(255, 255, 255, 0.122) inset;
  font-family: "Courier New", Courier, monospace;
}

@keyframes glowing-border {
  0% {
    background-position: 0 0;
  }

  50% {
    background-position: 100% 100%;
  }

  100% {
    background-position: 0 0;
  }
}

</style>
<div class="button-container">
  <button class="glowing-button">
    <span class="text">+ Add to Cart</span>
  </button>
</div>
