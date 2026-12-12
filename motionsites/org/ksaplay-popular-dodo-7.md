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
Component by KSAplay: https://uiverse.io/KSAplay/popular-dodo-7
*/

.card {
  width: 290px;
  height: 350px;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 1) 0%,
    rgba(218, 216, 240, 1) 100%
  );
  border-radius: 25px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  filter: drop-shadow(0px 0px 30px #ff00bf03)
    drop-shadow(0px 0px 40px #ff00bf09) drop-shadow(0px 0px 50px #ff00bf09)
    drop-shadow(0px -50px 60px #ff00bf09);
  box-shadow:
    0px 20px 40px -40px rgb(41, 39, 39),
    inset 0px 0px 2px 0px white;
}

.main-circle {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 165px;
  height: 165px;
  margin: auto;
  border-radius: 50%;
  background-color: #d7d1eb;
  box-shadow:
    inset 0px 0px 30px 0px white,
    10px 10px 25px -15px rgba(29, 67, 117, 0.466);
  border: 1px #dadae2 solid;
  filter: drop-shadow(0px 15px 40px #9fa9d4);
}

.main-circle:active .line-container {
  animation: turn 6s infinite linear;
}

.light-1,
.light-2 {
  position: absolute;
  width: 163px;
  height: 163px;
  margin: auto;
  border-radius: 50%;
  background-color: transparent;
  z-index: 1;
}

.light-1 {
  box-shadow: inset 4px 4px 20px 2px #b1a0cf;
}

.light-2 {
  box-shadow: inset -4px -4px 15px 2px rgba(255, 255, 255, 0.5);
}

.inner-circle {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50%;
  height: 50%;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(149, 120, 202, 1) 0%,
    rgba(207, 183, 255, 1) 97%,
    rgba(255, 255, 255, 1) 100%
  );
  box-shadow:
    inset 0px 0px 10px 3px white,
    inset 0px 0px 20px 0px rgb(193, 218, 250);
  cursor: pointer;
  filter: drop-shadow(0px 0px 5px white) drop-shadow(0px 0px 10px white)
    drop-shadow(0px 0px 15px white);
  z-index: 5;
  transition: 200ms ease;
}

.inner-circle:hover {
  box-shadow: inset 0px 0px 10px 3px white;
}

.inner-circle:active {
  box-shadow: inset 0px 0px 10px 0px rgba(122, 122, 122, 0.5);
}

.inner-circle:hover .mic {
  opacity: 1;
}

.inner-light-blue,
.inner-light-yellow {
  position: absolute;
  width: 50%;
  height: 50%;
  border-radius: 50%;
  background: rgba(255, 255, 255, 1);
  z-index: 1;
  animation: turn 1s infinite linear;
}

.inner-light-blue {
  filter: drop-shadow(0px 4px 4px rgb(0, 180, 255));
}

.inner-light-yellow {
  filter: drop-shadow(0px -1px 4px rgb(255, 0, 0));
}

.text-container {
  justify-self: end;
  --margin: 40px;
  margin-bottom: calc(var(--margin) / 2);
  width: calc(100% - var(--margin));
  border-radius: 14px;
  color: #656772;
  font-size: 8pt;
  padding: 13px 14px;
  text-align: justify;
  background-color: #e9e9f5;
  box-shadow: inset 0px 0px 2px 0px white;
  user-select: none;
  transition: 100ms;
}

.text-container:hover {
  transform: translateY(-8px);
  box-shadow:
    0px 10px 10px 0px rgba(0, 0, 0, 0.1),
    inset 0px 0px 2px 0px white;
}

.text-container strong {
  color: #232c35;
}

.mic {
  transition: 200ms;
  opacity: 0.7;
}

.line-container {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60%;
  height: 60%;
  border-radius: 50%;
  background: transparent;
  opacity: 0.7;
  z-index: 3;
}

.line-container div {
  position: absolute;
  width: 1px;
  height: 74px;
  top: -25%;
  background-color: white;
  transform-origin: 50% 100%;
  animation-name: beat;
  animation-duration: 0.9s;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  animation-fill-mode: both;
}

.line-container div:nth-child(1) {
  transform: rotate(3deg) scale(0.9);
  animation-delay: 0s;
}

.line-container div:nth-child(2) {
  transform: rotate(6deg) scale(0.9);
  animation-delay: 0.3s;
}

.line-container div:nth-child(3) {
  transform: rotate(9deg) scale(0.8);
  animation-delay: 0.2s;
}

.line-container div:nth-child(4) {
  transform: rotate(12deg) scale(0.9);
  animation-delay: 0.1s;
}

.line-container div:nth-child(5) {
  transform: rotate(15deg) scale(0.8);
  animation-delay: 0.5s;
}

.line-container div:nth-child(6) {
  transform: rotate(18deg) scale(1);
  animation-delay: 0.4s;
}

.line-container div:nth-child(7) {
  transform: rotate(21deg) scale(0.9);
  animation-delay: 0.6s;
}

.line-container div:nth-child(8) {
  transform: rotate(24deg) scale(0.8);
  animation-delay: 0.2s;
}

.line-container div:nth-child(9) {
  transform: rotate(27deg) scale(0.9);
  animation-delay: 0.3s;
}

.line-container div:nth-child(10) {
  transform: rotate(30deg) scale(0.9);
  animation-delay: 0s;
}

.line-container div:nth-child(11) {
  transform: rotate(33deg) scale(0.8);
  animation-delay: 0.7s;
}

.line-container div:nth-child(12) {
  transform: rotate(36deg) scale(0.9);
  animation-delay: 0.8s;
}

.line-container div:nth-child(13) {
  transform: rotate(39deg) scale(1);
  animation-delay: 0.4s;
}

.line-container div:nth-child(14) {
  transform: rotate(42deg) scale(0.8);
  animation-delay: 0.5s;
}

.line-container div:nth-child(15) {
  transform: rotate(45deg) scale(0.9);
  animation-delay: 0.1s;
}

.line-container div:nth-child(16) {
  transform: rotate(48deg) scale(0.8);
  animation-delay: 0.6s;
}

.line-container div:nth-child(17) {
  transform: rotate(51deg) scale(1);
  animation-delay: 0.9s;
}

.line-container div:nth-child(18) {
  transform: rotate(54deg) scale(0.9);
  animation-delay: 0.2s;
}

.line-container div:nth-child(19) {
  transform: rotate(57deg) scale(0.8);
  animation-delay: 0.3s;
}

.line-container div:nth-child(20) {
  transform: rotate(60deg) scale(0.9);
  animation-delay: 0.1s;
}

.line-container div:nth-child(21) {
  transform: rotate(63deg) scale(0.9);
  animation-delay: 0.4s;
}

.line-container div:nth-child(22) {
  transform: rotate(66deg) scale(0.8);
  animation-delay: 0.5s;
}

.line-container div:nth-child(23) {
  transform: rotate(69deg) scale(0.8);
  animation-delay: 0.6s;
}

.line-container div:nth-child(24) {
  transform: rotate(72deg) scale(0.9);
  animation-delay: 0.7s;
}

.line-container div:nth-child(25) {
  transform: rotate(75deg) scale(0.8);
  animation-delay: 0.3s;
}

.line-container div:nth-child(26) {
  transform: rotate(78deg) scale(1);
  animation-delay: 0s;
}

.line-container div:nth-child(27) {
  transform: rotate(81deg) scale(0.9);
  animation-delay: 0.2s;
}

.line-container div:nth-child(28) {
  transform: rotate(84deg) scale(0.8);
  animation-delay: 0.4s;
}

.line-container div:nth-child(29) {
  transform: rotate(87deg) scale(0.9);
  animation-delay: 0.5s;
}

.line-container div:nth-child(30) {
  transform: rotate(90deg) scale(0.9);
  animation-delay: 0.1s;
}

.line-container div:nth-child(31) {
  transform: rotate(93deg) scale(0.8);
  animation-delay: 0.3s;
}

.line-container div:nth-child(32) {
  transform: rotate(96deg) scale(1);
  animation-delay: 0.6s;
}

.line-container div:nth-child(33) {
  transform: rotate(99deg) scale(0.9);
  animation-delay: 0.7s;
}

.line-container div:nth-child(34) {
  transform: rotate(102deg) scale(0.8);
  animation-delay: 0.4s;
}

.line-container div:nth-child(35) {
  transform: rotate(105deg) scale(0.8);
  animation-delay: 0.5s;
}

.line-container div:nth-child(36) {
  transform: rotate(108deg) scale(0.9);
  animation-delay: 0.2s;
}

.line-container div:nth-child(37) {
  transform: rotate(111deg) scale(0.8);
  animation-delay: 0.6s;
}

.line-container div:nth-child(38) {
  transform: rotate(114deg) scale(0.9);
  animation-delay: 0.1s;
}

.line-container div:nth-child(39) {
  transform: rotate(117deg) scale(0.9);
  animation-delay: 0.3s;
}

.line-container div:nth-child(40) {
  transform: rotate(120deg) scale(0.8);
  animation-delay: 0.4s;
}

.line-container div:nth-child(41) {
  transform: rotate(123deg) scale(0.8);
  animation-delay: 0.2s;
}

.line-container div:nth-child(42) {
  transform: rotate(126deg) scale(0.9);
  animation-delay: 0.5s;
}

.line-container div:nth-child(43) {
  transform: rotate(129deg) scale(0.8);
  animation-delay: 0.6s;
}

.line-container div:nth-child(44) {
  transform: rotate(132deg) scale(1);
  animation-delay: 0.1s;
}

.line-container div:nth-child(45) {
  transform: rotate(135deg) scale(0.9);
  animation-delay: 0.4s;
}

.line-container div:nth-child(46) {
  transform: rotate(138deg) scale(0.8);
  animation-delay: 0.2s;
}

.line-container div:nth-child(47) {
  transform: rotate(141deg) scale(0.9);
  animation-delay: 0.5s;
}

.line-container div:nth-child(48) {
  transform: rotate(144deg) scale(0.9);
  animation-delay: 0.6s;
}

.line-container div:nth-child(49) {
  transform: rotate(147deg) scale(0.8);
  animation-delay: 0.3s;
}

.line-container div:nth-child(50) {
  transform: rotate(150deg) scale(0.9);
  animation-delay: 0s;
}

.line-container div:nth-child(51) {
  transform: rotate(153deg) scale(0.8);
  animation-delay: 0.1s;
}

.line-container div:nth-child(52) {
  transform: rotate(156deg) scale(1);
  animation-delay: 0.3s;
}

.line-container div:nth-child(53) {
  transform: rotate(159deg) scale(0.9);
  animation-delay: 0.5s;
}

.line-container div:nth-child(54) {
  transform: rotate(162deg) scale(0.8);
  animation-delay: 0.4s;
}

.line-container div:nth-child(55) {
  transform: rotate(165deg) scale(0.9);
  animation-delay: 0.2s;
}

.line-container div:nth-child(56) {
  transform: rotate(168deg) scale(0.9);
  animation-delay: 0.3s;
}

.line-container div:nth-child(57) {
  transform: rotate(171deg) scale(0.8);
  animation-delay: 0.1s;
}

.line-container div:nth-child(58) {
  transform: rotate(174deg) scale(1);
  animation-delay: 0.6s;
}

.line-container div:nth-child(59) {
  transform: rotate(177deg) scale(0.9);
  animation-delay: 0.7s;
}

.line-container div:nth-child(60) {
  transform: rotate(180deg) scale(0.8);
  animation-delay: 0.5s;
}

.line-container div:nth-child(61) {
  transform: rotate(183deg) scale(0.8);
  animation-delay: 0.3s;
}

.line-container div:nth-child(62) {
  transform: rotate(186deg) scale(0.9);
  animation-delay: 0.4s;
}

.line-container div:nth-child(63) {
  transform: rotate(189deg) scale(0.8);
  animation-delay: 0.2s;
}

.line-container div:nth-child(64) {
  transform: rotate(192deg) scale(0.9);
  animation-delay: 0.1s;
}

.line-container div:nth-child(65) {
  transform: rotate(195deg) scale(0.9);
  animation-delay: 0.5s;
}

.line-container div:nth-child(66) {
  transform: rotate(198deg) scale(0.8);
  animation-delay: 0.6s;
}

.line-container div:nth-child(67) {
  transform: rotate(201deg) scale(1);
  animation-delay: 0.2s;
}

.line-container div:nth-child(68) {
  transform: rotate(204deg) scale(0.9);
  animation-delay: 0.3s;
}

.line-container div:nth-child(69) {
  transform: rotate(207deg) scale(0.9);
  animation-delay: 0.4s;
}

.line-container div:nth-child(70) {
  transform: rotate(210deg) scale(0.8);
  animation-delay: 0.1s;
}

.line-container div:nth-child(71) {
  transform: rotate(213deg) scale(0.8);
  animation-delay: 0.2s;
}

.line-container div:nth-child(72) {
  transform: rotate(216deg) scale(0.9);
  animation-delay: 0.3s;
}

.line-container div:nth-child(73) {
  transform: rotate(219deg) scale(0.8);
  animation-delay: 0.5s;
}

.line-container div:nth-child(74) {
  transform: rotate(222deg) scale(0.9);
  animation-delay: 0.4s;
}

.line-container div:nth-child(75) {
  transform: rotate(225deg) scale(0.9);
  animation-delay: 0.1s;
}

.line-container div:nth-child(76) {
  transform: rotate(228deg) scale(0.8);
  animation-delay: 0.6s;
}

.line-container div:nth-child(77) {
  transform: rotate(231deg) scale(1);
  animation-delay: 0.2s;
}

.line-container div:nth-child(78) {
  transform: rotate(234deg) scale(0.9);
  animation-delay: 0.3s;
}

.line-container div:nth-child(79) {
  transform: rotate(237deg) scale(0.9);
  animation-delay: 0.4s;
}

.line-container div:nth-child(80) {
  transform: rotate(240deg) scale(0.8);
  animation-delay: 0.1s;
}

.line-container div:nth-child(81) {
  transform: rotate(243deg) scale(0.8);
  animation-delay: 0.5s;
}

.line-container div:nth-child(82) {
  transform: rotate(246deg) scale(0.9);
  animation-delay: 0.4s;
}

.line-container div:nth-child(83) {
  transform: rotate(249deg) scale(0.8);
  animation-delay: 0.6s;
}

.line-container div:nth-child(84) {
  transform: rotate(252deg) scale(1);
  animation-delay: 0.3s;
}

.line-container div:nth-child(85) {
  transform: rotate(255deg) scale(0.9);
  animation-delay: 0.5s;
}

.line-container div:nth-child(86) {
  transform: rotate(258deg) scale(0.8);
  animation-delay: 0.2s;
}

.line-container div:nth-child(87) {
  transform: rotate(261deg) scale(0.9);
  animation-delay: 0.1s;
}

.line-container div:nth-child(88) {
  transform: rotate(264deg) scale(0.9);
  animation-delay: 0.6s;
}

.line-container div:nth-child(89) {
  transform: rotate(267deg) scale(0.8);
  animation-delay: 0.4s;
}

.line-container div:nth-child(90) {
  transform: rotate(270deg) scale(0.8);
  animation-delay: 0.2s;
}

.line-container div:nth-child(91) {
  transform: rotate(273deg) scale(0.9);
  animation-delay: 0.5s;
}

.line-container div:nth-child(92) {
  transform: rotate(276deg) scale(0.9);
  animation-delay: 0.1s;
}

.line-container div:nth-child(93) {
  transform: rotate(279deg) scale(0.8);
  animation-delay: 0.3s;
}

.line-container div:nth-child(94) {
  transform: rotate(282deg) scale(0.8);
  animation-delay: 0.2s;
}

.line-container div:nth-child(95) {
  transform: rotate(285deg) scale(0.9);
  animation-delay: 0.4s;
}

.line-container div:nth-child(96) {
  transform: rotate(288deg) scale(0.8);
  animation-delay: 0.5s;
}

.line-container div:nth-child(97) {
  transform: rotate(291deg) scale(1);
  animation-delay: 0.3s;
}

.line-container div:nth-child(98) {
  transform: rotate(294deg) scale(0.9);
  animation-delay: 0.1s;
}

.line-container div:nth-child(99) {
  transform: rotate(297deg) scale(0.9);
  animation-delay: 0.6s;
}

.line-container div:nth-child(100) {
  transform: rotate(300deg) scale(0.8);
  animation-delay: 0.2s;
}

.line-container div:nth-child(101) {
  transform: rotate(303deg) scale(0.8);
  animation-delay: 0.5s;
}

.line-container div:nth-child(102) {
  transform: rotate(306deg) scale(0.9);
  animation-delay: 0.1s;
}

.line-container div:nth-child(103) {
  transform: rotate(309deg) scale(0.9);
  animation-delay: 0.4s;
}

.line-container div:nth-child(104) {
  transform: rotate(312deg) scale(0.8);
  animation-delay: 0.2s;
}

.line-container div:nth-child(105) {
  transform: rotate(315deg) scale(1);
  animation-delay: 0.6s;
}

.line-container div:nth-child(106) {
  transform: rotate(318deg) scale(0.9);
  animation-delay: 0.3s;
}

.line-container div:nth-child(107) {
  transform: rotate(321deg) scale(0.8);
  animation-delay: 0.5s;
}

.line-container div:nth-child(108) {
  transform: rotate(324deg) scale(1);
  animation-delay: 0.4s;
}

.line-container div:nth-child(109) {
  transform: rotate(327deg) scale(0.9);
  animation-delay: 0.2s;
}

.line-container div:nth-child(110) {
  transform: rotate(330deg) scale(0.8);
  animation-delay: 0.1s;
}

.line-container div:nth-child(111) {
  transform: rotate(333deg) scale(0.9);
  animation-delay: 0.6s;
}

.line-container div:nth-child(112) {
  transform: rotate(336deg) scale(0.9);
  animation-delay: 0.3s;
}

.line-container div:nth-child(113) {
  transform: rotate(339deg) scale(0.8);
  animation-delay: 0.5s;
}

.line-container div:nth-child(114) {
  transform: rotate(342deg) scale(0.8);
  animation-delay: 0.4s;
}

.line-container div:nth-child(115) {
  transform: rotate(345deg) scale(0.9);
  animation-delay: 0.2s;
}

.line-container div:nth-child(116) {
  transform: rotate(348deg) scale(1);
  animation-delay: 0.1s;
}

.line-container div:nth-child(117) {
  transform: rotate(351deg) scale(0.9);
  animation-delay: 0.6s;
}

.line-container div:nth-child(118) {
  transform: rotate(354deg) scale(0.9);
  animation-delay: 0.3s;
}

.line-container div:nth-child(119) {
  transform: rotate(357deg) scale(0.8);
  animation-delay: 0.5s;
}

@keyframes beat {
  0%,
  100% {
    scale: 1;
  }
  50% {
    scale: 0.7;
  }
}

@keyframes turn {
  0% {
    rotate: 0deg;
  }
  100% {
    rotate: 360deg;
  }
}

</style>
<div class="card">
  <div class="main-circle">
    <div class="light-1"></div>
    <div class="light-2"></div>
    <div class="line-container">
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
      <div></div>
    </div>
    <div class="inner-light-blue"></div>
    <div class="inner-light-yellow"></div>
    <div class="inner-circle">
      <svg
        class="mic"
        width="43%"
        height="43%"
        viewBox="0 0 35 47"
        version="1.1"
        xmlns="http://www.w3.org/2000/svg"
        xmlns:xlink="http://www.w3.org/1999/xlink"
        xml:space="preserve"
        style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:2;"
      >
        <g transform="matrix(1,0,0,1,-1365.6,-367.047)">
          <g transform="matrix(1,0,0,1,-0.539666,0)">
            <g transform="matrix(1,0,0,1,133.346,0)">
              <g opacity="0.75">
                <g transform="matrix(1.02265,0,0,1,-27.7663,7.38964e-13)">
                  <path
                    d="M1256.84,374.608C1256.84,370.435 1253.52,367.047 1249.44,367.047C1245.36,367.047 1242.05,370.435 1242.05,374.608L1242.05,389.476C1242.05,393.649 1245.36,397.036 1249.44,397.036C1253.52,397.036 1256.84,393.649 1256.84,389.476L1256.84,374.608Z"
                    style="fill:url(#_Linear1);"
                  ></path>
                </g>
                <g transform="matrix(1,0,0,1,0.539666,0)">
                  <path
                    d="M1246.54,406.488L1246.54,411.008C1246.54,412.613 1247.84,413.917 1249.44,413.917C1251.05,413.917 1252.35,412.613 1252.35,411.008L1252.35,406.505C1264.37,404.76 1266.74,392.163 1266.74,392.163C1267,390.761 1266.08,389.41 1264.67,389.149C1263.27,388.887 1261.92,389.814 1261.66,391.216C1261.66,391.216 1259.76,401.536 1249.5,401.536C1239.25,401.536 1237.38,391.224 1237.38,391.224C1237.12,389.82 1235.78,388.89 1234.37,389.147C1232.97,389.404 1232.04,390.753 1232.3,392.156C1232.3,392.156 1234.61,404.678 1246.54,406.488Z"
                    style="fill:url(#_Linear2);"
                  ></path>
                </g>
              </g>
            </g>
          </g>
        </g>
        <defs>
          <linearGradient
            id="_Linear1"
            x1="0"
            y1="0"
            x2="1"
            y2="0"
            gradientUnits="userSpaceOnUse"
            gradientTransform="matrix(2.80636e-15,46.8696,-45.8313,2.86994e-15,1249.52,367.047)"
          >
            <stop offset="0" style="stop-color:white;stop-opacity:1"></stop>
            <stop offset="1" style="stop-color:white;stop-opacity:0.4"></stop>
          </linearGradient>
          <linearGradient
            id="_Linear2"
            x1="0"
            y1="0"
            x2="1"
            y2="0"
            gradientUnits="userSpaceOnUse"
            gradientTransform="matrix(2.86994e-15,46.8696,-46.8696,2.86994e-15,1249.52,367.047)"
          >
            <stop offset="0" style="stop-color:white;stop-opacity:1"></stop>
            <stop offset="1" style="stop-color:white;stop-opacity:0.4"></stop>
          </linearGradient>
        </defs>
      </svg>
    </div>
  </div>
  <div class="text-container">
    <p>
      <strong>Advanced voice-activated AI.</strong> Control your world
      hands-free instant voice commands.
    </p>
  </div>
</div>
