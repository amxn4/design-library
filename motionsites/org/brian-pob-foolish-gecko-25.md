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
Component by Brian-Pob: https://uiverse.io/Brian-Pob/foolish-gecko-25
*/

.card {
  --border-radius: 1.25rem;
  --border-width: 0.5rem;

  position: relative;

  width: 190px;
  height: 254px;
  border-radius: var(--border-radius);
  padding: 20px;

  background: rgb(5, 6, 45);
  color: white;
}

.card::before {
  content: "";
  position: absolute;
  z-index: -1;
  inset: 0;

  background-image: linear-gradient(144deg, #af40ff, #5b42f3 50%, #00ddeb);
  box-shadow: rgba(151, 65, 252, 0.2) 0 15px 30px -5px;

  margin: calc(-1 * var(--border-width));
  border-radius: calc(var(--border-radius) + var(--border-width));
}

</style>
<div class="card">
  I am made with only one div. I also use calc for my radius so it's always
  perfectly sized!
</div>
