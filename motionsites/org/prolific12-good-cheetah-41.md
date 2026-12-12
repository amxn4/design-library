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
Component by Prolific12: https://uiverse.io/Prolific12/good-cheetah-41
*/

.button {
  cursor: pointer;
  padding: 15px 25px;
  border-radius: 10px;
  position: relative;
  display: inline-block;
  outline: none;
  vertical-align: middle;
  text-decoration: none;
  font-family: inherit;
  border: 1px solid black;
  color: #382b22;
  font-weight: 600;
  box-shadow: 10px 10px 10px 5px;
  border-style: hidden;
  text-shadow: 5px 5px 5px;
  font-size: 25px;
  display: flex;
  align-items: center;
  justify-content: space-evenly;
}
.send {
  width: 25px;
  height: 25px;
}

.button:hover {
  text-shadow: 0px 0px 0px !important;
  transition: 0.3s ease-in-out;
  box-shadow: 0px 0px 0px 0px;
}
/* .button:hover{

  transition: 0.5s ease-in-out;
} */

</style>
<button class="button active">
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    viewBox="0 0 24 24"
    version="1.1"
    id="svg8"
    height="24"
    class="send"
  >
    <defs id="defs2"></defs>
    <g
      transform="translate(0.01024069,-410.64611)"
      style="display:inline"
      id="g2058"
    >
      <path
        style="color:#000000;font-style:normal;font-variant:normal;
  font-weight:normal;font-stretch:normal;font-size:medium;
  line-height:normal;font-family:sans-serif;font-variant-ligatures:normal;
  font-variant-position:normal;font-variant-caps:normal;
  font-variant-numeric:normal;font-variant-alternates:normal;
  font-variant-east-asian:normal;font-feature-settings:normal;
  font-variation-settings:normal;text-indent:0;text-align:start;
  text-decoration:none;text-decoration-line:none;text-decoration-style:solid;
  text-decoration-color:#000000;letter-spacing:normal;word-spacing:normal;
  text-transform:none;writing-mode:lr-tb;direction:ltr;text-orientation:mixed;
  dominant-baseline:auto;baseline-shift:baseline;text-anchor:start;white-space:normal;
  shape-padding:0;shape-margin:0;inline-size:0;clip-rule:nonzero;display:inline;overflow:visible;
  visibility:visible;opacity:1;isolation:auto;mix-blend-mode:normal;color-interpolation:sRGB;
  color-interpolation-filters:linearRGB;solid-color:#000000;solid-opacity:1;vector-effect:none;
  fill:#000000;fill-opacity:1;fill-rule:nonzero;stroke:none;stroke-linecap:round;stroke-linejoin:round;
  stroke-miterlimit:4;stroke-dasharray:none;stroke-dashoffset:0;stroke-opacity:1;color-rendering:auto;
  image-rendering:auto;shape-rendering:auto;text-rendering:auto;enable-background:accumulate;
  stop-color:#000000;stop-opacity:1"
        id="path2023"
        d="m 1.99075,420.60497 c -0.0179,0.54935 0.30654,
  1.14996 0.87145,1.41007 l 6.6733,3.07149 3.01902,6.67608 
  c 0.25617,0.56658 0.85532,0.89478 1.40456,0.87975 0.54924
  ,-0.0151 1.1287,-0.37594 1.35344,-0.95571 l 6.57803,
  -16.96642 c 0.22514,-0.58088 0.047,-1.23606 -0.34251,
  -1.62689 -0.43046,-0.46849 -1.10806,-0.53267 -1.6269,
  -0.348 L 2.95196,419.2543 c -0.6898,0.29516 -0.94072,
  0.75433 -0.96121,1.35067 z m 2.78699,0.0911 14.86029,
  -5.69828 -5.75492,14.84787 -2.67927,-5.92202 c -0.0993,
  -0.21922 -0.27436,-0.39526 -0.49301,-0.49584 z"
      ></path>
    </g>
  </svg>
  Send Message
</button>
