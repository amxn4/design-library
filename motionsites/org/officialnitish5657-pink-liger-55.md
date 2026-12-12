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
Component by officialnitish5657: https://uiverse.io/officialnitish5657/pink-liger-55
*/

.error404 {
  min-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background-size: cover;
  background-position: center;
}

/* ================= SCENE ================= */
.error404 .scene {
  perspective: 1600px;
  width: 100%;
  max-width: 520px;
}

/* ================= CARD ================= */
@keyframes error404-float {
  0%,
  100% {
    transform: rotateX(8deg) rotateY(-10deg) translateY(0);
  }
  50% {
    transform: rotateX(10deg) rotateY(-12deg) translateY(-14px);
  }
}

.error404 .card {
  background: #ffffff;
  border-radius: 28px;
  padding: 40px 32px;
  text-align: center;
  transform-style: preserve-3d;
  animation: error404-float 6s ease-in-out infinite;
  box-shadow:
    0 30px 60px rgba(0, 0, 0, 0.15),
    0 100px 200px rgba(0, 0, 0, 0.28),
    inset 0 2px 0 rgba(255, 255, 255, 0.8);
  transition: 0.6s ease;
}

.error404 .card:hover {
  transform: rotateX(0) rotateY(0) translateY(-18px);
  box-shadow:
    0 40px 90px rgba(0, 0, 0, 0.25),
    0 140px 260px rgba(0, 0, 0, 0.35),
    inset 0 2px 0 rgba(255, 255, 255, 0.95);
}

/* ================= COMPUTER ================= */
@keyframes error404-glow {
  0%,
  100% {
    box-shadow: 0 0 30px rgba(99, 102, 241, 0.6);
  }
  50% {
    box-shadow: 0 0 70px rgba(139, 92, 246, 0.9);
  }
}

.error404 .computer {
  position: relative;
  width: 280px;
  margin: 0 auto 32px;
}

.error404 .shadow {
  position: absolute;
  left: 20%;
  right: 20%;
  bottom: -22px;
  height: 22px;
  background: rgba(0, 0, 0, 0.35);
  filter: blur(26px);
  border-radius: 50%;
}

.error404 .screen {
  background: #111827;
  border-radius: 22px;
  padding: 10px;
  border: 1px solid #374151;
  animation: error404-glow 4s ease-in-out infinite;
}

.error404 .display {
  height: 140px;
  border-radius: 16px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 64px;
  font-weight: 900;
}

.error404 .stand-top {
  width: 90px;
  height: 8px;
  background: #374151;
  margin: 8px auto 0;
  border-radius: 0 0 12px 12px;
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.4);
}

.error404 .stand-base {
  width: 150px;
  height: 8px;
  background: #1f2937;
  margin: 0 auto;
  border-radius: 12px;
  box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.15);
}

/* ================= TEXT ================= */
@keyframes error404-fade {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.error404 .title,
.error404 .subtitle,
.error404 .actions {
  animation: error404-fade 0.9s ease forwards;
}

.error404 .title {
  font-size: 40px;
  font-weight: 800;
  margin-bottom: 8px;
  color: #111827;
}

.error404 .subtitle {
  color: #6b7280;
  margin-bottom: 28px;
}

/* ================= BUTTONS ================= */
.error404 .actions {
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
}

.error404 .btn {
  text-decoration: none;
  padding: 14px 32px;
  border-radius: 14px;
  font-weight: 600;
  position: relative;
  transform: translateY(0);
  transition: 0.15s ease;
}

.error404 .btn-primary {
  background: #4f46e5;
  color: #ffffff;
  box-shadow:
    0 12px 0 #3730a3,
    0 30px 50px rgba(0, 0, 0, 0.35);
}

.error404 .btn-outline {
  background: #e5e7eb;
  color: #111827;
  box-shadow:
    0 12px 0 #cbd5e1,
    0 30px 50px rgba(0, 0, 0, 0.25);
}

.error404 .btn:hover {
  transform: translateY(-4px);
}

.error404 .btn:active {
  transform: translateY(8px);
}

.error404 .btn-primary:active {
  box-shadow:
    0 4px 0 #3730a3,
    0 12px 24px rgba(0, 0, 0, 0.3);
}

.error404 .btn-outline:active {
  box-shadow:
    0 4px 0 #cbd5e1,
    0 12px 24px rgba(0, 0, 0, 0.25);
}

.error404 .footer {
  margin-top: 32px;
  font-size: 12px;
  color: #9ca3af;
}

</style>
<div class="error404">
  <div class="scene">
    <div class="card">
      <div class="computer">
        <div class="shadow"></div>
        <div class="screen">
          <div class="display">404</div>
        </div>
        <div class="stand-top"></div>
        <div class="stand-base"></div>
      </div>

      <div class="title">Page Not Found</div>
      <div class="subtitle">The page you’re looking for doesn’t exist.</div>

      <div class="actions">
        <a href="/" class="btn btn-primary">🏠 Go Home</a>
        <a href="../" class="btn btn-outline">↩ Go Back</a>
      </div>

      <div class="footer">Lost, but still stylish ✨</div>
    </div>
  </div>
</div>
