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
Component by SrWitty: https://uiverse.io/SrWitty/nasty-insect-63
*/

/* ! tailwindcss v3.4.14 | MIT License | s://tailwindcss.com */
*,
::after,
::before {
  box-sizing: border-box;
  border-width: 0;
  border-style: solid;
  border-color: #e5e7eb;
}
::after,
::before {
  --tw-content: "";
}
:host,
html {
  line-height: 1.5;
  -webkit-text-size-adjust: 100%;
  -moz-tab-size: 4;
  tab-size: 4;
  font-family: ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji",
    "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
  font-feature-settings: normal;
  font-variation-settings: normal;
  -webkit-tap-highlight-color: transparent;
}
body {
  margin: 0;
  line-height: inherit;
}
hr {
  height: 0;
  color: inherit;
  border-top-width: 1px;
}
abbr:where([title]) {
  -webkit-text-decoration: underline dotted;
  text-decoration: underline dotted;
}
h1,
h2,
h3,
h4,
h5,
h6 {
  font-size: inherit;
  font-weight: inherit;
}
a {
  color: inherit;
  text-decoration: inherit;
}
b,
strong {
  font-weight: bolder;
}
code,
kbd,
pre,
samp {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas,
    "Liberation Mono", "Courier New", monospace;
  font-feature-settings: normal;
  font-variation-settings: normal;
  font-size: 1em;
}
small {
  font-size: 80%;
}
sub,
sup {
  font-size: 75%;
  line-height: 0;
  position: relative;
  vertical-align: baseline;
}
sub {
  bottom: -0.25em;
}
sup {
  top: -0.5em;
}
table {
  text-indent: 0;
  border-color: inherit;
  border-collapse: collapse;
}
button,
input,
optgroup,
select,
textarea {
  font-family: inherit;
  font-feature-settings: inherit;
  font-variation-settings: inherit;
  font-size: 100%;
  font-weight: inherit;
  line-height: inherit;
  letter-spacing: inherit;
  color: inherit;
  margin: 0;
  padding: 0;
}
button,
select {
  text-transform: none;
}
button,
input:where([type="button"]),
input:where([type="reset"]),
input:where([type="submit"]) {
  -webkit-appearance: button;
  background-color: transparent;
  background-image: none;
}
:-moz-focusring {
  outline: auto;
}
:-moz-ui-invalid {
  box-shadow: none;
}
progress {
  vertical-align: baseline;
}
::-webkit-inner-spin-button,
::-webkit-outer-spin-button {
  height: auto;
}
[type="search"] {
  -webkit-appearance: textfield;
  outline-offset: -2px;
}
::-webkit-search-decoration {
  -webkit-appearance: none;
}
::-webkit-file-upload-button {
  -webkit-appearance: button;
  font: inherit;
}
summary {
  display: list-item;
}
blockquote,
dd,
dl,
figure,
h1,
h2,
h3,
h4,
h5,
h6,
hr,
p,
pre {
  margin: 0;
}
fieldset {
  margin: 0;
  padding: 0;
}
legend {
  padding: 0;
}
menu,
ol,
ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
dialog {
  padding: 0;
}
textarea {
  resize: vertical;
}
input::placeholder,
textarea::placeholder {
  opacity: 1;
  color: #9ca3af;
}
[role="button"],
button {
  cursor: pointer;
}
:disabled {
  cursor: default;
}
audio,
canvas,
embed,
iframe,
img,
object,
svg,
video {
  display: block;
  vertical-align: middle;
}
img,
video {
  max-width: 100%;
  height: auto;
}
[hidden]:where(:not([hidden="until-found"])) {
  display: none;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}
.absolute {
  position: absolute;
}
.relative {
  position: relative;
}
.inset-0 {
  inset: 0px;
}
.inset-1 {
  inset: 0.25rem;
}
.inset-1\.5 {
  inset: 0.375rem;
}
.bottom-2 {
  bottom: 0.5rem;
}
.left-2 {
  left: 0.5rem;
}
.left-4 {
  left: 1rem;
}
.right-2 {
  right: 0.5rem;
}
.right-3 {
  right: 0.75rem;
}
.top-2 {
  top: 0.5rem;
}
.top-5 {
  top: 1.25rem;
}
.mt-4 {
  margin-top: 1rem;
}
.flex {
  display: flex;
}
.inline-flex {
  display: inline-flex;
}
.h-1 {
  height: 0.25rem;
}
.h-12 {
  height: 3rem;
}
.h-14 {
  height: 3.5rem;
}
.h-2 {
  height: 0.5rem;
}
.min-h-screen {
  min-height: 100vh;
}
.w-1 {
  width: 0.25rem;
}
.w-24 {
  width: 6rem;
}
.w-28 {
  width: 7rem;
}
.w-3 {
  width: 0.75rem;
}
.w-4 {
  width: 1rem;
}
.cursor-pointer {
  cursor: pointer;
}
.flex-col {
  flex-direction: column;
}
.flex-wrap {
  flex-wrap: wrap;
}
.items-center {
  align-items: center;
}
.justify-center {
  justify-content: center;
}
.gap-20 {
  gap: 5rem;
}
.rounded-2xl {
  border-radius: 1rem;
}
.rounded-full {
  border-radius: 9999px;
}
.rounded-xl {
  border-radius: 0.75rem;
}
.bg-emerald-500\/30 {
  background-color: rgb(16 185 129 / 0.3);
}
.bg-gray-600\/50 {
  background-color: rgb(75 85 99 / 0.5);
}
.bg-gray-900\/90 {
  background-color: rgb(17 24 39 / 0.9);
}
.bg-gradient-to-b {
  background-image: linear-gradient(to bottom, var(--tw-gradient-stops));
}
.bg-gradient-to-br {
  background-image: linear-gradient(to bottom right, var(--tw-gradient-stops));
}
.bg-gradient-to-r {
  background-image: linear-gradient(to right, var(--tw-gradient-stops));
}
.bg-gradient-to-tr {
  background-image: linear-gradient(to top right, var(--tw-gradient-stops));
}
.from-black\/30 {
  --tw-gradient-from: rgb(0 0 0 / 0.3) var(--tw-gradient-from-position);
  --tw-gradient-to: rgb(0 0 0 / 0) var(--tw-gradient-to-position);
  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);
}
.from-gray-800 {
  --tw-gradient-from: #1f2937 var(--tw-gradient-from-position);
  --tw-gradient-to: rgb(31 41 55 / 0) var(--tw-gradient-to-position);
  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);
}
.from-slate-900 {
  --tw-gradient-from: #0f172a var(--tw-gradient-from-position);
  --tw-gradient-to: rgb(15 23 42 / 0) var(--tw-gradient-to-position);
  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);
}
.from-white\/20 {
  --tw-gradient-from: rgb(255 255 255 / 0.2) var(--tw-gradient-from-position);
  --tw-gradient-to: rgb(255 255 255 / 0) var(--tw-gradient-to-position);
  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);
}
.via-purple-900 {
  --tw-gradient-to: rgb(88 28 135 / 0) var(--tw-gradient-to-position);
  --tw-gradient-stops: var(--tw-gradient-from),
    #581c87 var(--tw-gradient-via-position), var(--tw-gradient-to);
}
.via-transparent {
  --tw-gradient-to: rgb(0 0 0 / 0) var(--tw-gradient-to-position);
  --tw-gradient-stops: var(--tw-gradient-from),
    transparent var(--tw-gradient-via-position), var(--tw-gradient-to);
}
.to-black\/0 {
  --tw-gradient-to: rgb(0 0 0 / 0) var(--tw-gradient-to-position);
}
.to-gray-900 {
  --tw-gradient-to: #111827 var(--tw-gradient-to-position);
}
.to-slate-900 {
  --tw-gradient-to: #0f172a var(--tw-gradient-to-position);
}
.to-transparent {
  --tw-gradient-to: transparent var(--tw-gradient-to-position);
}
.p-8 {
  padding: 2rem;
}
.text-lg {
  font-size: 1.125rem;
  line-height: 1.75rem;
}
.font-medium {
  font-weight: 500;
}
.tracking-wider {
  letter-spacing: 0.05em;
}
.text-cyan-500\/80 {
  color: rgb(6 182 212 / 0.8);
}
.text-emerald-500\/80 {
  color: rgb(16 185 129 / 0.8);
}
.text-violet-400\/80 {
  color: rgb(167 139 250 / 0.8);
}
.opacity-0 {
  opacity: 0;
}
.shadow-\[0_0_15px_rgba\(0\2c 0\2c 0\2c 0\.7\)\] {
  --tw-shadow: 0 0 15px rgba(0, 0, 0, 0.7);
  --tw-shadow-colored: 0 0 15px var(--tw-shadow-color);
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000),
    var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}
.shadow-\[0_8px_0_rgb\(0\2c
  0\2c
  0\2c
  0\.2\)\2c
  inset_0_2px_8px_rgba\(255\2c
  255\2c
  255\2c
  0\.1\)\] {
  --tw-shadow: 0 8px 0 rgb(0, 0, 0, 0.2),
    inset 0 2px 8px rgba(255, 255, 255, 0.1);
  --tw-shadow-colored: 0 8px 0 var(--tw-shadow-color),
    inset 0 2px 8px var(--tw-shadow-color);
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000),
    var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}
.shadow-\[inset_0_2px_8px_rgba\(0\2c 0\2c 0\2c 0\.6\)\] {
  --tw-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.6);
  --tw-shadow-colored: inset 0 2px 8px var(--tw-shadow-color);
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000),
    var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}
.ring-1 {
  --tw-ring-offset-shadow: var(--tw-ring-inset) 0 0 0
    var(--tw-ring-offset-width) var(--tw-ring-offset-color);
  --tw-ring-shadow: var(--tw-ring-inset) 0 0 0
    calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color);
  box-shadow: var(--tw-ring-offset-shadow), var(--tw-ring-shadow),
    var(--tw-shadow, 0 0 #0000);
}
.ring-2 {
  --tw-ring-offset-shadow: var(--tw-ring-inset) 0 0 0
    var(--tw-ring-offset-width) var(--tw-ring-offset-color);
  --tw-ring-shadow: var(--tw-ring-inset) 0 0 0
    calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color);
  box-shadow: var(--tw-ring-offset-shadow), var(--tw-ring-shadow),
    var(--tw-shadow, 0 0 #0000);
}
.ring-cyan-500\/0 {
  --tw-ring-color: rgb(6 182 212 / 0);
}
.ring-emerald-500\/0 {
  --tw-ring-color: rgb(16 185 129 / 0);
}
.backdrop-blur-sm {
  --tw-backdrop-blur: blur(4px);
  -webkit-backdrop-filter: var(--tw-backdrop-blur) var(--tw-backdrop-brightness)
    var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale)
    var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert)
    var(--tw-backdrop-opacity) var(--tw-backdrop-saturate)
    var(--tw-backdrop-sepia);
  backdrop-filter: var(--tw-backdrop-blur) var(--tw-backdrop-brightness)
    var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale)
    var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert)
    var(--tw-backdrop-opacity) var(--tw-backdrop-saturate)
    var(--tw-backdrop-sepia);
}
.transition-all {
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}
.transition-opacity {
  transition-property: opacity;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}
.duration-300 {
  transition-duration: 300ms;
}
.duration-500 {
  transition-duration: 500ms;
}
.ease-out {
  transition-timing-function: cubic-bezier(0, 0, 0.2, 1);
}
.\[box-shadow\:0_0_15px_rgba\(167\2c 139\2c 250\2c 0\.5\)\] {
  box-shadow: 0 0 15px rgba(167, 139, 250, 0.5);
}
.before\:absolute::before {
  content: var(--tw-content);
  position: absolute;
}
.before\:left-1::before {
  content: var(--tw-content);
  left: 0.25rem;
}
.before\:left-1\.5::before {
  content: var(--tw-content);
  left: 0.375rem;
}
.before\:top-1::before {
  content: var(--tw-content);
  top: 0.25rem;
}
.before\:top-1\.5::before {
  content: var(--tw-content);
  top: 0.375rem;
}
.before\:h-10::before {
  content: var(--tw-content);
  height: 2.5rem;
}
.before\:h-11::before {
  content: var(--tw-content);
  height: 2.75rem;
}
.before\:w-10::before {
  content: var(--tw-content);
  width: 2.5rem;
}
.before\:w-11::before {
  content: var(--tw-content);
  width: 2.75rem;
}
.before\:rounded-lg::before {
  content: var(--tw-content);
  border-radius: 0.5rem;
}
.before\:rounded-xl::before {
  content: var(--tw-content);
  border-radius: 0.75rem;
}
.before\:bg-gradient-to-b::before {
  content: var(--tw-content);
  background-image: linear-gradient(to bottom, var(--tw-gradient-stops));
}
.before\:bg-gradient-to-br::before {
  content: var(--tw-content);
  background-image: linear-gradient(to bottom right, var(--tw-gradient-stops));
}
.before\:from-gray-700::before {
  content: var(--tw-content);
  --tw-gradient-from: #374151 var(--tw-gradient-from-position);
  --tw-gradient-to: rgb(55 65 81 / 0) var(--tw-gradient-to-position);
  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);
}
.before\:from-gray-700\/90::before {
  content: var(--tw-content);
  --tw-gradient-from: rgb(55 65 81 / 0.9) var(--tw-gradient-from-position);
  --tw-gradient-to: rgb(55 65 81 / 0) var(--tw-gradient-to-position);
  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);
}
.before\:to-gray-800::before {
  content: var(--tw-content);
  --tw-gradient-to: #1f2937 var(--tw-gradient-to-position);
}
.before\:to-gray-800\/90::before {
  content: var(--tw-content);
  --tw-gradient-to: rgb(31 41 55 / 0.9) var(--tw-gradient-to-position);
}
.before\:shadow-\[inset_0_-2px_6px_rgba\(0\2c 0\2c 0\2c 0\.3\)\]::before {
  content: var(--tw-content);
  --tw-shadow: inset 0 -2px 6px rgba(0, 0, 0, 0.3);
  --tw-shadow-colored: inset 0 -2px 6px var(--tw-shadow-color);
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000),
    var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}
.before\:transition-all::before {
  content: var(--tw-content);
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}
.before\:duration-300::before {
  content: var(--tw-content);
  transition-duration: 300ms;
}
.before\:ease-out::before {
  content: var(--tw-content);
  transition-timing-function: cubic-bezier(0, 0, 0.2, 1);
}
.after\:absolute::after {
  content: var(--tw-content);
  position: absolute;
}
.after\:left-1::after {
  content: var(--tw-content);
  left: 0.25rem;
}
.after\:top-1::after {
  content: var(--tw-content);
  top: 0.25rem;
}
.after\:h-10::after {
  content: var(--tw-content);
  height: 2.5rem;
}
.after\:w-10::after {
  content: var(--tw-content);
  width: 2.5rem;
}
.after\:rounded-full::after {
  content: var(--tw-content);
  border-radius: 9999px;
}
.after\:bg-gradient-to-br::after {
  content: var(--tw-content);
  background-image: linear-gradient(to bottom right, var(--tw-gradient-stops));
}
.after\:from-gray-100::after {
  content: var(--tw-content);
  --tw-gradient-from: #f3f4f6 var(--tw-gradient-from-position);
  --tw-gradient-to: rgb(243 244 246 / 0) var(--tw-gradient-to-position);
  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);
}
.after\:to-gray-300::after {
  content: var(--tw-content);
  --tw-gradient-to: #d1d5db var(--tw-gradient-to-position);
}
.after\:shadow-\[2px_2px_8px_rgba\(0\2c 0\2c 0\2c 0\.3\)\]::after {
  content: var(--tw-content);
  --tw-shadow: 2px 2px 8px rgba(0, 0, 0, 0.3);
  --tw-shadow-colored: 2px 2px 8px var(--tw-shadow-color);
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000),
    var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}
.after\:transition-all::after {
  content: var(--tw-content);
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}
.after\:duration-500::after {
  content: var(--tw-content);
  transition-duration: 500ms;
}
.hover\:shadow-\[0_6px_0_rgb\(0\2c
  0\2c
  0\2c
  0\.2\)\2c
  inset_0_2px_8px_rgba\(255\2c
  255\2c
  255\2c
  0\.1\)\]:hover {
  --tw-shadow: 0 6px 0 rgb(0, 0, 0, 0.2),
    inset 0 2px 8px rgba(255, 255, 255, 0.1);
  --tw-shadow-colored: 0 6px 0 var(--tw-shadow-color),
    inset 0 2px 8px var(--tw-shadow-color);
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000),
    var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}
.hover\:after\:scale-95:hover::after {
  content: var(--tw-content);
  --tw-scale-x: 0.95;
  --tw-scale-y: 0.95;
  transform: translate(var(--tw-translate-x), var(--tw-translate-y))
    rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y))
    scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));
}
.active\:translate-y-2:active {
  --tw-translate-y: 0.5rem;
  transform: translate(var(--tw-translate-x), var(--tw-translate-y))
    rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y))
    scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));
}
.active\:shadow-\[0_2px_0_rgb\(0\2c 0\2c 0\2c 0\.2\)\]:active {
  --tw-shadow: 0 2px 0 rgb(0, 0, 0, 0.2);
  --tw-shadow-colored: 0 2px 0 var(--tw-shadow-color);
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000),
    var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}
.active\:after\:scale-90:active::after {
  content: var(--tw-content);
  --tw-scale-x: 0.9;
  --tw-scale-y: 0.9;
  transform: translate(var(--tw-translate-x), var(--tw-translate-y))
    rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y))
    scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));
}
.group:hover .group-hover\:text-cyan-400 {
  --tw-text-opacity: 1;
  color: rgb(34 211 238 / var(--tw-text-opacity));
}
.group:hover .group-hover\:text-emerald-400 {
  --tw-text-opacity: 1;
  color: rgb(52 211 153 / var(--tw-text-opacity));
}
.group:hover .group-hover\:text-violet-300 {
  --tw-text-opacity: 1;
  color: rgb(196 181 253 / var(--tw-text-opacity));
}
@keyframes ping {
  75%,
  100% {
    transform: scale(2);
    opacity: 0;
  }
}
.peer:checked ~ .peer-checked\:animate-ping {
  animation: ping 1s cubic-bezier(0, 0, 0.2, 1) infinite;
}
.peer:checked ~ .peer-checked\:bg-gradient-to-b {
  background-image: linear-gradient(to bottom, var(--tw-gradient-stops));
}
.peer:checked ~ .peer-checked\:bg-gradient-to-r {
  background-image: linear-gradient(to right, var(--tw-gradient-stops));
}
.peer:checked ~ .peer-checked\:from-gray-900 {
  --tw-gradient-from: #111827 var(--tw-gradient-from-position);
  --tw-gradient-to: rgb(17 24 39 / 0) var(--tw-gradient-to-position);
  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);
}
.peer:checked ~ .peer-checked\:from-violet-600 {
  --tw-gradient-from: #7c3aed var(--tw-gradient-from-position);
  --tw-gradient-to: rgb(124 58 237 / 0) var(--tw-gradient-to-position);
  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);
}
.peer:checked ~ .peer-checked\:to-fuchsia-600 {
  --tw-gradient-to: #c026d3 var(--tw-gradient-to-position);
}
.peer:checked ~ .peer-checked\:to-gray-800 {
  --tw-gradient-to: #1f2937 var(--tw-gradient-to-position);
}
.peer:checked ~ .peer-checked\:text-cyan-400 {
  --tw-text-opacity: 1;
  color: rgb(34 211 238 / var(--tw-text-opacity));
}
.peer:checked ~ .peer-checked\:text-emerald-400 {
  --tw-text-opacity: 1;
  color: rgb(52 211 153 / var(--tw-text-opacity));
}
.peer:checked ~ .peer-checked\:text-violet-400 {
  --tw-text-opacity: 1;
  color: rgb(167 139 250 / var(--tw-text-opacity));
}
.peer:checked ~ .peer-checked\:opacity-0 {
  opacity: 0;
}
.peer:checked ~ .peer-checked\:opacity-100 {
  opacity: 1;
}
.peer:checked
  ~ .peer-checked\:shadow-\[0_0_20px_rgba\(16\2c
  185\2c
  129\2c
  0\.7\)\] {
  --tw-shadow: 0 0 20px rgba(16, 185, 129, 0.7);
  --tw-shadow-colored: 0 0 20px var(--tw-shadow-color);
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000),
    var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}
.peer:checked
  ~ .peer-checked\:shadow-\[0_8px_0_rgb\(0\2c
  0\2c
  0\2c
  0\.2\)\2c
  inset_0_2px_8px_rgba\(6\2c
  182\2c
  212\2c
  0\.2\)\] {
  --tw-shadow: 0 8px 0 rgb(0, 0, 0, 0.2), inset 0 2px 8px rgba(6, 182, 212, 0.2);
  --tw-shadow-colored: 0 8px 0 var(--tw-shadow-color),
    inset 0 2px 8px var(--tw-shadow-color);
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000),
    var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}
.peer:checked ~ .peer-checked\:ring-2 {
  --tw-ring-offset-shadow: var(--tw-ring-inset) 0 0 0
    var(--tw-ring-offset-width) var(--tw-ring-offset-color);
  --tw-ring-shadow: var(--tw-ring-inset) 0 0 0
    calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color);
  box-shadow: var(--tw-ring-offset-shadow), var(--tw-ring-shadow),
    var(--tw-shadow, 0 0 #0000);
}
.peer:checked ~ .peer-checked\:ring-cyan-500\/50 {
  --tw-ring-color: rgb(6 182 212 / 0.5);
}
.peer:checked ~ .peer-checked\:ring-emerald-500\/50 {
  --tw-ring-color: rgb(16 185 129 / 0.5);
}
.peer:checked ~ .peer-checked\:before\:translate-x-12::before {
  content: var(--tw-content);
  --tw-translate-x: 3rem;
  transform: translate(var(--tw-translate-x), var(--tw-translate-y))
    rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y))
    scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));
}
.peer:checked ~ .peer-checked\:before\:translate-x-14::before {
  content: var(--tw-content);
  --tw-translate-x: 3.5rem;
  transform: translate(var(--tw-translate-x), var(--tw-translate-y))
    rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y))
    scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));
}
.peer:checked ~ .peer-checked\:before\:bg-gradient-to-b::before {
  content: var(--tw-content);
  background-image: linear-gradient(to bottom, var(--tw-gradient-stops));
}
.peer:checked ~ .peer-checked\:before\:bg-gradient-to-br::before {
  content: var(--tw-content);
  background-image: linear-gradient(to bottom right, var(--tw-gradient-stops));
}
.peer:checked ~ .peer-checked\:before\:from-cyan-500::before {
  content: var(--tw-content);
  --tw-gradient-from: #06b6d4 var(--tw-gradient-from-position);
  --tw-gradient-to: rgb(6 182 212 / 0) var(--tw-gradient-to-position);
  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);
}
.peer:checked ~ .peer-checked\:before\:from-emerald-500::before {
  content: var(--tw-content);
  --tw-gradient-from: #10b981 var(--tw-gradient-from-position);
  --tw-gradient-to: rgb(16 185 129 / 0) var(--tw-gradient-to-position);
  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);
}
.peer:checked ~ .peer-checked\:before\:to-blue-600::before {
  content: var(--tw-content);
  --tw-gradient-to: #2563eb var(--tw-gradient-to-position);
}
.peer:checked ~ .peer-checked\:before\:to-green-600::before {
  content: var(--tw-content);
  --tw-gradient-to: #16a34a var(--tw-gradient-to-position);
}
.peer:checked ~ .peer-checked\:after\:translate-x-12::after {
  content: var(--tw-content);
  --tw-translate-x: 3rem;
  transform: translate(var(--tw-translate-x), var(--tw-translate-y))
    rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y))
    scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));
}
.peer:checked ~ .peer-checked\:after\:from-white::after {
  content: var(--tw-content);
  --tw-gradient-from: #fff var(--tw-gradient-from-position);
  --tw-gradient-to: rgb(255 255 255 / 0) var(--tw-gradient-to-position);
  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);
}
.peer:checked ~ .peer-checked\:after\:to-gray-100::after {
  content: var(--tw-content);
  --tw-gradient-to: #f3f4f6 var(--tw-gradient-to-position);
}

</style>
<div class="flex flex-wrap items-center justify-center gap-20 p-8">
  <label
    class="group relative inline-flex cursor-pointer flex-col items-center"
  >
    <input class="peer sr-only" type="checkbox" />
    <div
      class="relative h-14 w-28 rounded-2xl bg-gradient-to-b from-gray-800 to-gray-900 shadow-[0_8px_0_rgb(0,0,0,0.2),inset_0_2px_8px_rgba(255,255,255,0.1)] transition-all duration-300 ease-out before:absolute before:left-1.5 before:top-1.5 before:h-11 before:w-11 before:rounded-xl before:bg-gradient-to-b before:from-gray-700 before:to-gray-800 before:shadow-[inset_0_-2px_6px_rgba(0,0,0,0.3)] before:transition-all before:duration-300 before:ease-out hover:shadow-[0_6px_0_rgb(0,0,0,0.2),inset_0_2px_8px_rgba(255,255,255,0.1)] active:shadow-[0_2px_0_rgb(0,0,0,0.2)] active:translate-y-2 peer-checked:before:translate-x-14 peer-checked:before:bg-gradient-to-b peer-checked:before:from-cyan-500 peer-checked:before:to-blue-600 peer-checked:bg-gradient-to-b peer-checked:from-gray-900 peer-checked:to-gray-800 peer-checked:shadow-[0_8px_0_rgb(0,0,0,0.2),inset_0_2px_8px_rgba(6,182,212,0.2)]"
    >
      <span
        class="absolute inset-1.5 rounded-xl bg-gradient-to-b from-black/30 to-black/0 transition-opacity duration-300 peer-checked:opacity-0"
      ></span>

      <span
        class="absolute inset-0 rounded-2xl ring-2 ring-cyan-500/0 transition-all duration-300 peer-checked:ring-cyan-500/50 peer-checked:animate-glow"
      ></span>

      <span
        class="absolute right-3 top-2 h-2 w-4 rounded-full bg-gray-600/50"
      ></span>
      <span
        class="absolute right-3 top-5 h-2 w-3 rounded-full bg-gray-600/50"
      ></span>
    </div>
    <span
      class="mt-4 text-lg font-medium text-cyan-500/80 transition-all duration-300 group-hover:text-cyan-400 peer-checked:text-cyan-400"
      >POWER</span
    >
  </label>

  <label
    class="group relative inline-flex cursor-pointer flex-col items-center"
  >
    <input class="peer sr-only" type="checkbox" />
    <div
      class="relative h-12 w-24 rounded-full bg-gradient-to-r from-gray-800 to-gray-900 shadow-[inset_0_2px_8px_rgba(0,0,0,0.6)] transition-all duration-500 after:absolute after:left-1 after:top-1 after:h-10 after:w-10 after:rounded-full after:bg-gradient-to-br after:from-gray-100 after:to-gray-300 after:shadow-[2px_2px_8px_rgba(0,0,0,0.3)] after:transition-all after:duration-500 peer-checked:bg-gradient-to-r peer-checked:from-violet-600 peer-checked:to-fuchsia-600 peer-checked:after:translate-x-12 peer-checked:after:from-white peer-checked:after:to-gray-100 hover:after:scale-95 active:after:scale-90"
    >
      <span
        class="absolute inset-1 rounded-full bg-gradient-to-tr from-white/20 via-transparent to-transparent"
      ></span>

      <span
        class="absolute inset-0 rounded-full opacity-0 transition-opacity duration-500 peer-checked:animate-glow peer-checked:opacity-100 [box-shadow:0_0_15px_rgba(167,139,250,0.5)]"
      ></span>
    </div>
    <span
      class="mt-4 text-lg font-medium tracking-wider text-violet-400/80 transition-all duration-300 group-hover:text-violet-300 peer-checked:text-violet-400"
      >ENABLE</span
    >
  </label>

  <label
    class="group relative inline-flex cursor-pointer flex-col items-center"
  >
    <input class="peer sr-only" type="checkbox" />
    <div
      class="relative h-12 w-24 rounded-xl bg-gray-900/90 backdrop-blur-sm shadow-[0_0_15px_rgba(0,0,0,0.7)] transition-all duration-300 before:absolute before:left-1 before:top-1 before:h-10 before:w-10 before:rounded-lg before:bg-gradient-to-br before:from-gray-700/90 before:to-gray-800/90 before:transition-all before:duration-300 peer-checked:before:translate-x-12 peer-checked:before:bg-gradient-to-br peer-checked:before:from-emerald-500 peer-checked:before:to-green-600 peer-checked:shadow-[0_0_20px_rgba(16,185,129,0.7)]"
    >
      <span
        class="absolute inset-0 rounded-xl ring-1 ring-emerald-500/0 transition-all duration-300 peer-checked:ring-2 peer-checked:ring-emerald-500/50"
      ></span>

      <span
        class="absolute left-2 top-2 h-1 w-1 rounded-full bg-emerald-500/30"
      ></span>
      <span
        class="absolute left-4 top-2 h-1 w-3 rounded-full bg-emerald-500/30"
      ></span>
      <span
        class="absolute right-2 bottom-2 h-1 w-1 rounded-full bg-emerald-500/30 peer-checked:animate-ping"
      ></span>
    </div>
    <span
      class="mt-4 text-lg font-medium text-emerald-500/80 transition-all duration-300 group-hover:text-emerald-400 peer-checked:text-emerald-400"
      >SYSTEM</span
    >
  </label>
</div>
