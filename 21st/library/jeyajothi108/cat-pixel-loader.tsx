"use client";

import { useEffect, useRef } from "react";

// Pixel cat sprite data. Each character maps to a color in CAT_PALETTE.
// "." = transparent. Edit the strings to redraw the cat.
export const CAT_WIDTH = 32;
export const CAT_HEIGHT = 25;

export const CAT_PALETTE: Record<string, string> = {
  K: "#1b1b21", // fur
  D: "#2c2c35", // fur shade
  G: "#3f3f4a", // fur highlight
  I: "#6b4a55", // inner ear
  E: "#f0a31a", // eye
  X: "#0b0b0e", // pupil
  H: "#fff2c6", // eye shine
  N: "#e59aa6", // nose
  W: "#8c8c96", // whiskers
};

// Static body (no tail)
export const CAT_BODY: readonly string[] = [
  ".......K............K...........",
  "......KKK..........KKK..........",
  "......KIIK........KIIK..........",
  "......KIIKKKKKKKKKKIIK..........",
  "......KKIKKKDKKDKKKIKK..........",
  ".....KKKKKKKKDKKDKKKKKK.........",
  ".....KKKKKKKKKKKKKKKKKK.........",
  ".....KKKEEKKKKKKKKEEKKK.........",
  ".....KKEHXEKKKKKKEXHEKK.........",
  ".....KKEXXEKKKKKKEXXEKK.........",
  ".....KKKEEKKKKKKKKEEKKK.........",
  "..WWWKKKKKKKKNNKKKKKKKKWWW......",
  "....WWKKKKKKKDDKKKKKKKWW........",
  ".......KKKKKKKKKKKKKK...........",
  "........KKKKDDDDKKKK............",
  ".......KKKKDDDDDDKKKK...........",
  ".......KKKKDGGGGDKKKK...........",
  ".......KKKDDGGGGDDKKK...........",
  ".......KDKDGDKKDGDKDK...........",
  ".......KDKDGDKKDGDKDK...........",
  ".......KDKDGDKKDGDKDK...........",
  ".......KDKDGDKKDGDKDK...........",
  "......KKKKDDGKKGDDKKKK..........",
  "......KKKKKDGKKGDKKKKK..........",
  "......KKKGKGK..KGKGKKK..........",
];

// Tail is a separate sprite so it can move on its own.
// Drawn behind the body, starting at CAT_TAIL_ORIGIN.
export const CAT_TAIL_ORIGIN = { x: 21, y: 13 };

export const CAT_TAIL_FRAMES: readonly (readonly string[])[] = [
  // 0: leans left
  [
  ".....KK....",
  "....KK.....",
  "....KK.....",
  ".....KK....",
  ".....KK....",
  ".....KK....",
  "......KK...",
  "......KK...",
  ".....KKK...",
  "....KKK....",
  "KKKKKK.....",
  "KKKKK......",
],
  // 1: upright
  [
  ".......KK..",
  "......KK...",
  "......KK...",
  "......KK...",
  "......KK...",
  "......KK...",
  "......KK...",
  "......KK...",
  ".....KKK...",
  "....KKK....",
  "KKKKKK.....",
  "KKKKK......",
],
  // 2: leans right
  [
  ".........KK",
  "........KK.",
  ".......KK..",
  ".......KK..",
  ".......KK..",
  ".......KK..",
  "......KK...",
  "......KK...",
  ".....KKK...",
  "....KKK....",
  "KKKKKK.....",
  "KKKKK......",
],
];

// Order the frames play in (loops). Add or reorder to change the wag.
export const CAT_TAIL_SEQUENCE: readonly number[] = [1, 2, 1, 0];

export type PixelCatProps = {
  /** Screen pixels per sprite pixel. */
  scale?: number;
  /** Time each tail frame is shown (ms). */
  tailSpeed?: number;
  className?: string;
};

function drawSprite(
  ctx: CanvasRenderingContext2D,
  rows: readonly string[],
  ox: number,
  oy: number,
) {
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const color = CAT_PALETTE[row[x]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(ox + x, oy + y, 1, 1);
    }
  });
}

export function PixelCat({
  scale = 8,
  tailSpeed = 160,
  className = "",
}: PixelCatProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const render = (frameIndex: number) => {
      ctx.clearRect(0, 0, CAT_WIDTH, CAT_HEIGHT);
      drawSprite(
        ctx,
        CAT_TAIL_FRAMES[frameIndex],
        CAT_TAIL_ORIGIN.x,
        CAT_TAIL_ORIGIN.y,
      );
      drawSprite(ctx, CAT_BODY, 0, 0);
    };

    let step = 0;
    render(CAT_TAIL_SEQUENCE[0]);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const interval = window.setInterval(() => {
      step = (step + 1) % CAT_TAIL_SEQUENCE.length;
      render(CAT_TAIL_SEQUENCE[step]);
    }, tailSpeed);
    return () => window.clearInterval(interval);
  }, [tailSpeed]);

  return (
    <canvas
      ref={canvasRef}
      width={CAT_WIDTH}
      height={CAT_HEIGHT}
      role="img"
      aria-label="Pixel cat wagging its tail"
      className={className}
      style={{
        width: CAT_WIDTH * scale,
        height: "auto",
        aspectRatio: `${CAT_WIDTH} / ${CAT_HEIGHT}`,
        maxWidth: "100%",
        imageRendering: "pixelated",
      }}
    />
  );
}

export default PixelCat;