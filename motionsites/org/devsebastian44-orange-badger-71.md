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
Component by devsebastian44: https://uiverse.io/devsebastian44/orange-badger-71
*/

.radio-group {
  display: flex;
  gap: 0;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  padding: 4px;
  border-radius: 25px;
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.3);
  position: relative;
  animation: slide-in 0.6s ease-out;
  width: 280px;
  height: 40px;
}

@keyframes slide-in {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* Indicador deslizante de fondo */
.slider {
  position: absolute;
  top: 4px;
  bottom: 4px;
  background: #fff;
  border-radius: 25px;
  transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  box-shadow:
    0 3px 12px rgba(0, 0, 0, 0.15),
    0 1px 4px rgba(0, 0, 0, 0.1);
  z-index: 0;
}

.radio-option {
  position: relative;
  z-index: 1;
  flex: 1;
}

.radio-option input[type="radio"] {
  position: absolute;
  opacity: 0;
  cursor: pointer;
}

.radio-label {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 0 16px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  user-select: none;
  border-radius: 25px;
  position: relative;
  white-space: nowrap;
}

.radio-option input[type="radio"]:checked + .radio-label {
  color: #667eea;
  text-shadow: none;
}

.radio-label:hover {
  color: rgba(255, 255, 255, 0.9);
}

/* Efecto de brillo al pasar el mouse */
.radio-label::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50px;
  background: rgba(255, 255, 255, 0.1);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.radio-label:hover::before {
  opacity: 1;
}

/* Animación de entrada escalonada */
.radio-option {
  animation: fade-in 0.5s ease-out backwards;
}

.radio-option:nth-child(1) {
  animation-delay: 0.1s;
}
.radio-option:nth-child(2) {
  animation-delay: 0.2s;
}
.radio-option:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Ajuste automático del slider */
.radio-group:has(#option1:checked) .slider {
  left: 4px;
  width: calc(33.333% - 2.67px);
}

.radio-group:has(#option2:checked) .slider {
  left: calc(33.333% + 1.33px);
  width: calc(33.333% - 2.67px);
}

.radio-group:has(#option3:checked) .slider {
  left: calc(66.666% - 1.33px);
  width: calc(33.333% - 2.67px);
}

/* Efecto de pulso en el slider */
@keyframes pulse {
  0% {
    box-shadow:
      0 3px 12px rgba(0, 0, 0, 0.15),
      0 1px 4px rgba(0, 0, 0, 0.1);
  }
  50% {
    box-shadow:
      0 5px 20px rgba(102, 126, 234, 0.3),
      0 2px 8px rgba(0, 0, 0, 0.15);
  }
  100% {
    box-shadow:
      0 3px 12px rgba(0, 0, 0, 0.15),
      0 1px 4px rgba(0, 0, 0, 0.1);
  }
}

.radio-option input[type="radio"]:checked ~ .slider {
  animation: pulse 0.6s ease-out;
}

/* Brillo decorativo en el contenedor */
.radio-group::before {
  content: "";
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  background: linear-gradient(
    45deg,
    transparent,
    rgba(255, 255, 255, 0.1),
    transparent
  );
  border-radius: 50px;
  z-index: -1;
  animation: shine 3s linear infinite;
  opacity: 0;
}

@keyframes shine {
  0% {
    transform: translateX(-100%) rotate(45deg);
  }
  100% {
    transform: translateX(100%) rotate(45deg);
  }
}

</style>
<div class="radio-group">
  <div class="slider"></div>
  <div class="radio-option">
    <input type="radio" name="option" id="option1" checked="" />
    <label for="option1" class="radio-label">Option 1</label>
  </div>
  <div class="radio-option">
    <input type="radio" name="option" id="option2" />
    <label for="option2" class="radio-label">Option 2</label>
  </div>
  <div class="radio-option">
    <input type="radio" name="option" id="option3" />
    <label for="option3" class="radio-label">Option 3</label>
  </div>
</div>
