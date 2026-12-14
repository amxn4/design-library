"use client";
/**
 * Image Generation Progress
 *
 * Ported from "100 Free AI UI Components" by MM Rahman Bappi (MIT License).
 * Source: https://mmrahmanbappi.github.io/100-free-ai-ui-components/
 * Original file: voice-media/image-generation-progress/component.html
 *
 * Shows images being created: tiles start blurry and sharpen as progress
 * grows, with a cancel button, then download and upscale actions once done.
 * Faithful React port of the original single-file HTML/CSS/JS component —
 * same markup structure, class names, copy and behaviour.
 *
 * MIT License
 * Copyright (c) MM Rahman Bappi
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to
 * deal in the Software without restriction, including without limitation the
 * rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
 * sell copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
 * FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
 * DEALINGS IN THE SOFTWARE.
 */
import { useEffect, useRef, useState } from "react";

const ART = [
  "radial-gradient(circle at 30% 30%,#fde68a,transparent 40%),linear-gradient(160deg,#1e3a8a,#7c3aed 60%,#f472b6)",
  "radial-gradient(circle at 70% 40%,#a7f3d0,transparent 45%),linear-gradient(200deg,#064e3b,#0ea5e9)",
  "radial-gradient(circle at 50% 70%,#fecaca,transparent 40%),linear-gradient(120deg,#7c2d12,#f59e0b 55%,#fde68a)",
  "radial-gradient(circle at 40% 50%,#e0e7ff,transparent 35%),linear-gradient(90deg,#111827,#4b5563 50%,#9ca3af)",
];

function DownloadIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
    </svg>
  );
}

export interface ImageGenerationProgressProps {
  /** CSS background values for each placeholder tile. Replace with real generated image URLs/backgrounds. */
  art?: string[];
}

export default function ImageGenerationProgress({
  art = ART,
}: ImageGenerationProgressProps) {
  const [progress, setProgress] = useState<number[]>(() => art.map(() => 0));
  const [done, setDone] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (done || cancelled) return;
    timerRef.current = setInterval(() => {
      setProgress((prev) =>
        prev.map((v, i) => Math.min(100, v + 3 + Math.random() * 7 + i * 0.5)),
      );
    }, 300);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [done, cancelled]);

  useEffect(() => {
    if (!done && progress.every((v) => v >= 100)) {
      setDone(true);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [progress, done]);

  function handleCancel() {
    if (timerRef.current) clearInterval(timerRef.current);
    setCancelled(true);
  }

  const avg = progress.reduce((a, b) => a + b, 0) / progress.length;
  const status = cancelled
    ? "Cancelled. No images were saved."
    : done
      ? "Done. Your images are ready."
      : `${avg < 30 ? "Sketching shapes" : avg < 70 ? "Adding color and light" : "Sharpening details"}, ${Math.round(avg)}%`;

  return (
    <div className="img-gen-progress wrap">
      <div className="card">
        <div className="hd">
          <div>
            <h2>Creating {art.length} images</h2>
            <p
              className="muted"
              style={{ margin: 0 }}
              role="status"
              aria-live="polite"
            >
              {status}
            </p>
          </div>
          {!cancelled && !done && (
            <button className="btn sm" type="button" onClick={handleCancel}>
              Cancel
            </button>
          )}
        </div>
        <div
          className="bar"
          role="progressbar"
          aria-label="Overall progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(avg)}
        >
          <i style={{ width: avg + "%" }} />
        </div>
        <div className="tiles">
          {art.map((bg, i) => {
            const p = progress[i];
            return (
              <div
                key={i}
                className="tile"
                role="img"
                aria-label={
                  done
                    ? `Generated image ${i + 1}`
                    : `Image ${i + 1} in progress`
                }
              >
                <div
                  className="art"
                  style={{
                    background: bg,
                    filter: `blur(${Math.round((100 - p) / 5)}px) saturate(${0.4 + p / 160})`,
                  }}
                />
                {!done && <span className="pct">{Math.round(p)}%</span>}
                {done && (
                  <div className="acts">
                    <button type="button">
                      <DownloadIcon /> Save
                    </button>
                    <button type="button">Upscale</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
