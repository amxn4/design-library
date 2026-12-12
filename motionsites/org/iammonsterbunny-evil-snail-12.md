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
Component by iammonsterbunny: https://uiverse.io/iammonsterbunny/evil-snail-12
*/

.orb-button {
  --size: 8em;
  --glow-color: hsl(200, 100%, 60%);
  --hover-glow: hsl(200, 100%, 70%);
  --active-glow: hsl(200, 100%, 50%);
  --text-color: #fff;
  --shadow: 0 0 1em rgba(0, 0, 0, 0.1);

  position: relative;
  width: var(--size);
  height: var(--size);
  border-radius: 50%;
  background: radial-gradient(circle, var(--glow-color), transparent 70%);
  box-shadow: var(--shadow);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease-in-out;
  outline: none;
}

.orb-button::before {
  content: "";
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.2),
    transparent 70%
  );
  opacity: 0;
  animation: breathe 2s infinite ease-in-out;
}

.orb-button::after {
  content: "";
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  transform: scale(0);
  transition: transform 0.3s ease-out;
}

.orb-button:hover {
  background: radial-gradient(circle, var(--hover-glow), transparent 70%);
  box-shadow: 0 0 1.5em rgba(200, 200, 255, 0.5);
}

.orb-button:focus {
  box-shadow:
    0 0 1em rgba(200, 200, 255, 0.7),
    0 0 0 0.2em var(--glow-color);
}

.orb-button:active {
  background: radial-gradient(circle, var(--active-glow), transparent 70%);
  box-shadow: 0 0 0.5em rgba(0, 0, 0, 0.2);
}

.orb-button:active::after {
  transform: scale(1.2);
}

.orb-text {
  font-family: sans-serif;
  font-size: 1.2em;
  color: var(--text-color);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  z-index: 1;
}

@keyframes breathe {
  0%,
  100% {
    opacity: 0;
    transform: scale(1);
  }
  50% {
    opacity: 0.3;
    transform: scale(1.1);
  }
}

</style>
<div class="orb-button" role="button" tabindex="0">
  <span class="orb-text">Ask Me</span>
</div>
