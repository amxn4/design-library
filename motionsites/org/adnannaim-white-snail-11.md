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
Component by adnannaim: https://uiverse.io/adnannaim/white-snail-11
*/

.center {
  min-height: 100rem;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* Modern Sky Button */
.modern-sky-btn {
  position: relative;
  width: 340px;
  height: 100px;
  background: linear-gradient(135deg, #5db4e6 60%, #8fd3ff 100%);
  border: 4px solid #fff;
  border-radius: 18px;
  box-shadow:
    0 8px 32px 0 rgba(31, 38, 135, 0.37),
    0 0 0 6px #2d2d2d;
  cursor: pointer;
  overflow: hidden;
  font-family: "Press Start 2P", cursive, monospace;
  outline: none;
  transition:
    box-shadow 0.2s cubic-bezier(0.4, 2, 0.6, 1),
    transform 0.18s cubic-bezier(0.4, 2, 0.6, 1),
    background 0.18s cubic-bezier(0.4, 2, 0.6, 1);
  padding: 0;
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Hover: Grow & Color Change */
.modern-sky-btn:hover {
  box-shadow:
    0 4px 12px 0 rgba(77, 208, 241, 0.329),
    0 0 0 6px #2d2d2d;
  transform: scale(1.07);
  background: linear-gradient(135deg, #027cb1 60%, #b2f0ff 100%);
}

.modern-sky-btn:active {
  box-shadow:
    0 4px 12px 0 rgba(77, 208, 241, 0.87),
    0 0 0 6px #2d2d2d;
  transform: scale(0.98);
}

/* Clouds */
.cloud {
  position: absolute;
  background: #e0f6ff;
  border: 2px solid #b3e0f7;
  border-radius: 4px;
  box-shadow:
    8px 0 #b3e0f7,
    0 8px #b3e0f7,
    8px 8px #b3e0f7,
    16px 0 #e0f6ff,
    16px 8px #b3e0f7;
  opacity: 0.95;
  transition:
    top 0.7s cubic-bezier(0.4, 2, 0.6, 1),
    left 0.7s cubic-bezier(0.4, 2, 0.6, 1),
    transform 0.7s cubic-bezier(0.4, 2, 0.6, 1),
    opacity 0.2s;
  z-index: 1;
}

.cloud1 {
  width: 40px;
  height: 16px;
  top: 18px;
  left: 30px;
}
.cloud2 {
  width: 30px;
  height: 12px;
  top: 60px;
  left: 80px;
}
.cloud3 {
  width: 36px;
  height: 14px;
  top: 30px;
  left: 220px;
}
.cloud4 {
  width: 28px;
  height: 10px;
  top: 70px;
  left: 260px;
}

/* Clouds move and float on hover */
.modern-sky-btn:hover .cloud1 {
  top: 5px;
  left: 70px;
  transform: scale(1.1) rotate(-3deg);
}
.modern-sky-btn:hover .cloud2 {
  top: 80px;
  left: 130px;
  transform: scale(1.15) rotate(2deg);
}
.modern-sky-btn:hover .cloud3 {
  top: 20px;
  left: 260px;
  transform: scale(1.08) rotate(-2deg);
}
.modern-sky-btn:hover .cloud4 {
  top: 85px;
  left: 310px;
  transform: scale(1.12) rotate(3deg);
}

/* Stars */
.star {
  position: absolute;
  width: 8px;
  height: 8px;
  background: transparent;
  z-index: 2;
  opacity: 0.7;
  transition:
    top 0.7s cubic-bezier(0.4, 2, 0.6, 1),
    left 0.7s cubic-bezier(0.4, 2, 0.6, 1),
    opacity 0.2s,
    filter 0.2s;
}

.star1 {
  top: 20px;
  left: 120px;
}
.star2 {
  top: 70px;
  left: 200px;
}
.star3 {
  top: 40px;
  left: 60px;
}
.star4 {
  top: 80px;
  left: 300px;
}
.star5 {
  top: 10px;
  left: 300px;
}
.star6 {
  top: 85px;
  left: 40px;
}
.star7 {
  top: 50px;
  left: 170px;
}
.star8 {
  top: 15px;
  left: 200px;
}
.star9 {
  top: 60px;
  left: 310px;
}
.star10 {
  top: 90px;
  left: 150px;
}

/* Stars move and twinkle on hover */
.modern-sky-btn:hover .star1 {
  top: 30px;
  left: 140px;
  filter: brightness(2);
}
.modern-sky-btn:hover .star2 {
  top: 60px;
  left: 220px;
  filter: brightness(1.7);
}
.modern-sky-btn:hover .star3 {
  top: 50px;
  left: 80px;
  filter: brightness(2.2);
}
.modern-sky-btn:hover .star4 {
  top: 70px;
  left: 320px;
  filter: brightness(1.8);
}
.modern-sky-btn:hover .star5 {
  top: 20px;
  left: 320px;
  filter: brightness(2.3);
}
.modern-sky-btn:hover .star6 {
  top: 75px;
  left: 60px;
  filter: brightness(1.6);
}
.modern-sky-btn:hover .star7 {
  top: 60px;
  left: 190px;
  filter: brightness(2);
}
.modern-sky-btn:hover .star8 {
  top: 25px;
  left: 220px;
  filter: brightness(1.9);
}
.modern-sky-btn:hover .star9 {
  top: 70px;
  left: 330px;
  filter: brightness(2.1);
}
.modern-sky-btn:hover .star10 {
  top: 80px;
  left: 170px;
  filter: brightness(1.7);
}

/* Star shine animation */
.star::before,
.star::after {
  content: "";
  position: absolute;
  background: #fff;
  border-radius: 1px;
  opacity: 0.8;
  transition: background 0.2s;
}
.star::before {
  left: 3px;
  top: 0;
  width: 2px;
  height: 8px;
}
.star::after {
  left: 0;
  top: 3px;
  width: 8px;
  height: 2px;
}

/* Star blink/shine on hover */
.modern-sky-btn:hover .star {
  animation: star-blink 1.2s infinite alternate;
  opacity: 1;
}
@keyframes star-blink {
  0% {
    opacity: 1;
    filter: brightness(1.2);
  }
  50% {
    opacity: 0.4;
    filter: brightness(2.5);
  }
  100% {
    opacity: 1;
    filter: brightness(1.5);
  }
}

/* Button Text */
.btn-text {
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 28px;
  color: #fff;
  letter-spacing: 2px;
  text-shadow:
    2px 2px 0 #000,
    4px 4px 0 #444;
  z-index: 3;
  pointer-events: none;
  text-transform: uppercase;
  filter: drop-shadow(0 2px 4px #0008);
}

.btn-text span {
  display: inline-block;
  transition:
    transform 0.2s cubic-bezier(0.4, 2, 0.6, 1),
    color 0.2s;
}

/* Sequential shake animation on hover and click */
.modern-sky-btn:hover .btn-text span,
.modern-sky-btn:active .btn-text span {
  animation: letter-shake 0.6s cubic-bezier(0.4, 2, 0.6, 1) 1;
}

.btn-text span:nth-child(1) {
  animation-delay: 0s;
}
.btn-text span:nth-child(2) {
  animation-delay: 0.05s;
}
.btn-text span:nth-child(3) {
  animation-delay: 0.1s;
}
.btn-text span:nth-child(4) {
  animation-delay: 0.15s;
} /* space */
.btn-text span:nth-child(5) {
  animation-delay: 0.2s;
}
.btn-text span:nth-child(6) {
  animation-delay: 0.25s;
}
.btn-text span:nth-child(7) {
  animation-delay: 0.3s;
}
.btn-text span:nth-child(8) {
  animation-delay: 0.35s;
}
.btn-text span:nth-child(9) {
  animation-delay: 0.4s;
}

@keyframes letter-shake {
  0% {
    transform: translateY(0) scale(1);
    color: #fff;
  }
  20% {
    transform: translateY(-8px) scale(1.08);
    color: #ffe066;
  }
  40% {
    transform: translateY(2px) scale(0.98);
    color: #fff;
  }
  60% {
    transform: translateY(-4px) scale(1.04);
    color: #ffe066;
  }
  80% {
    transform: translateY(1px) scale(1.01);
    color: #fff;
  }
  100% {
    transform: translateY(0) scale(1);
    color: #fff;
  }
}

</style>
<div class="center">
  <button class="modern-sky-btn">
    <span class="cloud cloud1"></span>
    <span class="cloud cloud2"></span>
    <span class="cloud cloud3"></span>
    <span class="cloud cloud4"></span>

    <span class="star star1"></span>
    <span class="star star2"></span>
    <span class="star star3"></span>
    <span class="star star4"></span>
    <span class="star star5"></span>
    <span class="star star6"></span>
    <span class="star star7"></span>
    <span class="star star8"></span>
    <span class="star star9"></span>
    <span class="star star10"></span>

    <span class="btn-text">
      <span>S</span><span>K</span><span>Y</span>
      <span>&nbsp;</span>
      <span>P</span><span>I</span><span>X</span><span>E</span><span>L</span>
    </span>
  </button>
</div>
