"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { anchored, type Side } from "./hover-card-utils/floating";

/** Props your trigger element receives — spread them onto your own link/element. */
export interface HoverCardTriggerProps {
  ref: (el: HTMLElement | null) => void;
  onPointerEnter: (e: React.PointerEvent) => void;
  onPointerLeave: (e: React.PointerEvent) => void;
  onFocus: (e: React.FocusEvent) => void;
  onBlur: (e: React.FocusEvent) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

export interface HoverCardProps {
  /** Render your link and spread these props onto it. */
  trigger: (props: HoverCardTriggerProps) => React.ReactNode;
  /** The preview. Extra detail only: everything in it must also be reachable another way. */
  children: React.ReactNode;
  side?: Side;
  /** ms before it opens on hover, so passing the pointer across doesn't flash it. */
  openDelay?: number;
  /** ms before it closes, so the pointer can travel onto the card. */
  closeDelay?: number;
}

export default function HoverCard({
  trigger,
  children,
  side = "bottom",
  openDelay = 500,
  closeDelay = 250,
}: HoverCardProps) {
  const anchorRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const floatRef = useRef<ReturnType<typeof anchored> | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [open, setOpen] = useState(false);

  // Mirrors the Svelte version's `anchored(...)` float controller: created once, destroyed on unmount.
  useEffect(() => {
    floatRef.current = anchored(
      () => anchorRef.current!,
      () => cardRef.current!,
      () => setOpen(false),
      { side, align: "start", gap: 8 },
    );
    return () => {
      clearTimeout(timerRef.current);
      floatRef.current?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (open) floatRef.current?.open();
    else floatRef.current?.close();
  }, [open]);

  const later = (next: boolean, ms: number) => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setOpen(next), ms);
  };
  const stay = () => clearTimeout(timerRef.current);

  const triggerProps: HoverCardTriggerProps = {
    ref: (el) => {
      anchorRef.current = el;
    },
    // Touch has no hover: a tap just follows the link.
    onPointerEnter: (e) => {
      if (e.pointerType !== "touch") later(true, openDelay);
    },
    onPointerLeave: () => later(false, closeDelay),
    onFocus: (e) => {
      if ((e.currentTarget as HTMLElement).matches(":focus-visible"))
        later(true, openDelay);
    },
    onBlur: (e) => {
      // Tabbing into the card keeps it open.
      if (!cardRef.current?.contains(e.relatedTarget as Node | null))
        later(false, closeDelay);
    },
    onKeyDown: (e) => {
      if (e.key === "Escape" && open) {
        e.preventDefault();
        setOpen(false);
      }
    },
  };

  return (
    <>
      {trigger(triggerProps)}
      {/* Right after its link, so Tab moves from the link into the card. */}
      <div
        ref={cardRef}
        {...{ popover: "manual" }}
        className="ui-hover-card"
        role="presentation"
        onPointerEnter={stay}
        onPointerLeave={() => later(false, closeDelay)}
        onBlur={(e) => {
          const to = e.relatedTarget as Node | null;
          if (!cardRef.current?.contains(to) && to !== anchorRef.current)
            later(false, closeDelay);
        }}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.preventDefault();
          setOpen(false);
          anchorRef.current?.focus();
        }}
      >
        {children}
      </div>
    </>
  );
}
