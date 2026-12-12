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
Component by Uzii5: https://uiverse.io/Uzii5/red-eagle-72
*/

/* Scoped to the .voice-card class to avoid global styling */
.voice-card {
  width: 190px;
  height: auto;
  background: #f3f4f6; /* Light grey background */
  border-radius: 20px;
  box-shadow: 0px 10px 30px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  text-align: center;
  font-family: Arial, sans-serif;
}

/* Circle Glow Effect Scoped */
.voice-card__mic-container {
  position: relative;
  width: 130px;
  height: 130px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.voice-card__mic-glow {
  width: 100px;
  height: 100px;
  background: radial-gradient(circle, #d7d7f7, #bcbee8, #9a98e6);
  border-radius: 50%;
  box-shadow:
    0 0 30px rgba(158, 128, 255, 0.5),
    0 0 60px rgba(158, 128, 255, 0.2);
  display: flex;
  justify-content: center;
  align-items: center;
}

.voice-card__mic-icon {
  font-size: 40px;
  color: #fff;
  opacity: 0.9;
}

/* Text Scoped */
.voice-card__text {
  margin-top: 20px;
  font-size: 12px;
  color: #666;
  padding: 10px;
  background-color: #fff;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.voice-card__text strong {
  font-weight: bold;
  color: #333;
}

</style>
<div class="voice-card">
  <div class="voice-card__mic-container">
    <div class="voice-card__mic-glow">
      <div class="voice-card__mic-icon">🎤</div>
    </div>
  </div>
  <div class="voice-card__text">
    <strong>Advanced voice-activated AI.</strong> <br />
    Control your world hands-free with instant voice commands.
  </div>
</div>
