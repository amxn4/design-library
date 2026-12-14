"use client";

import {
  useEffect,
  useRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type Ref,
} from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "link";
type ButtonSize = "sm" | "md" | "lg";

type CommonProps = {
  /** link: looks like inline text link (for navigation that shouldn't look like a button). */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Swaps the label for a spinner at the same width; stays focusable but blocks activation. */
  loading?: boolean;
  /** Square button for a lone icon. Give it an aria-label. */
  square?: boolean;
};

type ButtonAsButton = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
type ButtonAsAnchor = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

export type ButtonProps = ButtonAsButton | ButtonAsAnchor;

// Says something to screen readers without moving focus, through one shared live region
// (React Aria keeps a single global announcer for the same reason: several regions compete).
let region: HTMLElement | undefined;
function announce(text: string, politeness: "polite" | "assertive" = "polite") {
  if (!region || !region.isConnected) {
    region = document.createElement("div");
    region.style.cssText =
      "position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
    document.body.append(region);
  }
  region.setAttribute("aria-live", politeness);
  // Cleared first, so saying the same thing twice is still announced.
  region.textContent = "";
  setTimeout(() => region && (region.textContent = text), 50);
}

// iOS Safari only applies :active (the press feedback) when a touch listener exists.
const noop = () => {};

export default function Button(props: ButtonProps) {
  const {
    variant = "primary",
    size = "md",
    loading = false,
    square = false,
    className,
    children,
    ...rest
  } = props;

  const elRef = useRef<HTMLElement | null>(null);

  // Someone who pressed it and is still on it hears that it's busy; the spinner alone is silent.
  useEffect(() => {
    if (loading && elRef.current === document.activeElement)
      announce("Loading");
  }, [loading]);

  if (rest.href !== undefined) {
    const anchorRest = rest as AnchorHTMLAttributes<HTMLAnchorElement> & {
      href: string;
    };
    return (
      <a
        ref={elRef as Ref<HTMLAnchorElement>}
        className={["btn", variant, size, square && "square", className]
          .filter(Boolean)
          .join(" ")}
        {...anchorRest}
        onTouchStart={noop}
      >
        {children}
      </a>
    );
  }

  // aria-disabled, not disabled: a disabled button drops focus and screen readers lose their place.
  const attrs = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      ref={elRef as Ref<HTMLButtonElement>}
      type="button"
      className={[
        "btn",
        variant,
        size,
        square && "square",
        loading && "loading",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-disabled={loading || undefined}
      {...attrs}
      onTouchStart={noop}
      onClick={(e) => (loading ? e.preventDefault() : attrs.onClick?.(e))}
      onKeyDown={(e) => {
        // Holding Enter repeats clicks natively: one press, one action (no double submit).
        if (e.key === "Enter" && e.repeat) e.preventDefault();
        attrs.onKeyDown?.(e);
      }}
    >
      {/* Label stays in place (transparent) under the spinner: same width, same accessible name. */}
      <span className="label">{children}</span>
      {loading && <span className="spinner" aria-hidden="true" />}
    </button>
  );
}
