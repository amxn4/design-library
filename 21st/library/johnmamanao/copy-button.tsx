"use client";

import { Clipboard, ClipboardCheck, Copy, type IconNode } from "lucide";
import { MorphIcon } from "morphicons/react";
import * as React from "react";

import { cn } from "@/lib/utils";

import styles from "@/components/ui/copy-button-utils/copy-button.module.css";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

function HoverMorphIcon({
  className,
  hoverIcon,
  icon,
}: {
  className?: string;
  hoverIcon: IconNode;
  icon: IconNode;
}) {
  const rootRef = React.useRef<HTMLSpanElement>(null);
  const [hovered, setHovered] = React.useState(false);

  React.useEffect(() => {
    const root = rootRef.current;
    const button = root?.closest("button");
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!button || !canHover.matches) return;

    const enter = () => {
      if (!(button instanceof HTMLButtonElement) || !button.disabled)
        setHovered(true);
    };
    const leave = () => setHovered(false);
    const commit = () => setHovered(false);
    button.addEventListener("pointerenter", enter);
    button.addEventListener("pointerleave", leave);
    button.addEventListener("click", commit);
    return () => {
      button.removeEventListener("pointerenter", enter);
      button.removeEventListener("pointerleave", leave);
      button.removeEventListener("click", commit);
    };
  }, []);

  return (
    <span
      ref={rootRef}
      className={cn(styles.morphIcon, className)}
      aria-hidden="true"
    >
      <MorphIcon
        icon={hovered ? hoverIcon : icon}
        reducedMotion="user"
        size={18}
        spring="snappy"
        strokeWidth={1.65}
      />
    </span>
  );
}

export type CopyButtonProps = Omit<ButtonProps, "onCopy"> & {
  copiedLabel?: string;
  label?: string;
  onCopy?: () => void | Promise<void>;
  resetDelay?: number;
  text?: string;
};

export const CopyButton = React.forwardRef<HTMLButtonElement, CopyButtonProps>(
  function CopyButton(
    {
      className,
      copiedLabel = "Copied",
      disabled,
      label = "Copy",
      onClick,
      onCopy,
      resetDelay = 1800,
      text,
      type = "button",
      ...props
    },
    ref,
  ) {
    const [copied, setCopied] = React.useState(false);
    const resetTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined);

    React.useEffect(
      () => () => {
        if (resetTimer.current) clearTimeout(resetTimer.current);
      },
      [],
    );

    async function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
      onClick?.(event);
      if (event.defaultPrevented || disabled) return;

      try {
        if (onCopy) await onCopy();
        else if (text) await navigator.clipboard.writeText(text);
        else return;
        setCopied(true);
        if (resetTimer.current) clearTimeout(resetTimer.current);
        resetTimer.current = setTimeout(
          () => setCopied(false),
          Math.max(resetDelay, 500),
        );
      } catch {
        setCopied(false);
      }
    }

    return (
      <button
        ref={ref}
        aria-label={copied ? copiedLabel : label}
        aria-live="polite"
        className={cn(styles.button, styles.copyButton, className)}
        data-state={copied ? "copied" : "idle"}
        data-slot="copy-button"
        disabled={disabled}
        onClick={handleClick}
        type={type}
        {...props}
      >
        <HoverMorphIcon
          className={styles.copyGlyph}
          hoverIcon={copied ? Clipboard : ClipboardCheck}
          icon={copied ? ClipboardCheck : Copy}
        />
        <span className={styles.copyLabels} aria-hidden="true">
          <span className={styles.idleLabel}>{label}</span>
          <span className={styles.successLabel}>{copiedLabel}</span>
        </span>
      </button>
    );
  },
);

CopyButton.displayName = "CopyButton";

export default CopyButton;
