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
Component by athrv-30: https://uiverse.io/athrv-30/silent-owl-53
*/

.wrapper {
  --c1: #ff4d6d;
  --c2: #ff9e2c;
  --c3: #ffe74c;
  --c4: #5cff9d;
  --c5: #4dd2ff;
  --c6: #b58cff;

  --spectrum: linear-gradient(
    90deg,
    var(--c1),
    var(--c2),
    var(--c3),
    var(--c4),
    var(--c5),
    var(--c6),
    var(--c1)
  );

  --light-1: #ff4d6d55;
  --light-2: #4dd2ff55;

  --duration: 3s;
  --flow: 6s;
  --transition: 0.5s;

  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: max-content;
  height: max-content;
}

.light-1,
.light-2 {
  display: none;
}

.ai-bg {
  position: absolute;
  z-index: -1;
  fill: none;
  transition: filter var(--transition) ease;
}

.line-bg {
  stroke: #fff1;
  stroke-width: 0.5;
}

.line {
  stroke: none;
  stroke-width: 0;
  stroke-dasharray: 16 56;
  transition: stroke var(--transition) ease-in-out;
}

.dot {
  fill: #555;
  opacity: 0.3;
  transition: fill var(--transition) ease;
}

.line:nth-child(6n + 1),
.dot:nth-child(6n + 1) {
  --c: var(--c1);
}
.line:nth-child(6n + 2),
.dot:nth-child(6n + 2) {
  --c: var(--c2);
}
.line:nth-child(6n + 3),
.dot:nth-child(6n + 3) {
  --c: var(--c3);
}
.line:nth-child(6n + 4),
.dot:nth-child(6n + 4) {
  --c: var(--c4);
}
.line:nth-child(6n + 5),
.dot:nth-child(6n + 5) {
  --c: var(--c5);
}
.line:nth-child(6n),
.dot:nth-child(6n) {
  --c: var(--c6);
}

.ai-btn {
  position: relative;
  width: max-content;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 120px;
  min-height: 48px;
  border-radius: 7px;
  background-color: #000;
  background-image: url(data:image/png;base64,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),
    linear-gradient(to bottom, #fff1, transparent);
  color: #ddd;
  border: 1px solid #2a2a2e;
  font-size: 16px;
  font-weight: 500;
  font-family: "Inter", sans-serif;
  letter-spacing: -0.5px;
  cursor: pointer;
  transition: all var(--transition) ease;
  box-shadow:
    0 0 30px -12px var(--light-1),
    inset -1px -1px 1px 1px #000,
    inset -2px -2px 2px 1px #fff2,
    inset 1px 1px 1px 1px #000,
    inset 2px 2px 2px 1px #fff2;
}

.ai-btn::before {
  content: "";
  position: absolute;
  inset: -1px;
  border-radius: 8px;
  padding: 1px;
  background: var(--spectrum);
  background-size: 300% 100%;
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  mask-composite: exclude;
  opacity: 0.3;
  filter: saturate(0.7);
  animation: flow var(--flow) linear infinite;
  transition:
    opacity var(--transition) ease,
    filter var(--transition) ease;
  pointer-events: none;
}

.ai-btn .txt-1,
.ai-btn .txt-2 {
  position: absolute;
  background: var(--spectrum);
  background-size: 300% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: flow var(--flow) linear infinite;
  filter: saturate(0.35) brightness(1.1);
  transition:
    opacity 0.4s ease,
    filter var(--transition) ease;
}
.ai-btn .txt-1 {
  opacity: 1;
}
.ai-btn .txt-2 {
  opacity: 0;
}

.ai-btn:hover {
  border-color: #3a3a40;
  box-shadow:
    0 0 34px -10px var(--light-2),
    0 0 22px -14px var(--light-1),
    inset -1px -1px 1px 1px #000,
    inset -2px -2px 2px 1px #fff2,
    inset 1px 1px 1px 1px #000,
    inset 2px 2px 2px 1px #fff2;
}
.ai-btn:hover::before {
  opacity: 0.9;
  filter: saturate(1.2);
}
.ai-btn:hover .txt-1,
.ai-btn:hover .txt-2 {
  filter: saturate(1) brightness(1.35) drop-shadow(0 0 8px #ffffff40);
}
.wrapper:has(.ai-btn:hover) .dot {
  fill: var(--c);
  opacity: 0.8;
}

.ai-btn:active {
  box-shadow:
    0 0 10px var(--light-1),
    inset -1px -1px 1px 1px #000,
    inset -2px -2px 2px 1px #fff2,
    inset 1px 1px 1px 1px #000,
    inset 2px 2px 2px 1px #fff2;
}

.ai-btn:focus {
  background-color: #131317;
  border-color: transparent;
  outline: none;
  animation: pulse var(--duration) ease-in-out infinite;
}
.ai-btn:focus::before {
  opacity: 1;
  filter: saturate(1.4);
  animation-duration: calc(var(--flow) * 0.4);
}

.ai-btn:focus .txt-1 {
  opacity: 0;
}
.ai-btn:focus .txt-2 {
  opacity: 1;
  filter: saturate(1.2) brightness(1.3);
  animation:
    flow calc(var(--flow) * 0.4) linear infinite,
    pulse-text var(--duration) ease-in-out infinite;
}
.wrapper:has(.ai-btn:focus) .dot {
  fill: var(--c);
  animation: dot-opac calc(var(--duration) * 0.5) linear infinite;
}
.wrapper:has(.ai-btn:focus) .dot:nth-child(odd) {
  animation-delay: calc(var(--duration) * 0.1);
}
.wrapper:has(.ai-btn:focus) .line {
  stroke: var(--c);
  animation: dash var(--duration) ease-out infinite;
}
.wrapper:has(.ai-btn:focus) .line:nth-child(odd) {
  animation-delay: calc(var(--duration) * 0.1);
}
.wrapper:has(.ai-btn:focus) .line:nth-child(3n) {
  animation-delay: calc(var(--duration) * 0.25);
}

.wrapper:has(.ai-btn:focus) .ai-bg {
  animation: hue calc(var(--flow) * 2) linear infinite;
}

@keyframes flow {
  to {
    background-position: 300% 50%;
  }
}

@keyframes hue {
  from {
    filter: drop-shadow(0 0 4px #ffffff30) hue-rotate(0deg);
  }
  to {
    filter: drop-shadow(0 0 4px #ffffff30) hue-rotate(360deg);
  }
}

@keyframes pulse-text {
  0%,
  100% {
    text-shadow: 0 0 2px #0000;
  }
  50% {
    text-shadow: 0 0 24px #ffffff55;
  }
}

@keyframes dot-opac {
  0%,
  100% {
    opacity: 0.15;
  }
  20% {
    opacity: 1;
  }
}

@keyframes pulse {
  0%,
  100% {
    box-shadow:
      0 0 20px var(--light-2),
      inset -1px -1px 1px 1px #000,
      inset -2px -2px 2px 1px #fff2,
      inset 1px 1px 1px 1px #000,
      inset 2px 2px 2px 1px #fff2;
  }
  50% {
    box-shadow:
      0 0 60px 0px var(--light-1),
      inset -1px -1px 1px 1px #000,
      inset -2px -2px 2px 1px #fff2,
      inset 1px 1px 1px 1px #000,
      inset 2px 2px 2px 1px #fff2;
  }
}

@keyframes dash {
  0% {
    stroke-width: 0;
    stroke-dashoffset: 10;
    opacity: 0.35;
  }
  50% {
    stroke-width: 0.6;
    stroke-dashoffset: 88;
    opacity: 1;
  }
  100% {
    stroke-width: 0;
    stroke-dashoffset: 166;
    opacity: 0.35;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ai-btn::before,
  .ai-btn .txt-1,
  .ai-btn .txt-2,
  .wrapper:has(.ai-btn:focus) .line,
  .wrapper:has(.ai-btn:focus) .dot,
  .wrapper:has(.ai-btn:focus) .ai-bg,
  .ai-btn:focus {
    animation: none;
  }
  .wrapper:has(.ai-btn:focus) .line {
    stroke-width: 0.5;
    opacity: 0.8;
  }
}

</style>
<div class="wrapper">
  <div class="light-1"></div>
  <div class="light-2"></div>
  <button class="ai-btn">
    <span class="txt-1">Ask AI</span>
    <span class="txt-2">Thinking</span>
  </button>
  <svg
    class="ai-bg"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="70 70 160 160"
    width="300"
    height="300"
  >
    <line class="line-bg" x1="150" y1="143.58" x2="150" y2="97.31"></line>
    <line
      class="line-bg"
      x1="157.98"
      y1="143.58"
      x2="157.98"
      y2="112.08"
    ></line>
    <line
      class="line-bg"
      x1="142.02"
      y1="143.58"
      x2="142.02"
      y2="118.08"
    ></line>
    <line
      class="line-bg"
      x1="130.05"
      y1="143.58"
      x2="130.05"
      y2="133.79"
    ></line>
    <line
      class="line-bg"
      x1="138.03"
      y1="143.58"
      x2="138.03"
      y2="131.83"
    ></line>
    <line
      class="line-bg"
      x1="146.01"
      y1="143.58"
      x2="146.01"
      y2="129.15"
    ></line>
    <line
      class="line-bg"
      x1="153.99"
      y1="143.58"
      x2="153.99"
      y2="129.15"
    ></line>
    <line
      class="line-bg"
      x1="161.97"
      y1="143.58"
      x2="161.97"
      y2="131.83"
    ></line>
    <line
      class="line-bg"
      x1="169.95"
      y1="143.58"
      x2="169.95"
      y2="133.79"
    ></line>
    <path
      class="line-bg"
      d="M126.06,143.58v-10.37c0-.72-.29-1.41-.8-1.92l-4.28-4.28c-.51-.51-.8-1.2-.8-1.92v-12.37"
    ></path>
    <path
      class="line-bg"
      d="M165.96,143.58v-18.37c0-.72.29-1.41.8-1.92l4.28-4.28c.51-.51.8-1.2.8-1.92v-14.37"
    ></path>
    <path
      class="line-bg"
      d="M173.94,143.58v-10.37c0-.72.29-1.41.8-1.92l4.28-4.28c.51-.51.8-1.2.8-1.92v-10.69"
    ></path>
    <path
      class="line-bg"
      d="M134.04,143.58v-20.37c0-.72-.29-1.41-.8-1.92l-4.28-4.28c-.51-.51-.8-1.2-.8-1.92v-9.37"
    ></path>
    <line class="line-bg" x1="176.04" y1="150" x2="217.32" y2="150"></line>
    <path
      class="line-bg"
      d="M176.04,153.99h13.37c.72,0,1.41.29,1.92.8l4.28,4.28c.51.51,1.2.8,1.92.8h14.37"
    ></path>
    <path
      class="line-bg"
      d="M176.04,146.01h15.37c.72,0,1.41-.29,1.92-.8l4.28-4.28c.51-.51,1.2-.8,1.92-.8h9.37"
    ></path>
    <line class="line-bg" x1="123.96" y1="150" x2="82.68" y2="150"></line>
    <path
      class="line-bg"
      d="M123.96,146.01h-13.37c-.72,0-1.41-.29-1.92-.8l-4.28-4.28c-.51-.51-1.2-.8-1.92-.8h-14.37"
    ></path>
    <path
      class="line-bg"
      d="M123.96,153.99h-15.37c-.72,0-1.41.29-1.92.8l-4.28,4.28c-.51.51-1.2.8-1.92.8h-9.37"
    ></path>
    <line class="line-bg" x1="150" y1="156.42" x2="150" y2="202.69"></line>
    <line
      class="line-bg"
      x1="142.02"
      y1="156.42"
      x2="142.02"
      y2="187.92"
    ></line>
    <line
      class="line-bg"
      x1="157.98"
      y1="156.42"
      x2="157.98"
      y2="181.92"
    ></line>
    <line
      class="line-bg"
      x1="169.95"
      y1="156.42"
      x2="169.95"
      y2="166.21"
    ></line>
    <line
      class="line-bg"
      x1="161.97"
      y1="156.42"
      x2="161.97"
      y2="168.17"
    ></line>
    <line
      class="line-bg"
      x1="153.99"
      y1="156.42"
      x2="153.99"
      y2="170.85"
    ></line>
    <line
      class="line-bg"
      x1="146.01"
      y1="156.42"
      x2="146.01"
      y2="170.85"
    ></line>
    <line
      class="line-bg"
      x1="138.03"
      y1="156.42"
      x2="138.03"
      y2="168.17"
    ></line>
    <line
      class="line-bg"
      x1="130.05"
      y1="156.42"
      x2="130.05"
      y2="166.21"
    ></line>
    <path
      class="line-bg"
      d="M173.94,156.42v10.37c0,.72.29,1.41.8,1.92l4.28,4.28c.51.51.8,1.2.8,1.92v12.37"
    ></path>
    <path
      class="line-bg"
      d="M134.04,156.42v18.37c0,.72-.29,1.41-.8,1.92l-4.28,4.28c-.51.51-.8,1.2-.8,1.92v14.37"
    ></path>
    <path
      class="line-bg"
      d="M126.06,156.42v10.37c0,.72-.29,1.41-.8,1.92l-4.28,4.28c-.51.51-.8,1.2-.8,1.92v10.69"
    ></path>
    <path
      class="line-bg"
      d="M165.96,156.42v20.37c0,.72.29,1.41.8,1.92l4.28,4.28c.51.51.8,1.2.8,1.92v9.37"
    ></path>

    <line class="line" x1="150" y1="143.58" x2="150" y2="97.31"></line>
    <line class="line" x1="157.98" y1="143.58" x2="157.98" y2="112.08"></line>
    <line class="line" x1="142.02" y1="143.58" x2="142.02" y2="118.08"></line>
    <line class="line" x1="130.05" y1="143.58" x2="130.05" y2="133.79"></line>
    <line class="line" x1="138.03" y1="143.58" x2="138.03" y2="131.83"></line>
    <line class="line" x1="146.01" y1="143.58" x2="146.01" y2="129.15"></line>
    <line class="line" x1="153.99" y1="143.58" x2="153.99" y2="129.15"></line>
    <line class="line" x1="161.97" y1="143.58" x2="161.97" y2="131.83"></line>
    <line class="line" x1="169.95" y1="143.58" x2="169.95" y2="133.79"></line>
    <path
      class="line"
      d="M126.06,143.58v-10.37c0-.72-.29-1.41-.8-1.92l-4.28-4.28c-.51-.51-.8-1.2-.8-1.92v-12.37"
    ></path>
    <path
      class="line"
      d="M165.96,143.58v-18.37c0-.72.29-1.41.8-1.92l4.28-4.28c.51-.51.8-1.2.8-1.92v-14.37"
    ></path>
    <path
      class="line"
      d="M173.94,143.58v-10.37c0-.72.29-1.41.8-1.92l4.28-4.28c.51-.51.8-1.2.8-1.92v-10.69"
    ></path>
    <path
      class="line"
      d="M134.04,143.58v-20.37c0-.72-.29-1.41-.8-1.92l-4.28-4.28c-.51-.51-.8-1.2-.8-1.92v-9.37"
    ></path>
    <line class="line" x1="176.04" y1="150" x2="217.32" y2="150"></line>
    <path
      class="line"
      d="M176.04,153.99h13.37c.72,0,1.41.29,1.92.8l4.28,4.28c.51.51,1.2.8,1.92.8h14.37"
    ></path>
    <path
      class="line"
      d="M176.04,146.01h15.37c.72,0,1.41-.29,1.92-.8l4.28-4.28c.51-.51,1.2-.8,1.92-.8h9.37"
    ></path>
    <line class="line" x1="123.96" y1="150" x2="82.68" y2="150"></line>
    <path
      class="line"
      d="M123.96,146.01h-13.37c-.72,0-1.41-.29-1.92-.8l-4.28-4.28c-.51-.51-1.2-.8-1.92-.8h-14.37"
    ></path>
    <path
      class="line"
      d="M123.96,153.99h-15.37c-.72,0-1.41.29-1.92.8l-4.28,4.28c-.51.51-1.2.8-1.92.8h-9.37"
    ></path>
    <line class="line" x1="150" y1="156.42" x2="150" y2="202.69"></line>
    <line class="line" x1="142.02" y1="156.42" x2="142.02" y2="187.92"></line>
    <line class="line" x1="157.98" y1="156.42" x2="157.98" y2="181.92"></line>
    <line class="line" x1="169.95" y1="156.42" x2="169.95" y2="166.21"></line>
    <line class="line" x1="161.97" y1="156.42" x2="161.97" y2="168.17"></line>
    <line class="line" x1="153.99" y1="156.42" x2="153.99" y2="170.85"></line>
    <line class="line" x1="146.01" y1="156.42" x2="146.01" y2="170.85"></line>
    <line class="line" x1="138.03" y1="156.42" x2="138.03" y2="168.17"></line>
    <line class="line" x1="130.05" y1="156.42" x2="130.05" y2="166.21"></line>
    <path
      class="line"
      d="M173.94,156.42v10.37c0,.72.29,1.41.8,1.92l4.28,4.28c.51.51.8,1.2.8,1.92v12.37"
    ></path>
    <path
      class="line"
      d="M134.04,156.42v18.37c0,.72-.29,1.41-.8,1.92l-4.28,4.28c-.51.51-.8,1.2-.8,1.92v14.37"
    ></path>
    <path
      class="line"
      d="M126.06,156.42v10.37c0,.72-.29,1.41-.8,1.92l-4.28,4.28c-.51.51-.8,1.2-.8,1.92v10.69"
    ></path>
    <path
      class="line"
      d="M165.96,156.42v20.37c0,.72.29,1.41.8,1.92l4.28,4.28c.51.51.8,1.2.8,1.92v9.37"
    ></path>

    <circle class="dot" cx="150" cy="96.13" r="1.17"></circle>
    <circle class="dot" cx="157.98" cy="110.91" r="1.17"></circle>
    <circle class="dot" cx="142.02" cy="116.91" r="1.17"></circle>
    <circle class="dot" cx="157.98" cy="183.09" r="1.17"></circle>
    <circle class="dot" cx="171.83" cy="101.54" r="1.17"></circle>
    <circle class="dot" cx="179.81" cy="113.23" r="1.17"></circle>
    <circle class="dot" cx="128.17" cy="104.54" r="1.17"></circle>
    <circle class="dot" cx="120.19" cy="111.54" r="1.17"></circle>
    <circle class="dot" cx="150" cy="203.87" r="1.17"></circle>
    <circle class="dot" cx="142.02" cy="189.09" r="1.17"></circle>
    <circle class="dot" cx="128.17" cy="198.46" r="1.17"></circle>
    <circle class="dot" cx="120.19" cy="186.77" r="1.17"></circle>
    <circle class="dot" cx="171.83" cy="195.46" r="1.17"></circle>
    <circle class="dot" cx="179.81" cy="188.46" r="1.17"></circle>
    <circle class="dot" cx="210.08" cy="140.14" r="1.17"></circle>
    <circle class="dot" cx="218.49" cy="150" r="1.17"></circle>
    <circle class="dot" cx="213.08" cy="159.86" r="1.17"></circle>
    <circle class="dot" cx="89.92" cy="159.86" r="1.17"></circle>
    <circle class="dot" cx="81.51" cy="150" r="1.17"></circle>
    <circle class="dot" cx="86.92" cy="140.14" r="1.17"></circle>
  </svg>
</div>
