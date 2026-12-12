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
Component by Smit-Prajapati: https://uiverse.io/Smit-Prajapati/angry-puma-11
*/

@property --rotate {
  syntax: "<angle>";
  inherits: false;
  initial-value: 90deg;
}

.button {
  all: unset;
  cursor: pointer;
  position: relative;
  min-width: 200px;
  min-height: 70px;
}
.button svg {
  width: 75%;
  height: auto;
}
.button::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image: conic-gradient(
    from var(--rotate) at 50% 50%,
    #22ffff,
    #3c64ff,
    #c03afc,
    #ff54e8,
    #ff5959,
    #ff9a07,
    #feff07,
    #58ff07,
    #07ff77,
    #22ffff
  );

  /*here gradient rotation is not working. remove below background-image and use above background image for rotation on click (var(--rotate))*/
  background-image: conic-gradient(
    from 0deg at 50% 50%,
    #22ffff,
    #3c64ff,
    #c03afc,
    #ff54e8,
    #ff5959,
    #ff9a07,
    #feff07,
    #58ff07,
    #07ff77,
    #22ffff
  );
  filter: blur(10px);
  z-index: -2;
  opacity: 0.5;
  border-radius: 1rem;
  transition: all 0.25s ease;
  animation: glow 5s infinite;
}
.button__glass {
  padding: 0.5rem;
  border-radius: 0.9rem;
  position: absolute;
  inset: 0;
  background: linear-gradient(
    rgba(255, 255, 255, 0.577),
    rgba(224, 224, 224, 0.225)
  );
  box-shadow:
    inset 0 1px 0 0 white,
    inset 0 -1px 0 0 white,
    inset 1px 0 1px -0.5px rgba(0, 0, 0, 0.114),
    inset -1px 0 1px -0.5px rgba(0, 0, 0, 0.114),
    0 0 5px 0px rgba(0, 0, 0, 0.04);
}
.button__main {
  position: absolute;
  inset: 0.3rem;
  background-image: linear-gradient(#434343, #2a2a2a);
  padding: 1rem;
  border-radius: 0.6rem;
  box-shadow:
    rgba(0, 0, 0, 0.374) 0px 10px 5px -5px,
    rgba(0, 0, 0, 0.225) 0px 3px 3px -1px;
  transition: all 0.2s ease-in-out;
}
.button__main::before {
  content: "";
  position: absolute;
  inset: 0.5rem;
  background-image: linear-gradient(#2e2e2e, #474747);
  border-radius: 4em;
}
.button__text {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  transition: all 0.2s ease-in-out;
}
.button__text .add-to-cart-svg,
.button__text .added-svg {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  transition: all 0.5s ease-in-out;
}
.button__text .add-to-cart-svg .cart-text {
  transition: all 0.5s ease-out;
}
.button__text .add-to-cart-svg rect {
  transition: all 0.5s ease-in-out;
}
.button__text .added-svg rect {
  transform: translateY(-50px);
  transition: transform 0.5s ease-in-out;
  transition-delay: 0s;
}
.button__text svg rect {
  animation: waves 5s ease-in-out infinite;
  transform-origin: center;
}
.button__text svg rect:nth-of-type(1) {
  animation-delay: 0.02s;
}
.button__text svg rect:nth-of-type(2) {
  animation-delay: 0.04s;
}
.button__text svg rect:nth-of-type(3) {
  animation-delay: 0.06s;
}
.button__text svg rect:nth-of-type(4) {
  animation-delay: 0.08s;
}
.button__text svg rect:nth-of-type(5) {
  animation-delay: 0.1s;
}
.button__text svg rect:nth-of-type(6) {
  animation-delay: 0.12s;
}
.button__text svg rect:nth-of-type(7) {
  animation-delay: 0.14s;
}
.button__text svg rect:nth-of-type(8) {
  animation-delay: 0.16s;
}
.button__text svg rect:nth-of-type(9) {
  animation-delay: 0.18s;
}
.button__text svg rect:nth-of-type(10) {
  animation-delay: 0.2s;
}
.button__text svg rect:nth-of-type(11) {
  animation-delay: 0.22s;
}
.button__text svg rect:nth-of-type(12) {
  animation-delay: 0.24s;
}
.button__text svg rect:nth-of-type(13) {
  animation-delay: 0.26s;
}
.button__text svg rect:nth-of-type(14) {
  animation-delay: 0.28s;
}
.button__text svg rect:nth-of-type(15) {
  animation-delay: 0.3s;
}
.button__text svg rect:nth-of-type(16) {
  animation-delay: 0.32s;
}
.button__text svg rect:nth-of-type(17) {
  animation-delay: 0.34s;
}
.button__text svg rect:nth-of-type(18) {
  animation-delay: 0.36s;
}
.button__text svg rect:nth-of-type(19) {
  animation-delay: 0.38s;
}
.button__text svg rect:nth-of-type(20) {
  animation-delay: 0.4s;
}
.button__text svg rect:nth-of-type(21) {
  animation-delay: 0.42s;
}
.button__text svg rect:nth-of-type(22) {
  animation-delay: 0.44s;
}
.button__text svg rect:nth-of-type(23) {
  animation-delay: 0.46s;
}
.button__text svg rect:nth-of-type(24) {
  animation-delay: 0.48s;
}
.button__text svg rect:nth-of-type(25) {
  animation-delay: 0.5s;
}
.button__text svg rect:nth-of-type(26) {
  animation-delay: 0.52s;
}
.button__text svg rect:nth-of-type(27) {
  animation-delay: 0.54s;
}
.button__text svg rect:nth-of-type(28) {
  animation-delay: 0.56s;
}
.button__text svg rect:nth-of-type(29) {
  animation-delay: 0.58s;
}
.button__text svg rect:nth-of-type(30) {
  animation-delay: 0.6s;
}
.button__text svg rect:nth-of-type(31) {
  animation-delay: 0.62s;
}
.button__text svg rect:nth-of-type(32) {
  animation-delay: 0.64s;
}
.button__text svg rect:nth-of-type(33) {
  animation-delay: 0.66s;
}
.button__text svg rect:nth-of-type(34) {
  animation-delay: 0.68s;
}
.button__text svg rect:nth-of-type(35) {
  animation-delay: 0.7s;
}
.button__text svg rect:nth-of-type(36) {
  animation-delay: 0.72s;
}
.button__text svg rect:nth-of-type(37) {
  animation-delay: 0.74s;
}
.button__text svg rect:nth-of-type(38) {
  animation-delay: 0.76s;
}
.button__text svg rect:nth-of-type(39) {
  animation-delay: 0.78s;
}
.button__text svg rect:nth-of-type(40) {
  animation-delay: 0.8s;
}
.button__text svg rect:nth-of-type(41) {
  animation-delay: 0.82s;
}
.button__text svg rect:nth-of-type(42) {
  animation-delay: 0.84s;
}
.button__text svg rect:nth-of-type(43) {
  animation-delay: 0.86s;
}
.button__text svg rect:nth-of-type(44) {
  animation-delay: 0.88s;
}
.button__text svg rect:nth-of-type(45) {
  animation-delay: 0.9s;
}
.button__text svg rect:nth-of-type(46) {
  animation-delay: 0.92s;
}
.button__text svg rect:nth-of-type(47) {
  animation-delay: 0.94s;
}
.button__text svg rect:nth-of-type(48) {
  animation-delay: 0.96s;
}
.button__text svg rect:nth-of-type(49) {
  animation-delay: 0.98s;
}
.button__text svg rect:nth-of-type(50) {
  animation-delay: 1s;
}
.button__text svg rect:nth-of-type(51) {
  animation-delay: 1.02s;
}
.button__text svg rect:nth-of-type(52) {
  animation-delay: 1.04s;
}
.button__text svg rect:nth-of-type(53) {
  animation-delay: 1.06s;
}
.button__text svg rect:nth-of-type(54) {
  animation-delay: 1.08s;
}
.button__text svg rect:nth-of-type(55) {
  animation-delay: 1.1s;
}
.button__text svg rect:nth-of-type(56) {
  animation-delay: 1.12s;
}
.button__text svg rect:nth-of-type(57) {
  animation-delay: 1.14s;
}
.button__text svg rect:nth-of-type(58) {
  animation-delay: 1.16s;
}
.button__text svg rect:nth-of-type(59) {
  animation-delay: 1.18s;
}
.button__text svg rect:nth-of-type(60) {
  animation-delay: 1.2s;
}
.button__text svg rect:nth-of-type(61) {
  animation-delay: 1.22s;
}
.button__text svg rect:nth-of-type(62) {
  animation-delay: 1.24s;
}
.button__text svg rect:nth-of-type(63) {
  animation-delay: 1.26s;
}
.button__text svg rect:nth-of-type(64) {
  animation-delay: 1.28s;
}
.button__text svg rect:nth-of-type(65) {
  animation-delay: 1.3s;
}
.button__text svg rect:nth-of-type(66) {
  animation-delay: 1.32s;
}
.button__text svg rect:nth-of-type(67) {
  animation-delay: 1.34s;
}
.button__text svg rect:nth-of-type(68) {
  animation-delay: 1.36s;
}
.button__text svg rect:nth-of-type(69) {
  animation-delay: 1.38s;
}
.button__text svg rect:nth-of-type(70) {
  animation-delay: 1.4s;
}
.button__text svg rect:nth-of-type(71) {
  animation-delay: 1.42s;
}
.button__text svg rect:nth-of-type(72) {
  animation-delay: 1.44s;
}
.button__text svg rect:nth-of-type(73) {
  animation-delay: 1.46s;
}
.button__text svg rect:nth-of-type(74) {
  animation-delay: 1.48s;
}
.button__text svg rect:nth-of-type(75) {
  animation-delay: 1.5s;
}
.button__text svg rect:nth-of-type(76) {
  animation-delay: 1.52s;
}
.button__text svg rect:nth-of-type(77) {
  animation-delay: 1.54s;
}
.button__text svg rect:nth-of-type(78) {
  animation-delay: 1.56s;
}
.button__text svg rect:nth-of-type(79) {
  animation-delay: 1.58s;
}
.button__text svg rect:nth-of-type(80) {
  animation-delay: 1.6s;
}
.button__text svg rect:nth-of-type(81) {
  animation-delay: 1.62s;
}
.button__text svg rect:nth-of-type(82) {
  animation-delay: 1.64s;
}
.button__text svg rect:nth-of-type(83) {
  animation-delay: 1.66s;
}
.button__text svg rect:nth-of-type(84) {
  animation-delay: 1.68s;
}
.button__text svg rect:nth-of-type(85) {
  animation-delay: 1.7s;
}
.button__text svg rect:nth-of-type(86) {
  animation-delay: 1.72s;
}
.button__text svg rect:nth-of-type(87) {
  animation-delay: 1.74s;
}
.button__text svg rect:nth-of-type(88) {
  animation-delay: 1.76s;
}
.button__text svg rect:nth-of-type(89) {
  animation-delay: 1.78s;
}
.button__text svg rect:nth-of-type(90) {
  animation-delay: 1.8s;
}
.button__text svg rect:nth-of-type(91) {
  animation-delay: 1.82s;
}
.button__text svg rect:nth-of-type(92) {
  animation-delay: 1.84s;
}
.button__text svg rect:nth-of-type(93) {
  animation-delay: 1.86s;
}
.button__text svg rect:nth-of-type(94) {
  animation-delay: 1.88s;
}
.button__text svg rect:nth-of-type(95) {
  animation-delay: 1.9s;
}
.button__text svg rect:nth-of-type(96) {
  animation-delay: 1.92s;
}
.button__text svg rect:nth-of-type(97) {
  animation-delay: 1.94s;
}
.button__text svg rect:nth-of-type(98) {
  animation-delay: 1.96s;
}
.button__text svg rect:nth-of-type(99) {
  animation-delay: 1.98s;
}
.button__text svg rect:nth-of-type(100) {
  animation-delay: 2s;
}
.button__text svg rect:nth-of-type(101) {
  animation-delay: 2.02s;
}
.button__text svg rect:nth-of-type(102) {
  animation-delay: 2.04s;
}
.button__text svg rect:nth-of-type(103) {
  animation-delay: 2.06s;
}
.button__text svg rect:nth-of-type(104) {
  animation-delay: 2.08s;
}
.button__text svg rect:nth-of-type(105) {
  animation-delay: 2.1s;
}
.button__text svg rect:nth-of-type(106) {
  animation-delay: 2.12s;
}
.button__text svg rect:nth-of-type(107) {
  animation-delay: 2.14s;
}
.button__text svg rect:nth-of-type(108) {
  animation-delay: 2.16s;
}
.button__text svg rect:nth-of-type(109) {
  animation-delay: 2.18s;
}
.button__text svg rect:nth-of-type(110) {
  animation-delay: 2.2s;
}
.button__text svg rect:nth-of-type(111) {
  animation-delay: 2.22s;
}
.button__text svg rect:nth-of-type(112) {
  animation-delay: 2.24s;
}
.button__text svg rect:nth-of-type(113) {
  animation-delay: 2.26s;
}
.button__text svg rect:nth-of-type(114) {
  animation-delay: 2.28s;
}
.button__text svg rect:nth-of-type(115) {
  animation-delay: 2.3s;
}
.button__text svg rect:nth-of-type(116) {
  animation-delay: 2.32s;
}
.button__text svg rect:nth-of-type(117) {
  animation-delay: 2.34s;
}
.button__text svg rect:nth-of-type(118) {
  animation-delay: 2.36s;
}
.button__text svg rect:nth-of-type(119) {
  animation-delay: 2.38s;
}
.button__text svg rect:nth-of-type(120) {
  animation-delay: 2.4s;
}
.button__text svg rect:nth-of-type(121) {
  animation-delay: 2.42s;
}
.button__text svg rect:nth-of-type(122) {
  animation-delay: 2.44s;
}
.button__text svg rect:nth-of-type(123) {
  animation-delay: 2.46s;
}
.button__text svg rect:nth-of-type(124) {
  animation-delay: 2.48s;
}
.button__text svg rect:nth-of-type(125) {
  animation-delay: 2.5s;
}
.button__text svg rect:nth-of-type(126) {
  animation-delay: 2.52s;
}
.button__text svg rect:nth-of-type(127) {
  animation-delay: 2.54s;
}
.button__text svg rect:nth-of-type(128) {
  animation-delay: 2.56s;
}
.button__text svg rect:nth-of-type(129) {
  animation-delay: 2.58s;
}
.button__text svg rect:nth-of-type(130) {
  animation-delay: 2.6s;
}
.button__text svg rect:nth-of-type(131) {
  animation-delay: 2.62s;
}
.button__text svg rect:nth-of-type(132) {
  animation-delay: 2.64s;
}
.button__text svg rect:nth-of-type(133) {
  animation-delay: 2.66s;
}
.button__text svg rect:nth-of-type(134) {
  animation-delay: 2.68s;
}
.button__text svg rect:nth-of-type(135) {
  animation-delay: 2.7s;
}
.button__text svg rect:nth-of-type(136) {
  animation-delay: 2.72s;
}
.button__text svg rect:nth-of-type(137) {
  animation-delay: 2.74s;
}
.button__text svg rect:nth-of-type(138) {
  animation-delay: 2.76s;
}
.button__text svg rect:nth-of-type(139) {
  animation-delay: 2.78s;
}
.button__text svg rect:nth-of-type(140) {
  animation-delay: 2.8s;
}
.button__text svg rect:nth-of-type(141) {
  animation-delay: 2.82s;
}
.button__text svg rect:nth-of-type(142) {
  animation-delay: 2.84s;
}
.button__text svg rect:nth-of-type(143) {
  animation-delay: 2.86s;
}
.button__text svg rect:nth-of-type(144) {
  animation-delay: 2.88s;
}
.button__text svg rect:nth-of-type(145) {
  animation-delay: 2.9s;
}
.button__text svg rect:nth-of-type(146) {
  animation-delay: 2.92s;
}
.button__text svg rect:nth-of-type(147) {
  animation-delay: 2.94s;
}
.button__text svg rect:nth-of-type(148) {
  animation-delay: 2.96s;
}
.button__text svg rect:nth-of-type(149) {
  animation-delay: 2.98s;
}
.button__text svg rect:nth-of-type(150) {
  animation-delay: 3s;
}
.button:hover .button__text .add-to-cart-svg .add-icon rect,
.button:hover .button__text .add-to-cart-svg .add-to-text rect {
  transform: translateX(4px);
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(1) {
  transition-delay: 0.02s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(2) {
  transition-delay: 0.04s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(3) {
  transition-delay: 0.06s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(4) {
  transition-delay: 0.08s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(5) {
  transition-delay: 0.1s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(6) {
  transition-delay: 0.12s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(7) {
  transition-delay: 0.14s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(8) {
  transition-delay: 0.16s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(9) {
  transition-delay: 0.18s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(10) {
  transition-delay: 0.2s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(11) {
  transition-delay: 0.22s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(12) {
  transition-delay: 0.24s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(13) {
  transition-delay: 0.26s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(14) {
  transition-delay: 0.28s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(15) {
  transition-delay: 0.3s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(16) {
  transition-delay: 0.32s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(17) {
  transition-delay: 0.34s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(18) {
  transition-delay: 0.36s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(19) {
  transition-delay: 0.38s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(20) {
  transition-delay: 0.4s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(21) {
  transition-delay: 0.42s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(22) {
  transition-delay: 0.44s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(23) {
  transition-delay: 0.46s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(24) {
  transition-delay: 0.48s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(25) {
  transition-delay: 0.5s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(26) {
  transition-delay: 0.52s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(27) {
  transition-delay: 0.54s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(28) {
  transition-delay: 0.56s;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(1) {
  x: 46;
  y: 3;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(2) {
  x: 45;
  y: 3;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(3) {
  x: 47;
  y: 3;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(4) {
  x: 48;
  y: 3;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(5) {
  x: 58;
  y: 6;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(6) {
  x: 58;
  y: 7;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(7) {
  x: 57;
  y: 8;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(8) {
  x: 57;
  y: 9;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(9) {
  x: 55;
  y: 9;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(10) {
  x: 59;
  y: 5;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(11) {
  x: 59;
  y: 4;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(12) {
  x: 52;
  y: 6;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(13) {
  x: 54;
  y: 6;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(14) {
  x: 55;
  y: 7;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(15) {
  x: 56;
  y: 6;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(16) {
  x: 49;
  y: 4;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(17) {
  x: 49;
  y: 5;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(18) {
  x: 50;
  y: 6;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(19) {
  x: 50;
  y: 7;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(20) {
  x: 51;
  y: 9;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(21) {
  x: 53;
  y: 7;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(22) {
  x: 51;
  y: 11;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(23) {
  x: 56;
  y: 11;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(24) {
  x: 52;
  y: 9;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(25) {
  x: 51;
  y: 8;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(26) {
  x: 56;
  y: 9;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(27) {
  x: 53;
  y: 9;
}
.button:hover .button__text .add-to-cart-svg .cart-text rect:nth-of-type(28) {
  x: 54;
  y: 9;
}
.button:hover
  .button__text
  .add-to-cart-svg
  .cart-text
  rect:nth-of-type(n + 29) {
  x: 54;
  y: 9;
}
.button:focus::before {
  animation: glow 1s linear infinite;
}
.button:focus .button__text .add-to-cart-svg {
  opacity: 0;
  filter: blur(2px);
}
.button:focus .button__text .add-to-cart-svg .cart-text {
  transform: translateX(50px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(1),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(1) {
  transform: translate(1px, 12px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(2),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(2) {
  transform: translate(7px, 1px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(3),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(3) {
  transform: translate(-6px, 5px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(4),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(4) {
  transform: translate(-6px, -2px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(5),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(5) {
  transform: translate(11px, 9px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(6),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(6) {
  transform: translate(3px, -15px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(7),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(7) {
  transform: translate(-14px, 9px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(8),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(8) {
  transform: translate(-7px, 0px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(9),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(9) {
  transform: translate(3px, 13px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(10),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(10) {
  transform: translate(5px, -7px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(11),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(11) {
  transform: translate(-7px, 3px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(12),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(12) {
  transform: translate(-13px, 4px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(13),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(13) {
  transform: translate(-12px, -10px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(14),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(14) {
  transform: translate(7px, 0px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(15),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(15) {
  transform: translate(6px, 7px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(16),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(16) {
  transform: translate(-5px, 14px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(17),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(17) {
  transform: translate(8px, -7px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(18),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(18) {
  transform: translate(2px, 7px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(19),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(19) {
  transform: translate(5px, 5px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(20),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(20) {
  transform: translate(1px, 3px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(21),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(21) {
  transform: translate(6px, -13px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(22),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(22) {
  transform: translate(-15px, -1px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(23),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(23) {
  transform: translate(-11px, -8px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(24),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(24) {
  transform: translate(1px, -7px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(25),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(25) {
  transform: translate(6px, 9px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(26),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(26) {
  transform: translate(-12px, -12px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(27),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(27) {
  transform: translate(-6px, -1px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(28),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(28) {
  transform: translate(13px, -4px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(29),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(29) {
  transform: translate(-6px, -4px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(30),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(30) {
  transform: translate(10px, -4px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(31),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(31) {
  transform: translate(-6px, 2px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(32),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(32) {
  transform: translate(8px, 5px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(33),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(33) {
  transform: translate(2px, -10px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(34),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(34) {
  transform: translate(-10px, -7px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(35),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(35) {
  transform: translate(0px, 5px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(36),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(36) {
  transform: translate(6px, 8px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(37),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(37) {
  transform: translate(4px, 14px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(38),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(38) {
  transform: translate(-6px, 15px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(39),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(39) {
  transform: translate(-9px, 10px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(40),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(40) {
  transform: translate(4px, -9px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(41),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(41) {
  transform: translate(-2px, -14px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(42),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(42) {
  transform: translate(0px, 7px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(43),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(43) {
  transform: translate(4px, -9px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(44),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(44) {
  transform: translate(2px, 5px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(45),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(45) {
  transform: translate(-4px, 15px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(46),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(46) {
  transform: translate(-1px, -2px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(47),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(47) {
  transform: translate(-1px, -8px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(48),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(48) {
  transform: translate(-3px, -5px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(49),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(49) {
  transform: translate(-15px, 14px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(50),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(50) {
  transform: translate(-7px, 15px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(51),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(51) {
  transform: translate(4px, 14px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(52),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(52) {
  transform: translate(15px, 1px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(53),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(53) {
  transform: translate(11px, 10px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(54),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(54) {
  transform: translate(-4px, 0px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(55),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(55) {
  transform: translate(6px, 0px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(56),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(56) {
  transform: translate(-7px, 9px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(57),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(57) {
  transform: translate(6px, 1px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(58),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(58) {
  transform: translate(-7px, -6px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(59),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(59) {
  transform: translate(-2px, 9px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(60),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(60) {
  transform: translate(5px, 15px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(61),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(61) {
  transform: translate(11px, 12px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(62),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(62) {
  transform: translate(-9px, -8px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(63),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(63) {
  transform: translate(-11px, 7px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(64),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(64) {
  transform: translate(-13px, 14px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(65),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(65) {
  transform: translate(-4px, 12px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(66),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(66) {
  transform: translate(-4px, -4px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(67),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(67) {
  transform: translate(0px, -9px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(68),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(68) {
  transform: translate(3px, 2px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(69),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(69) {
  transform: translate(-6px, 11px);
}
.button:focus .button__text .add-to-cart-svg .add-icon rect:nth-of-type(70),
.button:focus .button__text .add-to-cart-svg .add-to-text rect:nth-of-type(70) {
  transform: translate(14px, 10px);
}
.button:focus .button__text .added-svg rect {
  transform: translateY(0);
}
.button:focus .button__text .added-svg rect:nth-of-type(1) {
  transition-delay: 0.79s;
}
.button:focus .button__text .added-svg rect:nth-of-type(2) {
  transition-delay: 0.78s;
}
.button:focus .button__text .added-svg rect:nth-of-type(3) {
  transition-delay: 0.77s;
}
.button:focus .button__text .added-svg rect:nth-of-type(4) {
  transition-delay: 0.76s;
}
.button:focus .button__text .added-svg rect:nth-of-type(5) {
  transition-delay: 0.75s;
}
.button:focus .button__text .added-svg rect:nth-of-type(6) {
  transition-delay: 0.74s;
}
.button:focus .button__text .added-svg rect:nth-of-type(7) {
  transition-delay: 0.73s;
}
.button:focus .button__text .added-svg rect:nth-of-type(8) {
  transition-delay: 0.72s;
}
.button:focus .button__text .added-svg rect:nth-of-type(9) {
  transition-delay: 0.71s;
}
.button:focus .button__text .added-svg rect:nth-of-type(10) {
  transition-delay: 0.7s;
}
.button:focus .button__text .added-svg rect:nth-of-type(11) {
  transition-delay: 0.69s;
}
.button:focus .button__text .added-svg rect:nth-of-type(12) {
  transition-delay: 0.68s;
}
.button:focus .button__text .added-svg rect:nth-of-type(13) {
  transition-delay: 0.67s;
}
.button:focus .button__text .added-svg rect:nth-of-type(14) {
  transition-delay: 0.66s;
}
.button:focus .button__text .added-svg rect:nth-of-type(15) {
  transition-delay: 0.65s;
}
.button:focus .button__text .added-svg rect:nth-of-type(16) {
  transition-delay: 0.64s;
}
.button:focus .button__text .added-svg rect:nth-of-type(17) {
  transition-delay: 0.63s;
}
.button:focus .button__text .added-svg rect:nth-of-type(18) {
  transition-delay: 0.62s;
}
.button:focus .button__text .added-svg rect:nth-of-type(19) {
  transition-delay: 0.61s;
}
.button:focus .button__text .added-svg rect:nth-of-type(20) {
  transition-delay: 0.6s;
}
.button:focus .button__text .added-svg rect:nth-of-type(21) {
  transition-delay: 0.59s;
}
.button:focus .button__text .added-svg rect:nth-of-type(22) {
  transition-delay: 0.58s;
}
.button:focus .button__text .added-svg rect:nth-of-type(23) {
  transition-delay: 0.57s;
}
.button:focus .button__text .added-svg rect:nth-of-type(24) {
  transition-delay: 0.56s;
}
.button:focus .button__text .added-svg rect:nth-of-type(25) {
  transition-delay: 0.55s;
}
.button:focus .button__text .added-svg rect:nth-of-type(26) {
  transition-delay: 0.54s;
}
.button:focus .button__text .added-svg rect:nth-of-type(27) {
  transition-delay: 0.53s;
}
.button:focus .button__text .added-svg rect:nth-of-type(28) {
  transition-delay: 0.52s;
}
.button:focus .button__text .added-svg rect:nth-of-type(29) {
  transition-delay: 0.51s;
}
.button:focus .button__text .added-svg rect:nth-of-type(30) {
  transition-delay: 0.5s;
}
.button:focus .button__text .added-svg rect:nth-of-type(31) {
  transition-delay: 0.49s;
}
.button:focus .button__text .added-svg rect:nth-of-type(32) {
  transition-delay: 0.48s;
}
.button:focus .button__text .added-svg rect:nth-of-type(33) {
  transition-delay: 0.47s;
}
.button:focus .button__text .added-svg rect:nth-of-type(34) {
  transition-delay: 0.46s;
}
.button:focus .button__text .added-svg rect:nth-of-type(35) {
  transition-delay: 0.45s;
}
.button:focus .button__text .added-svg rect:nth-of-type(36) {
  transition-delay: 0.44s;
}
.button:focus .button__text .added-svg rect:nth-of-type(37) {
  transition-delay: 0.43s;
}
.button:focus .button__text .added-svg rect:nth-of-type(38) {
  transition-delay: 0.42s;
}
.button:focus .button__text .added-svg rect:nth-of-type(39) {
  transition-delay: 0.41s;
}
.button:focus .button__text .added-svg rect:nth-of-type(40) {
  transition-delay: 0.4s;
}
.button:focus .button__text .added-svg rect:nth-of-type(41) {
  transition-delay: 0.39s;
}
.button:focus .button__text .added-svg rect:nth-of-type(42) {
  transition-delay: 0.38s;
}
.button:focus .button__text .added-svg rect:nth-of-type(43) {
  transition-delay: 0.37s;
}
.button:focus .button__text .added-svg rect:nth-of-type(44) {
  transition-delay: 0.36s;
}
.button:focus .button__text .added-svg rect:nth-of-type(45) {
  transition-delay: 0.35s;
}
.button:focus .button__text .added-svg rect:nth-of-type(46) {
  transition-delay: 0.34s;
}
.button:focus .button__text .added-svg rect:nth-of-type(47) {
  transition-delay: 0.33s;
}
.button:focus .button__text .added-svg rect:nth-of-type(48) {
  transition-delay: 0.32s;
}
.button:focus .button__text .added-svg rect:nth-of-type(49) {
  transition-delay: 0.31s;
}
.button:focus .button__text .added-svg rect:nth-of-type(50) {
  transition-delay: 0.3s;
}
.button:focus .button__text .added-svg rect:nth-of-type(51) {
  transition-delay: 0.29s;
}
.button:focus .button__text .added-svg rect:nth-of-type(52) {
  transition-delay: 0.28s;
}
.button:focus .button__text .added-svg rect:nth-of-type(53) {
  transition-delay: 0.27s;
}
.button:focus .button__text .added-svg rect:nth-of-type(54) {
  transition-delay: 0.26s;
}
.button:focus .button__text .added-svg rect:nth-of-type(55) {
  transition-delay: 0.25s;
}
.button:focus .button__text .added-svg rect:nth-of-type(56) {
  transition-delay: 0.24s;
}
.button:focus .button__text .added-svg rect:nth-of-type(57) {
  transition-delay: 0.23s;
}
.button:focus .button__text .added-svg rect:nth-of-type(58) {
  transition-delay: 0.22s;
}
.button:focus .button__text .added-svg rect:nth-of-type(59) {
  transition-delay: 0.21s;
}
.button:focus .button__text .added-svg rect:nth-of-type(60) {
  transition-delay: 0.2s;
}
.button:focus .button__text .added-svg rect:nth-of-type(61) {
  transition-delay: 0.19s;
}
.button:focus .button__text .added-svg rect:nth-of-type(62) {
  transition-delay: 0.18s;
}
.button:focus .button__text .added-svg rect:nth-of-type(63) {
  transition-delay: 0.17s;
}
.button:focus .button__text .added-svg rect:nth-of-type(64) {
  transition-delay: 0.16s;
}
.button:focus .button__text .added-svg rect:nth-of-type(65) {
  transition-delay: 0.15s;
}
.button:focus .button__text .added-svg rect:nth-of-type(66) {
  transition-delay: 0.14s;
}
.button:focus .button__text .added-svg rect:nth-of-type(67) {
  transition-delay: 0.13s;
}
.button:focus .button__text .added-svg rect:nth-of-type(68) {
  transition-delay: 0.12s;
}
.button:focus .button__text .added-svg rect:nth-of-type(69) {
  transition-delay: 0.11s;
}
.button:focus .button__text .added-svg rect:nth-of-type(70) {
  transition-delay: 0.1s;
}
.button:focus .button__text .added-svg rect:nth-of-type(71) {
  transition-delay: 0.09s;
}
.button:focus .button__text .added-svg rect:nth-of-type(72) {
  transition-delay: 0.08s;
}
.button:focus .button__text .added-svg rect:nth-of-type(73) {
  transition-delay: 0.07s;
}
.button:focus .button__text .added-svg rect:nth-of-type(74) {
  transition-delay: 0.06s;
}
.button:focus .button__text .added-svg rect:nth-of-type(75) {
  transition-delay: 0.05s;
}
.button:focus .button__text .added-svg rect:nth-of-type(76) {
  transition-delay: 0.04s;
}
.button:focus .button__text .added-svg rect:nth-of-type(77) {
  transition-delay: 0.03s;
}
.button:focus .button__text .added-svg rect:nth-of-type(78) {
  transition-delay: 0.02s;
}
.button:focus .button__text .added-svg rect:nth-of-type(79) {
  transition-delay: 0.01s;
}
.button:focus .button__text .added-svg rect:nth-of-type(80) {
  transition-delay: 0s;
}
.button:active .button__main {
  scale: 0.95 0.9;
  box-shadow:
    rgba(0, 0, 0, 0.621) 0px 2px 1px -1px,
    rgba(0, 0, 0, 0.225) 0px 0.1rem 0.25em -1px;
}
.button:active .button__text {
  scale: 0.95;
}

@keyframes glow {
  0%,
  100% {
    --mask: 0deg;
  }
  50% {
    filter: blur(0);
  }
  100% {
    --mask: 360deg;
  }
}
@keyframes waves {
  0%,
  30%,
  100% {
    scale: 1;
    fill: white;
  }
  20% {
    scale: 1.05;
    fill: rgb(255, 0, 132);
  }
} /*# sourceMappingURL=style.css.map */

</style>
<button class="button">
  <div class="button__glass"></div>
  <div class="button__main"></div>
  <div class="button__text">
    <svg
      class="add-to-cart-svg"
      width="70"
      height="15"
      viewBox="0 0 70 15"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g class="add-icon">
        <rect x="5" y="7" width="1" height="1" fill="white"></rect>
        <rect x="6" y="7" width="1" height="1" fill="white"></rect>
        <rect x="4" y="7" width="1" height="1" fill="white"></rect>
        <rect x="4" y="6" width="1" height="1" fill="white"></rect>
        <rect x="4" y="5" width="1" height="1" fill="white"></rect>
        <rect x="4" y="8" width="1" height="1" fill="white"></rect>
        <rect x="4" y="9" width="1" height="1" fill="white"></rect>
        <rect x="3" y="7" width="1" height="1" fill="white"></rect>
        <rect x="2" y="7" width="1" height="1" fill="white"></rect>
      </g>
      <g class="add-to-text">
        <rect x="12" y="4" width="1" height="1" fill="white"></rect>
        <rect x="11" y="5" width="1" height="1" fill="white"></rect>
        <rect x="13" y="5" width="1" height="1" fill="white"></rect>
        <rect x="14" y="6" width="1" height="1" fill="white"></rect>
        <rect x="10" y="6" width="1" height="1" fill="white"></rect>
        <rect x="10" y="7" width="1" height="1" fill="white"></rect>
        <rect x="14" y="7" width="1" height="1" fill="white"></rect>
        <rect x="10" y="8" width="1" height="1" fill="white"></rect>
        <rect x="14" y="8" width="1" height="1" fill="white"></rect>
        <rect x="13" y="8" width="1" height="1" fill="white"></rect>
        <rect x="12" y="8" width="1" height="1" fill="white"></rect>
        <rect x="11" y="8" width="1" height="1" fill="white"></rect>
        <rect x="10" y="9" width="1" height="1" fill="white"></rect>
        <rect x="10" y="10" width="1" height="1" fill="white"></rect>
        <rect x="14" y="9" width="1" height="1" fill="white"></rect>
        <rect x="14" y="10" width="1" height="1" fill="white"></rect>
        <rect x="16" y="9" width="1" height="1" fill="white"></rect>
        <rect x="22" y="9" width="1" height="1" fill="white"></rect>
        <rect x="16" y="8" width="1" height="1" fill="white"></rect>
        <rect x="22" y="8" width="1" height="1" fill="white"></rect>
        <rect x="16" y="7" width="1" height="1" fill="white"></rect>
        <rect x="22" y="7" width="1" height="1" fill="white"></rect>
        <rect x="17" y="6" width="1" height="1" fill="white"></rect>
        <rect x="23" y="6" width="1" height="1" fill="white"></rect>
        <rect x="17" y="10" width="1" height="1" fill="white"></rect>
        <rect x="23" y="10" width="1" height="1" fill="white"></rect>
        <rect x="18" y="6" width="1" height="1" fill="white"></rect>
        <rect x="24" y="6" width="1" height="1" fill="white"></rect>
        <rect x="19" y="6" width="1" height="1" fill="white"></rect>
        <rect x="25" y="6" width="1" height="1" fill="white"></rect>
        <rect x="20" y="9" width="1" height="1" fill="white"></rect>
        <rect x="26" y="9" width="1" height="1" fill="white"></rect>
        <rect x="20" y="8" width="1" height="1" fill="white"></rect>
        <rect x="26" y="8" width="1" height="1" fill="white"></rect>
        <rect x="20" y="7" width="1" height="1" fill="white"></rect>
        <rect x="26" y="7" width="1" height="1" fill="white"></rect>
        <rect x="20" y="6" width="1" height="1" fill="white"></rect>
        <rect x="26" y="6" width="1" height="1" fill="white"></rect>
        <rect x="20" y="5" width="1" height="1" fill="white"></rect>
        <rect x="26" y="5" width="1" height="1" fill="white"></rect>
        <rect x="20" y="4" width="1" height="1" fill="white"></rect>
        <rect x="26" y="4" width="1" height="1" fill="white"></rect>
        <rect x="31" y="4" width="1" height="1" fill="white"></rect>
        <rect x="31" y="7" width="1" height="1" fill="white"></rect>
        <rect x="31" y="5" width="1" height="1" fill="white"></rect>
        <rect x="31" y="8" width="1" height="1" fill="white"></rect>
        <rect x="31" y="6" width="1" height="1" fill="white"></rect>
        <rect x="31" y="9" width="1" height="1" fill="white"></rect>
        <rect x="32" y="10" width="1" height="1" fill="white"></rect>
        <rect x="33" y="10" width="1" height="1" fill="white"></rect>
        <rect x="34" y="9" width="1" height="1" fill="white"></rect>
        <rect x="32" y="6" width="1" height="1" fill="white"></rect>
        <rect x="33" y="6" width="1" height="1" fill="white"></rect>
        <rect x="37" y="6" width="1" height="1" fill="white"></rect>
        <rect x="37" y="10" width="1" height="1" fill="white"></rect>
        <rect x="38" y="6" width="1" height="1" fill="white"></rect>
        <rect x="38" y="10" width="1" height="1" fill="white"></rect>
        <rect x="39" y="6" width="1" height="1" fill="white"></rect>
        <rect x="40" y="7" width="1" height="1" fill="white"></rect>
        <rect x="36" y="7" width="1" height="1" fill="white"></rect>
        <rect x="40" y="8" width="1" height="1" fill="white"></rect>
        <rect x="36" y="8" width="1" height="1" fill="white"></rect>
        <rect x="40" y="9" width="1" height="1" fill="white"></rect>
        <rect x="36" y="9" width="1" height="1" fill="white"></rect>
        <rect x="39" y="10" width="1" height="1" fill="white"></rect>
        <rect x="30" y="6" width="1" height="1" fill="white"></rect>
        <rect x="18" y="10" width="1" height="1" fill="white"></rect>
        <rect x="24" y="10" width="1" height="1" fill="white"></rect>
        <rect x="19" y="10" width="1" height="1" fill="white"></rect>
        <rect x="25" y="10" width="1" height="1" fill="white"></rect>
      </g>
      <g id="cart-text" class="cart-text">
        <rect x="64" y="4" width="1" height="1" fill="white"></rect>
        <rect x="64" y="7" width="1" height="1" fill="white"></rect>
        <rect x="64" y="5" width="1" height="1" fill="white"></rect>
        <rect x="64" y="8" width="1" height="1" fill="white"></rect>
        <rect x="64" y="6" width="1" height="1" fill="white"></rect>
        <rect x="64" y="9" width="1" height="1" fill="white"></rect>
        <rect x="65" y="10" width="1" height="1" fill="white"></rect>
        <rect x="66" y="10" width="1" height="1" fill="white"></rect>
        <rect x="67" y="9" width="1" height="1" fill="white"></rect>
        <rect x="65" y="6" width="1" height="1" fill="white"></rect>
        <rect x="66" y="6" width="1" height="1" fill="white"></rect>
        <rect x="51" y="6" width="1" height="1" fill="white"></rect>
        <rect x="45" y="6" width="1" height="1" fill="white"></rect>
        <rect x="51" y="10" width="1" height="1" fill="white"></rect>
        <rect x="45" y="10" width="1" height="1" fill="white"></rect>
        <rect x="52" y="6" width="1" height="1" fill="white"></rect>
        <rect x="46" y="6" width="1" height="1" fill="white"></rect>
        <rect x="52" y="10" width="1" height="1" fill="white"></rect>
        <rect x="46" y="10" width="1" height="1" fill="white"></rect>
        <rect x="53" y="6" width="1" height="1" fill="white"></rect>
        <rect x="47" y="6" width="1" height="1" fill="white"></rect>
        <rect x="48" y="7" width="1" height="1" fill="white"></rect>
        <rect x="54" y="7" width="1" height="1" fill="white"></rect>
        <rect x="50" y="7" width="1" height="1" fill="white"></rect>
        <rect x="44" y="7" width="1" height="1" fill="white"></rect>
        <rect x="54" y="8" width="1" height="1" fill="white"></rect>
        <rect x="50" y="8" width="1" height="1" fill="white"></rect>
        <rect x="44" y="8" width="1" height="1" fill="white"></rect>
        <rect x="54" y="9" width="1" height="1" fill="white"></rect>
        <rect x="55" y="10" width="1" height="1" fill="white"></rect>
        <rect x="57" y="10" width="1" height="1" fill="white"></rect>
        <rect x="57" y="9" width="1" height="1" fill="white"></rect>
        <rect x="57" y="8" width="1" height="1" fill="white"></rect>
        <rect x="57" y="7" width="1" height="1" fill="white"></rect>
        <rect x="58" y="6" width="1" height="1" fill="white"></rect>
        <rect x="59" y="6" width="1" height="1" fill="white"></rect>
        <rect x="60" y="6" width="1" height="1" fill="white"></rect>
        <rect x="61" y="7" width="1" height="1" fill="white"></rect>
        <rect x="50" y="9" width="1" height="1" fill="white"></rect>
        <rect x="44" y="9" width="1" height="1" fill="white"></rect>
        <rect x="53" y="10" width="1" height="1" fill="white"></rect>
        <rect x="47" y="10" width="1" height="1" fill="white"></rect>
        <rect x="48" y="9" width="1" height="1" fill="white"></rect>
        <rect x="63" y="6" width="1" height="1" fill="white"></rect>
      </g>
    </svg>
    <svg
      class="added-svg"
      width="70"
      height="15"
      viewBox="0 0 70 15"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g id="tick-icon">
        <rect x="17" y="10" width="1" height="1" fill="white"></rect>
        <rect x="18" y="9" width="1" height="1" fill="white"></rect>
        <rect x="19" y="8" width="1" height="1" fill="white"></rect>
        <rect x="20" y="7" width="1" height="1" fill="white"></rect>
        <rect x="21" y="6" width="1" height="1" fill="white"></rect>
        <rect x="22" y="5" width="1" height="1" fill="white"></rect>
        <rect x="23" y="4" width="1" height="1" fill="white"></rect>
        <rect x="16" y="9" width="1" height="1" fill="white"></rect>
        <rect x="15" y="8" width="1" height="1" fill="white"></rect>
      </g>
      <g id="added-text">
        <rect x="29" y="4" width="1" height="1" fill="white"></rect>
        <rect x="28" y="5" width="1" height="1" fill="white"></rect>
        <rect x="30" y="5" width="1" height="1" fill="white"></rect>
        <rect x="31" y="6" width="1" height="1" fill="white"></rect>
        <rect x="27" y="6" width="1" height="1" fill="white"></rect>
        <rect x="27" y="7" width="1" height="1" fill="white"></rect>
        <rect x="31" y="7" width="1" height="1" fill="white"></rect>
        <rect x="27" y="8" width="1" height="1" fill="white"></rect>
        <rect x="31" y="8" width="1" height="1" fill="white"></rect>
        <rect x="30" y="8" width="1" height="1" fill="white"></rect>
        <rect x="29" y="8" width="1" height="1" fill="white"></rect>
        <rect x="28" y="8" width="1" height="1" fill="white"></rect>
        <rect x="27" y="9" width="1" height="1" fill="white"></rect>
        <rect x="27" y="10" width="1" height="1" fill="white"></rect>
        <rect x="31" y="9" width="1" height="1" fill="white"></rect>
        <rect x="31" y="10" width="1" height="1" fill="white"></rect>
        <rect x="33" y="9" width="1" height="1" fill="white"></rect>
        <rect x="39" y="9" width="1" height="1" fill="white"></rect>
        <rect x="51" y="9" width="1" height="1" fill="white"></rect>
        <rect x="33" y="8" width="1" height="1" fill="white"></rect>
        <rect x="39" y="8" width="1" height="1" fill="white"></rect>
        <rect x="51" y="8" width="1" height="1" fill="white"></rect>
        <rect x="33" y="7" width="1" height="1" fill="white"></rect>
        <rect x="39" y="7" width="1" height="1" fill="white"></rect>
        <rect x="51" y="7" width="1" height="1" fill="white"></rect>
        <rect x="34" y="6" width="1" height="1" fill="white"></rect>
        <rect x="40" y="6" width="1" height="1" fill="white"></rect>
        <rect x="52" y="6" width="1" height="1" fill="white"></rect>
        <rect x="34" y="10" width="1" height="1" fill="white"></rect>
        <rect x="40" y="10" width="1" height="1" fill="white"></rect>
        <rect x="52" y="10" width="1" height="1" fill="white"></rect>
        <rect x="35" y="6" width="1" height="1" fill="white"></rect>
        <rect x="41" y="6" width="1" height="1" fill="white"></rect>
        <rect x="53" y="6" width="1" height="1" fill="white"></rect>
        <rect x="36" y="6" width="1" height="1" fill="white"></rect>
        <rect x="42" y="6" width="1" height="1" fill="white"></rect>
        <rect x="54" y="6" width="1" height="1" fill="white"></rect>
        <rect x="37" y="9" width="1" height="1" fill="white"></rect>
        <rect x="43" y="9" width="1" height="1" fill="white"></rect>
        <rect x="55" y="9" width="1" height="1" fill="white"></rect>
        <rect x="37" y="8" width="1" height="1" fill="white"></rect>
        <rect x="43" y="8" width="1" height="1" fill="white"></rect>
        <rect x="55" y="8" width="1" height="1" fill="white"></rect>
        <rect x="37" y="7" width="1" height="1" fill="white"></rect>
        <rect x="43" y="7" width="1" height="1" fill="white"></rect>
        <rect x="55" y="7" width="1" height="1" fill="white"></rect>
        <rect x="37" y="6" width="1" height="1" fill="white"></rect>
        <rect x="43" y="6" width="1" height="1" fill="white"></rect>
        <rect x="55" y="6" width="1" height="1" fill="white"></rect>
        <rect x="37" y="5" width="1" height="1" fill="white"></rect>
        <rect x="43" y="5" width="1" height="1" fill="white"></rect>
        <rect x="55" y="5" width="1" height="1" fill="white"></rect>
        <rect x="37" y="4" width="1" height="1" fill="white"></rect>
        <rect x="43" y="4" width="1" height="1" fill="white"></rect>
        <rect x="55" y="4" width="1" height="1" fill="white"></rect>
        <rect x="45" y="7" width="1" height="1" fill="white"></rect>
        <rect x="45" y="8" width="1" height="1" fill="white"></rect>
        <rect x="45" y="9" width="1" height="1" fill="white"></rect>
        <rect x="46" y="10" width="1" height="1" fill="white"></rect>
        <rect x="47" y="10" width="1" height="1" fill="white"></rect>
        <rect x="48" y="10" width="1" height="1" fill="white"></rect>
        <rect x="46" y="6" width="1" height="1" fill="white"></rect>
        <rect x="47" y="6" width="1" height="1" fill="white"></rect>
        <rect x="48" y="6" width="1" height="1" fill="white"></rect>
        <rect x="49" y="7" width="1" height="1" fill="white"></rect>
        <rect x="48" y="8" width="1" height="1" fill="white"></rect>
        <rect x="47" y="8" width="1" height="1" fill="white"></rect>
        <rect x="46" y="8" width="1" height="1" fill="white"></rect>
        <rect x="35" y="10" width="1" height="1" fill="white"></rect>
        <rect x="41" y="10" width="1" height="1" fill="white"></rect>
        <rect x="53" y="10" width="1" height="1" fill="white"></rect>
        <rect x="36" y="10" width="1" height="1" fill="white"></rect>
        <rect x="42" y="10" width="1" height="1" fill="white"></rect>
        <rect x="54" y="10" width="1" height="1" fill="white"></rect>
      </g>
    </svg>
  </div>
</button>
