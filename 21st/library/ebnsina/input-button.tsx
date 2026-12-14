"use client";

import * as React from "react";

/** Any icon from @hugeicons/core-free-icons: an array of [tag, attrs] tuples. */
export type IconNode = ReadonlyArray<
  readonly [string, Readonly<Record<string, string | number>>]
>;

interface IconProps extends React.SVGAttributes<SVGSVGElement> {
  icon: IconNode;
  size?: number | string;
  /** Accessible name. Without it the icon is decorative and hidden from screen readers. */
  label?: string;
  /** Overrides the icon's stroke width (Hugeicons default 1.5). */
  strokeWidth?: number;
}

const kebab = (k: string) => k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());

/** Renders a Hugeicons-style icon-node array as inline SVG children. */
function Icon({ icon, size = 18, label, strokeWidth, ...rest }: IconProps) {
  const nodes = icon.map(([tag, attrs]) => ({
    tag,
    attrs: Object.fromEntries(
      Object.entries(attrs)
        .filter(([k]) => k !== "key")
        .map(([k, v]) => [
          kebab(k),
          k === "strokeWidth" && strokeWidth ? strokeWidth : v,
        ]),
    ),
  }));

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : "true"}
      focusable="false"
      {...rest}
    >
      {nodes.map(({ tag, attrs }, i) =>
        React.createElement(tag, { key: i, ...attrs }),
      )}
    </svg>
  );
}

export interface InputButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Always named: it's an icon with no visible text. */
  "aria-label": string;
  icon: IconNode;
}

/** A small square button inside a field's box: show password, clear, copy. */
export default function InputButton({
  icon,
  className,
  ...rest
}: InputButtonProps) {
  return (
    <button
      type="button"
      className={["input-button", className].filter(Boolean).join(" ")}
      {...rest}
    >
      <Icon icon={icon} size={16} />
    </button>
  );
}
