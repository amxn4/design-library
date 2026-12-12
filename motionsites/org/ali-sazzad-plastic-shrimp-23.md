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
Component by ali-sazzad: https://uiverse.io/ali-sazzad/plastic-shrimp-23
*/

.sazzad-card {
  position: relative;
  width: 230px;
  height: 280px;
  border-radius: 20px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;

  background: rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(25px);
  border: 1px solid rgba(255, 255, 255, 0.4);

  box-shadow:
    25px 25px 60px rgba(0, 0, 0, 0.12),
    -20px -20px 50px rgba(255, 255, 255, 0.55);

  transition: 0.4s ease;
}

.sazzad-card:hover {
  transform: translateY(-6px);
  box-shadow:
    25px 35px 65px rgba(0, 0, 0, 0.22),
    -20px -20px 50px rgba(255, 255, 255, 0.65);
}

/* Inner Glow Panel */
.sazzad-bg {
  position: absolute;
  inset: 6px;
  background: linear-gradient(
    145deg,
    rgba(255, 255, 255, 0.85),
    rgba(245, 245, 245, 0.6)
  );
  border-radius: 16px;
  backdrop-filter: blur(25px);
  border: 1px solid rgba(255, 255, 255, 0.7);
  z-index: 2;
}

/* Animated Aurora Blob */
.sazzad-aurora {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 180px;
  height: 180px;
  border-radius: 50%;
  filter: blur(28px);
  z-index: 1;

  background: radial-gradient(
    circle,
    rgba(255, 0, 72, 0.85),
    rgba(255, 0, 0, 0.4),
    transparent
  );

  animation: sazzad-aurora-move 6.5s infinite ease-in-out;
  opacity: 0.9;
}

/* Aurora Animation */
@keyframes sazzad-aurora-move {
  0% {
    transform: translate(-60%, -60%) scale(1);
  }
  30% {
    transform: translate(10%, -40%) scale(1.15);
  }
  60% {
    transform: translate(20%, 20%) scale(1.05);
  }
  80% {
    transform: translate(-40%, 10%) scale(1.2);
  }
  100% {
    transform: translate(-60%, -60%) scale(1);
  }
}

</style>
<div class="sazzad-card">
  <div class="sazzad-bg"></div>
  <div class="sazzad-aurora"></div>
</div>
