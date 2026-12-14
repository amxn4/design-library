"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

/**
 * @title Spinning number
 * @description A price or count whose digits spin on a reel when the value changes.
 *
 * Adapted from Transitions.dev "Spinning counter".
 *
 * Each digit is a clipped vertical reel that spins to the new value; non-digit characters
 * (currency symbols, commas, decimal points) render as static text. Cell height is in `em`,
 * so one component serves a $3xl headline price and a small inline count without configuration.
 *
 * Three details are load-bearing. The reel is masked top and bottom rather than hard-clipped,
 * so digits arrive and leave through a fade instead of appearing at an edge. The first render
 * snaps rather than spins — a counter that animates from zero on mount reads as a loading
 * state. And `prefers-reduced-motion` snaps too, because a spinning reel is exactly the kind
 * of motion that setting is asking about, and the number is fully legible without it.
 *
 * `aria-label` carries the whole value on the wrapper and the reel cells are decorative text,
 * so a screen reader announces "$207" rather than reeling through thirty digits.
 */
const SPINS = 2;
const DURATION = 900;
const STAGGER = 60;
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const CELL_EM = 1.15;

type SpinningNumberProps = {
  value: string;
  className?: string;
};

export function SpinningNumber({ value, className }: SpinningNumberProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const previousValueRef = useRef<string | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || previousValueRef.current === value) {
      return;
    }

    const isFirstRender = previousValueRef.current === null;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    root.innerHTML = "";
    const columns: Array<{ strip: HTMLSpanElement; digit: number }> = [];

    for (const char of value) {
      if (char < "0" || char > "9") {
        const sep = document.createElement("span");
        sep.textContent = char;
        root.appendChild(sep);
        continue;
      }

      const column = document.createElement("span");
      column.className =
        "relative inline-block h-[1.15em] align-middle overflow-hidden";
      column.style.maskImage =
        "linear-gradient(to bottom, transparent, #000 22%, #000 78%, transparent)";
      column.style.setProperty("-webkit-mask-image", column.style.maskImage);

      const strip = document.createElement("span");
      strip.className = "flex flex-col will-change-transform";

      const totalCells = (SPINS + 1) * 10 + 1;
      for (let cell = 0; cell < totalCells; cell++) {
        const digitCell = document.createElement("span");
        digitCell.className = "flex h-[1.15em] items-center justify-center";
        digitCell.textContent = String(cell % 10);
        strip.appendChild(digitCell);
      }

      column.appendChild(strip);
      root.appendChild(column);
      columns.push({ strip, digit: Number(char) });
    }

    if (isFirstRender || reduceMotion) {
      columns.forEach(({ strip, digit }) => {
        strip.style.transform = `translateY(-${digit * CELL_EM}em)`;
      });
      previousValueRef.current = value;
      return;
    }

    columns.forEach(({ strip }) => {
      strip.style.transition = "none";
      strip.style.transform = "translateY(0)";
    });

    void root.offsetWidth;

    columns.forEach(({ strip, digit }, index) => {
      strip.style.transition = `transform ${DURATION}ms ${EASE} ${index * STAGGER}ms`;
      strip.style.transform = `translateY(-${(SPINS * 10 + digit) * CELL_EM}em)`;
    });

    previousValueRef.current = value;
  }, [value]);

  return (
    <span
      ref={rootRef}
      aria-label={value}
      className={cn("tabular-nums inline-flex items-center", className)}
    />
  );
}

export default SpinningNumber;
