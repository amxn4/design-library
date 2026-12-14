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
Component by Vosoone: https://uiverse.io/Vosoone/light-husky-50
*/

.cta-btn-container {
  position: relative;
  display: inline-block;
}

.cta-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 18px;
  padding: 16px 28px;
  background: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.8) 0%,
      rgba(255, 255, 255, 0.4) 15%,
      rgba(255, 255, 255, 0.08) 40%,
      rgba(255, 255, 255, 0) 60%,
      rgba(0, 0, 0, 0.05) 100%
    ),
    #ffffff;
  background-blend-mode: screen;

  border-radius: 40px;
  cursor: pointer;
  border: none;
  outline: none;

  box-shadow:
    0 10px 20px rgba(0, 0, 0, 0.12),
    0 4px 8px rgba(0, 0, 0, 0.08),
    inset 0 3px 5px rgba(255, 255, 255, 0.6),
    inset 0 -5px 12px rgba(0, 0, 0, 0.09);

  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    background 0.25s ease;

  z-index: 2;
}

.cta-btn .btn-span {
  font-size: 20px;
  font-weight: 500;
  color: #2d2f33;
}

.cta-btn .icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;

  background: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.45) 0%,
      rgba(255, 255, 255, 0.1) 18%,
      rgba(255, 255, 255, 0) 40%
    ),
    linear-gradient(135deg, #ff6ec7, #ffdd55, #60f3a6, #6ebeff, #c47bff);
  background-blend-mode: screen;
  background-size: 300% 300%;

  color: white;
  font-size: 22px;
  font-weight: bold;
  transition:
    background-position 0.6s ease,
    transform 0.25s ease;

  box-shadow:
    0 6px 14px rgba(0, 0, 0, 0.18),
    0 2px 4px rgba(0, 0, 0, 0.12),
    inset 0 2px 4px rgba(255, 255, 255, 0.5),
    inset 0 -4px 8px rgba(0, 0, 0, 0.15);

  position: relative;
  overflow: hidden;
}

.cta-btn .icon .span {
  position: absolute;
  font-size: 22px;
  font-weight: bold;
  color: white;
  transition:
    transform 0.4s ease,
    opacity 0.4s ease;
}

.cta-btn .icon .old {
  transform: translateX(0);
  opacity: 1;
}

.cta-btn .icon .new {
  transform: translateX(-55px);
  opacity: 0;
}

.cta-btn:hover .icon .old {
  transform: translateX(55px);
  opacity: 0;
}

.cta-btn:hover .icon .new {
  transform: translateX(0);
  opacity: 1;
}

.cta-btn:active .icon .span.new {
  transform: translateX(-7px);
}

.color-glow {
  position: absolute;
  right: -13%;
  bottom: 0;
  width: 150px;
  height: 80px;
  pointer-events: none;
  border-radius: 50%;
  background: conic-gradient(
    from 0deg,
    rgba(255, 110, 199, 1),
    rgba(255, 221, 85, 1),
    rgba(96, 243, 166, 1),
    rgba(110, 190, 255, 1),
    rgba(196, 123, 255, 1),
    rgba(255, 110, 199, 1)
  );
  filter: blur(30px);
  z-index: 1;
  transition: all 0.6s ease;
  opacity: 1;
}

.cta-btn:hover {
  transform: translateY(-4px) scale(1.015);

  background: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.95) 0%,
      rgba(255, 255, 255, 0.55) 18%,
      rgba(255, 255, 255, 0.12) 45%,
      rgba(255, 255, 255, 0.02) 65%,
      rgba(0, 0, 0, 0.04) 100%
    ),
    #ffffff;

  box-shadow:
    0 14px 28px rgba(0, 0, 0, 0.15),
    0 6px 12px rgba(0, 0, 0, 0.08),
    inset 0 4px 7px rgba(255, 255, 255, 0.65),
    inset 0 -6px 14px rgba(0, 0, 0, 0.12);
}

.cta-btn:hover .icon {
  background-position: 100% 100%;
  transform: translateX(3px);
}

.cta-btn:active {
  transform: translateY(1px) scale(0.97);

  background: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.55) 0%,
      rgba(255, 255, 255, 0.25) 20%,
      rgba(255, 255, 255, 0.05) 45%,
      rgba(0, 0, 0, 0.03) 100%
    ),
    #f7f7f7;

  box-shadow:
    0 4px 10px rgba(0, 0, 0, 0.1),
    0 2px 4px rgba(0, 0, 0, 0.06),
    inset 0 2px 3px rgba(255, 255, 255, 0.4),
    inset 0 -3px 6px rgba(0, 0, 0, 0.1);
}

.cta-btn:active .icon {
  box-shadow:
    0 2px 6px rgba(0, 0, 0, 0.15),
    inset 0 1px 2px rgba(255, 255, 255, 0.4),
    inset 0 -2px 4px rgba(0, 0, 0, 0.2);
  transform: scale(0.96);
}

.cta-btn:active .color-glow {
  transform: scale(0.85);
}

</style>
<div class="cta-btn-container">
  <button class="cta-btn">
    <span class="btn-span">Get started</span>
    <div class="icon">
      <span class="span old">➜</span>
      <span class="span new">➜</span>
    </div>
  </button>

  <div class="color-glow"></div>
</div>
