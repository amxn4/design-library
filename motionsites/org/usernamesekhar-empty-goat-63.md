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
Component by UserNameSekhar: https://uiverse.io/UserNameSekhar/empty-goat-63
*/

.container {
  width: 100%;
  height: 100%;
  --s: 50px;
  --c1: #34495e;
  --c2: #e74c3c;
  --c3: #f1c40f;
  --c4: #2ecc71;

  background:
    linear-gradient(45deg, var(--c1) 25%, transparent 25%),
    linear-gradient(-45deg, var(--c1) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, var(--c1) 75%),
    linear-gradient(-45deg, transparent 75%, var(--c1) 75%),
    linear-gradient(45deg, var(--c2) 25%, transparent 25%) 0 var(--s),
    linear-gradient(-45deg, var(--c2) 25%, transparent 25%) 0 var(--s),
    linear-gradient(45deg, transparent 75%, var(--c2) 75%) 0 var(--s),
    linear-gradient(-45deg, transparent 75%, var(--c2) 75%) 0 var(--s),
    linear-gradient(45deg, var(--c3) 25%, transparent 25%) var(--s) var(--s),
    linear-gradient(-45deg, var(--c3) 25%, transparent 25%) var(--s) var(--s),
    linear-gradient(45deg, transparent 75%, var(--c3) 75%) var(--s) var(--s),
    linear-gradient(-45deg, transparent 75%, var(--c3) 75%) var(--s) var(--s),
    linear-gradient(45deg, var(--c4) 25%, transparent 25%) var(--s) 0,
    linear-gradient(-45deg, var(--c4) 25%, transparent 25%) var(--s) 0,
    linear-gradient(45deg, transparent 75%, var(--c4) 75%) var(--s) 0,
    linear-gradient(-45deg, transparent 75%, var(--c4) 75%) var(--s) 0;

  background-size: calc(2 * var(--s)) calc(2 * var(--s));
  background-color: var(--c1);
}

</style>
<div class="container"></div>
