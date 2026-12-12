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
Component by pcodage_5887: https://uiverse.io/pcodage_5887/heavy-robin-31
*/

.button {
  cursor: pointer;
  height: 35px;
  width: 180px;
  background-color: #f4b400;
  border: 1px solid black;
  font-weight: 900;
  font-family: verdana;
  box-shadow: 2px 2px black;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  overflow: hidden;
}

.button:hover {
  animation: shadow 0.8s ease-in-out infinite;
}

@keyframes shadow {
  0% {
    box-shadow: 2px 2px black;
  }

  25% {
    box-shadow: 3px 3px black;
  }

  50% {
    box-shadow: 4px 4px black;
  }

  75% {
    box-shadow: 5px 5px black;
  }

  100% {
    box-shadow: 7px 7px black;
  }
}

</style>
<button class="button">
  Start Shipping

  <svg
    fill="undefined"
    width="24px"
    viewBox="0 -960 960 960"
    height="24px"
    class="running"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M280-160q-50 0-85-35t-35-85H60l18-80h113q17-19 40-29.5t49-10.5q26 0 49 10.5t40 29.5h167l84-360H262l17-80h441l-37 160h117l120 160-40 200h-80q0 50-35 85t-85 35q-50 0-85-35t-35-85H400q0 50-35 85t-85 35Zm357-280h193l4-21-74-99h-95l-28 120Zm-17-280-84 360 2-7 82-353ZM140-440v-120H40l140-200v120h100L140-440Zm140 200q17 0 28.5-11.5T320-280q0-17-11.5-28.5T280-320q-17 0-28.5 11.5T240-280q0 17 11.5 28.5T280-240Zm400 0q17 0 28.5-11.5T720-280q0-17-11.5-28.5T680-320q-17 0-28.5 11.5T640-280q0 17 11.5 28.5T680-240Z"
    ></path>
  </svg>
</button>
