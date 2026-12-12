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
Component by KirbGaming: https://uiverse.io/KirbGaming/honest-seahorse-53
*/

/* Container styling */
.checkbox-container {
  display: flex;
  align-items: center;
  font-size: 1em;
  cursor: pointer;
  user-select: none;

  /* Scoped variables with updated colors */
  --checkmark-size: 2.5em;
  --border-color: #444; /* Darker gray border */
  --checked-bg-color: #ffab40; /* Amber when checked */
  --checked-border-color: #ffa726; /* Amber border */
  --checkmark-color: white; /* White checkmark */
  --focus-outline-color: rgba(255, 171, 64, 0.5); /* Amber glow for focus */
}

/* Hide default checkbox */
.checkbox-container input {
  display: none;
}

/* Checkmark styling */
.checkmark {
  width: var(--checkmark-size);
  height: var(--checkmark-size);
  border: 2px solid var(--border-color);
  border-radius: 0.25em;
  background-color: transparent;
  position: relative;
  margin-right: 0.5em;
  transition:
    background-color 0.3s ease,
    border-color 0.3s ease,
    box-shadow 0.3s ease;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

/* Checked state */
.checkbox-container input:checked + .checkmark {
  background-color: var(--checked-bg-color);
  border-color: var(--checked-border-color);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
}

/* Checkmark icon */
.checkmark::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0.75em;
  height: 0.75em;
  background-color: transparent;
  border-radius: 0.1em;
  transform: translate(-50%, -50%);
  transition:
    background-color 0.3s ease,
    transform 0.3s ease;
}

.checkbox-container input:checked + .checkmark::after {
  background-color: var(--checkmark-color);
  transform: scale(1);
  animation: checkmark-fade-in 0.3s ease forwards;
}

/* Hover and Focus */
.checkmark:hover {
  border-color: var(--checked-bg-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
}

.checkbox-container input:focus + .checkmark {
  outline: none;
  box-shadow: 0 0 0 2px var(--focus-outline-color);
}

/* Checkmark animation */
@keyframes checkmark-fade-in {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.5);
  }
  100% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}

</style>
<label class="checkbox-container">
  <input checked="" type="checkbox" />
  <div class="checkmark"></div>
</label>
