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
Component by solowzrd: https://uiverse.io/solowzrd/happy-starfish-42
*/

.container * {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.container {
  --w: 15.6em;
  --h: 3.8em;
  --s: 3em;
  --p: 0.3em;
  --r: 1.9em;
  --bg: #d5dbe1;
  --text: #5a6b7d;
  --light: rgba(255, 255, 255, 0.9);

  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  min-height: 800px;
  background: #dfe1e3;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

.swipe-checkbox {
  display: none;
}

.button {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: var(--w);
  height: var(--h);
  border-radius: var(--r);
  border: 1px solid transparent;
  cursor: pointer;
  overflow: hidden;
  user-select: none;
  background:
    linear-gradient(var(--bg), var(--bg)) padding-box,
    linear-gradient(to bottom, #c8cfd6, var(--light)) border-box;
  box-shadow:
    0 -6px 12px rgba(255, 255, 255, 0.6),
    0 15px 25px -3px rgba(0, 0, 0, 0.15),
    inset 0 6px 6px #c0c8cd,
    inset 0 -6px 6px #e1e7ea;
}

.button span {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: 1em;
  font-weight: 500;
  color: var(--text);
  white-space: nowrap;
  transition: opacity 0.5s ease;
}
.text-swipe {
  margin-left: calc(var(--s) / 4);
}
.text-swipe::after {
  content: attr(data-text);
  position: absolute;
  top: 0;
  left: 0;
  color: transparent;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.8) 50%,
    transparent 100%
  );
  background-size: 200% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  animation: shine 3s infinite linear 1s;
}
.text-reset {
  opacity: 0;
  margin-left: calc(var(--s) / -4);
}

.button::before {
  content: "";
  position: absolute;
  z-index: 2;
  left: var(--p);
  top: var(--p);
  width: var(--s);
  height: var(--s);
  background: radial-gradient(
      ellipse at 50% 25%,
      rgba(255, 255, 255, 0.9) 0%,
      transparent 50%
    ),
    radial-gradient(
      circle,
      transparent 50%,
      rgba(255, 255, 255, 0.5) 85%,
      var(--light) 100%
    );
  border-radius: 50%;
  backdrop-filter: brightness(1.05);
  box-shadow:
    inset 0 2px 5px rgba(0, 0, 0, 0.15),
    inset 0 -2px 2px rgba(255, 255, 255, 0.4),
    0 5px 15px rgba(0, 0, 0, 0.1);
  transition:
    left 0.5s cubic-bezier(0.4, 0, 0.2, 1),
    transform 0.2s ease;
  will-change: transform;
}

.icon {
  position: absolute;
  z-index: 1;
  left: calc(var(--p) - 0.06em);
  top: var(--p);
  width: var(--s);
  height: var(--s);
  background: var(--text);
  transition:
    opacity 0s ease 0.5s,
    transform 0.4s cubic-bezier(0.68, -0.55, 0.27, 1.55) 0.5s;
}
.icon-locked {
  opacity: 1;
  transform: translateY(0);
  mask: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3QgeD0iMyIgeT0iMTEiIHdpZHRoPSIxOCIgaGVpZ2h0PSIxMSIgcng9IjIiIHJ5PSIyIiBzdHJva2U9ImJsYWNrIiBzdHJva2Utd2lkdGg9IjIiLz4KPHBhdGggZD0iTTcgMTFWN2E1IDUgMCAwIDEgMTAgMHY0IiBzdHJva2U9ImJsYWNrIiBzdHJva2Utd2lkdGg9IjIiLz4KPC9zdmc+")
    no-repeat center / 1.25em;
}
.icon-unlocked {
  opacity: 0;
  transform: translateY(0.13em);
  mask: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3QgeD0iMyIgeT0iMTEiIHdpZHRoPSIxOCIgaGVpZ2h0PSIxMSIgcng9IjIiIHJ5PSIyIiBzdHJva2U9ImJsYWNrIiBzdHJva2Utd2lkdGg9IjIiLz4KPHBhdGggZD0iTTcgMTFWN2E1IDUgMCAwIDEgOS45LTEiIHN0cm9rZT0iYmxhY2siIHN0cm9rZS13aWR0aD0iMiIvPgo8L3N2Zz4=")
    no-repeat center / 1.25em;
}

.button:hover::before {
  transform: scale(1.08);
}
.button:active::before {
  transform: scale(0.95);
  transition-duration: 0.1s;
}
.button:focus-visible {
  outline: 2px solid #007acc;
  outline-offset: 2px;
}
.button:focus-visible::before {
  transform: scale(1.05);
}

.swipe-checkbox:checked + .button::before {
  left: calc(var(--w) - var(--s) - var(--p) - 0.19em);
  box-shadow:
    inset 0 3px 6px rgba(0, 0, 0, 0.2),
    inset 0 -2px 2px rgba(255, 255, 255, 0.4),
    0 5px 15px rgba(0, 0, 0, 0.1);
}
.swipe-checkbox:checked + .button .text-swipe {
  opacity: 0;
}
.swipe-checkbox:checked + .button .text-reset {
  opacity: 1;
}
.swipe-checkbox:checked + .button .icon-locked {
  opacity: 0;
  transform: translateY(0.13em);
}
.swipe-checkbox:checked + .button .icon-unlocked {
  opacity: 1;
  transform: translateY(0);
}

@keyframes shine {
  from {
    background-position: 200% 0;
  }
  to {
    background-position: -200% 0;
  }
}

</style>
<div class="container">
  <input type="checkbox" id="swipe-toggle" class="swipe-checkbox" />
  <label for="swipe-toggle" class="button">
    <span class="text-swipe" data-text="Swipe to confirm"
      >Swipe to confirm</span
    >
    <span class="text-reset">Confirmed</span>
    <div class="icon icon-locked"></div>
    <div class="icon icon-unlocked"></div>
  </label>
</div>
