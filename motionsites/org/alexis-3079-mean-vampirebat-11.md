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
Component by alexis_3079: https://uiverse.io/alexis_3079/mean-vampirebat-11
*/

.container {
  position: relative;
  z-index: 0;
}

.container::before,
.container::after,
.container .corner-tl,
.container .corner-br {
  content: "";
  position: absolute;
  width: 20px;
  height: 20px;
  pointer-events: none;
  z-index: 1;
  box-sizing: border-box;
  transition: transform 0.1s ease;
}

/* Coins aux 4 coins en position normale */
.container::before {
  top: -20px;
  left: -20px;
  border-top: 2px solid rgba(255, 255, 255, 0.563);
  border-left: 2px solid rgba(255, 255, 255, 0.563);
}

.container::after {
  bottom: -20px;
  right: -20px;
  border-bottom: 2px solid rgba(255, 255, 255, 0.563);
  border-right: 2px solid rgba(255, 255, 255, 0.563);
}

.container .corner-tl {
  top: -20px;
  right: -20px;
  border-top: 2px solid rgba(255, 255, 255, 0.563);
  border-right: 2px solid rgba(255, 255, 255, 0.563);
}

.container .corner-br {
  bottom: -20px;
  left: -20px;
  border-bottom: 2px solid rgba(255, 255, 255, 0.563);
  border-left: 2px solid rgba(255, 255, 255, 0.563);
}

/* ✨ Animation au hover : coins se rapprochent */
.container:hover::before {
  transform: translate(15px, 15px);
}

.container:hover::after {
  transform: translate(-15px, -15px);
}

.container:hover .corner-tl {
  transform: translate(-15px, 15px);
}

.container:hover .corner-br {
  transform: translate(15px, -15px);
}

.button {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 5px;
  border-radius: 10px;
  font-family: inter;
  cursor: pointer;
  width: 225px;
  background-color: #0f0f0fcc;
  background: linear-gradient(
      45deg,
      #3a3f44 25%,
      transparent 25%,
      transparent 75%,
      #3a3f44 75%,
      #3a3f44
    ),
    linear-gradient(
      45deg,
      #3a3f44 25%,
      #1b1e1f 25%,
      #1b1e1f 75%,
      #3a3f44 75%,
      #3a3f44
    );
  background-size: 4px 4px;
  background-position:
    0 0,
    2px 2px;
  text-decoration: none;
  border: 1px rgb(37, 37, 37) solid;
  box-shadow:
    inset 0.5px 0.5px #ffffff28,
    inset 0 0 1px 2px #0009,
    inset 0 0 6px #ffffff30,
    inset 0 -2px #0d0d0d,
    0 2.76726px 2.21381px #0000001a,
    0 6.6501px 5.32008px #0000001a,
    4px 12.5216px 10.0172px #00000020,
    10px 22.3363px 17.869px #00000020,
    20px 41.7776px 33.4221px #00000022,
    60px 50px 80px #00000022,
    0 3px 3px #0000001a;
  color: rgba(255, 255, 255, 0.574);
  font-size: 18px;
}

.button:hover {
  color: white;
}

.icon {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #2a2a2a;
  border-radius: 6px;
  padding: 6px;
  margin-right: 12px;
}

.text {
  white-space: nowrap;
}

.dot-grid {
  width: 48px;
  height: 48px;
  background-color: #313131;
  background-image: radial-gradient(
    rgba(255, 255, 255, 0.15) 2px,
    transparent 0
  );
  background-size: 7px 7px;
  background-position: 0 0;
  position: relative;
  border-radius: 0px;
}

.arrow {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 4px;
  height: 4px;
  background: transparent;
  transition: box-shadow 0.3s ease;
  box-shadow:
    7px 7px #fff,
    7px 7px 10px rgba(255, 255, 255, 0.4),
    14px 7px #fff,
    14px 7px 10px rgba(255, 255, 255, 0.4),
    21px 7px #fff,
    21px 7px 10px rgba(255, 255, 255, 0.4),
    14px 14px #fff,
    14px 14px 10px rgba(255, 255, 255, 0.4),
    21px 14px #fff,
    21px 14px 10px rgba(255, 255, 255, 0.4),
    28px 14px #fff,
    28px 14px 10px rgba(255, 255, 255, 0.4),
    21px 21px #fff,
    21px 21px 10px rgba(255, 255, 255, 0.4),
    28px 21px #fff,
    28px 21px 10px rgba(255, 255, 255, 0.4),
    35px 21px #fff,
    35px 21px 10px rgba(255, 255, 255, 0.4),
    14px 28px #fff,
    14px 28px 10px rgba(255, 255, 255, 0.4),
    21px 28px #fff,
    21px 28px 10px rgba(255, 255, 255, 0.4),
    28px 28px #fff,
    28px 28px 10px rgba(255, 255, 255, 0.4),
    7px 35px #fff,
    7px 35px 10px rgba(255, 255, 255, 0.4),
    14px 35px #fff,
    14px 35px 10px rgba(255, 255, 255, 0.4),
    21px 35px #fff,
    21px 35px 10px rgba(255, 255, 255, 0.4);
}

.button:hover .arrow {
  box-shadow:
    7px 7px #f6b008,
    7px 7px 14px rgba(246, 176, 8, 0.6),
    14px 7px #f6b008,
    14px 7px 14px rgba(246, 176, 8, 0.6),
    21px 7px #f6b008,
    21px 7px 14px rgba(246, 176, 8, 0.6),
    14px 14px #f6b008,
    14px 14px 14px rgba(246, 176, 8, 0.6),
    21px 14px #f6b008,
    21px 14px 14px rgba(246, 176, 8, 0.6),
    28px 14px #f6b008,
    28px 14px 14px rgba(246, 176, 8, 0.6),
    21px 21px #f6b008,
    21px 21px 14px rgba(246, 176, 8, 0.6),
    28px 21px #f6b008,
    28px 21px 14px rgba(246, 176, 8, 0.6),
    35px 21px #f6b008,
    35px 21px 14px rgba(246, 176, 8, 0.6),
    14px 28px #f6b008,
    14px 28px 14px rgba(246, 176, 8, 0.6),
    21px 28px #f6b008,
    21px 28px 14px rgba(246, 176, 8, 0.6),
    28px 28px #f6b008,
    28px 28px 14px rgba(246, 176, 8, 0.6),
    7px 35px #f6b008,
    7px 35px 14px rgba(246, 176, 8, 0.6),
    14px 35px #f6b008,
    14px 35px 14px rgba(246, 176, 8, 0.6),
    21px 35px #f6b008,
    21px 35px 14px rgba(246, 176, 8, 0.6);
}

</style>
<div class="container">
  <div class="corner-tl"></div>
  <div class="corner-br"></div>
  <button class="button">
    <div class="icon">
      <div class="dot-grid">
        <div class="arrow"></div>
      </div>
    </div>
    <span class="text">See Plans</span>
  </button>
</div>
