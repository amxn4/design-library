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
Component by joe-herbert: https://uiverse.io/joe-herbert/new-goose-94
*/

/*Card design*/
.card {
  width: 200px;
  height: 300px;
  background: lightgray;
  box-shadow: 0 4px 35px rgba(0, 0, 0, 0.2);
  position: relative;
  overflow: hidden;
}

.card > .child {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  transition: clip-path 0.6s;
  z-index: 1;
}

.card .card-1 {
  clip-path: polygon(0% 0%, 75% 0%, 0% 75%);
}

.card .card-1:hover {
  clip-path: polygon(0% 0%, 170% 0%, 0% 170%);
}

.card .card-1:has(~ .card-2:hover),
.card .card-1:has(~ .card-3:hover) {
  clip-path: polygon(0% 0%, 15% 0%, 0% 15%);
}

.card .card-2 {
  z-index: 0;
}

.card .card-3 {
  clip-path: polygon(25% 100%, 100% 25%, 100% 100%);
}

.card .card-3:hover {
  clip-path: polygon(-70% 100%, 100% -70%, 100% 100%);
}

.card .card-1:hover ~ .card-3,
.card .card-2:hover ~ .card-3 {
  clip-path: polygon(85% 100%, 100% 85%, 100% 100%);
}

/*Optional styles*/
.card {
  font: 30px Arial, Helvetica, sans-serif;
}

.card > .child {
  /*If using background image on card children*/
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  transition: all 0.6s;
}

.card .card-1 {
  background-color: #23a;
  color: white;
  padding-top: 30%;
  padding-left: 20%;
}

.card .card-1:hover {
  padding-top: 65%;
  padding-left: 48%;
}

.card .card-2 {
  padding-top: 65%;
  padding-left: 48%;
  background-color: #f16;
}

.card .card-3 {
  padding-top: 100%;
  padding-left: 76%;
  background-color: #dd2;
}

.card .card-3:hover {
  padding-top: 65%;
  padding-left: 48%;
}

</style>
<div class="card">
  <div class="child card-1">1</div>
  <div class="child card-2">2</div>
  <div class="child card-3">3</div>
</div>
