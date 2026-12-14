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
Component by balram_5006: https://uiverse.io/balram_5006/polite-chipmunk-53
*/

.toggle {
  --bg-red: red;
  --bg-green: #0c7839;
  --shadow-red: rgba(240, 46, 46, 0.4);
  --shadow-green: rgba(36, 157, 10, 0.4);
  --knob-color: #ff4d4d;

  font-size: 17px;
  position: relative;
  display: inline-block;
  appearance: none;
  width: 7.65em;
  height: 3.53em;
  border-radius: 3em;
  background-color: var(--bg-red);
  cursor: pointer;
  outline: none;
  border: none;

  box-shadow:
    var(--shadow-red) -0.3em 0.3em,
    rgba(240, 46, 46, 0.3) -0.6em 0.6em,
    rgba(240, 46, 46, 0.2) -0.9em 0.9em,
    rgba(240, 46, 46, 0.1) -1.2em 1.2em,
    rgba(240, 46, 46, 0.05) -1.5em 1.5em;

  transition: all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.toggle:after {
  content: "✕";
  color: var(--knob-color);
  font-weight: bold;
  position: absolute;
  width: 2.94em;
  height: 2.94em;
  background: white;
  border-radius: 50%;
  left: 0.3em;
  top: 0.3em;
  display: flex;
  align-items: center;
  justify-content: center;

  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
  transition: all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.toggle:checked {
  background-color: var(--bg-green);
  box-shadow:
    var(--shadow-green) 0.3em 0.3em,
    rgba(36, 157, 10, 0.3) 0.6em 0.6em,
    rgba(36, 157, 10, 0.2) 0.9em 0.9em,
    rgba(36, 157, 10, 0.1) 1.2em 1.2em,
    rgba(36, 157, 10, 0.05) 1.5em 1.5em;
}

.toggle:checked:after {
  content: "✓";
  color: green;
  left: 4.41em;
  transform: rotate(360deg);
}

.toggle:focus-visible {
  outline: 2px solid #444;
  outline-offset: 10px;
}

.toggle:hover {
  filter: brightness(1.1);
}

.toggle:active {
  transform: scale(0.96);
}

</style>
<label class="switch">
  <input class="toggle" type="checkbox" />
</label>
