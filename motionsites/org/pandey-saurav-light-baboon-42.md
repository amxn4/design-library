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
Component by pandey_saurav_: https://uiverse.io/pandey_saurav_/light-baboon-42
*/

.rpg-button {
  --button-color: #4a0e0e;
  --button-hover-color: #631212;
  --text-color: #ffd700;
  --border-color: #8b4513;
  --shadow-color: rgba(139, 69, 19, 0.5);

  font-family: "Palatino Linotype", "Book Antiqua", Palatino, serif;
  font-size: 1.25em;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-color);
  background-color: var(--button-color);
  border: 0.15em solid var(--border-color);
  border-radius: 0.5em;
  padding: 0.75em 1.5em;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 0.2em 0.4em var(--shadow-color);
}

.rpg-button::before {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    120deg,
    transparent,
    rgba(255, 215, 0, 0.4),
    transparent
  );
  transition: all 0.4s;
}

.rpg-button:hover {
  background-color: var(--button-hover-color);
  transform: translateY(-0.15em);
  box-shadow: 0 0.4em 0.6em var(--shadow-color);
}

.rpg-button:hover::before {
  left: 100%;
}

.rpg-button:focus {
  outline: none;
  box-shadow: 0 0 0 0.2em rgba(255, 215, 0, 0.5);
}

.rpg-button:active {
  transform: translateY(0.05em);
  box-shadow: 0 0.1em 0.2em var(--shadow-color);
}

.rpg-button__text {
  position: relative;
  z-index: 1;
}

</style>
<button class="rpg-button">
  <span class="rpg-button__text">Start Adventure</span>
</button>
