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
Component by jasmingohel: https://uiverse.io/jasmingohel/hot-quail-97
*/

.button-wrapper {
  display: flex;
  justify-content: center;
  margin: 20px;
}

.button {
  position: relative;
  padding: 10px 14px;
  min-width: 14em;
  min-height: 5em;
  font: inherit;
  cursor: pointer;
  margin: 10px;
  border-radius: 20px;
  border: 1px solid white;
  scale: 1.5;
  overflow: hidden;
  box-shadow: inset 10px -4px 2px -7px white;
}
button-wrapper::before {
  content: "+";
  position: absolute;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 48px;
  top: 0px;
  left: -5px;
  right: -5px;
  bottom: -5px;
  z-index: 20;
  background: linear-gradient(90deg, #03a9f4, #ffeb3b, #f441af, #03a9f4);
  border-radius: 10px;
  filter: blur(20px);
  opacity: 10;
  rotate: 0;
  transition: all 0.5s ease-out;
}
.button-wrapper:hover::before {
  filter: blur(20px);
  opacity: 1;
  transition-delay: 1s;
  transition: all 0.5s ease-out;
  animation: animate 6s linear infinite;
}

@keyframes animate {
  0% {
    background-position: 0%;
  }

  100% {
    background-position: 400%;
  }
}
.button:hover {
  --glow-color: rgb(217, 176, 255);
  --glow-spread-color: rgba(191, 123, 255, 0.781);

  transition: all 1s ease;
}
.first-layer {
  position: relative;
  overflow: hidden;
  z-index: 2;
  padding: 8px 19px;
  color: #fff;
  font-size: 23px;
  background-image: linear-gradient(180deg, #131313, #363736);
  border-radius: 20px;
  background-position: left;
  transition: all 1s ease;
  height: 50px;
  width: 200px;
}
.first-layer:before {
  content: "";
  position: absolute;
  opacity: 0;
  top: 0;
  left: -100px;
  width: 80px;
  height: 100%;
  background: rgba(255, 255, 255, 0.3);
  transform: skewX(-30deg);
  animation-name: slide;
  animation-duration: 5s;
  animation-timing-function: ease-in-out;
  animation-delay: 0.3s;
  animation-iteration-count: infinite;
  animation-direction: alternate;
  background: linear-gradient(
    to right,
    rgba(255, 255, 255, 0.13) 0%,
    rgba(255, 255, 255, 0.13) 77%,
    rgba(255, 255, 255, 0.5) 92%,
    rgba(255, 255, 255, 0) 100%
  );
}
.second-layer {
  position: absolute;
  z-index: 1;
  bottom: 4px;
  left: 6px;
  top: 5px;
  border-radius: 10px;
  padding-top: 6px;
  width: calc(100% - 12px);
  height: calc(100% - 10px);
  background: #262626;
  box-shadow: 5px 8px 5px -6px rgba(0, 0, 0, 0.75);
}

.third-layer {
  position: absolute;
  z-index: 0;
  top: -95px;
  left: -30px;
  padding: 135px;
  border-radius: 10px;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background-image: linear-gradient(
    90deg,
    hsl(226, 66%, 64%),
    hsl(271, 66%, 64%),
    hsl(316, 66%, 64%),
    hsl(1, 66%, 64%),
    hsl(46, 64%, 64%),
    hsl(91, 83%, 64%),
    hsl(136, 31%, 64%),
    hsl(181, 41%, 64%)
  );
  opacity: 0.7;
  filter: blur(6px);
  transition: all 1s ease;
}
.button:hover .third-layer,
.button:focus .third-layer {
  animation: rotate 3s linear infinite;
  transition: all 1s ease;
}
.third-layer:before {
  content: "";
  position: absolute;
  background: white;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0.5;
}

.add {
  position: absolute;
  left: 10%;
  rotate: 0;
  transition: all 0.7s ease;
}
.cart-text {
  margin-left: 15px;
  transition: all 0.7s ease;
}
.cart-success-text {
  opacity: 0;
  font-size: 20px;
  overflow: hidden;
  position: relative;
}
.shadow {
  width: 350px;
  height: 115px;
  top: 37%;
  position: absolute;
  z-index: -1;
  background: linear-gradient(90deg, #03a9f4, #ffeb3b, #f441af, #03a9f4);
  border-radius: 40px;
  filter: blur(20px);
  opacity: 0;
  transition: 0.5s;
}
.button:hover .add {
  left: 45%;
  opacity: 1;
  scale: 2;
  rotate: 270deg;
  transition: all 0.7s ease;
}

.button:hover .cart-text {
  opacity: 0;
  scale: 2;
  transition: all 0.7s ease;
}
.button:focus .add {
  opacity: 0;
  transition: all 0.7s ease;
}
.button:focus .cart-text {
  display: none;
}
.button:focus .cart-success-text {
  color: #2fcc2f;
  opacity: 1;
  transition: all 0.7s ease;
}

.button:focus .first-layer:before {
  opacity: 0;
}

.button:hover ~ .shadow,
.button:focus ~ .shadow {
  filter: blur(20px);
  opacity: 1;
}

@keyframes slide {
  0% {
    left: -100px;
    top: 0;
  }
  50% {
    left: 220px;
    top: 0px;
  }
  100% {
    left: -100px;
    top: 0;
  }
}
@keyframes rotate {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

</style>
<div class="button-wrapper">
  <button class="button">
    <div class="first-layer">
      <span class="add">+</span>
      <span class="cart-text">Add to cart</span>
      <span class="cart-success-text">✓ Added to cart</span>
    </div>
    <div class="second-layer"></div>
    <div class="third-layer"></div>
  </button>
  <div class="shadow"></div>
</div>
