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
Component by chase2k25: https://uiverse.io/chase2k25/nasty-zebra-77
*/

.container {
  background: rgb(236, 234, 243);
  background: radial-gradient(
    circle,
    rgba(236, 234, 243, 1) 0%,
    rgba(236, 234, 243, 1) 46%,
    rgba(230, 218, 228, 1) 80%,
    rgba(224, 220, 243, 1) 100%
  );
  border-radius: 24px;
  padding: 12% 26%;
}

.card {
  height: 380px;
  width: 320px;
  border-radius: 20px;
  background: rgb(252, 254, 255);
  background: linear-gradient(
    171deg,
    rgba(252, 254, 255, 1) 0%,
    rgba(207, 214, 235, 1) 33%,
    rgba(207, 214, 235, 1) 69%,
    rgba(229, 238, 247, 1) 100%,
    rgba(217, 222, 240, 1) 100%
  );
  box-shadow:
    15px 15px 15px rgba(180, 199, 255, 0.138),
    -15px -15px 15px rgba(255, 212, 180, 0.161);
  border: 1px solid rgba(255, 255, 255, 0.03);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
}

.card:hover {
  border: 1px solid rgba(255, 255, 255, 0);
}

.textContainer {
  margin-bottom: 15px;
  background-color: #eaeaf6;
  border-radius: 10px;
  font-size: 10px;
  box-shadow:
    1px 1px 2px rgba(53, 53, 53, 0.102),
    -1px -1px 2px rgba(255, 255, 255, 0.185);
  width: 90%;
}

.card:hover .textContainer {
  box-shadow:
    5px 5px 20px rgba(53, 53, 53, 0.102),
    -5px -5px 20px rgba(255, 255, 255, 0.185);
}

.textContainer strong {
  color: rgb(78, 78, 78);
}

.textContainer p {
  margin: 10px;
  color: rgb(131, 131, 131);
}

.circle {
  border-radius: 100%;
  padding: 35px;
  margin-top: 80px;
  background: rgb(216, 206, 233);
  background: linear-gradient(
    59deg,
    rgba(216, 206, 233, 1) 0%,
    rgba(207, 215, 231, 1) 100%
  );
  box-shadow:
    10px 10px 20px rgba(111, 87, 167, 0.25),
    -10px -10px 20px rgba(170, 187, 255, 0.267);
  border: 1px solid rgba(245, 230, 255, 0.372);
}
.card:hover .circle {
  box-shadow:
    5px 5px 15px rgba(111, 87, 167, 0.25),
    -5px -5px 15px rgba(170, 187, 255, 0.267);
}

.innerCircle {
  height: 100px;
  width: 100px;
  border-radius: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: rgb(166, 177, 233);
  background: linear-gradient(
    225deg,
    rgba(166, 177, 233, 1) 0%,
    rgba(209, 183, 218, 1) 63%,
    rgba(153, 120, 199, 1) 100%
  );
  box-shadow:
    12px 12px 20px rgb(255, 255, 255),
    -12px -12px 20px rgb(255, 255, 255);
  position: relative;
  transition: box-shadow 0.4s ease;
}
.innerCircle svg {
  fill: #ffffff64;
  transition:
    fill 0.5s ease-in-out,
    transform 0.5s ease-in-out,
    opacity 0.5s ease-in-out;
}

.card:hover .innerCircle svg {
  fill: #ffffff;
  transform: scale(1.2) rotate(20deg);
  opacity: 0.8;
  transition: all 0.5s ease-in-out;
}

@keyframes svgHoverEffect {
  0% {
    transform: scale(0.95) rotate(0deg);
  }
  25% {
    transform: scale(1.2) rotate(20deg);
  }
  50% {
    transform: scale(1.2) rotate(-20deg);
  }
  75% {
    transform: scale(1.2) rotate(-15deg);
  }
  100% {
    transform: scale(1.3) rotate(0deg);
  }
}

.card:hover .innerCircle svg {
  animation: svgHoverEffect 0.5s ease-in-out forwards;
}

.card:hover .innerCircle {
  box-shadow:
    5px 5px 20px rgba(255, 255, 255, 0.8),
    -5px -5px 20px rgb(255, 255, 255);
}

.line {
  position: absolute;
  width: 1px;
}

/* Alternate heights for the lines */
.line:nth-of-type(odd) {
  height: 25px;
  top: -25px;
  transform-origin: 40% 75px;
  background-color: rgb(255, 255, 255);
}

.card:hover .line:nth-of-type(odd) {
  animation: pulse 2s infinite ease-in-out;
}

.line:nth-of-type(even) {
  height: 20px;
  top: -20px;
  transform-origin: 55% 70px;
  background-color: rgb(255, 255, 255);
}
.card:hover .line:nth-of-type(even) {
  animation: pulsee 2s infinite ease-in-out;
}

/* Position the lines around the circle */
.line:nth-of-type(1) {
  transform: rotate(0deg);
}
.line:nth-of-type(2) {
  transform: rotate(5deg);
}
.line:nth-of-type(3) {
  transform: rotate(10deg);
}
.line:nth-of-type(4) {
  transform: rotate(15deg);
}
.line:nth-of-type(5) {
  transform: rotate(20deg);
}
.line:nth-of-type(6) {
  transform: rotate(25deg);
}
.line:nth-of-type(7) {
  transform: rotate(30deg);
}
.line:nth-of-type(8) {
  transform: rotate(35deg);
}
.line:nth-of-type(9) {
  transform: rotate(40deg);
}
.line:nth-of-type(10) {
  transform: rotate(45deg);
}
.line:nth-of-type(11) {
  transform: rotate(50deg);
}
.line:nth-of-type(12) {
  transform: rotate(55deg);
}
.line:nth-of-type(13) {
  transform: rotate(60deg);
}
.line:nth-of-type(14) {
  transform: rotate(65deg);
}
.line:nth-of-type(15) {
  transform: rotate(70deg);
}
.line:nth-of-type(16) {
  transform: rotate(75deg);
}
.line:nth-of-type(17) {
  transform: rotate(80deg);
}
.line:nth-of-type(18) {
  transform: rotate(85deg);
}
.line:nth-of-type(19) {
  transform: rotate(90deg);
}
.line:nth-of-type(20) {
  transform: rotate(95deg);
}
.line:nth-of-type(21) {
  transform: rotate(100deg);
}
.line:nth-of-type(22) {
  transform: rotate(105deg);
}
.line:nth-of-type(23) {
  transform: rotate(110deg);
}
.line:nth-of-type(24) {
  transform: rotate(115deg);
}
.line:nth-of-type(25) {
  transform: rotate(120deg);
}
.line:nth-of-type(26) {
  transform: rotate(125deg);
}
.line:nth-of-type(27) {
  transform: rotate(130deg);
}
.line:nth-of-type(28) {
  transform: rotate(135deg);
}
.line:nth-of-type(29) {
  transform: rotate(140deg);
}
.line:nth-of-type(30) {
  transform: rotate(145deg);
}
.line:nth-of-type(31) {
  transform: rotate(150deg);
}
.line:nth-of-type(32) {
  transform: rotate(155deg);
}
.line:nth-of-type(33) {
  transform: rotate(160deg);
}
.line:nth-of-type(34) {
  transform: rotate(165deg);
}
.line:nth-of-type(35) {
  transform: rotate(170deg);
}
.line:nth-of-type(36) {
  transform: rotate(175deg);
}
.line:nth-of-type(37) {
  transform: rotate(180deg);
}
.line:nth-of-type(38) {
  transform: rotate(185deg);
}
.line:nth-of-type(39) {
  transform: rotate(190deg);
}
.line:nth-of-type(40) {
  transform: rotate(195deg);
}
.line:nth-of-type(41) {
  transform: rotate(200deg);
}
.line:nth-of-type(42) {
  transform: rotate(205deg);
}
.line:nth-of-type(43) {
  transform: rotate(210deg);
}
.line:nth-of-type(44) {
  transform: rotate(215deg);
}
.line:nth-of-type(45) {
  transform: rotate(220deg);
}
.line:nth-of-type(46) {
  transform: rotate(225deg);
}
.line:nth-of-type(47) {
  transform: rotate(230deg);
}
.line:nth-of-type(48) {
  transform: rotate(235deg);
}
.line:nth-of-type(49) {
  transform: rotate(240deg);
}
.line:nth-of-type(50) {
  transform: rotate(245deg);
}
.line:nth-of-type(51) {
  transform: rotate(250deg);
}
.line:nth-of-type(52) {
  transform: rotate(255deg);
}
.line:nth-of-type(53) {
  transform: rotate(260deg);
}
.line:nth-of-type(54) {
  transform: rotate(265deg);
}
.line:nth-of-type(55) {
  transform: rotate(270deg);
}
.line:nth-of-type(56) {
  transform: rotate(275deg);
}
.line:nth-of-type(57) {
  transform: rotate(280deg);
}
.line:nth-of-type(58) {
  transform: rotate(285deg);
}
.line:nth-of-type(59) {
  transform: rotate(290deg);
}
.line:nth-of-type(60) {
  transform: rotate(295deg);
}
.line:nth-of-type(61) {
  transform: rotate(300deg);
}
.line:nth-of-type(62) {
  transform: rotate(305deg);
}
.line:nth-of-type(63) {
  transform: rotate(310deg);
}
.line:nth-of-type(64) {
  transform: rotate(315deg);
}
.line:nth-of-type(65) {
  transform: rotate(320deg);
}
.line:nth-of-type(66) {
  transform: rotate(325deg);
}
.line:nth-of-type(67) {
  transform: rotate(330deg);
}
.line:nth-of-type(68) {
  transform: rotate(335deg);
}
.line:nth-of-type(69) {
  transform: rotate(340deg);
}
.line:nth-of-type(70) {
  transform: rotate(345deg);
}
.line:nth-of-type(71) {
  transform: rotate(350deg);
}
.line:nth-of-type(72) {
  transform: rotate(355deg);
}

/* Pulse animation */
@keyframes pulse {
  0%,
  100% {
    height: 28px;
    top: -28px;
    transform-origin: 40% 78px;
    background-color: rgb(255, 255, 255);
    transition: 0.1s ease-in-out;
  }
  50% {
    height: 20px;
    top: -20px;
    transform-origin: 55% 70px;

    background-color: rgb(255, 253, 189);
  }
}
@keyframes pulsee {
  0%,
  100% {
    height: 20px;
    top: -20px;
    transform-origin: 55% 70px;
    background-color: rgb(253, 255, 199);
    transition: 0.1s ease-in-out;
  }
  50% {
    height: 28px;
    top: -28px;
    transform-origin: 40% 78px;
    background-color: rgb(255, 255, 255);
  }
}

</style>
<div class="container">
  <div class="card">
    <div class="circle">
      <div class="innerCircle">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="52"
          height="52"
          viewBox="0 0 24 24"
        >
          <path
            d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3m7 9c0 3.53-2.61 6.44-6 6.93V21h-2v-3.07c-3.39-.49-6-3.4-6-6.93h2a5 5 0 0 0 5 5a5 5 0 0 0 5-5z"
          ></path>
        </svg>

        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
      </div>
    </div>
    <div class="textContainer">
      <p>
        <strong>Advanced voice-activated AI.</strong> Control your world
        hands-free with instant voice commands.
      </p>
    </div>
  </div>
</div>
