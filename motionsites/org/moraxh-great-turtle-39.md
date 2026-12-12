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
Component by moraxh: https://uiverse.io/moraxh/great-turtle-39
*/

#ghost {
  position: relative;
  scale: 0.8;
}

#red {
  animation: upNDown infinite 0.5s;
  position: relative;
  width: 140px;
  height: 140px;
  display: grid;
  grid-template-columns: repeat(14, 1fr);
  grid-template-rows: repeat(14, 1fr);
  grid-column-gap: 0px;
  grid-row-gap: 0px;
  grid-template-areas:
    "a1  a2  a3  a4  a5  top0  top0  top0  top0  a10 a11 a12 a13 a14"
    "b1  b2  b3  top1 top1 top1 top1 top1 top1 top1 top1 b12 b13 b14"
    "c1 c2 top2 top2 top2 top2 top2 top2 top2 top2 top2 top2 c13 c14"
    "d1 top3 top3 top3 top3 top3 top3 top3 top3 top3 top3 top3 top3 d14"
    "e1 top3 top3 top3 top3 top3 top3 top3 top3 top3 top3 top3 top3 e14"
    "f1 top3 top3 top3 top3 top3 top3 top3 top3 top3 top3 top3 top3 f14"
    "top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4"
    "top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4"
    "top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4"
    "top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4"
    "top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4"
    "top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4 top4"
    "st0 st0 an4 st1 an7 st2 an10 an10 st3 an13 st4 an16 st5 st5"
    "an1 an2 an3 an5 an6 an8 an9 an9 an11 an12 an14 an15 an17 an18";
}

@keyframes upNDown {
  0%,
  49% {
    transform: translateY(0px);
  }
  50%,
  100% {
    transform: translateY(-10px);
  }
}

#top0,
#top1,
#top2,
#top3,
#top4,
#st0,
#st1,
#st2,
#st3,
#st4,
#st5 {
  background-color: blue;
}

#top0 {
  grid-area: top0;
}
#top1 {
  grid-area: top1;
}
#top2 {
  grid-area: top2;
}
#top3 {
  grid-area: top3;
}
#top4 {
  grid-area: top4;
}
#st0 {
  grid-area: st0;
}
#st1 {
  grid-area: st1;
}
#st2 {
  grid-area: st2;
}
#st3 {
  grid-area: st3;
}
#st4 {
  grid-area: st4;
}
#st5 {
  grid-area: st5;
}

#an1,
#an18,
#an6,
#an12,
#an7,
#an13,
#an8,
#an11 {
  animation: flicker0 infinite 0.5s;
}

#an2,
#an3,
#an4,
#an10,
#an9,
#an5,
#an15,
#an16,
#an17 {
  animation: flicker1 infinite 0.5s;
}

#an1 {
  grid-area: an1;
}
#an2 {
  grid-area: an2;
}
#an3 {
  grid-area: an3;
}
#an4 {
  grid-area: an4;
}
#an5 {
  grid-area: an5;
}
#an6 {
  grid-area: an6;
}
#an7 {
  grid-area: an7;
}
#an8 {
  grid-area: an8;
}
#an9 {
  grid-area: an9;
}
#an10 {
  grid-area: an10;
}
#an11 {
  grid-area: an11;
}
#an12 {
  grid-area: an12;
}
#an13 {
  grid-area: an13;
}
#an14 {
  grid-area: an14;
}
#an15 {
  grid-area: an15;
}
#an16 {
  grid-area: an16;
}
#an17 {
  grid-area: an17;
}
#an18 {
  grid-area: an18;
}

@keyframes flicker0 {
  0%,
  49% {
    background-color: blue;
  }
  50%,
  100% {
    background-color: transparent;
  }
}

@keyframes flicker1 {
  0%,
  49% {
    background-color: transparent;
  }
  50%,
  100% {
    background-color: blue;
  }
}

#eye,
#eye1 {
  width: 40px;
  height: 50px;
  position: absolute;
  top: 30px;
}

#eye {
  left: 20px;
}

#eye1 {
  right: 20px;
}

#eye::before,
#eye1::before {
  content: "";
  background-color: blue;
  width: 20px;
  height: 50px;
  transform: translateX(10px);
  display: block;
  position: absolute;
}

#eye::after,
#eye1::after {
  content: "";
  background-color: blue;
  width: 40px;
  height: 30px;
  transform: translateY(10px);
  display: block;
  position: absolute;
}

#pupil,
#pupil1 {
  width: 20px;
  height: 20px;
  background-color: #fcc78b;
  position: absolute;
  top: 50px;
  z-index: 1;
}

#pupil {
  left: 30px;
}

#pupil1 {
  right: 30px;
}

#mouth1,
#mouth2,
#mouth3,
#mouth4,
#mouth5,
#mouthstart,
#mouthend {
  width: 20px;
  height: 10px;
  background-color: #fcc78b;
  position: absolute;
  z-index: 1;
  top: 100px;
}

#mouthstart,
#mouthend {
  width: 10px;
}

#mouthstart {
  left: 10px;
}

#mouth1 {
  top: 90px;
  left: 20px;
}

#mouth2 {
  left: 40px;
}

#mouth3 {
  top: 90px;
  left: 60px;
}

#mouth4 {
  left: 80px;
}

#mouth5 {
  top: 90px;
  left: 100px;
}

#mouthend {
  left: 120px;
}

#shadow {
  background-color: black;
  width: 140px;
  height: 140px;
  position: absolute;
  border-radius: 50%;
  transform: rotateX(80deg);
  filter: blur(20px);
  top: 80%;
  animation: shadowMovement infinite 0.5s;
}

@keyframes shadowMovement {
  0%,
  49% {
    opacity: 0.5;
  }
  50%,
  100% {
    opacity: 0.2;
  }
}

</style>
<div id="ghost">
  <div id="red">
    <div id="pupil"></div>
    <div id="pupil1"></div>
    <div id="eye"></div>
    <div id="eye1"></div>
    <div id="top0"></div>
    <div id="top1"></div>
    <div id="top2"></div>
    <div id="top3"></div>
    <div id="top4"></div>
    <div id="st0"></div>
    <div id="st1"></div>
    <div id="st2"></div>
    <div id="st3"></div>
    <div id="st4"></div>
    <div id="st5"></div>
    <div id="an1"></div>
    <div id="an2"></div>
    <div id="an3"></div>
    <div id="an4"></div>
    <div id="an5"></div>
    <div id="an6"></div>
    <div id="an7"></div>
    <div id="an8"></div>
    <div id="an9"></div>
    <div id="an10"></div>
    <div id="an11"></div>
    <div id="an12"></div>
    <div id="an13"></div>
    <div id="an14"></div>
    <div id="an15"></div>
    <div id="an16"></div>
    <div id="an17"></div>
    <div id="an18"></div>
    <div id="mouthstart"></div>
    <div id="mouth1"></div>
    <div id="mouth2"></div>
    <div id="mouth3"></div>
    <div id="mouth4"></div>
    <div id="mouth5"></div>
    <div id="mouthend"></div>
  </div>
  <div id="shadow"></div>
</div>
