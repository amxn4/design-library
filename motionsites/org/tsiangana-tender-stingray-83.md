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
Component by Tsiangana: https://uiverse.io/Tsiangana/tender-stingray-83
*/

.card {
  width: 250px;
  height: 25px;
  border-radius: 15px;
  background: #e0e0e0;
  box-shadow:
    inset 11px 11px 22px #a4a4a4,
    inset -11px -11px 22px #ffffff;
  /*overflow-x: hidden;*/
}

.card .progress {
  padding: 12.5px;
  width: 0px;
  border-radius: 15px;
  background: linear-gradient(145deg, #7ccf25, #68ae20);
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.4);
  animation: grow 10s ease-in-out 5s infinite;
}

.card .progress:after {
  content: "Loading";
  position: absolute;
  margin-left: 70px;
  margin-top: 30px;
  font-size: 22px;
  font-weight: 600;
  color: #71706c;
}

.card .progress:before {
  content: "Please Wait...";
  position: absolute;
  margin-left: 76px;
  margin-top: 60px;
  font-size: 11px;
  font-weight: 600;
  color: #71706c;
}

.card:after {
  content: "🚀";
  position: absolute;
  margin-top: -70px;
  margin-left: 0px;
  padding: 5px 10px;
  border-radius: 10px;
  background: linear-gradient(145deg, #f0f0f0, #cacaca);
  box-shadow:
    5px 5px 7px #bababa,
    -5px -5px 7px #ffffff;
  animation: move 10s ease-in-out 5s infinite;
}

@keyframes move {
  0% {
    margin-left: 0px;
  }
  100% {
    margin-left: 220px;
  }
}

@keyframes grow {
  0% {
    width: 0px;
  }
  100% {
    width: 250px;
  }
}

</style>
<div class="card">
  <div class="progress"><div></div></div>
</div>
