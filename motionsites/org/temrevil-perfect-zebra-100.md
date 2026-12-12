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
Component by TemRevil: https://uiverse.io/TemRevil/perfect-zebra-100
*/

.email-input-container {
  position: relative;
  margin: 20px 0;
  width: 300px;
}

.email-input-container input[type="email"] {
  width: 100%;
  padding: 10px 10px;
  border: none;
  border-radius: 5px;
  font-size: 16px;
  background-color: #fff;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  transition:
    box-shadow 0.3s ease,
    padding 0.3s ease;
}

.email-input-container input[type="email"]:focus {
  outline: none;
  box-shadow: 0 0 5px rgba(74, 144, 226, 0.5);
  padding-top: 12px; /* Adjust padding on focus */
}

.email-input-container label {
  position: absolute;
  left: 10px;
  top: 7px;
  font-size: 16px;
  color: #aaa;
  transition: 0.2s ease all;
  pointer-events: none; /* Prevents label from interfering with input */
}

.email-input-container input[type="email"]:focus + label,
.email-input-container input[type="email"]:valid + label {
  top: -15px;
  left: 0px;
  font-size: 22px;
  color: #4a90e2;
  transform: translateY(-50%) scale(0.8);
}

.email-input-container .email-input-border {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 4px;
  background-color: #4a90e2;
  transform: scaleX(0);
  transition: transform 0.3s ease;
}

.email-input-container .email-input-border::before,
.email-input-container .email-input-border::after {
  content: "";
  position: absolute;
  width: 20px;
  height: 20px;
  background-color: #4a90e2;
  border-radius: 50%;
  transition: transform 0.3s ease;
}

.email-input-container .email-input-border::before {
  left: -10px;
  transform: translateX(-50%) scale(0);
}

.email-input-container .email-input-border::after {
  right: -10px;
  transform: translateX(50%) scale(0);
}

.email-input-container input[type="email"]:focus ~ .email-input-border,
.email-input-container input[type="email"]:valid ~ .email-input-border {
  transform: scaleX(1);
}

.email-input-container input[type="email"]:focus ~ .email-input-border::before,
.email-input-container input[type="email"]:focus ~ .email-input-border::after,
.email-input-container input[type="email"]:valid ~ .email-input-border::before,
.email-input-container input[type="email"]:valid ~ .email-input-border::after {
  transform: scale(1);
}

</style>
<div class="email-input-container">
  <input type="email" id="email" required="" />
  <label for="email">Email Address</label>
  <div class="email-input-border">
    <span class="email-input-border-left"></span>
    <span class="email-input-border-right"></span>
  </div>
</div>
