"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";

/*
Smokey Lettering — independent smoke shader and React lifecycle integration.
The internal mask renderer is derived from Codrops TextCharacterAnimations:
https://github.com/codrops/TextCharacterAnimations/blob/main/js/variations/glText.js
Changes: full-line rasterization for ligatures; dependency-free playback; cleanup.
The original accepted shader and its 1.15s / 0.075s timings are retained.

MIT License

Copyright (c) 2009 - 2026 [Codrops](https://codrops.com)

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
*/

type SmokeOptions = { onReady?: () => void; onComplete?: () => void };
type SmokeController = {
  readonly duration: number;
  play: () => void; pause: () => void; show: () => void;
  refresh: () => void; destroy: () => void; setStrength: (value: number) => void;
};

// Called only in an effect: importing this file is safe during server rendering.
function createSmokeType(wrapper: HTMLElement, options: SmokeOptions = {}): SmokeController {
// Independent smoke motion for the MIT Codrops GLText renderer.
// The glyph's own mask is advected through a curl-like field, then condenses.
const smokeFragment = `
uniform float uStrength;

float fbm(vec2 p) {
    float f = 0.0;
    float a = 0.53;
    mat2 turn = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 5; i++) {
        f += a * noise(p);
        p = turn * p * 2.03 + vec2(8.3, 3.7);
        a *= 0.47;
    }
    return f;
}

vec2 flow(vec2 p, float t, float seed) {
    vec2 q = vec2(fbm(p + vec2(seed * 9.0, t * 0.48)),
                  fbm(p + vec2(7.2 + seed * 3.0, -t * 0.39)));
    return vec2(fbm(p + q * 3.1 + vec2(5.7, t * 0.45)),
                fbm(p + q * 2.7 + vec2(12.3, 4.7 - t * 0.4))) - 0.5;
}

void main() {
    vec4 source = texel();
    if (!hasLetter(source)) { fragColor = vec4(0.0); return; }
    float age = (uTime - nearbyStart(source)) / uDuration;
    if (age <= 0.0) { fragColor = vec4(0.0); return; }
    if (age >= 1.0) { fragColor = paint(source.r); return; }

    // A continuous flow field avoids seams between neighbouring glyphs.
    float seed = 0.37;
    float progress = clamp(age, 0.0, 1.0);
    float loose = 1.0 - smoothstep(0.05, 1.0, progress);
    float bend = loose * loose;
    vec2 p = pixel() / uFontSize;
    vec2 drift = flow(p * 4.4, age * 1.6, seed);
    vec2 offset = drift * (0.54 * bend * uStrength);
    // The initial letter material rises from just below its final baseline.
    offset.y -= 0.32 * bend;
    offset.x += 0.07 * bend;

    vec4 warped = texelAt(offset * uFontSize);
    float fine = fbm(p * 16.0 + drift * 3.0 + vec2(seed * 19.0, -age * 2.0));
    float threads = smoothstep(0.17, 0.72, fine);
    float soft = mix(warped.g * 1.8, warped.r, smoothstep(0.28, 0.86, progress));
    float body = soft * mix(threads * 0.8 + 0.18, 1.0, smoothstep(0.15, 0.85, progress));

    // A little of that same glyph trails behind its rising contours.
    vec2 tailOffset = offset + vec2(drift.x * 0.13 * loose, -0.15 * loose);
    float tail = texelAt(tailOffset * uFontSize).g;
    tail *= loose * 0.38 * threads;
    float density = smoothstep(0.0, 0.19, progress);
    float alpha = (body + tail * (1.0 - body)) * density;
    alpha *= 0.45;
    alpha = mix(alpha, source.r, smoothstep(0.68, 1.0, progress));
    vec3 color = mix(vec3(0.67, 0.68, 0.66), uColor.rgb, smoothstep(0.12, 0.82, progress));
    fragColor = vec4(color * alpha, alpha);
}
`;

const settings = {
    // seconds between the starts of two letters
    letter: 0.035,
    // seconds of pause before each new line; with overlap, seconds between the starts of two lines
    line: 0.25,
    overlap: false,
    // how far the canvas reaches past the text on every side, in px or em, for whatever spreads past the letters
    pad: '0.6em',
    // the canvas never draws at more device pixels per CSS pixel than this
    maxPixelRatio: 2,
    // seconds the last frame is held, so every letter has surely finished
    hold: 0.05,
    // seconds the canvas takes to fade out over the page text when the effect ends
    handover: 0.8,
    // the most WebGL canvases kept running at once; a page may only have about
    // sixteen, so the one used longest ago gives up its WebGL first
    live: 8,
    // milliseconds the page must have been still before WebGL is started ahead of play
    still: 800,
    // the page draws light text on a dark ground thinner than a canvas does;
    // this curve on the letters' edges brings the canvas letters to the page's weight
    edge: 2.4,
};

// The effects whose canvases have WebGL running now, the one used longest ago first
const live = new Set<any>();

// One triangle over the whole canvas, with vUv running down the page like the texture
const VERTEX = `#version 300 es
out vec2 vUv;

void main() {
    vec2 position = vec2(float((gl_VertexID & 1) << 2) - 1.0, float((gl_VertexID & 2) << 1) - 1.0);
    vUv = vec2(position.x * 0.5 + 0.5, 0.5 - position.y * 0.5);
    gl_Position = vec4(position, 0.0, 1.0);
}`;

// What every variation's fragment shader starts with; the variation adds main()
const PRELUDE = `#version 300 es
precision highp float;
precision highp sampler2D;

// The letters (see the top of glText.js)
uniform sampler2D uTexture;
// seconds since play
uniform float uTime;
// seconds one letter takes
uniform float uDuration;
// seconds until the last letter starts
uniform float uMaxDelay;
// the canvas in device pixels, and device pixels per CSS pixel
uniform vec2 uResolution;
uniform float uPixelRatio;
// the text's font size, in CSS pixels
uniform float uFontSize;
// the text colour, rgba from 0 to 1
uniform vec4 uColor;

// 0 to 1 from the canvas's top left to its bottom right
in vec2 vUv;
out vec4 fragColor;

// This pixel's texel, as it is
vec4 texel() {
    return texelFetch(uTexture, ivec2(int(gl_FragCoord.x), int(uResolution.y - gl_FragCoord.y)), 0);
}

// The texture this many CSS pixels away from this pixel, filtered
vec4 texelAt(vec2 offset) {
    return texture(uTexture, vUv + offset * uPixelRatio / uResolution);
}

// This pixel, in CSS pixels from the canvas's top left
vec2 pixel() {
    return vUv * uResolution / uPixelRatio;
}

// The texel this many CSS pixels from this pixel, as it is
vec4 texelNearby(vec2 offset) {
    vec2 at = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) + offset * uPixelRatio;
    return texelFetch(uTexture, clamp(ivec2(floor(at)), ivec2(0), ivec2(uResolution) - 1), 0);
}

// From a texel: whether a letter is near, when it starts and its seed
bool hasLetter(vec4 t) {
    return t.a > 0.0;
}

float letterStart(vec4 t) {
    return t.b * uMaxDelay;
}

float letterSeed(vec4 t) {
    return (t.a * 255.0 - 1.0) / 254.0;
}

// With smoothStart: when the letters around this texel start, blended
float nearbyStart(vec4 t) {
    return (t.a * 255.0 - 1.0) / 254.0 * uMaxDelay;
}

// A random number from 0 to 1 for a point
float hash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

// Smooth random values from 0 to 1, changing about once per unit
float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// The text colour at this opacity, premultiplied as the canvas expects
vec4 paint(float alpha) {
    alpha = clamp(alpha, 0.0, 1.0);
    return vec4(uColor.rgb * alpha, alpha);
}
`;

const fract = (x: number) => x - Math.floor(x);

// Compiles the shaders into a program; null, with the reason in the console, if they don't compile
const createProgram = (gl: any, vertexSource: string, fragmentSource: string) => {
    const program = gl.createProgram();
    const shaders = [
        [gl.VERTEX_SHADER, vertexSource],
        [gl.FRAGMENT_SHADER, fragmentSource],
    ].map(([type, source]) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        return shader;
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.warn('GLText:', gl.getProgramInfoLog(program), ...shaders.map(shader => gl.getShaderInfoLog(shader)));
        return null;
    }
    return program;
};

// One box blur along every row (step 1) or every column (step width)
const boxBlur = (source: any, target: any, length: number, count: number, step: number, lineStep: number, radius: number) => {
    const scale = 1 / (2 * radius + 1);
    for (let line = 0; line < count; line++) {
        const start = line * lineStep;
        let sum = 0;
        for (let i = 0; i <= radius && i < length; i++) sum += source[start + i * step];
        for (let i = 0; i < length; i++) {
            target[start + i * step] = sum * scale;
            if (i + radius + 1 < length) sum += source[start + (i + radius + 1) * step];
            if (i - radius >= 0) sum -= source[start + (i - radius) * step];
        }
    }
};

// The values blurred by three box blurs each way, close to a gaussian
// that spreads this many pixels (its standard deviation)
const blur = (values: any, width: number, height: number, spread: number) => {
    const radius = Math.max(1, Math.round((Math.sqrt(1 + 4 * spread * spread) - 1) / 2));
    const source = Float32Array.from(values);
    const target = new Float32Array(values.length);
    for (let pass = 0; pass < 3; pass++) {
        boxBlur(source, target, width, height, 1, width, radius);
        boxBlur(target, source, height, width, width, 1, radius);
    }
    return source;
};

// For every pixel, the letter it belongs to: the one whose drawn shape is
// nearest, up to reach pixels away; -1 farther out. The letters' own pixels
// belong to the letter whose box holds them, and claim the pixels around
// them one pixel at a time, so ink or toner past a letter's edge goes with
// that letter even where it crosses into a neighbour's box.
const findOwners = (coverage: any, boxes: number[][], width: number, height: number, reach: number) => {
    const count = width * height;
    const inBox = new Int16Array(count).fill(-1);
    boxes.forEach(([x0, y0, x1, y1], index) => {
        for (let y = Math.max(0, y0); y < Math.min(height, y1); y++) {
            inBox.fill(index, y * width + Math.max(0, x0), y * width + Math.min(width, x1));
        }
    });

    const owners = new Int16Array(count).fill(-1);
    const distance = new Uint16Array(count);
    const queue = new Int32Array(count);
    let head = 0;
    let tail = 0;
    for (let i = 0; i < count; i++) {
        if (coverage[i] >= 0.25 && inBox[i] >= 0) {
            owners[i] = inBox[i];
            queue[tail++] = i;
        }
    }

    const claim = (from: number, to: number) => {
        if (owners[to] !== -1) return;
        owners[to] = owners[from];
        distance[to] = distance[from] + 1;
        queue[tail++] = to;
    };
    while (head < tail) {
        const i = queue[head++];
        if (distance[i] >= reach) continue;
        const x = i % width;
        if (x > 0) claim(i, i - 1);
        if (x < width - 1) claim(i, i + 1);
        if (i >= width) claim(i, i - width);
        if (i < count - width) claim(i, i + width);
    }
    return owners;
};

// Every pixel's letter start, blurred across the letters around it, so it
// changes smoothly from one letter to the next and from line to line
const smoothStarts = (owners: any, delays: number[], width: number, height: number, spread: number) => {
    const count = width * height;
    const weight = new Float32Array(count);
    const start = new Float32Array(count);
    for (let i = 0; i < count; i++) {
        if (owners[i] < 0) continue;
        weight[i] = 1;
        start[i] = delays[owners[i]];
    }
    const weights = blur(weight, width, height, spread);
    const starts = blur(start, width, height, spread);
    for (let i = 0; i < count; i++) starts[i] = weights[i] > 0 ? starts[i] / weights[i] : 0;
    return starts;
};

// The texture from the letters as drawn (see the top of this file). This is
// the slow part of building an effect, so it runs in a worker.
const computeTexture = ({pixels, width, height, boxes, reach, spread, smooth, delays, seeds, maxDelay, edge}: any) => {
    const count = width * height;
    const coverage = new Float32Array(count);
    for (let i = 0; i < count; i++) coverage[i] = pixels[i * 4 + 3] / 255;
    const owners = findOwners(coverage, boxes, width, height, reach);
    const greens = spread > 0 ? blur(coverage, width, height, spread) : new Float32Array(count);
    const nearby = smooth ? smoothStarts(owners, delays, width, height, smooth) : null;
    const starts = delays.map((delay: number) => (maxDelay ? Math.round((delay / maxDelay) * 255) : 0));
    const data = new Uint8Array(count * 4);
    for (let i = 0; i < count; i++) {
        const owner = owners[i];
        data[i * 4] = Math.round(255 * Math.pow(coverage[i], edge));
        data[i * 4 + 1] = Math.min(255, Math.round(greens[i] * 255));
        if (owner >= 0) {
            data[i * 4 + 2] = starts[owner];
            data[i * 4 + 3] = nearby ? 1 + Math.round((maxDelay ? nearby[i] / maxDelay : 0) * 254) : seeds[owner];
        }
    }
    return data;
};

// A literal worker program is intentional. Function.toString()/Function.name
// serialization breaks when a production bundler renames the outer helpers.
// These are the same pure mask calculations as the synchronous fallback above.
const WORKER_SOURCE = `
const boxBlur = (source, target, length, count, step, lineStep, radius) => {
    const scale = 1 / (2 * radius + 1);
    for (let line = 0; line < count; line++) {
        const start = line * lineStep;
        let sum = 0;
        for (let i = 0; i <= radius && i < length; i++) sum += source[start + i * step];
        for (let i = 0; i < length; i++) {
            target[start + i * step] = sum * scale;
            if (i + radius + 1 < length) sum += source[start + (i + radius + 1) * step];
            if (i - radius >= 0) sum -= source[start + (i - radius) * step];
        }
    }
};

// The values blurred by three box blurs each way, close to a gaussian
// that spreads this many pixels (its standard deviation)
const blur = (values, width, height, spread) => {
    const radius = Math.max(1, Math.round((Math.sqrt(1 + 4 * spread * spread) - 1) / 2));
    const source = Float32Array.from(values);
    const target = new Float32Array(values.length);
    for (let pass = 0; pass < 3; pass++) {
        boxBlur(source, target, width, height, 1, width, radius);
        boxBlur(target, source, height, width, width, 1, radius);
    }
    return source;
};

// For every pixel, the letter it belongs to: the one whose drawn shape is
// nearest, up to reach pixels away; -1 farther out. The letters' own pixels
// belong to the letter whose box holds them, and claim the pixels around
// them one pixel at a time, so ink or toner past a letter's edge goes with
// that letter even where it crosses into a neighbour's box.
const findOwners = (coverage, boxes, width, height, reach) => {
    const count = width * height;
    const inBox = new Int16Array(count).fill(-1);
    boxes.forEach(([x0, y0, x1, y1], index) => {
        for (let y = Math.max(0, y0); y < Math.min(height, y1); y++) {
            inBox.fill(index, y * width + Math.max(0, x0), y * width + Math.min(width, x1));
        }
    });

    const owners = new Int16Array(count).fill(-1);
    const distance = new Uint16Array(count);
    const queue = new Int32Array(count);
    let head = 0;
    let tail = 0;
    for (let i = 0; i < count; i++) {
        if (coverage[i] >= 0.25 && inBox[i] >= 0) {
            owners[i] = inBox[i];
            queue[tail++] = i;
        }
    }

    const claim = (from, to) => {
        if (owners[to] !== -1) return;
        owners[to] = owners[from];
        distance[to] = distance[from] + 1;
        queue[tail++] = to;
    };
    while (head < tail) {
        const i = queue[head++];
        if (distance[i] >= reach) continue;
        const x = i % width;
        if (x > 0) claim(i, i - 1);
        if (x < width - 1) claim(i, i + 1);
        if (i >= width) claim(i, i - width);
        if (i < count - width) claim(i, i + width);
    }
    return owners;
};

// Every pixel's letter start, blurred across the letters around it, so it
// changes smoothly from one letter to the next and from line to line
const smoothStarts = (owners, delays, width, height, spread) => {
    const count = width * height;
    const weight = new Float32Array(count);
    const start = new Float32Array(count);
    for (let i = 0; i < count; i++) {
        if (owners[i] < 0) continue;
        weight[i] = 1;
        start[i] = delays[owners[i]];
    }
    const weights = blur(weight, width, height, spread);
    const starts = blur(start, width, height, spread);
    for (let i = 0; i < count; i++) starts[i] = weights[i] > 0 ? starts[i] / weights[i] : 0;
    return starts;
};

// The texture from the letters as drawn (see the top of this file). This is
// the slow part of building an effect, so it runs in a worker.
const computeTexture = ({pixels, width, height, boxes, reach, spread, smooth, delays, seeds, maxDelay, edge}) => {
    const count = width * height;
    const coverage = new Float32Array(count);
    for (let i = 0; i < count; i++) coverage[i] = pixels[i * 4 + 3] / 255;
    const owners = findOwners(coverage, boxes, width, height, reach);
    const greens = spread > 0 ? blur(coverage, width, height, spread) : new Float32Array(count);
    const nearby = smooth ? smoothStarts(owners, delays, width, height, smooth) : null;
    const starts = delays.map(delay => (maxDelay ? Math.round((delay / maxDelay) * 255) : 0));
    const data = new Uint8Array(count * 4);
    for (let i = 0; i < count; i++) {
        const owner = owners[i];
        data[i * 4] = Math.round(255 * Math.pow(coverage[i], edge));
        data[i * 4 + 1] = Math.min(255, Math.round(greens[i] * 255));
        if (owner >= 0) {
            data[i * 4 + 2] = starts[owner];
            data[i * 4 + 3] = nearby ? 1 + Math.round((maxDelay ? nearby[i] / maxDelay : 0) * 254) : seeds[owner];
        }
    }
    return data;
};
self.onmessage = ({data: {id, job}}) => {
    const data = computeTexture(job);
    self.postMessage({id, data}, [data.buffer]);
};
`;

let worker: Worker | null | undefined;
const jobs = new Map<number, (data: Uint8Array | null) => void>();
let jobCount = 0;

const getWorker = () => {
    if (worker !== undefined) return worker;
    try {
        const url = URL.createObjectURL(new Blob([WORKER_SOURCE], {type: 'text/javascript'}));
        try { worker = new Worker(url); } finally { URL.revokeObjectURL(url); }
        worker.onmessage = ({data: {id, data}}) => {
            jobs.get(id)?.(data);
            jobs.delete(id);
        };
        // if the worker fails, the jobs waiting end without a texture, and
        // the next ones are worked out here
        worker.onerror = () => {
            worker?.terminate();
            worker = null;
            jobs.forEach(resolve => resolve(null));
            jobs.clear();
        };
    } catch (error) {
        worker = null;
    }
    return worker;
};

// The texture for a job, when it's ready
const runJob = (job: any): Promise<Uint8Array | null> => {
    if (!getWorker()) return Promise.resolve(computeTexture(job));
    return new Promise<Uint8Array | null>(resolve => {
        const id = jobCount++;
        jobs.set(id, resolve);
        worker!.postMessage({id, job}, [job.pixels.buffer]);
    });
};

// How far below the top of a character's box its baseline sits, read from
// a probe of no size placed on the baseline next to it
const getBaseline = (char: HTMLElement) => {
    const probe = document.createElement('span');
    probe.style.cssText = 'display: inline-block; width: 0; height: 0; vertical-align: baseline;';
    char.before(probe);
    const offset = probe.getBoundingClientRect().top - char.getBoundingClientRect().top;
    probe.remove();
    return offset;
};

class GLText {
    [key: string]: any;
    DOM: any = {
        // the element holding the lines
        el: null,
        // the canvas over the text that shows the WebGL letters
        canvas: null,
    };
    // the lines, each with its characters
    lines: any = [];
    // the canvas's opacity as it hands over to the page text at the end
    handover: any = {canvas: 1};
    // every letter in reading order: when it starts, and its random seed
    letters: any = [];
    // seconds until the last letter starts, and seconds one letter takes
    maxDelay: any = 0;
    duration: any = 0;
    // the variation's fragment shader, and how soft its blurred letters are in em
    fragment: any = '';
    blur: any = 0;
    // em the letters' starts are blurred over for A, or 0 to keep each letter's seed there
    smoothStart: any = 0;
    // seconds between letters and between lines, whether lines overlap, and the canvas's pad, [x, y], in px or em
    timing: any = null;
    pad: any = null;
    // stays null where WebGL2 isn't available
    gl: any = null;
    uniforms: any = {};
    maxTextureSize: any = null;
    // the texture as last worked out, and the layout of the one on its way
    built: any = null;
    building: any = null;
    // whether a play waits for the texture
    isWaiting: any = false;
    // the text colour's alpha, for the handover
    textAlpha: any = 1;
    // the 2D canvas the letters are drawn in for the texture
    context: any = null;
    // seconds since play
    clock: any = {time: 0};
    timeline: any = null;

    constructor(
        el: HTMLElement,
        {
            fragment,
            duration,
            blur = 0,
            letter = settings.letter,
            line = settings.line,
            overlap = settings.overlap,
            pad = settings.pad,
            smoothStart = 0,
        }: any,
    ) {
        this.DOM.el = el;
        this.fragment = fragment;
        this.duration = duration;
        this.blur = blur;
        this.smoothStart = smoothStart;
        this.timing = {letter, line, overlap};
        this.pad = Array.isArray(pad) ? pad : [pad, pad];
        this.split();

        this.DOM.canvas = this.createCanvas();
        el.append(this.DOM.canvas);
        this.context = document.createElement('canvas').getContext('2d', {willReadFrequently: true});

        // The letters are drawn now and their texture worked out in the worker,
        // unless motion is reduced and they never play; WebGL starts once it's
        // ready (see onBuilt)
        this.build();
        this.reset();
    }

    // A fresh canvas for the WebGL letters. If the GPU drops it mid-play, the
    // plain text shows, and the next play starts on a new canvas.
    createCanvas() {
        const canvas = document.createElement('canvas');
        canvas.className = 'gl-text';
        canvas.setAttribute('aria-hidden', 'true');
        canvas.addEventListener('webglcontextlost', ev => {
            ev.preventDefault();
            if (canvas !== this.DOM.canvas) return;
            live.delete(this);
            this.gl = null;
            if (this.timeline?.isActive()) this.show();
        });
        return canvas;
    }

    // WebGL for this effect: kept if it still has it, otherwise started on a
    // new canvas from the letters already drawn. Returns whether it has it.
    acquire() {
        if (this.gl && !this.gl.isContextLost()) {
            live.delete(this);
            live.add(this);
            return true;
        }
        const canvas = this.createCanvas();
        this.DOM.canvas.replaceWith(canvas);
        this.DOM.canvas = canvas;
        this.setUp();
        if (!this.gl) return false;
        this.maxTextureSize = this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE);
        this.draw();
        live.add(this);

        // too many running: the one used longest ago, and not playing, lets go
        for (const other of live) {
            if (live.size <= settings.live) break;
            if (other !== this && !other.timeline?.isActive()) other.release();
        }
        return true;
    }

    // Gives this effect's WebGL back to the browser
    release() {
        live.delete(this);
        this.gl?.getExtension('WEBGL_lose_context')?.loseContext();
        this.gl = null;
    }

    // Starts WebGL on the canvas, with the variation's shader
    setUp() {
        this.gl = null;
        const gl = this.DOM.canvas.getContext('webgl2', {
            premultipliedAlpha: true,
            antialias: false,
            depth: false,
            stencil: false,
        });
        if (!gl || gl.isContextLost()) return;

        const program = createProgram(gl, VERTEX, PRELUDE + this.fragment);
        if (!program) return;
        gl.useProgram(program);
        gl.bindVertexArray(gl.createVertexArray());

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

        ['uTexture', 'uTime', 'uDuration', 'uMaxDelay', 'uResolution', 'uPixelRatio', 'uFontSize', 'uColor'].forEach(
            name => {
                this.uniforms[name] = gl.getUniformLocation(program, name);
            },
        );
        gl.uniform1i(this.uniforms.uTexture, 0);
        gl.uniform1f(this.uniforms.uDuration, this.duration);
        gl.uniform1f(this.uniforms.uMaxDelay, this.maxDelay);
        this.gl = gl;
    }

    // Fits the canvas to the text, draws the letters where the page draws
    // them, and sends them to the shader with their blur, starts and seeds
    draw() {
        const gl = this.gl;
        if (!gl) return;
        const {canvas} = this.DOM;
        const {data, width, height, left, top, pixelRatio, fontSize, color} = this.build();
        if (!data) return;
        canvas.width = width;
        canvas.height = height;
        Object.assign(canvas.style, {
            left: `${left}px`,
            top: `${top}px`,
            width: `${width / pixelRatio}px`,
            height: `${height / pixelRatio}px`,
        });
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
        gl.viewport(0, 0, width, height);
        gl.uniform2f(this.uniforms.uResolution, width, height);
        gl.uniform1f(this.uniforms.uPixelRatio, pixelRatio);
        gl.uniform1f(this.uniforms.uFontSize, fontSize);
        gl.uniform4f(this.uniforms.uColor, color[0] / 255, color[1] / 255, color[2] / 255, color[3] / 255);
        this.textAlpha = color[3] / 255;
    }

    // Draws the letters in a 2D canvas where the page draws them, and works
    // out their blur, starts and seeds. The result is kept until the text's
    // size or place changes; the colour is read fresh every time.
    build() {
        const el = this.DOM.el;
        const ctx = this.context;
        const style = getComputedStyle(el);
        // the pad around the text, in px, or in em of the text's size so it grows with the text
        const em = parseFloat(style.fontSize);
        const [padX, padY] = this.pad.map((value: string | number) => (typeof value === 'string' ? parseFloat(value) * em : value));
        const box = el.getBoundingClientRect();
        const maxSize = this.maxTextureSize ?? 4096;
        const pixelRatio = Math.min(
            window.devicePixelRatio || 1,
            settings.maxPixelRatio,
            maxSize / (box.width + 2 * padX + 2),
            maxSize / (box.height + 2 * padY + 2),
        );

        // The pad around the text, the left edge on a whole device pixel so the letters stay sharp
        const left = -padX - fract((box.left - padX) * pixelRatio) / pixelRatio;
        const top = -padY;
        const width = Math.ceil((box.width + padX - left) * pixelRatio);
        const height = Math.ceil((box.height + 2 * padY) * pixelRatio);
        if (width < 1 || height < 1) return {};

        // The text colour, as the page paints it
        ctx.canvas.width = 1;
        ctx.canvas.height = 1;
        ctx.fillStyle = style.color;
        ctx.fillRect(0, 0, 1, 1);
        const color = ctx.getImageData(0, 0, 1, 1).data;

        // the letters as drawn last time, if the text hasn't changed size or
        // place; nothing yet while they're being worked out
        const fonts = this.lines.map((line: any) => getComputedStyle(line.el).font).join();
        const key = [width, height, left, top, pixelRatio, fonts].join();
        if (this.built?.key === key) return {...this.built, color};
        if (this.building === key) return {};

        // Each full line in its font, retaining ligatures; character boxes provide timing
        ctx.canvas.width = width;
        ctx.canvas.height = height;
        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, -left * pixelRatio, -top * pixelRatio);
        ctx.fillStyle = '#fff';
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'left';
        // each letter's box, in canvas pixels
        const boxes: number[][] = [];
        this.lines.forEach((line: any) => {
            const style = getComputedStyle(line.el);
            ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            if (!line.chars.length) return;
            const baseline = getBaseline(line.chars[0]);
            // Paint the complete line once so the font's kerning and ligatures
            // match the DOM. Character boxes below only assign timing metadata.
            // The adapter supplies line.text without its accessible duplicate.
            if ('letterSpacing' in ctx) ctx.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
            if ('wordSpacing' in ctx) ctx.wordSpacing = style.wordSpacing === 'normal' ? '0px' : style.wordSpacing;
            if ('fontKerning' in ctx) ctx.fontKerning = style.fontKerning || 'auto';
            if ('fontStretch' in ctx) ctx.fontStretch = style.fontStretch || 'normal';
            const first = line.chars[0].getBoundingClientRect();
            const fullText = line.text ?? line.chars.map((char: HTMLElement) => char.textContent).join('');
            ctx.fillText(fullText, first.left - box.left, first.top - box.top + baseline);
            line.chars.forEach((char: HTMLElement) => {
                const rect = char.getBoundingClientRect();
                const x = rect.left - box.left;
                const y = rect.top - box.top;
                boxes.push([
                    Math.floor((x - left) * pixelRatio),
                    Math.floor((y - top) * pixelRatio),
                    Math.ceil((x + rect.width - left) * pixelRatio),
                    Math.ceil((y + rect.height - top) * pixelRatio),
                ]);
            });
        });

        // The texture is worked out in the worker
        this.building = key;
        runJob({
            pixels: ctx.getImageData(0, 0, width, height).data,
            width,
            height,
            boxes,
            reach: Math.round(Math.max(padX, padY) * pixelRatio),
            spread: this.blur * em * pixelRatio,
            smooth: this.smoothStart * em * pixelRatio,
            delays: this.letters.map((letter: any) => letter.delay),
            seeds: this.letters.map((letter: any) => 1 + Math.floor(letter.seed * 254)),
            maxDelay: this.maxDelay,
            edge: settings.edge,
        }).then(data => {
            // a newer layout's texture is on its way instead
            if (this.building !== key) return;
            this.building = null;
            // no texture: the plain text stays
            if (!data) {
                if (this.isWaiting) this.show();
                return;
            }
            this.built = {key, data, width, height, left, top, pixelRatio, fontSize: em};
            this.onBuilt();
        });
        return {};
    }

    // Draws the letters as they are at the clock's time
    render() {
        this.gl.uniform1f(this.uniforms.uTime, this.clock.time);
        this.gl.drawArrays(this.gl.TRIANGLES, 0, 3);
    }

    split() {}
    reset() {}
    show() {}
    onBuilt() {}
}

const LETTER_DURATION = 1.15;
const LETTER_STAGGER = 0.075;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function graphemes(text: string): string[] {
  if (typeof (Intl as any).Segmenter === 'function') {
    return Array.from(new (Intl as any).Segmenter(undefined, { granularity: 'grapheme' }).segment(text), (item: any) => item.segment);
  }
  return Array.from(text);
}

class SmokeType extends GLText {
  constructor(wrapper: HTMLElement, options: SmokeOptions = {}) {
    const originallyMasked = wrapper.classList.contains('is-masked');
    super(wrapper, {
      fragment: smokeFragment,
      duration: LETTER_DURATION,
      letter: LETTER_STAGGER,
      line: 0,
      overlap: false,
      blur: 0.055,
      pad: ['0.8em', '1.2em'],
      smoothStart: 0.12,
    });
    this.options = options;
    this._originallyMasked = originallyMasked;
    this._destroyed = false;
    this._strength = 1;
    this._currentTime = 0;
    this._requestedTime = null;
    this._readyNotified = false;
    this._playing = false;
    this._frame = null;
    this._completed = false;
    this.show();
    // GLText skips its initial build for reduced motion. The caller owns the
    // motion policy, so preparing the mask here also allows explicit playback.
    this._awaitingTexture = true;
    this.isWaiting = true;
    this.build();
  }

  get totalDuration() {
    return this.maxDelay + this.duration;
  }

  // GLText calls split() from its constructor. Avoid subclass field initializers
  // that would overwrite these records after super() returns.
  split() {
    this._savedLines = [];
    let time = 0;
    let glyphIndex = 0;
    this.DOM.el.querySelectorAll('[data-line]').forEach((line: HTMLElement) => {
      const originalNodes = Array.from(line.childNodes);
      const text = line.textContent || '';
      this._savedLines.push({ line, originalNodes, wasReady: line.classList.contains('is-ready') });

      const accessibleText = document.createElement('span');
      accessibleText.textContent = text;
      accessibleText.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;';

      const contents = document.createDocumentFragment();
      contents.append(accessibleText);
      const chars: HTMLElement[] = [];
      graphemes(text).forEach(character => {
        const span = document.createElement('span');
        span.textContent = character;
        span.setAttribute('aria-hidden', 'true');
        // Inline spans retain the original word spacing, line boxes and shaping.
        // Inline-block would alter kerning and line-height measurements.
        span.style.display = 'inline';
        if (/^\s+$/u.test(character)) {
          span.className = 'smoke-type-space';
        } else {
          span.className = 'char';
          chars.push(span);
          this.letters.push({ delay: time, seed: ((glyphIndex * 73 + 41) % 251) / 251 });
          time += LETTER_STAGGER;
          glyphIndex += 1;
        }
        contents.append(span);
      });
      line.replaceChildren(contents);
      line.classList.add('is-ready');
      this.lines.push({ el: line, chars, text });
    });
    this.maxDelay = this.letters.length ? (this.letters.length - 1) * LETTER_STAGGER : 0;
  }

  setUp() {
    if (this._destroyed) return;
    super.setUp();
    if (!this.gl) return;
    const program = this.gl.getParameter(this.gl.CURRENT_PROGRAM);
    this.uniforms.uStrength = this.gl.getUniformLocation(program, 'uStrength');
    this._writeStrength();
  }

  createCanvas() {
    const canvas = super.createCanvas();
    canvas.addEventListener('webglcontextlost', () => {
      if (!this._destroyed && canvas === this.DOM.canvas) this._finishPlayback();
    });
    return canvas;
  }

  _writeStrength() {
    if (this.gl && this.uniforms.uStrength !== null && this.uniforms.uStrength !== undefined) {
      this.gl.uniform1f(this.uniforms.uStrength, this._strength ?? 1);
    }
  }

  acquire() {
    return this._destroyed ? false : super.acquire();
  }

  // Deliberately omit GLText's idle WebGL acquisition and all GSAP calls.
  onBuilt() {
    if (this._destroyed) return;
    this._awaitingTexture = false;
    this.isWaiting = false;
    // An existing context must receive the new texture after a layout change.
    if (this.gl) super.draw();
    if (!this._readyNotified) {
      this._readyNotified = true;
      this.options?.onReady?.();
    }
    if (this._destroyed) return;
    if (this._requestedTime !== null && this._requestedTime !== undefined) {
      if (this._drawAt(this._requestedTime) && this._playing && this._frame === null) {
        this._startClock();
      }
    }
  }

  _plainText() {
    this.DOM.el.classList.remove('is-masked');
    this.DOM.canvas?.classList.remove('is-visible');
    if (this.DOM.canvas) this.DOM.canvas.style.removeProperty('opacity');
  }

  _drawAt(seconds) {
    if (this._destroyed) return false;
    if (this._failed) {
      this._finishPlayback();
      return false;
    }
    const time = clamp(Number.isFinite(seconds) ? seconds : 0, 0, this.totalDuration);
    this._currentTime = time;
    this._requestedTime = time;
    this.clock.time = time;
    if (time >= this.totalDuration) {
      this._plainText();
      return true;
    }
    this.DOM.el.classList.add('is-masked');
    if (!this.build().data) {
      this._awaitingTexture = true;
      this.isWaiting = true;
      return false;
    }
    if (!this.acquire()) {
      this._failed = true;
      this._plainText();
      this._finishPlayback();
      return false;
    }
    this._writeStrength();
    this.DOM.canvas.classList.add('is-visible');
    super.render();
    return true;
  }

  // This is a synchronous external-clock operation. It never starts a RAF loop.
  seek(seconds) {
    if (this._destroyed) return;
    this.pause();
    this._completed = false;
    this._drawAt(seconds);
  }

  _startClock() {
    if (this._destroyed || !this._playing || this._frame !== null) return;
    const from = this._currentTime;
    const started = performance.now();
    const tick = (now: number) => {
      this._frame = null;
      if (this._destroyed || !this._playing) return;
      const time = Math.min(this.totalDuration, from + (now - started) / 1000);
      this._drawAt(time);
      if (!this._playing || this._destroyed) return;
      if (time >= this.totalDuration) {
        this._finishPlayback();
      } else {
        this._frame = requestAnimationFrame(tick);
      }
    };
    this._frame = requestAnimationFrame(tick);
  }

  play() {
    if (this._destroyed) return;
    this.pause();
    this._completed = false;
    this._playing = true;
    const start = this._currentTime >= this.totalDuration ? 0 : this._currentTime;
    if (this._drawAt(start) && this._playing) this._startClock();
  }

  pause() {
    this._playing = false;
    if (this._frame !== null && this._frame !== undefined) cancelAnimationFrame(this._frame);
    this._frame = null;
  }

  _finishPlayback() {
    const wasPlaying = this._playing;
    this.pause();
    this._currentTime = this.totalDuration;
    this._requestedTime = this.totalDuration;
    this._plainText();
    if (wasPlaying && !this._completed && !this._destroyed) {
      this._completed = true;
      this.options?.onComplete?.();
    }
  }

  show() {
    // GLText routes a failed mask-worker job through show() when isWaiting is
    // set. Settle readiness into a static fallback instead of waiting forever.
    if (this._awaitingTexture && this.building === null && !this._destroyed) {
      this._failed = true;
      this._awaitingTexture = false;
      this.isWaiting = false;
      this._finishPlayback();
      if (!this._readyNotified) {
        this._readyNotified = true;
        queueMicrotask(() => {
          if (!this._destroyed) this.options?.onReady?.();
        });
      }
      return;
    }
    this.pause();
    this._requestedTime = null;
    this._plainText();
  }

  // Invoked virtually by GLText's constructor, before our constructor finishes.
  reset() {
    this.show();
    this.clock.time = 0;
    this._currentTime = 0;
  }

  blend() {
    // No DOM/canvas crossfade. The completed shader frame is the final type.
  }

  refresh() {
    if (this._destroyed) return;
    const built = this.build();
    if (!built.data) {
      this._awaitingTexture = true;
      this.isWaiting = true;
      return;
    }
    if (this.gl) super.draw();
    if (this._requestedTime !== null) this._drawAt(this._requestedTime);
  }

  setStrength(value) {
    if (this._destroyed || !Number.isFinite(value)) return;
    this._strength = Math.max(0, value);
    this._writeStrength();
    if (this._requestedTime !== null) this._drawAt(this._requestedTime);
  }

  destroy() {
    if (this._destroyed) return;
    this.pause();
    this._destroyed = true;
    this._awaitingTexture = false;
    this.isWaiting = false;
    this._requestedTime = null;
    // Invalidates any outstanding texture worker result before its callback.
    this.building = null;
    this.built = null;
    this._plainText();
    this.release();
    this.DOM.canvas?.remove();
    this._savedLines.forEach(({ line, originalNodes, wasReady }: any) => {
      line.replaceChildren(...originalNodes);
      line.classList.toggle('is-ready', wasReady);
    });
    this.DOM.el.classList.toggle('is-masked', this._originallyMasked);
    this.lines = [];
    this.letters = [];
  }
}


  let effect: SmokeType;
  const stopWorker = () => {
    worker?.terminate();
    worker = null;
    jobs.forEach(resolve => resolve(null));
    jobs.clear();
  };
  try { effect = new SmokeType(wrapper, options); }
  catch (error) { stopWorker(); throw error; }
  return {
    get duration() { return effect.totalDuration; },
    play: () => effect.play(),
    pause: () => effect.pause(),
    show: () => effect.show(),
    refresh: () => effect.refresh(),
    destroy: () => { effect.destroy(); stopWorker(); },
    setStrength: (value: number) => effect.setStrength(value),
  };
}

export interface SmokeyLetteringProps {
  /** One line of text. It inherits the surrounding font family. */
  text?: string;
  /** Optional typewriter introduction, followed by the original 380ms pause. */
  intro?: string;
  /** Change this value to replay the complete introduction and smoke sequence. */
  replayKey?: string | number;
  as?: "h1" | "h2" | "h3";
  className?: string;
  textClassName?: string;
  introClassName?: string;
  style?: CSSProperties;
  textStyle?: CSSProperties;
  introStyle?: CSSProperties;
  onComplete?: () => void;
}

const COMPONENT_CSS = `
.smokey-lettering{position:relative;display:flex;flex-direction:column;gap:clamp(42px,8vw,110px);color:#e8e2d8}
.smokey-lettering__intro{margin:0;max-width:640px;font-size:clamp(18px,2.2vw,30px);font-weight:400;line-height:1.35}
.smokey-lettering__char[data-visible="false"]{visibility:hidden}
.smokey-lettering__caret{display:inline-block;width:0;height:1em;border-left:1px solid #c0e34e;vertical-align:-.1em}
.smokey-lettering__heading{margin:0;font-size:clamp(36px,12vw,190px);font-weight:400;line-height:1.05;letter-spacing:0;color:inherit}
.smokey-lettering__word{position:relative;display:inline-block;width:max-content;white-space:nowrap;font:inherit;color:inherit}
.smokey-lettering__word [data-line]{display:inline;white-space:pre}
.smokey-lettering[data-state="pending"] [data-line],.smokey-lettering__word.is-masked [data-line]{color:transparent}
.smokey-lettering__word .gl-text{position:absolute;display:none;pointer-events:none;z-index:1}
.smokey-lettering__word .gl-text.is-visible{display:block}
.smokey-lettering__sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
@media(prefers-reduced-motion:reduce){
.smokey-lettering[data-state] [data-line]{color:inherit!important}
.smokey-lettering__word .gl-text{display:none!important}
.smokey-lettering__char[data-visible]{visibility:visible!important}
.smokey-lettering__caret{display:none!important}}
`;

/** A single-file, dependency-free smoke reveal. Requires only React. */
export function SmokeyLettering({ replayKey = 0, ...props }: SmokeyLetteringProps) {
  // Remount the DOM island on replay/text changes: React never reconciles the
  // individual letters temporarily managed by the mask renderer.
  return <SmokeyLetteringRun key={JSON.stringify([replayKey, props.text, props.intro])} {...props} />;
}

function SmokeyLetteringRun({
  text = "Smokey Lettering", intro = "", as: Heading = "h2",
  className = "", textClassName = "", introClassName = "",
  style, textStyle, introStyle, onComplete,
}: Omit<SmokeyLetteringProps, "replayKey">) {
  const rootRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;
  const [typed, setTyped] = useState(0);
  const [settled, setSettled] = useState(false);
  const [typing, setTyping] = useState(Boolean(intro));

  useEffect(() => {
    const root = rootRef.current;
    const word = wordRef.current;
    const line = word?.querySelector<HTMLElement>("[data-line]");
    if (!root || !word || !line) return;
    const originalNodes = Array.from(line.childNodes);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let controller: SmokeController | null = null;
    let cancelled = false, finished = false, ready = false, visible = false;
    let playing = false, introDone = !intro;
    let raf: number | null = null, last = 0, elapsed = 0;
    let preparationTimer: ReturnType<typeof setTimeout> | undefined;
    let intersection: IntersectionObserver | undefined;
    let resize: ResizeObserver | undefined;
    const times: number[] = [];
    let total = 0;
    for (let i = 0; i < intro.length; i++) {
      if (i) {
        total += 64 + ((i * 19) % 27) - 12;
        if (intro[i - 1] === ",") total += 260;
        else if (intro[i - 1] === "&") total += 90;
        else if (intro[i - 1] === " ") total += 22;
      }
      times.push(total);
    }

    function pause() {
      if (raf !== null) cancelAnimationFrame(raf);
      raf = null;
      if (playing) controller?.pause();
      playing = false;
    }
    function detach() {
      clearTimeout(preparationTimer);
      intersection?.disconnect();
      resize?.disconnect();
      document.removeEventListener("visibilitychange", schedule);
      document.fonts?.removeEventListener("loadingdone", refresh);
      motion.removeEventListener("change", motionChanged);
      word!.removeEventListener("webglcontextlost", contextLost, true);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    }
    function finish() {
      if (cancelled || finished) return;
      finished = true;
      pause();
      detach();
      // Reveal the DOM synchronously in this same animation frame. React's
      // state commit can arrive later; removing the canvas first would flash.
      root!.dataset.state = "settled";
      word!.classList.remove("is-masked");
      controller?.destroy();
      controller = null;
      line!.replaceChildren(...originalNodes);
      word!.querySelectorAll("canvas.gl-text").forEach(canvas => canvas.remove());
      word!.classList.remove("is-masked");
      setTyped(intro.length);
      setTyping(false);
      setSettled(true);
      completeRef.current?.();
    }
    function tick(now: number) {
      raf = null;
      if (cancelled || finished || document.hidden || !visible) return;
      elapsed += now - last;
      last = now;
      let count = 0;
      while (count < times.length && times[count] <= elapsed) count++;
      setTyped(previous => previous === count ? previous : count);
      if (elapsed >= total + 380) {
        introDone = true;
        setTyping(false);
        schedule();
      } else raf = requestAnimationFrame(tick);
    }
    function schedule() {
      if (cancelled || finished) return;
      if (document.hidden || !visible) { pause(); return; }
      if (!ready) return;
      if (!introDone) {
        if (raf === null) { last = performance.now(); raf = requestAnimationFrame(tick); }
      } else if (!playing && controller) {
        playing = true;
        try { controller.play(); } catch { finish(); }
      }
    }
    function measure() {
      const bounds = root!.getBoundingClientRect();
      visible = bounds.bottom > 0 && bounds.top < window.innerHeight &&
        bounds.right > 0 && bounds.left < window.innerWidth;
      schedule();
    }
    function refresh() {
      if (cancelled || finished || !controller) return;
      try { controller.refresh(); } catch { finish(); }
    }
    function motionChanged() { if (motion.matches) finish(); }
    function contextLost(event: Event) { event.preventDefault(); finish(); }

    if (motion.matches || !text.trim()) { finish(); return; }
    document.addEventListener("visibilitychange", schedule);
    document.fonts?.addEventListener("loadingdone", refresh);
    motion.addEventListener("change", motionChanged);
    word.addEventListener("webglcontextlost", contextLost, true);
    if (typeof IntersectionObserver !== "undefined") {
      intersection = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        schedule();
      });
      intersection.observe(root);
    } else {
      window.addEventListener("scroll", measure, { passive: true });
      window.addEventListener("resize", measure, { passive: true });
      measure();
    }
    if (typeof ResizeObserver !== "undefined") {
      resize = new ResizeObserver(refresh);
      resize.observe(word);
    }
    preparationTimer = setTimeout(finish, 8000);
    void (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (cancelled || finished) return;
      controller = createSmokeType(word, {
        onReady: () => {
          if (cancelled || finished) return;
          clearTimeout(preparationTimer);
          ready = true;
          schedule();
        },
        onComplete: finish,
      });
      controller.setStrength(0.8);
    }).catch(finish);

    return () => {
      cancelled = true;
      pause();
      detach();
      controller?.destroy();
      controller = null;
    };
  }, [text, intro]);

  return (
    <div ref={rootRef} className={`smokey-lettering ${className}`} style={style} data-state={settled ? "settled" : "pending"}>
      <style>{COMPONENT_CSS}</style>
      {intro ? (
        <p className={`smokey-lettering__intro ${introClassName}`} style={introStyle}>
          <span className="smokey-lettering__sr">{intro}</span>
          <span aria-hidden="true">
            {intro.split("").map((character, index) => (
              <Fragment key={index}>
                {typing && index === typed ? <span className="smokey-lettering__caret" /> : null}
                <span className="smokey-lettering__char" data-visible={index < typed}>{character}</span>
              </Fragment>
            ))}
          </span>
        </p>
      ) : null}
      <Heading className={`smokey-lettering__heading ${textClassName}`} style={textStyle}>
        <span ref={wordRef} className="smokey-lettering__word"><span data-line>{text}</span></span>
      </Heading>
    </div>
  );
}
