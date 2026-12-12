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
Component by adarshpatel111: https://uiverse.io/adarshpatel111/great-catfish-31
*/

.ticket {
  position: relative;
  width: 15em;
  height: 25em;
  perspective: 1000px;
}

.ticket-inner {
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.9s ease;
}

.ticket:hover .ticket-inner {
  transform: rotateY(180deg);
}

.ticket-front,
.ticket-back {
  position: absolute;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
  background: #fff;
  overflow: hidden;
}

.ticket-back {
  transform: rotateY(180deg);
  text-align: center;
  padding: 2em;
}

.cut-top-left,
.cut-top-right,
.cut-bottom-left,
.cut-bottom-right {
  position: absolute;
  width: 4.5em;
  height: 4.5em;
  background: #e8e8e8;
  border-radius: 50%;
  z-index: 2;
}
.cut-top-left {
  top: -2.5em;
  left: -2.5em;
}
.cut-top-right {
  top: -2.5em;
  right: -2.5em;
}
.cut-bottom-left {
  bottom: -2.5em;
  left: -2.5em;
}
.cut-bottom-right {
  bottom: -2.5em;
  right: -2.5em;
}

.divider {
  position: absolute;
  top: 70%;
  left: 0;
  width: 100%;
  border-top: 4px dashed #7b36ce;
}
.divider::before,
.divider::after {
  content: "";
  position: absolute;
  top: -2em;
  width: 3.5em;
  height: 3.5em;
  background: #e8e8e8;
  border-radius: 50%;
}
.divider::before {
  left: -2em;
}
.divider::after {
  right: -2em;
}

.content {
  text-align: center;
  height: 100%;
  background-size: 500% 500%;
  animation: gradientMove 8s ease infinite;
}

.back-content {
  width: 100%;
  height: 100%;
  color: #222;
  padding: 0.2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.back-content .title {
  position: relative;
  margin-top: 0.9rem;
  font-size: 1rem;
  font-weight: 800;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  background: linear-gradient(165deg, #b663ff, #13c1ef);
  background-size: 300% 300%;
  animation: gradientMove 8s ease infinite;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.back-content .title::after {
  content: "";
  display: block;
  height: 3px;
  width: 75%;
  margin: -2px auto 0 auto;
  background: linear-gradient(125deg, #b663ff, #13c1ef);
}

.icon-laptop {
  width: 70px;
  height: 70px;
  margin-left: 6px;
  vertical-align: middle;
}

.back-content .date {
  margin-top: 0.2rem;
  font-size: 0.9rem;
  color: #666;
  font-style: italic;
}
.back-content .place {
  margin-top: 0.25rem;
  font-size: 0.95rem;
  color: #444;
  font-weight: 500;
}

@keyframes gradientMove {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.main-symbol {
  font-size: 7em;
  padding: 0.5em 0em;
  font-weight: bold;
  display: block;
  margin-bottom: 0.4em;
  background: linear-gradient(180deg, #9737c3, #a93bb6, #6b34dc, #8c37c9);
  background-size: 300% 300%;
  animation: gradientMove 8s ease infinite;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.qr {
  position: absolute;
  bottom: 1.2em;
  left: 50%;
  transform: translateX(-50%);
  font-weight: bold;
  font-size: 2em;
  letter-spacing: 0.05em;
  background: linear-gradient(135deg, #9737c3, #a93bb6, #6b34dc, #8c37c9);
  background-size: 300% 300%;
  animation: gradientMove 8s ease infinite;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

</style>
<div class="ticket">
  <div class="ticket-inner">
    <div class="ticket-front">
      <div class="cut-top-left"></div>
      <div class="cut-top-right"></div>
      <div class="cut-bottom-left"></div>
      <div class="cut-bottom-right"></div>

      <div class="content">
        <span class="main-symbol">?</span>
      </div>
      <div class="divider"></div>
      <div class="qr">|||||||||||||||||</div>
    </div>

    <div class="ticket-back">
      <div class="cut-top-left"></div>
      <div class="cut-top-right"></div>
      <div class="cut-bottom-left"></div>
      <div class="cut-bottom-right"></div>

      <div class="content back-content">
        <span class="title"> Web Dev Conference 2025 </span><br />
        <div>
          <svg
            class="icon-laptop"
            viewBox="0 0 100 100"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient
                id="grad-laptop"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stop-color="#13c1ef"></stop>
                <stop offset="100%" stop-color="#8c37c9"></stop>
              </linearGradient>
            </defs>
            <g fill="url(#grad-laptop)">
              <path
                d="M14.022,67.699h71.957c2.747,0,4.976-2.229,4.976-4.977V18.628c0-2.75-2.229-4.976-4.976-4.976H14.022
		            c-2.747,0-4.976,2.226-4.976,4.976v44.094C9.045,65.47,11.274,67.699,14.022,67.699z M18.998,23.604h62.005v34.142H18.998V23.604z"
              ></path>
              <path
                d="M95.325,72.686H4.675c-1.267,0-2.294,1.027-2.294,2.294v5.555c0,0.58,0.218,1.135,0.609,1.559l3.25,3.518
		            c0.433,0.466,1.045,0.735,1.684,0.735h83.915c0.612,0,1.198-0.245,1.631-0.681l3.485-3.519c0.424-0.43,0.664-1.01,0.664-1.613
		            V74.98C97.619,73.714,96.591,72.686,95.325,72.686z M58.669,80.655c0,0.28-0.185,0.507-0.415,0.507H41.746
		            c-0.23,0-0.415-0.227-0.415-0.507v-2.264c0-0.28,0.185-0.504,0.415-0.504h16.508c0.23,0,0.415,0.224,0.415,0.504V80.655z"
              ></path>
            </g>
          </svg>
        </div>
        <span class="date">Date: 22 <sup>th</sup> Aug 2025</span><br />
        <span class="place">Seat: B14</span>
        <div class="divider"></div>
        <div class="qr">|||||||||||||||||</div>
      </div>
    </div>
  </div>
</div>
