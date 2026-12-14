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
Component by byllzz: https://uiverse.io/byllzz/purple-grasshopper-32
*/

.void-wrapper {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  filter: url("#goo");
  margin-top: 60px;
}

.void-wrapper .singularity {
  position: absolute;
  bottom: 50px;
  width: 60px;
  height: 60px;
  background: #000;
  border-radius: 50%;
  opacity: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
  transform: translateY(40px) scale(0.1);
}

.void-wrapper .content {
  opacity: 0;
  transition: 0.3s;
  color: #fff;
  font-family: "Syncopate", sans-serif;
  font-size: 0.7rem;
  letter-spacing: 4px;
  text-shadow: 0 0 10px #fff;
}

.void-wrapper .event-horizon {
  position: relative;
  z-index: 2;
  padding: 20px 40px;
  background: #000;
  color: #fff;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-family: "Syncopate", sans-serif;
  font-weight: 900;
  letter-spacing: 2px;
  transition: 0.3s;
  box-shadow: 0 0 0px rgba(255, 255, 255, 0);
}

.void-wrapper:hover .singularity {
  opacity: 1;
  width: 180px;
  height: 80px;
  border-radius: 20px;
  transform: translateY(-60px) scale(1);
}

.void-wrapper:hover .content {
  opacity: 1;
  transition-delay: 0.4s;
}

.void-wrapper:hover .event-horizon {
  box-shadow: 0 0 30px rgba(255, 255, 255, 0.2);
  transform: scale(0.95);
  letter-spacing: 6px;
}

.void-wrapper .singularity::before {
  content: "";
  position: absolute;
  inset: -5px;
  border-radius: inherit;
  background: linear-gradient(45deg, #ff00ff, #00ffff, #ff00ff);
  z-index: -1;
  filter: blur(10px);
  animation: rotate 2s linear infinite;
  opacity: 0;
  transition: 0.5s;
}

.void-wrapper:hover .singularity::before {
  opacity: 0.7;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

</style>
<div class="void-wrapper">
  <div class="singularity">
    <div class="content">
      <span class="glitch-text">VOID_DATA</span>
      <div class="particles"></div>
    </div>
  </div>

  <button class="event-horizon">ENTER THE VOID</button>

  <svg
    xmlns="http://www.w3.org/2000/svg"
    version="1.1"
    style="display:block; width:0; height:0;"
  >
    <defs>
      <filter id="goo">
        <feGaussianBlur
          in="SourceGraphic"
          stdDeviation="10"
          result="blur"
        ></feGaussianBlur>
        <feColorMatrix
          in="blur"
          mode="matrix"
          values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
          result="goo"
        ></feColorMatrix>
        <feComposite in="SourceGraphic" in2="goo" operator="atop"></feComposite>
      </filter>
    </defs>
  </svg>
</div>
