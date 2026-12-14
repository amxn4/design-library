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
Component by Spacious74: https://uiverse.io/Spacious74/gentle-dragonfly-49
*/

.sm-txt {
  text-align: center;
  color: #fff;
  font-family: "Courier New", Courier, monospace;
  margin-top: 20px;
}
.icon {
  color: #ffffff;
  margin-top: 30px;
}
.flex {
  display: flex;
  align-items: center;
  justify-content: center;
}
.fof-cont {
  width: 100%;
  position: absolute;
  bottom: 0;
  color: #fff;
  font-size: 7rem;
  line-height: 0.8;
  letter-spacing: -14px;
  right: 0px;
  text-shadow: 0px 0px 4px #0000007a;
}

.error {
  font-size: 2.5rem;
  text-align: center;
  position: absolute;
  bottom: 90px;
  font-family: "Courier New", Courier, monospace;
  left: 25px;
  letter-spacing: 4px;
  color: #fff;
  text-shadow: 0px 0px 4px #0000007a;
}

.card {
  overflow: hidden;
  width: 190px;
  height: 254px;
  background-color: #ff0000;
  position: relative;
  background-image: radial-gradient(at 40% 20%, #ffb87a 0px, transparent 50%),
    radial-gradient(at 80% 0%, #ffb923 0px, transparent 50%),
    radial-gradient(at 0% 50%, #ffdbde 0px, transparent 50%),
    radial-gradient(at 80% 50%, #ff85ad 0px, transparent 50%),
    radial-gradient(at 0% 100%, #ffb58a 0px, transparent 50%),
    radial-gradient(at 80% 100%, #7e4fff 0px, transparent 50%),
    radial-gradient(at 0% 0%, #ff85a7 0px, transparent 50%);
  border-radius: 18px;
  box-shadow:
    inset 0px 0px 10px 3px #fff,
    4px 4px 0px #c9c9c9,
    6px 6px 8px #00000028,
    8px 8px 10px #00000042,
    16px 16px 0px #00000017;
  border: solid 1px #fff;
  font-weight: bolder;
  animation: shadow 5s infinite;
  animation-fill-mode: forwards;
  animation-timing-function: linear;
}

@keyframes shadow {
  0% {
    box-shadow:
      inset 0px 0px 10px 3px #fff,
      4px 4px 0px #c9c9c9,
      6px 6px 8px #00000028,
      8px 8px 10px #00000042,
      16px 16px 0px #00000017;
  }

  16% {
    box-shadow:
      inset 0px 0px 10px 3px #fff,
      0px 4px 0px #c9c9c9,
      0px 10px 8px #00000028,
      0px 12px 10px #00000042,
      0px 20px 0px #00000017;
  }

  32% {
    box-shadow:
      inset 0px 0px 10px 3px #fff,
      -4px 4px 0px #c9c9c9,
      -6px 6px 8px #00000028,
      -8px 8px 10px #00000042,
      -16px 16px 0px #00000017;
  }

  48% {
    box-shadow:
      inset 0px 0px 10px 3px #fff,
      -4px -4px 0px #c9c9c9,
      -6px -6px 8px #00000028,
      -8px -8px 10px #00000042,
      -16px -16px 0px #00000017;
  }

  64% {
    box-shadow:
      inset 0px 0px 10px 3px #fff,
      0px -4px 0px #c9c9c9,
      0px -10px 8px #00000028,
      0px -12px 10px #00000042,
      0px -20px 0px #00000017;
  }

  80% {
    box-shadow:
      inset 0px 0px 10px 3px #fff,
      4px 0px 0px #c9c9c9,
      6px 0px 8px #00000028,
      8px 0px 10px #00000042,
      16px 0px 0px #00000017;
  }

  100% {
    box-shadow:
      inset 0px 0px 10px 3px #fff,
      4px 4px 0px #c9c9c9,
      6px 6px 8px #00000028,
      8px 8px 10px #00000042,
      16px 16px 0px #00000017;
  }
}

</style>
<div class="card">
  <div class="icon flex">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="44"
      height="44"
      viewBox="0 0 24 24"
    >
      <path
        fill="currentColor"
        fill-rule="evenodd"
        d="M6.367 7.599a5.48 5.48 0 0 1 5.362-4.349h.542a5.48 5.48 0 0 1 5.362 4.349c1.358.368 2.54.874 3.421 1.499c.966.684 1.696 1.604 1.696 2.728c0 .837-.41 1.567-1.01 2.159c-.596.588-1.42 1.084-2.38 1.485l-.03.012l.84 1.683a.75.75 0 1 1-1.34.67l-.93-1.856c-1.499.434-3.262.703-5.15.76V19a.75.75 0 0 1-1.5 0v-2.261c-1.888-.057-3.651-.326-5.15-.76l-.93 1.857a.75.75 0 1 1-1.34-.671l.84-1.683l-.03-.012c-.96-.4-1.784-.897-2.38-1.485c-.6-.592-1.01-1.322-1.01-2.159c0-1.124.73-2.044 1.696-2.728c.882-.625 2.063-1.131 3.42-1.5m-.05 1.575c-1.042.318-1.892.714-2.504 1.148c-.788.557-1.063 1.084-1.063 1.504c0 .316.15.684.563 1.09c.415.41 1.054.814 1.905 1.17c1.698.708 4.095 1.164 6.782 1.164s5.084-.456 6.782-1.165c.85-.355 1.49-.758 1.905-1.168c.413-.407.563-.775.563-1.09c0-.421-.275-.948-1.062-1.505c-.613-.434-1.463-.83-2.506-1.148c-.07.221-.206.45-.453.622c-.602.418-1.983.954-5.229.954s-4.627-.536-5.229-.954a1.18 1.18 0 0 1-.453-.622m1.434-.535c.387.206 1.503.611 4.249.611s3.862-.405 4.249-.611a3.98 3.98 0 0 0-3.978-3.889h-.542a3.98 3.98 0 0 0-3.979 3.89m8.499.097v-.001"
        clip-rule="evenodd"
      ></path>
      <path
        fill="currentColor"
        d="M13 13a1 1 0 1 1-2 0a1 1 0 0 1 2 0m-5-1a1 1 0 1 1-2 0a1 1 0 0 1 2 0m10 0a1 1 0 1 1-2 0a1 1 0 0 1 2 0"
      ></path>
    </svg>
  </div>
  <div class="sm-txt">Page Not Found</div>
  <div class="error">ERROR</div>
  <div class="fof-cont">404</div>
</div>
