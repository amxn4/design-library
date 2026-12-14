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
Component by RaunakSpak: https://uiverse.io/RaunakSpak/calm-rat-18
*/

/* Monitor Container */
.monitor {
  width: 400px;
  height: 300px;
  background: linear-gradient(145deg, #282846, #101022);
  border-radius: 10px;
  padding: 15px;
  position: relative;
  box-shadow:
    0 0 20px rgba(0, 0, 0, 0.8),
    inset 0 0 15px rgba(0, 0, 0, 0.7),
    0 0 25px #6a82fb;
}

/* Screen Section */
.screen {
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at center, #141633, #0b0c1d);
  border-radius: 5px;
  box-shadow: inset 0 0 15px #00f2fe;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
}

/* Progress Bar Container */
.progress-container {
  width: 80%;
  height: 20px;
  background: #1a1a2e;
  border-radius: 10px;
  margin: 20px 0;
  overflow: hidden;
  box-shadow:
    inset 0 0 10px #00f2fe,
    0 0 5px rgba(255, 255, 255, 0.2);
}

/* Progress Bar Foreground */
.progress-bar {
  width: 40%; /* Change this to adjust progress */
  height: 100%;
  background: linear-gradient(90deg, #fc5c7d, #6a82fb);
  animation: glow 1.5s infinite alternate;
  box-shadow:
    0 0 15px #6a82fb,
    0 0 25px #fc5c7d;
}

/* Glow Animation */
@keyframes glow {
  0% {
    box-shadow:
      0 0 15px #6a82fb,
      0 0 20px #fc5c7d;
  }
  100% {
    box-shadow:
      0 0 25 0px #fc5c7d,
      0 0 35px #6a82fb;
  }
}

/* Text Under Progress Bar */
.loading-text {
  font-size: 1.5rem;
  color: #00f2fe;
  text-shadow: 0 0 10px #00f2fe;
  margin-top: 10px;
}

</style>
<div class="monitor">
  <div class="screen">
    <div class="progress-container">
      <div class="progress-bar"></div>
    </div>
    <div class="loading-text">Loading... 40%</div>
  </div>
</div>
