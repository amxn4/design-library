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
Component by zombie223: https://uiverse.io/zombie223/stale-badger-47
*/

.lds-spinner {
  height: 250px;
  width: 250px;
  display: flex;
  justify-content: center;
  align-items: center;
  padding-right: 50px;
  padding-bottom: 20px;
}

.lds-spinner div {
  transform-origin: 30px 20px;
}

.lds-spinner div:after {
  content: " ";
  display: block;
  position: absolute;
  top: 2px;
  left: 37px;
  width: 6px;
  height: 19px;
  border-radius: 20%;
  animation: color 1.2s ease-in-out infinite;
}

.lds-spinner div:nth-child(1) {
  transform: rotate(0deg);
  animation-delay: -1.1s;
}

.lds-spinner div:nth-child(2) {
  transform: rotate(30deg);
  animation-delay: -1s;
}

.lds-spinner div:nth-child(3) {
  transform: rotate(60deg);
  animation-delay: -0.9s;
}

.lds-spinner div:nth-child(4) {
  transform: rotate(90deg);
  animation-delay: -0.8s;
}

.lds-spinner div:nth-child(5) {
  transform: rotate(120deg);
  animation-delay: -0.7s;
}

.lds-spinner div:nth-child(6) {
  transform: rotate(150deg);
  animation-delay: -0.6s;
}

.lds-spinner div:nth-child(7) {
  transform: rotate(180deg);
  animation-delay: -0.5s;
}

.lds-spinner div:nth-child(8) {
  transform: rotate(210deg);
  animation-delay: -0.4s;
}

.lds-spinner div:nth-child(9) {
  transform: rotate(240deg);
  animation-delay: -0.3s;
}

.lds-spinner div:nth-child(10) {
  transform: rotate(270deg);
  animation-delay: -0.2s;
}

.lds-spinner div:nth-child(11) {
  transform: rotate(300deg);
  animation-delay: -0.1s;
}

.lds-spinner div:nth-child(12) {
  transform: rotate(330deg);
  animation-delay: 0s;
}

.lds-spinner div:nth-child(12)::after {
  animation-delay: 0s;
}

.lds-spinner div:nth-child(1)::after {
  animation-delay: -1.1s;
}

.lds-spinner div:nth-child(2)::after {
  animation-delay: -1s;
}

.lds-spinner div:nth-child(3)::after {
  animation-delay: -0.9s;
}

.lds-spinner div:nth-child(4)::after {
  animation-delay: -0.8s;
}

.lds-spinner div:nth-child(5)::after {
  animation-delay: -0.7s;
}

.lds-spinner div:nth-child(6)::after {
  animation-delay: -0.6s;
}

.lds-spinner div:nth-child(7)::after {
  animation-delay: -0.5s;
}

.lds-spinner div:nth-child(8)::after {
  animation-delay: -0.4s;
}

.lds-spinner div:nth-child(9)::after {
  animation-delay: -0.3s;
}

.lds-spinner div:nth-child(10)::after {
  animation-delay: -0.2s;
}

.lds-spinner div:nth-child(11)::after {
  animation-delay: -0.1s;
}

@keyframes color {
  0% {
    background-color: darkcyan;
  }

  100% {
    background-color: white;
  }
}
</style>
<div class="container">
  <div class="lds-spinner">
    <div></div>
    <div></div>
    <div></div>
    <div></div>
    <div></div>
    <div></div>
    <div></div>
    <div></div>
    <div></div>
    <div></div>
    <div></div>
    <div></div>
  </div>
</div>