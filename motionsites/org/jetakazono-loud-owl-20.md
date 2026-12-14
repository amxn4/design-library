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
Component by jetakazono: https://uiverse.io/jetakazono/loud-owl-20
*/

.button {
  --purple-100: #fed3fe;
  --purple-200: #f4b1ff;
  --purple-300: #d892ff;
  --purple-400: #c780ff;
  --purple-500: #bc73f5;
  --purple-600: #a35ce0;
  --purple-700: #9946dd;
  --purple-800: #8630c9;
  --purple-900: #7723ba;
  --purple-1000: #5b2b86;

  background-color: var(--purple-1000);
  border: none;
  border-radius: 22px;
  box-shadow: var(--purple-1000) 0 0 10px;
  color: var(--purple-100);
  cursor: pointer;
  font-family: Arial, Helvetica, sans-serif;
  font-weight: 600;
  font-size: 1.5rem;
  height: 84px;
  min-width: 230px;
  padding: 1rem;
  position: relative;
  transition: all 0.3s ease;
  transform: rotate(-10deg) skew(2deg);
}

.content {
  background: linear-gradient(
    to top,
    var(--purple-900) 5%,
    var(--purple-700) 30%,
    var(--purple-500) 60%,
    var(--purple-400) 80%,
    var(--purple-200) 100%
  );
  border-radius: 20px;
  box-shadow: var(--purple-1000) -16px 20px 30px 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  position: absolute;
  inset: 0;
  padding-bottom: 5px;
  transform: translate(6px, -8px);
  transition: all 0.3s ease;
  z-index: 3;
}

.content::before {
  content: "";
  position: absolute;
  inset: 3px;
  background: linear-gradient(
    to bottom,
    var(--purple-500),
    var(--purple-600),
    var(--purple-800)
  );
  border-radius: inherit;
  box-shadow:
    inset 0 -8px 20px -3px rgba(0, 0, 0, 0.43),
    inset 0 10px 14px -5px rgba(255, 255, 255, 0.3);
  transition: all 0.3s ease;
  z-index: -1;
}

.button:active .content {
  box-shadow: none;
  transform: translate(3px, -4px);
}

.button:active .content::before {
  box-shadow:
    inset 0 8px 20px -3px rgba(0, 0, 0, 0.43),
    inset 0 -10px 14px -5px rgba(255, 255, 255, 0.3);
}

.content span,
.content svg {
  filter: drop-shadow(1px 2px 3px var(--purple-800));
  pointer-events: none;
  position: relative;
  text-shadow: 1px 2px var(--purple-800);
  user-select: none;
  -webkit-touch-callout: none; /* iOS Safari */
  -webkit-user-select: none; /* Safari */
  -khtml-user-select: none; /* Konqueror HTML */
  -moz-user-select: none; /* Old versions of Firefox */
  -ms-user-select: none; /* Internet Explorer/Edge */
}

.button .content svg {
  transition: all 0.4s ease-out;
}

.button:hover {
  filter: brightness(1.1);
}

.button:active {
  filter: none;
}

.button:hover .content svg {
  transform: translateX(7px);
}

.button .fx {
  content: "";
  background-repeat: no-repeat;
  position: absolute;
  height: 100%;
  left: 50%;
  transform: translateX(-50%);
  width: 120%;
}

.button:active .bottom {
  transform: scale(-1) translateY(-185%) translateX(60%);
}

.button:active .fx {
  background-image: radial-gradient(
      circle,
      var(--purple-500) 10%,
      transparent 10%
    ),
    radial-gradient(circle, var(--purple-200) 15%, transparent 15%),
    radial-gradient(circle, var(--purple-300) 22%, transparent 22%),
    radial-gradient(circle, var(--purple-900) 10%, transparent 22%),
    radial-gradient(circle, var(--purple-700) 15%, transparent 15%),
    radial-gradient(circle, var(--purple-500) 20%, transparent 20%),
    radial-gradient(circle, var(--purple-400) 22%, transparent 22%),
    radial-gradient(circle, var(--purple-400) 10%, transparent 10%),
    radial-gradient(circle, var(--purple-300) 22%, transparent 22%),
    radial-gradient(circle, var(--purple-1000) 10%, transparent 10%),
    radial-gradient(circle, var(--purple-1000) 15%, transparent 15%);
  background-size:
    15% 15%,
    25% 25%,
    20% 20%,
    25% 25%,
    18% 18%,
    18% 18%,
    15% 15%,
    22% 22%,
    15% 15%,
    25% 25%,
    20% 20%;
  background-position: 50% 125%;
  animation: bubblesAnimation 0.9s ease;
  top: -90%;
}

@keyframes bubblesAnimation {
  0% {
    background-position:
      10% 95%,
      15% 95%,
      15% 95%,
      20% 95%,
      30% 95%,
      30% 95%,
      45% 95%,
      65% 95%,
      75% 95%,
      10% 95%,
      15% 95%,
      15% 95%;
  }
  70% {
    background-position:
      5% 85%,
      5% 25%,
      15% 45%,
      25% 5%,
      35% 35%,
      27% 55%,
      55% 55%,
      75% 25%,
      95% 35%,
      5% 85%,
      15% 45%;
  }
  100% {
    background-position:
      5% 75%,
      5% 15%,
      15% 35%,
      25% 0%,
      35% 25%,
      27% 45%,
      55% 45%,
      70% 15%,
      95% 25%,
      5% 75%,
      15% 35%;
    background-size: 0% 0%;
  }
}

</style>
<button class="button">
  <div class="fx"></div>
  <div class="fx bottom"></div>
  <div class="content">
    <span> Join Today </span>
    <svg
      viewBox="0 0 1200 1200"
      version="1.1"
      height="30"
      width="30"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path fill="#fed3fe" d="m150 550h775v100h-775z"></path>
      <path
        fill="#fed3fe"
        d="m710 935-70-70 265-265-265-265 70-70 335 335z"
      ></path>
    </svg>
  </div>
</button>
