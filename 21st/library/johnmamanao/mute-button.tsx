"use client";

import { Volume2, VolumeX, type IconNode } from "lucide";
import { MorphIcon } from "morphicons/react";
import * as React from "react";

import { cn } from "@/lib/utils";

import styles from "./mute-button-utils/micro-buttons.module.css";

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

export type MuteButtonProps = Omit<ButtonProps, "defaultValue"> & {
  defaultMuted?: boolean;
  muted?: boolean;
  onMutedChange?: (muted: boolean) => void;
  showLabel?: boolean;
};

export const MuteButton = React.forwardRef<HTMLButtonElement, MuteButtonProps>(
  function MuteButton(
    {
      className,
      defaultMuted = false,
      disabled,
      muted: controlledMuted,
      onClick,
      onMutedChange,
      showLabel = true,
      type = "button",
      ...props
    },
    ref,
  ) {
    const [internalMuted, setInternalMuted] = React.useState(defaultMuted);
    const muted = controlledMuted ?? internalMuted;
    const label = muted ? "Unmute" : "Mute";

    function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
      onClick?.(event);
      if (event.defaultPrevented || disabled) return;
      const nextMuted = !muted;
      if (controlledMuted === undefined) setInternalMuted(nextMuted);
      onMutedChange?.(nextMuted);
    }

    return (
      <button
        ref={ref}
        aria-label={label}
        aria-pressed={muted}
        className={cn(styles.button, styles.muteButton, className)}
        data-state={muted ? "muted" : "audible"}
        data-slot="mute-button"
        disabled={disabled}
        onClick={handleClick}
        type={type}
        {...props}
      >
        <HoverMorphIcon
          className={styles.muteGlyph}
          hoverIcon={muted ? Volume2 : VolumeX}
          icon={muted ? VolumeX : Volume2}
        />
        {showLabel ? (
          <span className={styles.muteLabels} aria-hidden="true">
            <span className={styles.idleLabel}>Mute</span>
            <span className={styles.successLabel}>Unmute</span>
          </span>
        ) : null}
      </button>
    );
  },
);

MuteButton.displayName = "MuteButton";

export default MuteButton;
