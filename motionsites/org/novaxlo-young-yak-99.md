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
Component by Novaxlo: https://uiverse.io/Novaxlo/young-yak-99
*/

.button {
  cursor: pointer;
  width: 18em;
  height: 5.5em;
  border-radius: 5em;
  background-color: #f6fb63;
  border: none;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  box-shadow:
    inset 0.5em 0.5em 0.25em rgb(0, 0, 0, 0.15),
    inset 0em -0.15em white;
  transition: all 0.25s ease-in-out;
  opacity: 100%;
}

.button p {
  font-size: 21.5px;
  font-weight: 500;
  text-shadow: 0em 0.05em white;
  transition: all 0.25s ease-in-out;
}

.button::after {
  content: "";
  position: absolute;
  width: 19em;
  height: 6.5em;
  background-image: linear-gradient(#c8e763, #f4f142);
  z-index: -1;
  border-radius: 5em;
  box-shadow:
    0em -0.1em white,
    inset 0em 0em 0em rgb(0, 0, 0, 0.25);
  transition: all 0.25s ease-in-out;
  opacity: 100%;
}

.button::before {
  content: "";
  position: absolute;
  margin-top: 1em;
  width: 19em;
  height: 6.5em;
  background-image: linear-gradient(#f4f142, 90%, #c4c235);
  z-index: -1;
  border-radius: 5em;
  box-shadow:
    0em 0.25em 0.25em rgb(0, 0, 0, 0.25),
    0em 0.5em 1.5em rgb(0, 0, 0, 0.25),
    0em -0.5em 0em rgb(0, 0, 0, 0);
  transition: all 0.25s ease-in-out;
  opacity: 100%;
}

.aroundButton {
  width: 17.25em;
  height: 6em;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  transition: all 0.25s ease-in-out;
}

.triangleButton {
  width: 1.5em;
  height: 1.5em;
  background-color: rgb(0, 0, 0, 0.1);
  position: absolute;
  clip-path: polygon(0% 0%, 100% 0%, 0% 100%, 0% 100%);
  border-radius: 0.25em;
  box-shadow: inset 0.05em 0.05em 0.15em rgb(0, 0, 0, 0.25);
}

.triangleButton:nth-child(1) {
  top: 0em;
  left: 0em;
}

.triangleButton:nth-child(2) {
  top: 0em;
  right: 0em;
  transform: rotate(90deg);
}

.triangleButton:nth-child(3) {
  bottom: 0em;
  left: 0em;
  transform: rotate(-90deg);
}

.triangleButton:nth-child(4) {
  bottom: 0em;
  right: 0em;
  transform: rotate(180deg);
}

.aroundButton:hover {
  transform: scale(1.05);
  width: 17em;
  height: 8em;
}

.aroundButton:hover .button p {
  font-size: 23px;
  letter-spacing: 0.05em;
}

.aroundButton:active .button::before {
  margin-top: 0em;
  box-shadow:
    0em 0em 0.25em rgb(0, 0, 0, 0.25),
    0em 0.5em 1.5em rgb(0, 0, 0, 0.25),
    0em -0.5em 0em rgb(0, 0, 0, 0.25);
}

.aroundButton:active .button {
  margin-top: 1em;
}

.aroundButton:active .button::after {
  box-shadow:
    0em 0em white,
    inset 0em 0.25em 1em rgb(0, 0, 0, 0.25);
}

.aroundButton:active {
  opacity: 95%;
  filter: brightness(95%);
}

</style>
<div class="aroundButton">
  <div class="triangleButton"></div>
  <div class="triangleButton"></div>
  <div class="triangleButton"></div>
  <div class="triangleButton"></div>
  <button class="button">
    <p>Learn More</p>
  </button>
</div>
