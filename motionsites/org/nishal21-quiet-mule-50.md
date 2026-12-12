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
Component by nishal21: https://uiverse.io/nishal21/quiet-mule-50
*/

.mastery-btn {
  position: relative;

  background: linear-gradient(180deg, #666 0%, #000 100%);
  padding: 3px;
  border-radius: 100px;
  border: none;
  cursor: pointer;
  outline: none;

  box-shadow:
    0 20px 40px -10px rgba(0, 0, 0, 0.4),
    0 10px 20px -5px rgba(0, 0, 0, 0.2);
  transition:
    transform 0.15s cubic-bezier(0.4, 0, 0.2, 1),
    box-shadow 0.3s ease;
}

.glass-core {
  display: block;
  position: relative;
  padding: 16px 48px;
  border-radius: 97px;

  background: linear-gradient(
    90deg,
    #050505 0%,
    /* Black */ #24153b 15%,
    /* Deep purple */ #c38555 35%,
    /* Bronze/Gold */ #ffffff 50%,
    /* Blinding white center */ #b7699d 65%,
    /* Magenta */ #24153b 85%,
    /* Deep purple */ #050505 100% /* Black */
  );

  background-size: 300% 100%;
  animation: lightSweep 6s ease-in-out infinite alternate;

  box-shadow:
    inset 0 0 20px 5px rgba(0, 0, 0, 0.9),
    inset 0 -3px 6px rgba(0, 0, 0, 0.8),
    inset 0 -1px 1px rgba(255, 255, 255, 0.3); /* Bottom rim light */
  overflow: hidden;
}

.glare {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 50%; /* The hard 50% cut-off exactly like the image */
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.7) 0%,
    rgba(255, 255, 255, 0.05) 100%
  );
  border-radius: 97px 97px 0 0;
  border-top: 1px solid rgba(255, 255, 255, 0.7);
  pointer-events: none;
}

.text {
  position: relative;
  z-index: 10;
  color: #ffffff;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica,
    Arial, sans-serif;
  font-size: 1.1rem;
  font-weight: 500;
  letter-spacing: 0.3px;
  /* Heavy drop shadow to remain legible over the white gradient center */
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.8);
}

/* Animated Light Sweep (Active continuously) */
@keyframes lightSweep {
  0% {
    background-position: 0% 50%;
  }
  100% {
    background-position: 100% 50%;
  }
}

/* Shimmer on Hover */
.shimmer {
  position: absolute;
  top: 0;
  left: -150%;
  width: 50%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.6),
    transparent
  );
  transform: skewX(-20deg);
  transition: left 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  pointer-events: none;
  z-index: 5;
}

.mastery-btn:hover .shimmer {
  left: 150%;
}

/* Gentle Press Effect */
.mastery-btn:active {
  transform: scale(0.96);
  box-shadow: 0 5px 10px -5px rgba(0, 0, 0, 0.3);
}

/* Glow that intensifies when focused */
.mastery-btn:focus-visible {
  box-shadow:
    0 0 0 4px #f4f4f7,
    /* Match background to create a gap */ 0 0 0 8px rgba(183, 105, 157, 0.6),
    /* Pinkish/Purple glow */ 0 20px 40px -10px rgba(0, 0, 0, 0.4);
}

</style>
<button class="mastery-btn">
  <span class="glass-core">
    <span class="glare"></span>
    <span class="shimmer"></span>
    <span class="text">Get Started</span>
  </span>
</button>
