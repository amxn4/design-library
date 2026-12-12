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
Component by mansoor_5263: https://uiverse.io/mansoor_5263/blue-pig-0
*/

.ticket-card {
  width: 18em;
  height: 24em;
  perspective: 1000px;
  margin: 2em auto;
}

.ticket-inner {
  width: 100%;
  height: 100%;
  position: relative;
  transition: transform 0.8s ease;
  transform-style: preserve-3d;
}

.ticket-card:hover .ticket-inner {
  transform: rotateY(180deg);
}

.ticket-front,
.ticket-back {
  position: absolute;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
}

.ticket-shape {
  background: #ffffff;
  border: 1px solid #000000;
  width: 100%;
  height: 100%;
  border-radius: 1em;
  clip-path: path(
    "M0,20 Q0,0 20,0 H260 Q280,0 280,20 V420 Q280,440 260,440 H20 Q0,440 0,420 Z 
 M0, 100 Q10, 90 20, 100 V340 Q10, 350 0, 340 Z M280, 100 Q270, 90 260, 100 V340 Q270, 350 280, 340 Z"
  );
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 2em 1em;
  box-sizing: border-box;
}

.mystery {
  font-size: 2.8em;
  font-weight: bold;
  color: #400909;
  text-align: center;
  margin-top: 1em;
}

.ticket-info {
  text-align: center;
  font-size: 1.1em;
  color: #150303;
  line-height: 1.6;
  margin-top: 2em;
}

.cut-line {
  width: 100%;
  border-top: 2px dashed #5e5e5e;
  margin: 1em 0;
}

.barcode {
  width: 80%;
  height: 3em;
  background: repeating-linear-gradient(
    90deg,
    #000000 0px,
    #000000 3px,
    transparent 3px,
    transparent 7px
  );
  border-radius: 0.3em;
}

.qr-box {
  width: 7em;
  height: 7em;
  background: repeating-linear-gradient(
      0deg,
      #000000 0px,
      transparent 4px,
      transparent 8px
    ),
    repeating-linear-gradient(
      90deg,
      #000000 0px,
      transparent 4px,
      transparent 8px
    );
  background-blend-mode: multiply;
  border-radius: 0.5em;
  margin: 1em auto;
}

.ticket-back {
  transform: rotateY(180deg);
}

.event {
  font-weight: bold;
  font-family: cursive;
  font-size: 1.5em;
}

</style>
<div class="ticket-card">
  <div class="ticket-inner">
    <div class="ticket-front">
      <div class="ticket-shape">
        <span class="mystery">Hover Me 🎟️</span>
        <div class="cut-line"></div>
        <div class="barcode"></div>
      </div>
    </div>
    <div class="ticket-back">
      <div class="ticket-shape">
        <div class="ticket-info">
          <p class="event">Uiverse Ticket</p>
          <p class="date">Date: 20 Aug 2025</p>
          <p class="seat">Seat: B12</p>
        </div>

        <div class="qr-box"></div>

        <div class="cut-line"></div>
        <div class="barcode"></div>
      </div>
    </div>
  </div>
</div>
