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
Component by Lucaasbre: https://uiverse.io/Lucaasbre/dangerous-bird-67
*/

.button {
  width: 200px;
  height: 200px;
  border-radius: 15px;
  cursor: pointer;
  border: none;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(0, #eaa391, #362b5b 70%);
  overflow: hidden;
}

.button:hover .stars-container,
.button:hover .rays-container {
  scale: 1;
}

.button:hover .cloud,
.button:hover .scloud {
  width: 200px;
  transform: translateY(100px);
}

.button:hover .s6,
.button:hover .s7,
.button:hover .s8 {
  scale: 2;
  transform: translateY(-20px);
}

.button:active p {
  scale: 2;
  opacity: 0;
}

.button:active .rays {
  animation: rotate-rays 4s linear infinite;
}

.button p {
  font-size: 70px;
  font-family: Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif;
  transform: scaleY(2.5);
  -webkit-text-stroke: 5px #21051d;
  background: linear-gradient(0, #f6ae53 30%, #df598f, #7c47b1, #6c89d7);
  -webkit-background-clip: text;
  color: transparent;
  z-index: 2;
  transition: all 0.5s ease-in;
}

.button::before {
  content: "";
  width: 250px;
  height: 250px;
  position: absolute;
  background: linear-gradient(45deg, #f6ae53, #e21667, #783cb3, #6c89d7);
  z-index: -1;
  border-radius: 40px;
  box-shadow: 0 10px 15px #251c42;
}

.border-extra {
  position: absolute;
  z-index: 10;
  width: 225px;
  height: 225px;
  border-radius: 26px;
  border: 10px solid #00185820;
}

.rays-container {
  position: absolute;
  width: 200px;
  height: 200px;
  overflow: hidden;
  scale: 0;
  transition: scale 0.5s ease-in-out;
  border-radius: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.rays::before,
.rays::after {
  content: "";
  position: absolute;
  width: 300px;
  height: 300px;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: repeating-conic-gradient(
    from 0deg,
    rgba(255, 255, 255, 0.5) 0,
    rgba(255, 255, 255, 0.5) -5%,
    transparent 0.5%,
    transparent 5%
  );
}

@keyframes rotate-rays {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.clouds-container {
  position: absolute;
  width: 200px;
  height: 200px;
  border-radius: 20px;
  overflow: hidden;
  display: flex;
  justify-content: center;
}

.clouds-container .cloud {
  position: absolute;
  border-radius: 50%;
  background: #fadab6;
  transition: all 0.4s ease-in-out;
  z-index: 3;
}

.clouds-container .scloud {
  position: absolute;
  border-radius: 50%;
  background: #eaa391;
  transition: all 0.4s ease-in-out;
  z-index: 4;
}

.c1 {
  top: 155px;
  width: 80px;
  height: 80px;
}

.c2 {
  top: 155px;
  left: 0;
  width: 70px;
  height: 60px;
}

.c3 {
  top: 130px;
  left: -15px;
  width: 40px;
  height: 60px;
}

.c4 {
  top: 165px;
  right: 6px;
  width: 60px;
  height: 60px;
}

.c5 {
  top: 140px;
  right: -15px;
  width: 40px;
  height: 70px;
}

.sc1 {
  top: 170px;
  width: 70px;
  height: 60px;
}

.sc2 {
  top: 170px;
  left: -5px;
  width: 75px;
  height: 55px;
}

.sc3 {
  top: 155px;
  left: -15px;
  width: 30px;
  height: 50px;
}

.sc4 {
  top: 180px;
  right: 7px;
  width: 60px;
  height: 50px;
}

.sc5 {
  top: 155px;
  right: -20px;
  width: 40px;
  height: 50px;
}

.stars-container {
  position: absolute;
  width: 300px;
  height: 300px;
  scale: 0;
  transition: all 0.6s ease-in-out;
  z-index: 1;
}

.stars {
  position: absolute;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: #fff;
}

.s1 {
  top: 60px;
  left: -15px;
  width: 10px;
  height: 10px;
}

.s2 {
  top: 140px;
  right: 0;
  width: 12px;
  height: 12px;
}

.s3 {
  top: 40px;
  right: 10px;
  width: 6px;
  height: 6px;
}

.s4 {
  top: 170px;
  left: 10px;
  width: 7px;
  height: 7px;
}

.s5 {
  left: 110px;
  width: 8px;
  height: 8px;
}

.s6 {
  top: 20px;
  left: 13px;
  width: 5px;
  height: 5px;
  opacity: 0.7;
  transition: all 0.5s ease-in-out;
}

.s7 {
  top: 8px;
  right: 70px;
  width: 8px;
  height: 8px;
  opacity: 1;
  transition: all 0.5s ease-in-out;
}

.s8 {
  top: 13px;
  right: 10px;
  width: 6px;
  height: 6px;
  opacity: 0.8;
  transition: all 0.5s ease-in-out;
}

</style>
<button class="button">
  <p>START</p>
  <div class="rays-container">
    <div class="rays"></div>
  </div>
  <div class="border-extra"></div>
  <div class="clouds-container">
    <span class="cloud c1"></span>
    <span class="cloud c2"></span>
    <span class="cloud c3"></span>
    <span class="cloud c4"></span>
    <span class="cloud c5"></span>

    <span class="scloud sc1"></span>
    <span class="scloud sc2"></span>
    <span class="scloud sc3"></span>
    <span class="scloud sc4"></span>
    <span class="scloud sc5"></span>
    <span class="stars s6"></span>
    <span class="stars s7"></span>
    <span class="stars s8"></span>
  </div>
  <div class="stars-container">
    <span class="stars s1"></span>
    <span class="stars s2"></span>
    <span class="stars s3"></span>
    <span class="stars s4"></span>
    <span class="stars s5"></span>
  </div>
</button>
