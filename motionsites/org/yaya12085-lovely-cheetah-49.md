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
Component by Yaya12085: https://uiverse.io/Yaya12085/lovely-cheetah-49
*/

.button {
  --radius: 12px;
  --padding: 10px;
  --color1: #88e048;
  --color2: #b5ed84;
  --white: #fff;
  cursor: pointer;
  height: 120px;
  width: 120px;
  border-radius: var(--radius);
  outline: 0;
  border: 0;
  background-color: var(--color1);
  overflow: hidden;
  position: relative;
  font-family: sans-serif;
  box-shadow: 2px 2px 60px rgba(0, 0, 0, 0.1);
  transition: background-color 0.3s ease;
}

.info-container {
  z-index: 1;
  background-color: transparent;
  width: 100%;
  height: 100%;
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: var(--padding);
  transition: all 0.3s ease;
}

.info-container::before {
  position: absolute;
  content: "";
  height: 40%;
  width: 100%;
  bottom: 0;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(3px);
  border-bottom-right-radius: var(--radius);
  border-bottom-left-radius: var(--radius);
  z-index: -1;
}
.title {
  font-size: 30px;
  font-weight: bold;
  color: var(--white);
  transition: all 0.5s ease;
}

.icon {
  height: 60px;
  width: 60px;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  transition: all 0.5s ease;
}
.action {
  font-size: 18px;
  font-weight: 500;
  color: var(--white);
  transition: all 0.5s ease;
}
.amount {
  font-size: 20px;
  position: absolute;
  bottom: -100%;
  font-weight: bold;
  color: var(--white);
  transition: all 0.5s ease;
}
.p-container {
  background-color: transparent;
  width: 100%;
  height: 100%;
  position: absolute;
  inset: 0;
}

.p {
  display: block;
  height: 30px;
  width: 30px;
  position: absolute;
  background-color: var(--color2);
  border-radius: 50%;
  transition: all 0.5s ease;
}

.p:first-child {
  left: -6px;
  top: 10px;
  width: 40px;
  height: 40px;
}

.p:nth-child(2) {
  left: 30px;
  top: -20px;
}

.p:nth-child(3) {
  right: -10px;
  top: 10px;
}

.p:nth-child(4) {
  right: 10px;
  bottom: -20px;
}

.p:nth-child(5) {
  left: 10px;
  bottom: -10px;
}

.p:nth-child(6) {
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}

.button:hover .p:nth-child(1) {
  transform: translate(-100px, 0);
}

.button:hover .p:nth-child(2) {
  transform: translate(0, -100px);
}

.button:hover .p:nth-child(3) {
  transform: translate(100px, 0);
}

.button:hover .p:nth-child(4) {
  transform: translate(0, 100px);
}

.button:hover .p:nth-child(5) {
  transform: translate(-50px, 50px);
}

.button:hover .p:nth-child(6) {
  transform: translate(-50%, -50%) scale(1.5);
}

.button:hover .title {
  transform: translateY(-30px);
  opacity: 0;
}

.button:hover .action {
  font-size: 30px;
  font-weight: bold;
  transform: translateY(-200%);
}
.button:hover .icon {
  height: 100%;
  width: 100%;
  transform: scale(1.5);
  z-index: -2;
}
.button:hover .amount {
  bottom: 10px;
}
.button:active .icon {
}

</style>
<button class="button">
  <div class="info-container">
    <span class="title">COINS</span>
    <span class="icon">
      <svg
        fill="#000000"
        preserveAspectRatio="xMidYMid meet"
        class="iconify iconify--noto"
        role="img"
        aria-hidden="true"
        xmlns:xlink="http://www.w3.org/1999/xlink"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 128 128"
      >
        <g stroke-width="0" id="SVGRepo_bgCarrier"></g>
        <g
          stroke-linejoin="round"
          stroke-linecap="round"
          id="SVGRepo_tracerCarrier"
        ></g>
        <g id="SVGRepo_iconCarrier">
          <circle fill="#d68f30" r="57.36" cy="66.58" cx="64"></circle>
          <path
            fill="#bc6f00"
            d="M10.54 81.48v5.86c.6 1.55 1.27 3.08 2 4.56V81.48h-2z"
          ></path>
          <path
            fill="#bc6f00"
            d="M17.08 92.51v7.04c.8 1.13 1.63 2.24 2.5 3.31V92.51h-2.5z"
          ></path>
          <path
            fill="#bc6f00"
            d="M25.74 101.71v7.59c.97.87 1.97 1.7 3 2.5v-10.09h-3z"
          ></path>
          <path
            fill="#bc6f00"
            d="M36.4 108.7v8.16c.98.54 1.98 1.05 3 1.54v-9.7h-3z"
          ></path>
          <path
            fill="#bc6f00"
            d="M48.49 113.15v8.64c.99.28 1.99.53 3 .76v-9.4h-3z"
          ></path>
          <path
            fill="#bc6f00"
            d="M62.64 114.69v9.21c.45.01.9.03 1.36.03c.55 0 1.1-.03 1.64-.04v-9.2h-3z"
          ></path>
          <path
            fill="#bc6f00"
            d="M76.79 113.08v9.4c1.01-.23 2.01-.49 3-.77v-8.63h-3z"
          ></path>
          <path
            fill="#bc6f00"
            d="M88.85 108.57v9.71c1.02-.49 2.02-1.02 3-1.57v-8.14h-3z"
          ></path>
          <path
            fill="#bc6f00"
            d="M99.48 101.52v10.1a55.52 55.52 0 0 0 3-2.52v-7.58h-3z"
          ></path>
          <path
            fill="#bc6f00"
            d="M111.09 92.29h-2.5v10.35c.87-1.08 1.71-2.19 2.5-3.33v-7.02z"
          ></path>
          <path
            fill="#bc6f00"
            d="M117.59 81.22h-2v10.44c.73-1.51 1.4-3.06 2-4.63v-5.81z"
          ></path>
          <circle fill="#fff176" r="57.36" cy="61.42" cx="64"></circle>
          <circle fill="#f2bc1a" r="52.25" cy="61.42" cx="64"></circle>
          <path
            fill="#e08f00"
            d="M11.65 63.42c-.37-6.88.82-13.86 3.22-20.4c2.5-6.52 6.33-12.55 11.16-17.67C35.73 15.09 49.81 9.14 64 9.07c14.19.08 28.28 6.02 37.96 16.29c4.84 5.11 8.66 11.15 11.16 17.66c2.41 6.55 3.6 13.52 3.22 20.4h-.2a52.756 52.756 0 0 0-4-20a52.834 52.834 0 0 0-11.29-16.97a52.255 52.255 0 0 0-16.9-11.38a51.805 51.805 0 0 0-39.92 0a52.255 52.255 0 0 0-16.9 11.38a52.671 52.671 0 0 0-11.29 16.97a52.756 52.756 0 0 0-4 20h-.19z"
          ></path>
          <path
            fill="#fff176"
            d="M64 4.07c-31.68 0-57.36 25.68-57.36 57.36S32.32 118.79 64 118.79s57.36-25.68 57.36-57.36S95.68 4.07 64 4.07zm0 109.61c-28.86 0-52.25-23.39-52.25-52.25C11.75 32.56 35.14 9.17 64 9.17s52.25 23.39 52.25 52.25S92.86 113.68 64 113.68z"
          ></path>
          <path
            d="M37.99 21.35l1.27 3.93l4.14-1.58v1.58l-3.35 2.43l1.28 2.34v1.59l-3.34-2.43l-3.35 2.43v-1.59l1.28-2.34l-3.34-2.43V23.7l4.13 1.58z"
            fill="#d38200"
          ></path>
          <path
            d="M22.01 43.91l1.28 3.93l4.13-1.58v1.58l-3.34 2.43l1.28 2.35v1.58l-3.35-2.43l-3.34 2.43v-1.58l1.28-2.35l-3.35-2.43v-1.58l4.14 1.58z"
            fill="#d38200"
          ></path>
          <path
            d="M21.54 71.72l1.28 3.93l4.13-1.58v1.58l-3.34 2.43l1.28 2.35v1.58l-3.35-2.43l-3.34 2.43v-1.58l1.28-2.35l-3.35-2.43v-1.58l4.14 1.58z"
            fill="#d38200"
          ></path>
          <path
            d="M38.6 93.8l1.28 3.93l4.13-1.58v1.58l-3.34 2.43l1.28 2.34v1.59l-3.35-2.43l-3.34 2.43v-1.59l1.28-2.34l-3.35-2.43v-1.58l4.14 1.58z"
            fill="#d38200"
          ></path>
          <path
            d="M90.01 21.35l-1.27 3.93l-4.14-1.58v1.58l3.35 2.43l-1.28 2.34v1.59l3.34-2.43l3.35 2.43v-1.59l-1.28-2.34l3.34-2.43V23.7l-4.13 1.58z"
            fill="#d38200"
          ></path>
          <path
            d="M105.99 43.91l-1.28 3.93l-4.13-1.58v1.58l3.34 2.43l-1.28 2.35v1.58l3.35-2.43l3.34 2.43v-1.58l-1.28-2.35l3.35-2.43v-1.58l-4.14 1.58z"
            fill="#d38200"
          ></path>
          <path
            d="M106.46 71.72l-1.28 3.93l-4.13-1.58v1.58l3.34 2.43l-1.28 2.35v1.58l3.35-2.43l3.34 2.43v-1.58l-1.28-2.35l3.35-2.43v-1.58l-4.14 1.58z"
            fill="#d38200"
          ></path>
          <path
            d="M89.4 93.8l-1.28 3.93l-4.13-1.58v1.58l3.34 2.43l-1.28 2.34v1.59l3.35-2.43l3.34 2.43v-1.59l-1.28-2.34l3.35-2.43v-1.58l-4.14 1.58z"
            fill="#d38200"
          ></path>
          <g>
            <path
              d="M89.4 92.21l1.27 3.93h4.14l-3.35 2.43l1.28 3.93l-3.34-2.43l-3.35 2.43l1.28-3.93l-3.34-2.43h4.13z"
              fill="#fff176"
            ></path>
            <path
              d="M106.46 70.14l1.27 3.93h4.14l-3.35 2.43l1.28 3.93l-3.34-2.43l-3.35 2.43l1.28-3.93l-3.34-2.43h4.13z"
              fill="#fff176"
            ></path>
            <path
              d="M105.99 42.33l1.27 3.93h4.14l-3.35 2.43l1.28 3.93l-3.34-2.43l-3.35 2.43l1.28-3.93l-3.34-2.43h4.13z"
              fill="#fff176"
            ></path>
            <path
              d="M90.01 19.76l1.28 3.93h4.13l-3.34 2.43l1.28 3.93l-3.35-2.43l-3.34 2.43l1.28-3.93l-3.35-2.43h4.14z"
              fill="#fff176"
            ></path>
          </g>
          <g>
            <path
              d="M64.05 102.5l1.28 3.93l4.13-1.58v1.58l-3.34 2.43l1.28 2.35v1.58l-3.35-2.43l-3.34 2.43v-1.58l1.28-2.35l-3.35-2.43v-1.58l4.14 1.58z"
              fill="#d38200"
            ></path>
            <path
              d="M64.05 100.4l1.28 3.93h4.13l-3.34 2.43l1.28 3.93l-3.35-2.43l-3.34 2.43l1.28-3.93l-3.35-2.43h4.14z"
              fill="#fff176"
            ></path>
            <path
              d="M64.05 12.89l1.28 3.93l4.13-1.58v1.58l-3.34 2.43l1.28 2.35v1.58l-3.35-2.43l-3.34 2.43V21.6l1.28-2.35l-3.35-2.43v-1.58l4.14 1.58z"
              fill="#d38200"
            ></path>
            <path
              d="M64.05 11.31l1.28 3.93h4.13l-3.34 2.43l1.28 3.93l-3.35-2.43l-3.34 2.43l1.28-3.93l-3.35-2.43h4.14z"
              fill="#fff176"
            ></path>
          </g>
          <g>
            <path
              d="M38.6 92.21l-1.27 3.93h-4.14l3.35 2.43l-1.28 3.93l3.34-2.43l3.35 2.43l-1.28-3.93l3.34-2.43h-4.13z"
              fill="#fff176"
            ></path>
            <path
              d="M21.54 70.14l-1.27 3.93h-4.14l3.35 2.43l-1.28 3.93L21.54 78l3.35 2.43l-1.28-3.93l3.34-2.43h-4.13z"
              fill="#fff176"
            ></path>
            <path
              d="M22.01 42.33l-1.27 3.93H16.6l3.35 2.43l-1.28 3.93l3.34-2.43l3.35 2.43l-1.28-3.93l3.34-2.43h-4.13z"
              fill="#fff176"
            ></path>
            <path
              d="M37.99 19.76l-1.28 3.93h-4.13l3.34 2.43l-1.28 3.93l3.35-2.43l3.34 2.43l-1.28-3.93l3.35-2.43h-4.14z"
              fill="#fff176"
            ></path>
          </g>
          <path
            fill="#d38200"
            d="M95.22 48.2c0-.35-62.38 0-62.38 0l-.56 1.68v2.87c0 .52.42.94.94.94h61.56c.52 0 .94-.42.94-.94v-2.79l-.5-1.76z"
          ></path>
          <path
            fill="#d38200"
            d="M95.31 85.5H33.1l-4.16 2.09l.05 2.69c.01.29.25.53.55.53h68.93c.29 0 .54-.23.55-.53l.05-2.64l-3.76-2.14z"
          ></path>
          <g>
            <g fill="#d38200">
              <path
                d="M43.13 77.32h-3.58c-.59 0-1.07-1.86-1.07-2.45l5.71-.18c0 .59-.48 2.63-1.06 2.63z"
              ></path>
              <path
                d="M44.35 58.01h-6.03c-.45 0-.84-.3-.97-.73l-.47-3.93h8.83l-.4 3.93c-.12.43-.51.73-.96.73z"
              ></path>
              <path
                d="M38.32 78.51h6.03c.45 0 1.34.28 1.46.71c0 0-.03 1.87-.03 2.61s-.3 1.28-.97 1.28h-6.95c-.67 0-.97-.6-.97-1.28s-.03-2.59-.03-2.59c.13-.43 1.01-.73 1.46-.73z"
              ></path>
            </g>
          </g>
          <g>
            <g fill="#d38200">
              <path
                d="M89.63 77.32h-3.58c-.59 0-1.07-1.86-1.07-2.45l5.71-.18c0 .59-.47 2.63-1.06 2.63z"
              ></path>
              <path
                d="M90.85 58.01h-6.03c-.45 0-.84-.3-.97-.73l-.47-3.93h8.83l-.4 3.93c-.12.43-.51.73-.96.73z"
              ></path>
              <path
                d="M84.82 78.51h6.03c.45 0 1.34.28 1.46.71c0 0-.03 1.87-.03 2.61s-.3 1.28-.97 1.28h-6.95c-.67 0-.97-.6-.97-1.28s-.03-2.59-.03-2.59c.13-.43 1.01-.73 1.46-.73z"
              ></path>
            </g>
          </g>
          <g>
            <g fill="#d38200">
              <path
                d="M74.13 77.32h-3.58c-.59 0-1.07-1.86-1.07-2.45l5.71-.18c0 .59-.47 2.63-1.06 2.63z"
              ></path>
              <path
                d="M75.35 58.01h-6.03c-.45 0-.84-.3-.97-.73l-.47-3.93h8.83l-.4 3.93c-.12.43-.51.73-.96.73z"
              ></path>
              <path
                d="M69.32 78.51h6.03c.45 0 1.34.28 1.46.71c0 0-.03 1.87-.03 2.61s-.3 1.28-.97 1.28h-6.95c-.67 0-.97-.6-.97-1.28s-.03-2.59-.03-2.59c.13-.43 1.01-.73 1.46-.73z"
              ></path>
            </g>
          </g>
          <g>
            <g fill="#d38200">
              <path
                d="M58.63 77.32h-3.58c-.59 0-1.07-1.86-1.07-2.45l5.71-.18c0 .59-.47 2.63-1.06 2.63z"
              ></path>
              <path
                d="M59.85 58.01h-6.03c-.45 0-.84-.3-.97-.73l-.47-3.93h8.83l-.4 3.93c-.12.43-.51.73-.96.73z"
              ></path>
              <path
                d="M53.82 78.51h6.03c.45 0 1.34.28 1.46.71c0 0-.03 1.87-.03 2.61s-.3 1.28-.97 1.28h-6.95c-.67 0-.97-.6-.97-1.28s-.03-2.59-.03-2.59c.13-.43 1.01-.73 1.46-.73z"
              ></path>
            </g>
          </g>
          <path
            fill="#fff176"
            d="M95.67 45.52c0-.35-.18-.68-.45-.84l-31.18-17.7l-31.22 17.68c-.3.18-.49.51-.49.86l-.05 4.37c0 .55.45 1 1 1h61.43c.55 0 1-.45 1-1l-.04-4.37z"
          ></path>
          <path d="M87.84 44.33L64 30.8L40.16 44.33z" fill="#f2bc1a"></path>
          <path d="M79.07 42.68L64 34.12l-15.07 8.56z" fill="#fff176"></path>
          <path
            fill="#fff176"
            d="M93.39 82.02H34.61c-.58 0-1.13.25-1.52.68l-4.04 4.51c-.28.31-.06.8.36.8h69.18c.41 0 .63-.49.36-.8L94.9 82.7c-.38-.43-.94-.68-1.51-.68z"
          ></path>
          <g fill="#fff176">
            <path
              d="M89.63 75.51h-3.58c-.59 0-1.07-.48-1.07-1.07V58.46c0-.59.48-1.07 1.07-1.07h3.58c.59 0 1.07.48 1.07 1.07v15.99c0 .59-.48 1.06-1.07 1.06z"
            ></path>
            <path
              d="M90.86 56.2h-6.03c-.45 0-.84-.3-.97-.73l-.46-1.59c-.19-.64.3-1.28.97-1.28h6.95c.67 0 1.15.64.97 1.28l-.46 1.59c-.13.43-.53.73-.97.73z"
            ></path>
            <path
              d="M84.82 76.71h6.03c.45 0 .84.3.97.73l.46 1.59c.19.64-.3 1.28-.97 1.28h-6.95c-.67 0-1.15-.64-.97-1.28l.46-1.59c.13-.44.53-.73.97-.73z"
            ></path>
            <path
              d="M43.13 75.51h-3.58c-.59 0-1.07-.48-1.07-1.07V58.46c0-.59.48-1.07 1.07-1.07h3.58c.59 0 1.07.48 1.07 1.07v15.99c-.01.59-.49 1.06-1.07 1.06z"
            ></path>
            <path
              d="M44.35 56.2h-6.03c-.45 0-.84-.3-.97-.73l-.46-1.59c-.19-.64.3-1.28.97-1.28h6.95c.67 0 1.15.64.97 1.28l-.46 1.59c-.13.43-.52.73-.97.73z"
            ></path>
            <path
              d="M38.32 76.71h6.03c.45 0 .84.3.97.73l.46 1.59c.19.64-.3 1.28-.97 1.28h-6.95c-.67 0-1.15-.64-.97-1.28l.46-1.59c.13-.44.52-.73.97-.73z"
            ></path>
            <g>
              <path
                d="M58.63 75.51h-3.58c-.59 0-1.07-.48-1.07-1.07V58.46c0-.59.48-1.07 1.07-1.07h3.58c.59 0 1.07.48 1.07 1.07v15.99a1.07 1.07 0 0 1-1.07 1.06z"
              ></path>
              <path
                d="M59.85 56.2h-6.03c-.45 0-.84-.3-.97-.73l-.46-1.59c-.19-.64.3-1.28.97-1.28h6.95c.67 0 1.15.64.97 1.28l-.46 1.59c-.13.43-.52.73-.97.73z"
              ></path>
              <path
                d="M53.82 76.71h6.03c.45 0 .84.3.97.73l.46 1.59c.19.64-.3 1.28-.97 1.28h-6.95c-.67 0-1.15-.64-.97-1.28l.46-1.59c.13-.44.52-.73.97-.73z"
              ></path>
            </g>
            <g>
              <path
                d="M74.13 75.51h-3.58c-.59 0-1.07-.48-1.07-1.07V58.46c0-.59.48-1.07 1.07-1.07h3.58c.59 0 1.07.48 1.07 1.07v15.99a1.07 1.07 0 0 1-1.07 1.06z"
              ></path>
              <path
                d="M75.35 56.2h-6.03c-.45 0-.84-.3-.97-.73l-.46-1.59c-.19-.64.3-1.28.97-1.28h6.95c.67 0 1.15.64.97 1.28l-.46 1.59c-.13.43-.52.73-.97.73z"
              ></path>
              <path
                d="M69.32 76.71h6.03c.45 0 .84.3.97.73l.46 1.59c.19.64-.3 1.28-.97 1.28h-6.95c-.67 0-1.15-.64-.97-1.28l.46-1.59c.13-.44.53-.73.97-.73z"
              ></path>
            </g>
          </g>
        </g>
      </svg>
    </span>
    <span class="action">Collect</span>
    <span class="amount">300</span>
  </div>
  <div class="p-container">
    <span class="p"></span>
    <span class="p"></span>
    <span class="p"></span>
    <span class="p"></span>
    <span class="p"></span>
    <span class="p"></span>
  </div>
</button>
