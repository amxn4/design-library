"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, motion } from "framer-motion";
import { Check } from "lucide-react";

/**
 * Merges conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/**
 * Text block rendered inside a manual grid cell.
 */
export interface ManualSpecSection {
  /** Optional uppercase section label. */
  heading?: string;
  /** Lines rendered beneath the section heading. */
  lines: string[];
}

/**
 * Interactive numbered step item (01 through 06) in the manual grid.
 */
export interface DotMatrixManualStep {
  /** Two-digit step number (e.g. "01"). */
  number: string;
  /** Step title displayed below the dot-matrix numeral. */
  title: string;
  /** Spec and instruction blocks shown at the bottom of the tile. */
  sections: ManualSpecSection[];
  /** Renders the inline geometric SVG QR code inside the tile when true. */
  hasQrCode?: boolean;
  /** Renders the corner hardware status indicator dot when true. */
  hasStatusDot?: boolean;
}

/**
 * Props for the DotMatrixManualGrid component.
 */
export interface DotMatrixManualGridProps {
  /** Brand mark displayed in the top-left dot-matrix cell. */
  brandName?: string;
  /** Primary title displayed in the top-center dot-matrix cell. */
  guideTitle?: string;
  /** Product and firmware blocks in the top-left info cell. */
  brandSections?: ManualSpecSection[];
  /** Pairing overview blocks in the top-center guide cell. */
  summarySections?: ManualSpecSection[];
  /** Electrical and regulatory specification lines in the top-right cell. */
  hardwareSpecs?: string[];
  /** Six numbered interactive step tiles rendered in rows 2 and 3. */
  steps?: DotMatrixManualStep[];
  /** Initial selected step number ("01" to "06"). */
  defaultStepNumber?: string;
  /** Label suffix rendered inside the active step status pill. */
  readyLabel?: string;
  /** Callback fired when a user clicks a numbered step tile. */
  onSelectStep?: (step: DotMatrixManualStep) => void;
  /** Additional Tailwind classes applied to the outer section. */
  className?: string;
}

const DEFAULT_BRAND_SECTIONS: ManualSpecSection[] = [
  {
    lines: [
      "AUDIO ONE (GEN 1)",
      "TRUE WIRELESS EARBUDS",
      "QUICK START GUIDE V1.0.0",
      "LANGUAGE: ENGLISH",
    ],
  },
  {
    lines: ["AUDIO LABS LTD.", "LONDON 2025"],
  },
];

const DEFAULT_SUMMARY_SECTIONS: ManualSpecSection[] = [
  {
    heading: "CONNECT",
    lines: ["ENABLE BLUETOOTH ON YOUR DEVICE."],
  },
  {
    heading: "AUDIO ONE APP",
    lines: ["ACCESS ALL FEATURES, SETTINGS AND CUSTOMISATIONS."],
  },
  {
    lines: ["ENJOY AUDIO ONE."],
  },
];

const DEFAULT_HARDWARE_SPECS: string[] = [
  "INPUT (IN-EAR): 5V = 0.06A",
  "INPUT (CASE): 5V = 1A",
  "OUTPUT (CASE): 5V = 0.12A",
  "CAPACITY (CASE): 570MAH",
  "FCC ID: 2AZEQ-A101, IC: 27102-A101",
  "HVIN: A101L, A101R",
  "AUDIO LABS LTD.",
  "11 STAPLE INN, LONDON, WC1V 7QH, UK",
];

const DEFAULT_STEPS: DotMatrixManualStep[] = [
  {
    number: "01",
    title: "AUDIO ONE APP",
    hasQrCode: true,
    sections: [
      {
        lines: [
          "SCAN QR CODE TO INSTALL THE",
          "AUDIO ONE APP. (IOS / ANDROID)",
        ],
      },
    ],
  },
  {
    number: "02",
    title: "PAIR",
    sections: [
      {
        heading: "FAST PAIRING",
        lines: [
          "OPEN AUDIO ONE.",
          "HOLD IT NEAR YOUR DEVICE FOR ON-SCREEN SETUP. (ANDROID ONLY)",
        ],
      },
      {
        heading: "OTHER DEVICES",
        lines: [
          "OPEN AUDIO ONE CASE.",
          "HOLD PAIRING BUTTON UNTIL LIGHT BLINKS.",
          "PAIR WITH YOUR DEVICE.",
        ],
      },
    ],
  },
  {
    number: "03",
    title: "CONTROL",
    sections: [
      {
        heading: "DOUBLE TAP",
        lines: ["PLAY / PAUSE"],
      },
      {
        heading: "TRIPLE TAP",
        lines: ["NEXT TRACK"],
      },
      {
        heading: "SLIDE ON STEM",
        lines: ["VOLUME UP / DOWN"],
      },
      {
        heading: "TAP & HOLD",
        lines: ["SWITCHES NOISE CANCELLATION ON / OFF"],
      },
    ],
  },
  {
    number: "04",
    title: "FIT",
    sections: [
      {
        heading: "SELECT FIT",
        lines: ["SMALL, MEDIUM", "OR LARGE"],
      },
      {
        heading: "COMFORT",
        lines: ["CHOOSE THE MOST COMFORTABLE TIP FOR YOUR EARS."],
      },
    ],
  },
  {
    number: "05",
    title: "CHARGING",
    sections: [
      {
        heading: "AUDIO ONE",
        lines: ["PLACE EARBUDS INSIDE AUDIO ONE CASE TO CHARGE."],
      },
      {
        heading: "AUDIO ONE CASE",
        lines: ["CHARGE USING QI WIRELESS CHARGERS OR VIA USB-C."],
      },
    ],
  },
  {
    number: "06",
    title: "SUPPORT",
    hasStatusDot: true,
    sections: [
      {
        heading: "NEED HELP?",
        lines: [
          "IF YOU EXPERIENCE ANY ISSUES WITH YOUR PRODUCT, FEEL FREE TO REACH OUT TO OUR CUSTOMER SUPPORT:",
        ],
      },
      {
        lines: ["HELP@AUDIOONE.TECH", "AUDIOONE.TECH"],
      },
    ],
  },
];

/**
 * 5x7 dot-matrix bitmap glyphs for uppercase alphanumeric characters.
 */
const DOT_GLYPHS: Record<string, string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["01110", "10000", "11110", "10001", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  " ": ["00", "00", "00", "00", "00", "00", "00"],
  "-": ["000", "000", "000", "111", "000", "000", "000"],
};

function DotMatrixHeading({
  text,
  dotSize = 2.6,
  className,
}: {
  text: string;
  dotSize?: number;
  className?: string;
}) {
  const normalized = text.toUpperCase();
  const pitch = 3.2;
  const charGap = 4;
  const chars = normalized.split("");

  let cursorX = 0;
  const dots: Array<{ x: number; y: number }> = [];

  for (const ch of chars) {
    const pattern = DOT_GLYPHS[ch] ?? DOT_GLYPHS[" "];
    const width = pattern[0]?.length ?? 2;
    for (let row = 0; row < pattern.length; row++) {
      const line = pattern[row];
      for (let col = 0; col < line.length; col++) {
        if (line[col] === "1") {
          dots.push({
            x: cursorX + col * pitch,
            y: row * pitch,
          });
        }
      }
    }
    cursorX += width * pitch + charGap;
  }

  const totalWidth = Math.max(cursorX - charGap, 10);
  const totalHeight = 7 * pitch;

  return (
    <span className={cn("inline-flex items-center", className)}>
      <span className="sr-only">{text}</span>
      <svg
        viewBox={`0 0 ${totalWidth} ${totalHeight}`}
        aria-hidden="true"
        className="h-4 w-auto text-foreground"
      >
        {dots.map((dot, idx) => (
          <circle
            key={idx}
            cx={dot.x + dotSize / 2}
            cy={dot.y + dotSize / 2}
            r={dotSize / 2.2}
            fill="currentColor"
          />
        ))}
      </svg>
    </span>
  );
}

/**
 * Deterministic 21x21 QR matrix rows with 7x7 finder patterns and data modules.
 */
const QR_MATRIX_ROWS = [
  "111111101010101111111",
  "100000100111001000001",
  "101110101100101011101",
  "101110100011001011101",
  "101110101010101011101",
  "100000100101001000001",
  "111111101010101111111",
  "000000001101100000000",
  "101101110110110101101",
  "010110001001001010010",
  "110011110110111100111",
  "001100011001000111000",
  "101011101101110010101",
  "000000001010011001010",
  "111111100110101010110",
  "100000101001010100101",
  "101110101110111110010",
  "101110100101000011101",
  "101110101011011100100",
  "100000100100100101011",
  "111111101101011011101",
];

function QrMatrixSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 21 21"
      aria-label="QR code to install companion app"
      role="img"
      className={cn("h-24 w-24 text-foreground", className)}
    >
      {QR_MATRIX_ROWS.map((row, y) =>
        row.split("").map((cell, x) =>
          cell === "1" ? (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={0.92}
              height={0.92}
              rx={0.18}
              fill="currentColor"
            />
          ) : null
        )
      )}
    </svg>
  );
}

function SpecBlockList({ sections }: { sections: ManualSpecSection[] }) {
  return (
    <div className="space-y-3 font-mono text-[11px] uppercase leading-relaxed tracking-wider text-muted-foreground">
      {sections.map((section, idx) => (
        <div key={idx}>
          {section.heading && (
            <p className="font-medium text-foreground">{section.heading}</p>
          )}
          {section.lines.map((line, lineIdx) => (
            <p key={lineIdx} className="tabular-nums">
              {line}
            </p>
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * Industrial minimalist 3x3 modular quick start manual grid with interactive step selection.
 */
export function DotMatrixManualGrid({
  brandName = "AUDIO ONE",
  guideTitle = "QUICK START GUIDE",
  brandSections = DEFAULT_BRAND_SECTIONS,
  summarySections = DEFAULT_SUMMARY_SECTIONS,
  hardwareSpecs = DEFAULT_HARDWARE_SPECS,
  steps = DEFAULT_STEPS,
  defaultStepNumber = "01",
  readyLabel = "Ready",
  onSelectStep,
  className,
}: DotMatrixManualGridProps) {
  const [activeStepNumber, setActiveStepNumber] = React.useState<string>(
    defaultStepNumber
  );

  React.useEffect(() => {
    setActiveStepNumber(defaultStepNumber);
  }, [defaultStepNumber]);

  const handleSelect = (step: DotMatrixManualStep) => {
    setActiveStepNumber(step.number);
    onSelectStep?.(step);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Hardware quick start manual grid"
        className={cn(
          "mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 sm:py-16",
          className
        )}
      >
        <div className="grid grid-cols-1 gap-1.5 rounded-3xl border border-border bg-border/60 p-1.5 md:grid-cols-3">
          {/* Cell 1: Brand & Edition */}
          <div className="flex min-h-[252px] flex-col justify-between rounded-2xl border border-border bg-card p-6">
            <div>
              <DotMatrixHeading text={brandName} />
            </div>
            <SpecBlockList sections={brandSections} />
          </div>

          {/* Cell 2: Quick Start Summary */}
          <div className="flex min-h-[252px] flex-col justify-between rounded-2xl border border-border bg-card p-6">
            <div>
              <DotMatrixHeading text={guideTitle} />
            </div>
            <SpecBlockList sections={summarySections} />
          </div>

          {/* Cell 3: Electrical & Regulatory Specs */}
          <div className="flex min-h-[252px] flex-col justify-between rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground/70">
                SPECIFICATIONS
              </span>
              <span className="font-mono text-[10px] tabular-nums text-muted-foreground/70">
                REV 1.0
              </span>
            </div>
            <div className="space-y-0.5 font-mono text-[11px] uppercase leading-relaxed tracking-wider text-muted-foreground tabular-nums">
              {hardwareSpecs.map((line, idx) => (
                <p key={idx}>{line}</p>
              ))}
            </div>
          </div>

          {/* Cells 4-9: Interactive Numbered Steps 01-06 */}
          {steps.map((step) => {
            const isSelected = activeStepNumber === step.number;
            return (
              <motion.button
                key={step.number}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelect(step)}
                whileTap={{ scale: 0.992 }}
                className={cn(
                  "group relative flex min-h-[252px] flex-col justify-between rounded-2xl border bg-card p-6 text-left transition-colors",
                  FOCUS_RING,
                  isSelected
                    ? "border-primary ring-1 ring-primary/25"
                    : "border-border hover:border-foreground/30"
                )}
              >
                {/* Step Header */}
                <div className="flex w-full items-start justify-between gap-2">
                  <div className="space-y-3">
                    <DotMatrixHeading text={step.number} />
                    <p className="font-mono text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      {step.title}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {isSelected && (
                      <motion.span
                        initial={false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18 }}
                        className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-primary"
                      >
                        <Check className="h-3 w-3" aria-hidden="true" />
                        <span>
                          {step.number} {readyLabel}
                        </span>
                      </motion.span>
                    )}

                    {step.hasStatusDot && (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-3.5 w-3.5 shrink-0 rounded-full transition-colors",
                          isSelected ? "bg-primary" : "bg-destructive"
                        )}
                      />
                    )}
                  </div>
                </div>

                {/* Optional Inline Geometric QR Matrix */}
                {step.hasQrCode && (
                  <div className="my-4 flex items-center justify-start">
                    <div className="rounded-xl border border-border bg-background p-2.5">
                      <QrMatrixSvg />
                    </div>
                  </div>
                )}

                {/* Step Instructions */}
                <div className="mt-4">
                  <SpecBlockList sections={step.sections} />
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>
    </MotionConfig>
  );
}

export default DotMatrixManualGrid;
