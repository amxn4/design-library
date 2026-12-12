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
Component by SanchitRawool36: https://uiverse.io/SanchitRawool36/silly-liger-79
*/

.swipe-component {
  --h: 64px;
  --pad: 6px;
  --handle: calc(var(--h) - (var(--pad) * 2));
  --w: 340px;
  width: var(--w);
  font-family:
    system-ui,
    -apple-system,
    "Segoe UI",
    Roboto,
    "Helvetica Neue",
    Arial,
    sans-serif;
  margin: 24px auto;
}

.swipe-input {
  display: none;
}

.swipe-track {
  position: relative;
  height: var(--h);
  border-radius: 999px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  user-select: none;
  transition: box-shadow 0.3s ease;

  background: rgba(30, 27, 75, 1);
  background-image: radial-gradient(
      circle at 10% 20%,
      rgba(59, 130, 246, 0.5),
      transparent 30%
    ),
    radial-gradient(
      circle at 90% 30%,
      rgba(167, 139, 250, 0.5),
      transparent 40%
    ),
    radial-gradient(circle at 50% 80%, rgba(52, 211, 153, 0.5), transparent 40%);
  background-size: 200% 200%;
  animation: meshGradient 12s ease-in-out infinite;

  box-shadow:
    inset 0 2px 4px rgba(0, 0, 0, 0.3),
    0 6px 20px rgba(2, 6, 23, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

@keyframes meshGradient {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.swipe-track::after {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(
      circle at 100% 0%,
      #059669,
      #10b981 30%,
      #6ee7b7 60%,
      #a7f3d0 90%
    ),
    radial-gradient(
      circle at 0% 100%,
      #059669,
      #10b981 30%,
      #6ee7b7 60%,
      #a7f3d0 90%
    );
  background-size: 400% 400%;
  border-radius: inherit;
  opacity: 0;
  z-index: 2;
  transition: opacity 0.8s ease-in-out;
  animation: aurora 8s ease-in-out infinite;
}

@keyframes aurora {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.swipe-fill {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: var(--h);
  background: linear-gradient(90deg, #06b6d4 0%, #3b82f6 50%, #8b5cf6 100%);
  background-size: 200% 100%;
  animation: scbg 6s linear infinite;
  border-radius: inherit;
  transition:
    width 0.6s cubic-bezier(0.2, 0.9, 0.2, 1),
    filter 0.3s,
    opacity 0.4s ease-out;
  z-index: 3;
  filter: saturate(1);
}

@keyframes scbg {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.swipe-text {
  position: relative;
  z-index: 4;
  font-weight: 700;
  color: #d1d5db;
  letter-spacing: 0.2px;
  transition:
    opacity 0.35s ease,
    transform 0.6s cubic-bezier(0.2, 0.9, 0.2, 1);
}

.swipe-handle {
  position: absolute;
  left: var(--pad);
  top: var(--pad);
  width: var(--handle);
  height: var(--handle);
  border-radius: 50%;
  display: grid;
  place-items: center;
  z-index: 5;
  transition:
    left 0.6s cubic-bezier(0.2, 0.9, 0.2, 1),
    transform 0.2s ease;

  background: linear-gradient(145deg, #1e293b, #0f172a);
  animation: breathingGlow 4s ease-in-out infinite;
}

@keyframes breathingGlow {
  0% {
    box-shadow: 0 8px 26px rgba(59, 130, 246, 0.3);
  }
  50% {
    box-shadow: 0 12px 30px rgba(59, 130, 246, 0.45);
  }
  100% {
    box-shadow: 0 8px 26px rgba(59, 130, 246, 0.3);
  }
}

.swipe-handle:active {
  transform: scale(0.98) translateY(1px);
}

.swipe-handle svg {
  width: 24px;
  height: 24px;
  stroke: #94a3b8;
  display: block;
  position: absolute;
  /* --- REVISED: Transition opacity for cross-fade --- */
  transition:
    stroke 0.3s ease,
    opacity 0.3s ease-in-out;
}

.icon-check {
  opacity: 0;
}

.swipe-input:checked + .swipe-track {
  box-shadow:
    inset 0 2px 4px rgba(0, 0, 0, 0.3),
    0 0 30px rgba(16, 185, 129, 0.5);
}

.swipe-input:checked + .swipe-track .swipe-fill {
  width: 100%;
  opacity: 0;
}

.swipe-input:checked + .swipe-track::after {
  opacity: 1;
}

.swipe-input:checked + .swipe-track .swipe-handle {
  left: calc(100% - var(--handle) - var(--pad));
  animation: none;
  box-shadow: 0 8px 26px rgba(16, 185, 129, 0.4);
}

.swipe-input:checked + .swipe-track .swipe-text {
  opacity: 0;
  transform: translateX(-20px);
}

.swipe-input:checked + .swipe-track .icon-lock {
  opacity: 0;
}

.swipe-input:checked + .swipe-track .icon-check {
  opacity: 1;
  stroke: #ffffff;
}

@media (max-width: 360px) {
  .swipe-component {
    --w: 280px;
    --h: 56px;
    --handle: calc(var(--h) - (var(--pad) * 2));
  }
}

</style>
<div class="swipe-component">
  <input id="swipe-toggle" type="checkbox" class="swipe-input" />
  <label
    for="swipe-toggle"
    class="swipe-track"
    role="button"
    aria-pressed="false"
  >
    <span class="swipe-fill" aria-hidden="true"></span>
    <span class="swipe-text">Swipe to confirm</span>
    <span class="swipe-handle" aria-hidden="true">
      <svg
        class="icon-lock"
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
      </svg>
      <svg
        class="icon-check"
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    </span>
  </label>
</div>
