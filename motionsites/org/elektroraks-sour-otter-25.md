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
Component by ElektroRaks: https://uiverse.io/ElektroRaks/sour-otter-25
*/

.card {
  width: 11.875em;
  height: 15.875em;
  background: linear-gradient(135deg, #1afbf0, #da00ff);
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
}

.box {
  width: 100%;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.074);
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(20px);
}

.content {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
  height: 100%;
  padding: 10px;
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
  clip-path: polygon(54% 27%, 100% 50%, 100% 100%, 51% 74%, 0 50%, 0% 0%);
  transition: 0.5s;
  line-height: 1.2;
}

.card-title {
  width: 100%;
  font-weight: bold;
  color: white;
  display: block;
  padding-top: 6.3em;
  font-size: 1.2em;
  transform: rotate(34deg);
  transition: 0.5s;
  margin-left: 25%;
}

.text {
  color: white;
  opacity: 0;
  transition: 0.5s;
}

.card:hover .content {
  clip-path: polygon(100% 0, 100% 50%, 100% 100%, 0% 100%, 0 50%, 0% 0%);
}

.card:hover .card-title {
  padding-top: 1em;
  margin-left: 0%;
  transform: rotate(0deg);
}

.card:hover .text {
  opacity: 1;
}
</style>
<div class="card">
     <div class="box">
          <div class="content">
               <span class="card-title">CSS Clip-Path </span>
          <div class="text">
               <strong>ELEKTRO RAKS</strong>
               <p>Custom card</p>
          </div>
          </div>
     </div>
</div>