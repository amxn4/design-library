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
Component by stepan_4398: https://uiverse.io/stepan_4398/curly-snake-20
*/

.install-btn {
  position: relative;
  width: 76px;
  height: 76px;
  padding: 0;
  background: #18181b;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  outline: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    0 8px 24px -4px rgba(0, 0, 0, 0.5),
    0 0 0 1px rgba(255, 255, 255, 0.08);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.install-btn:hover {
  transform: translateY(-2px);
  box-shadow:
    0 12px 28px -4px rgba(0, 0, 0, 0.6),
    0 0 16px rgba(56, 189, 248, 0.2);
}

.install-btn:active {
  transform: translateY(1px);
}

.install-btn__svg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  transform: rotate(-90deg);
}

.install-btn__mask-circle {
  fill: none;
  stroke: #ffffff;
  stroke-width: 5px;
}

.install-btn__track {
  fill: none;
  stroke: rgba(255, 255, 255, 0.12);
  stroke-width: 5px;
}

.install-btn__fill {
  fill: none;
  stroke: #38bdf8;
  stroke-width: 5px;
  stroke-dasharray: 264;
  stroke-dashoffset: 264;
}

.install-btn__icon {
  width: 24px;
  height: 24px;
  color: #f4f4f5;
  z-index: 1;
  transition:
    transform 0.2s ease,
    color 0.2s ease;
}

/* Запуск при нажатии (клике) */
.install-btn:focus .install-btn__fill {
  animation: install-btn-random-progress 4.2s cubic-bezier(0.25, 0.1, 0.25, 1)
    forwards;
}

.install-btn:focus .install-btn__icon {
  color: #38bdf8;
  animation: install-btn-bounce 0.6s ease;
}

/* 
  Неравномерное заполнение 5 секторов с паузами и рывками 
  (полная длина = 264px, шаг секции = 52.8px)
*/
@keyframes install-btn-random-progress {
  0% {
    stroke-dashoffset: 264;
  }
  /* 1-я секция: быстрый старт и короткая пауза */
  14% {
    stroke-dashoffset: 211.2;
  }
  22% {
    stroke-dashoffset: 211.2;
  }
  /* 2-я секция: длительное, медленное скачивание */
  48% {
    stroke-dashoffset: 158.4;
  }
  /* 3-я секция: резкий скачок и зависание */
  56% {
    stroke-dashoffset: 105.6;
  }
  68% {
    stroke-dashoffset: 105.6;
  }
  /* 4-я секция: размеренное заполнение */
  84% {
    stroke-dashoffset: 52.8;
  }
  /* 5-я секция: финальный рывок до 100% */
  93%,
  100% {
    stroke-dashoffset: 0;
  }
}

@keyframes install-btn-bounce {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(3px);
  }
}

</style>
<button class="install-btn" type="button" aria-label="Установить">
  <svg class="install-btn__svg" viewBox="0 0 100 100">
    <defs>
      <mask id="install-mask">
        <circle
          class="install-btn__mask-circle"
          cx="50"
          cy="50"
          r="42"
          stroke-dasharray="39.2 13.6"
          stroke-linecap="round"
        ></circle>
      </mask>
    </defs>

    <circle
      class="install-btn__track"
      cx="50"
      cy="50"
      r="42"
      stroke-dasharray="39.2 13.6"
      stroke-linecap="round"
    ></circle>

    <circle
      class="install-btn__fill"
      cx="50"
      cy="50"
      r="42"
      mask="url(#install-mask)"
    ></circle>
  </svg>

  <svg
    class="install-btn__icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2.2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
    <polyline points="7 10 12 15 17 10"></polyline>
    <line x1="12" y1="15" x2="12" y2="3"></line>
  </svg>
</button>
