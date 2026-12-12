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
Component by MattiaCode-IT: https://uiverse.io/MattiaCode-IT/splendid-wolverine-14
*/

.voice-orb {
  position: relative;
  width: 250px;
  height: 250px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.orb-core {
  position: relative;
  width: 150px;
  height: 150px;
  border-radius: 50%;
  background: radial-gradient(
    circle at 40% 40%,
    #4ade80,
    #22c55e,
    #16a34a,
    #15803d
  );
  box-shadow:
    0 0 40px rgba(34, 197, 94, 0.6),
    0 0 80px rgba(34, 197, 94, 0.3),
    inset -10px -10px 30px rgba(0, 0, 0, 0.3),
    inset 10px 10px 30px rgba(255, 255, 255, 0.2);
  animation: idle-pulse 3s ease-in-out infinite;
  z-index: 2;
  transition: all 0.3s ease;
}

.orb-surface {
  position: absolute;
  top: 20%;
  left: 20%;
  width: 40%;
  height: 40%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.5), transparent);
  filter: blur(10px);
  animation: surface-shimmer 2s ease-in-out infinite;
}

.voice-wave {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  height: 8px;
  background: rgba(74, 222, 128, 0.8);
  border-radius: 4px;
  opacity: 0;
}

.wave-1 {
  width: 30%;
  animation: wave-pulse 1.2s ease-in-out infinite;
  animation-delay: 0s;
}
.wave-2 {
  width: 50%;
  animation: wave-pulse 1.2s ease-in-out infinite;
  animation-delay: 0.15s;
}
.wave-3 {
  width: 40%;
  animation: wave-pulse 1.2s ease-in-out infinite;
  animation-delay: 0.3s;
}
.wave-4 {
  width: 60%;
  animation: wave-pulse 1.2s ease-in-out infinite;
  animation-delay: 0.45s;
}

.energy-ring {
  position: absolute;
  border-radius: 50%;
  border: 2px solid rgba(74, 222, 128, 0.4);
  opacity: 0;
}

.ring-1 {
  animation: ring-expand 2s ease-out infinite;
  animation-delay: 0s;
}

.ring-2 {
  animation: ring-expand 2s ease-out infinite;
  animation-delay: 0.6s;
}

.ring-3 {
  animation: ring-expand 2s ease-out infinite;
  animation-delay: 1.2s;
}

.voice-orb:hover .orb-core {
  animation: listening-breathe 0.8s ease-in-out infinite;
  box-shadow:
    0 0 60px rgba(34, 197, 94, 0.9),
    0 0 100px rgba(34, 197, 94, 0.5),
    inset -10px -10px 30px rgba(0, 0, 0, 0.3),
    inset 10px 10px 30px rgba(255, 255, 255, 0.2);
}

.voice-orb:hover .voice-wave {
  opacity: 1;
}

.voice-orb:hover .energy-ring {
  animation-duration: 1s;
}

.voice-orb:active .orb-core {
  animation: speaking-pulse 0.15s ease-in-out infinite;
  background: radial-gradient(
    circle at 40% 40%,
    #60a5fa,
    #3b82f6,
    #2563eb,
    #1d4ed8
  );
  box-shadow:
    0 0 80px rgba(59, 130, 246, 1),
    0 0 120px rgba(59, 130, 246, 0.6),
    inset -10px -10px 30px rgba(0, 0, 0, 0.3),
    inset 10px 10px 30px rgba(255, 255, 255, 0.2);
}

.voice-orb:active .voice-wave {
  background: rgba(96, 165, 250, 0.9);
  animation: wave-speaking 0.3s ease-in-out infinite;
}

.voice-orb:active .energy-ring {
  border-color: rgba(96, 165, 250, 0.6);
  animation-duration: 0.6s;
}

@keyframes idle-pulse {
  0%,
  100% {
    transform: scale(1);
    box-shadow:
      0 0 40px rgba(34, 197, 94, 0.6),
      0 0 80px rgba(34, 197, 94, 0.3),
      inset -10px -10px 30px rgba(0, 0, 0, 0.3),
      inset 10px 10px 30px rgba(255, 255, 255, 0.2);
  }
  50% {
    transform: scale(1.02);
    box-shadow:
      0 0 50px rgba(34, 197, 94, 0.7),
      0 0 90px rgba(34, 197, 94, 0.4),
      inset -10px -10px 30px rgba(0, 0, 0, 0.3),
      inset 10px 10px 30px rgba(255, 255, 255, 0.2);
  }
}

@keyframes listening-breathe {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.08);
  }
}

@keyframes speaking-pulse {
  0%,
  100% {
    transform: scale(1.08);
  }
  50% {
    transform: scale(1.12);
  }
}

@keyframes surface-shimmer {
  0%,
  100% {
    opacity: 0.3;
  }
  50% {
    opacity: 0.7;
  }
}

@keyframes wave-pulse {
  0%,
  100% {
    height: 4px;
    opacity: 0.3;
  }
  50% {
    height: 12px;
    opacity: 0.9;
  }
}

@keyframes wave-speaking {
  0%,
  100% {
    height: 6px;
    opacity: 0.5;
  }
  50% {
    height: 20px;
    opacity: 1;
  }
}

@keyframes ring-expand {
  0% {
    width: 150px;
    height: 150px;
    opacity: 0.8;
  }
  100% {
    width: 300px;
    height: 300px;
    opacity: 0;
  }
}

</style>
<div class="voice-orb">
  <div class="orb-core">
    <div class="orb-surface"></div>
    <div class="voice-wave wave-1"></div>
    <div class="voice-wave wave-2"></div>
    <div class="voice-wave wave-3"></div>
    <div class="voice-wave wave-4"></div>
  </div>
  <div class="energy-ring ring-1"></div>
  <div class="energy-ring ring-2"></div>
  <div class="energy-ring ring-3"></div>
</div>
