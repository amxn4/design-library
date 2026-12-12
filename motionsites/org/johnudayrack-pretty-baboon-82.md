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
Component by JohnUdayrack: https://uiverse.io/JohnUdayrack/pretty-baboon-82
*/

.swipe-component {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100%;
  width: 100%;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
}

.swipe-component .swipe-wrapper {
  width: 340px;
  position: relative;
}

.swipe-component input[type="checkbox"] {
  display: none;
}

.blur-circle {
  position: relative;
  top: -6px;
  left: 1px;
  width: 198px;
  padding: 28px;
  border-radius: 50%;
  backdrop-filter: blur(10px);
  height: 158px;
  border: none;
}

.swipe-component .swipe {
  position: relative;
  height: 72px;
  background: #cfd7dd;
  border-radius: 36px;
  box-shadow:
    inset 2px 8px 18px #00000023,
    inset 8px -12px 15px #feffff67;
  cursor: pointer;
  overflow: hidden;
  z-index: 1;
}

.swipe-component .swipe::before {
  content: "";
  position: absolute;
  inset: 0;
  padding: 3px;
  border-radius: 36px;
  background: linear-gradient(to bottom, #d3d8db, #e8ebf7);
  -webkit-mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  z-index: -1;
}

.swipe-component .circle {
  position: absolute;
  top: 8px;
  left: 8px;
  width: 58px;
  height: 58px;
  border-radius: 50%;
  background: #d5dbe1;
  box-shadow:
    inset 8px -2px 15px #ffffff30,
    inset 2px 12px 10px #ffffffc5;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 8;
  transition: left 0.5s ease;
  overflow: hidden;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.swipe-component .circle::before {
  content: "";
  position: absolute;
  inset: 0;
  padding: 2px;
  border-radius: 50%;
  background: linear-gradient(to right, #d8dce0, #e8eef5f8);
  -webkit-mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  z-index: 18 !important;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.swipe-component .circle svg {
  position: absolute;
  width: 28px;
  height: 28px;
  stroke: #8a9ba8;
  transition: opacity 0.5s ease;
}

.swipe-component .circle .lock {
  opacity: 1;
}

.swipe-component .circle .unlock {
  opacity: 0;
}

.swipe-component .swipe-text,
.swipe-component .welcome-text {
  position: absolute;
  top: 50%;
  left: 50%;
  font-size: 18px;
  font-weight: 500;
  color: #8a9ba8;
  pointer-events: none;
  transform: translate(-50%, -50%);
  transition: opacity 0.3s ease;
}

.swipe-component .welcome-text {
  opacity: 0;
  color: #333;
  font-weight: bold;
  transform: translate(-50%, -50%) scale(0.9);
  transition:
    opacity 0.4s ease,
    transform 0.4s ease;
}

.swipe-component input:checked + .swipe .circle {
  left: calc(100% - 67px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18);
}

.swipe-component input:checked + .swipe .circle .lock {
  opacity: 0;
}

.swipe-component input:checked + .swipe .circle .unlock {
  opacity: 1;
}

.swipe-component input:checked + .swipe .swipe-text {
  opacity: 0;
}

.swipe-component input:checked + .swipe .welcome-text {
  opacity: 1;
  transform: translate(-50%, -50%) scale(1);
}

</style>
<div class="swipe-component">
  <div class="swipe-wrapper">
    <label>
      <input type="checkbox" />
      <div class="swipe">
        <div class="circle">
          <svg
            class="blur-circle"
            viewBox="0 0 189 189"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              data-figma-bg-blur-radius="14"
              cx="94.5"
              cy="94.5"
              r="94.5"
              transform="rotate(180 94.5 94.5)"
              fill="white"
              fill-opacity="0.01"
            ></circle>
            <defs>
              <clipPath
                id="bgblur_0_1360_319_clip_path"
                transform="translate(14 14)"
              >
                <circle
                  cx="94.5"
                  cy="94.5"
                  r="94.5"
                  transform="rotate(180 94.5 94.5)"
                ></circle>
              </clipPath>
            </defs>
          </svg>
          <svg
            width="75"
            height="91"
            style="z-index: 99;"
            class="lock"
            viewBox="0 0 75 91"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M19 32V25C19 13.402 27.0589 4 37 4C46.9411 4 55 13.402 55 25V32"
              stroke="#969EA8"
              stroke-width="8"
              stroke-linecap="round"
            ></path>
            <path
              d="M4 62C4 50.215 4 44.3225 6.94358 40.6613C9.88716 37 14.6248 37 24.1 37H50.9C60.3751 37 65.1127 37 68.0564 40.6613C71 44.3225 71 50.215 71 62C71 73.785 71 79.6775 68.0564 83.3387C65.1127 87 60.3751 87 50.9 87H24.1C14.6248 87 9.88716 87 6.94358 83.3387C4 79.6775 4 73.785 4 62Z"
              stroke="#969EA8"
              stroke-width="8"
            ></path>
          </svg>

          <svg
            class="unlock"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M2 16C2 13.1716 2 11.7574 2.87868 10.8787C3.75736 10 5.17157 10 8 10H16C18.8284 10 20.2426 10 21.1213 10.8787C22 11.7574 22 13.1716 22 16C22 18.8284 22 20.2426 21.1213 21.1213C20.2426 22 18.8284 22 16 22H8C5.17157 22 3.75736 22 2.87868 21.1213C2 20.2426 2 18.8284 2 16Z"
              stroke-width="1.5"
            ></path>
            <path
              d="M6 10V8C6 4.68629 8.68629 2 12 2C14.7958 2 17.1449 3.91216 17.811 6.5"
              stroke-width="1.5"
              stroke-linecap="round"
            ></path>
          </svg>
        </div>
        <span class="swipe-text">Swipe to confirm</span>
        <span class="welcome-text"
          ><svg
            width="20px"
            height="20px"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M7.68377 0.0513439C8.20771 -0.123304 8.77403 0.159856 8.94868 0.683799L9.94868 3.6838C10.1233 4.20774 9.84017 4.77406 9.31622 4.94871C8.79228 5.12336 8.22596 4.8402 8.05131 4.31625L7.05131 1.31625C6.87667 0.792312 7.15983 0.225992 7.68377 0.0513439Z"
              fill="#0F0F0F"
            ></path>
            <path
              d="M20.8596 9.54591L16.9706 13.435C16.58 13.8255 15.9469 13.8255 15.5563 13.435C15.1658 13.0445 15.1658 12.4113 15.5563 12.0208L19.4454 8.1317C20.4217 7.15539 20.4217 5.57247 19.4454 4.59616C18.4691 3.61985 16.8862 3.61985 15.9099 4.59616L12.0208 8.48525C11.6303 8.87578 10.9971 8.87578 10.6066 8.48525C10.2161 8.09473 10.2161 7.46156 10.6066 7.07104L14.4957 3.18195C16.253 1.42459 19.1023 1.42459 20.8596 3.18195C22.617 4.93931 22.617 7.78855 20.8596 9.54591Z"
              fill="#0F0F0F"
            ></path>
            <path
              d="M3.18198 14.4957L7.07106 10.6066C7.46159 10.216 8.09475 10.216 8.48528 10.6066C8.8758 10.9971 8.8758 11.6303 8.48528 12.0208L4.59619 15.9099C3.61988 16.8862 3.61988 18.4691 4.59619 19.4454C5.5725 20.4217 7.15541 20.4217 8.13172 19.4454L12.0208 15.5563C12.4113 15.1658 13.0445 15.1658 13.435 15.5563C13.8256 15.9468 13.8256 16.58 13.435 16.9705L9.54594 20.8596C7.78858 22.617 4.93934 22.617 3.18198 20.8596C1.42462 19.1023 1.42462 16.253 3.18198 14.4957Z"
              fill="#0F0F0F"
            ></path>
            <path
              d="M2.29289 2.29292C2.68341 1.9024 3.31658 1.9024 3.7071 2.29292L6.7071 5.29292C7.09763 5.68344 7.09763 6.31661 6.7071 6.70713C6.31658 7.09766 5.68341 7.09766 5.29289 6.70713L2.29289 3.70713C1.90237 3.31661 1.90237 2.68344 2.29289 2.29292Z"
              fill="#0F0F0F"
            ></path>
            <path
              d="M20.2929 21.7071C20.6834 22.0977 21.3166 22.0977 21.7071 21.7071C22.0976 21.3166 22.0976 20.6834 21.7071 20.2929L18.7071 17.2929C18.3166 16.9024 17.6834 16.9024 17.2929 17.2929C16.9024 17.6834 16.9024 18.3166 17.2929 18.7071L20.2929 21.7071Z"
              fill="#0F0F0F"
            ></path>
            <path
              d="M15.0513 23.3163C15.226 23.8402 15.7923 24.1234 16.3162 23.9487C16.8402 23.7741 17.1233 23.2077 16.9487 22.6838L15.9487 19.6838C15.774 19.1599 15.2077 18.8767 14.6838 19.0513C14.1598 19.226 13.8767 19.7923 14.0513 20.3163L15.0513 23.3163Z"
              fill="#0F0F0F"
            ></path>
            <path
              d="M0.0513134 7.6838C-0.123334 8.20774 0.159826 8.77406 0.683769 8.94871L3.68377 9.94871C4.20771 10.1234 4.77403 9.8402 4.94868 9.31625C5.12333 8.79231 4.84017 8.22599 4.31622 8.05134L1.31622 7.05134C0.792281 6.8767 0.225961 7.15986 0.0513134 7.6838Z"
              fill="#0F0F0F"
            ></path>
            <path
              d="M23.3162 15.0513C23.8402 15.226 24.1233 15.7923 23.9487 16.3163C23.774 16.8402 23.2077 17.1234 22.6838 16.9487L19.6838 15.9487C19.1598 15.7741 18.8767 15.2077 19.0513 14.6838C19.226 14.1599 19.7923 13.8767 20.3162 14.0513L23.3162 15.0513Z"
              fill="#0F0F0F"
            ></path>
          </svg>
          Let's Go</span
        >
      </div>
    </label>
  </div>
</div>
