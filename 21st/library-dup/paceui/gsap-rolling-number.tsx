import { useEffect, useRef } from "react";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";

import { cn } from "@/lib/utils";

type RollingDigitProps = {
  digit: string;
  duration?: number;
  height?: number;
};

const RollingDigit = ({
  digit,
  duration = 1,
  height = 32,
}: RollingDigitProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const num = parseInt(digit, 10);
  const isNumber = !isNaN(num);

  useGSAP(
    () => {
      if (!isNumber || !containerRef.current) return;
      gsap.to(containerRef.current, {
        y: -height * (num + 1),
        duration: duration,
        ease: "power4.out",
      });
    },
    { dependencies: [num, height, duration, isNumber] },
  );

  if (!isNumber) {
    return (
      <div
        className="inline-flex items-center justify-center select-none"
        style={{ height, lineHeight: `${height}px` }}
      >
        {digit}
      </div>
    );
  }

  return (
    <div
      className="relative inline-block overflow-hidden select-none"
      style={{ height }}
    >
      <div
        ref={containerRef}
        className="flex flex-col items-center"
        style={{ transform: `translateY(-${height}px)` }}
      >
        <span
          style={{ height, lineHeight: `${height}px` }}
          className="flex items-center justify-center"
        >
          9
        </span>
        {[...Array(10).keys()].map((n) => (
          <span
            key={n}
            style={{ height, lineHeight: `${height}px` }}
            className="flex items-center justify-center"
          >
            {n}
          </span>
        ))}
        <span
          style={{ height, lineHeight: `${height}px` }}
          className="flex items-center justify-center"
        >
          0
        </span>
      </div>
    </div>
  );
};

type RollingNumberProps = {
  targetNumber: number | string;
  duration?: number;
  height?: number;
  onComplete?: () => void;
  className?: string;
};

export const RollingNumber = ({
  targetNumber,
  duration = 1,
  height = 32,
  onComplete,
  className,
}: RollingNumberProps) => {
  const digits = String(targetNumber).split("");

  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete?.();
    }, duration * 1000);
    return () => clearTimeout(timer);
  }, [duration, onComplete, targetNumber]);

  return (
    <div className={cn("inline-flex items-center", className)}>
      {digits.map((digit, i) => (
        <RollingDigit
          key={i}
          digit={digit}
          duration={duration}
          height={height}
        />
      ))}
    </div>
  );
};

export default RollingNumber;
