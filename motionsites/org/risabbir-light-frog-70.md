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
Component by risabbir: https://uiverse.io/risabbir/light-frog-70
*/

.button-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
}

/* The main button element */
.neumorphic-button {
  position: relative;
  display: block;
  border-radius: 50px;
  width: 240px;
  height: 72px;
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
  font-family: inherit;
  overflow: hidden; /* Crucial for containing the shine effect */
}

/* Layer 1: The Extruded 3D Border/Casing */
.neumorphic-button::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 50px;
  background: linear-gradient(180deg, #c2e450, #f4f141);
  /* Deeper drop shadow for a more prominent 3D effect */
  box-shadow:
    30px 30px 60px #c5cad1,
    -30px -30px 60px #ffffff,
    inset 2px 2px 3px #ffffa0,
    /* Glossy highlight */ inset -2px -2px 3px #95bf42; /* Deep bevel shadow */
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  z-index: 1;
}

/* Layer 2: The Green, Recessed Button Face */
.neumorphic-button::after {
  content: "";
  position: absolute;
  top: 8px;
  left: 8px;
  width: calc(100% - 16px);
  height: calc(100% - 16px);
  border-radius: 40px;
  background: linear-gradient(180deg, #c2e450, #f4f141);
  box-shadow:
    inset 1px 1px 3px #a6c45b,
    inset -1px -1px 4px #ffffa0;
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  z-index: 2;
}

/* Container for the text and icon */
.button-content {
  position: relative;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #413f41;
  font-weight: 500;
  font-size: 1.3rem;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.15);
  transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.button-text {
  transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.button-icon {
  position: absolute;
  opacity: 0;
  transform: translateX(-15px); /* Start hidden to the left */
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

/* The "Shine" element for the unique hover effect */
.shine-effect {
  position: absolute;
  top: 0;
  left: -200%;
  width: 75%;
  height: 100%;
  background: linear-gradient(
    to right,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.5) 50%,
    rgba(255, 255, 255, 0) 100%
  );
  transform: skewX(-25deg);
  z-index: 3;
  transition: left 1s ease-in-out;
}

/* --- NEW & UNIQUE HOVER ANIMATION --- */

.neumorphic-button:hover::before,
.neumorphic-button:hover::after,
.neumorphic-button:hover .button-content {
  transform: translate(-3px, -3px);
}

.neumorphic-button:hover::before {
  /* Shadow enhances on hover */
  box-shadow:
    35px 35px 70px #c5cad1,
    -35px -35px 70px #ffffff,
    inset 2px 2px 3px #ffffa0,
    inset -2px -2px 3px #95bf42;
}

/* Slide text left and slide icon in from the left */
.neumorphic-button:hover .button-text {
  transform: translateX(-20px);
}
.neumorphic-button:hover .button-icon {
  opacity: 1;
  transform: translateX(60px);
}

/* Trigger the shine effect */
.neumorphic-button:hover .shine-effect {
  left: 125%;
}

/* --- ACTIVE/PRESSED STATE --- */

.neumorphic-button:active::before,
.neumorphic-button:active::after,
.neumorphic-button:active .button-content {
  transform: translate(0, 0);
  transition-duration: 0.1s;
}
.neumorphic-button:active::after {
  box-shadow:
    inset 4px 4px 8px #99bf42,
    inset -4px -4px 8px #ffffa0;
}

</style>
<div class="button-wrapper">
  <button type="button" class="neumorphic-button">
    <div class="shine-effect"></div>
    <div class="button-content">
      <span class="button-text">Learn More</span>

      <svg
        class="button-icon"
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <line x1="5" y1="12" x2="19" y2="12"></line>
        <polyline points="12 5 19 12 12 19"></polyline>
      </svg>
    </div>
  </button>
</div>
