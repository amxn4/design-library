"use client";

import * as React from "react";

export interface MatteBookmarkProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onClick" | "children"
> {
  /** Initial pressed (bookmarked) state. */
  defaultPressed?: boolean;
  /** Label shown when not bookmarked. */
  label?: string;
  /** Label shown when bookmarked. */
  pressedLabel?: string;
  /** Called with the new pressed state whenever the button is toggled by the user. */
  onBookmarkChange?: (pressed: boolean) => void;
}

export interface MatteBookmarkHandle {
  setPressed: (value: boolean) => void;
  reset: () => void;
}

const MatteBookmark = React.forwardRef<MatteBookmarkHandle, MatteBookmarkProps>(
  (
    {
      defaultPressed = false,
      label = "Bookmark",
      pressedLabel = "Bookmarked",
      onBookmarkChange,
      disabled,
      className,
      "aria-label": ariaLabel,
      ...rest
    },
    ref,
  ) => {
    const [pressed, setPressedState] = React.useState(defaultPressed);
    const labelRef = React.useRef<HTMLSpanElement>(null);
    const revisionRef = React.useRef(0);
    const animationRef = React.useRef<Animation | null>(null);
    const destroyedRef = React.useRef(false);
    const targetLabelRef = React.useRef(defaultPressed ? pressedLabel : label);

    const settleLabel = React.useCallback((text: string) => {
      revisionRef.current++;
      animationRef.current?.cancel();
      animationRef.current = null;
      const el = labelRef.current;
      if (el) {
        el.textContent = text;
        el.style.removeProperty("opacity");
      }
    }, []);

    const changeLabel = React.useCallback(
      async (text: string) => {
        const el = labelRef.current;
        if (!el || text === targetLabelRef.current) return;
        const view = el.ownerDocument.defaultView;
        const motion = view?.matchMedia("(prefers-reduced-motion: reduce)");
        const opacity = animationRef.current
          ? (view?.getComputedStyle(el).opacity ?? "1")
          : "1";
        targetLabelRef.current = text;
        const id = ++revisionRef.current;
        el.style.opacity = opacity;
        animationRef.current?.cancel();
        if (motion?.matches || !el.animate) {
          settleLabel(text);
          return;
        }
        try {
          if (el.textContent !== text) {
            animationRef.current = el.animate([{ opacity }, { opacity: 0 }], {
              duration: 180,
              easing: "cubic-bezier(.4,0,.2,1)",
              fill: "forwards",
            });
            await animationRef.current.finished;
            if (id !== revisionRef.current || destroyedRef.current) return;
            el.style.opacity = "0";
            animationRef.current.cancel();
            el.textContent = text;
          }
          animationRef.current = el.animate(
            [{ opacity: el.style.opacity }, { opacity: 1 }],
            {
              duration: 300,
              easing: "cubic-bezier(.4,0,.2,1)",
              fill: "forwards",
            },
          );
          await animationRef.current.finished;
          if (id !== revisionRef.current || destroyedRef.current) return;
          el.style.removeProperty("opacity");
          animationRef.current.cancel();
          animationRef.current = null;
        } catch (error) {
          if (
            (error as Error).name !== "AbortError" &&
            id === revisionRef.current
          ) {
            settleLabel(text);
          }
        }
      },
      [settleLabel],
    );

    const setPressed = React.useCallback(
      (value: boolean, notify = false) => {
        if (destroyedRef.current || pressed === value) return;
        setPressedState(value);
        changeLabel(value ? pressedLabel : label);
        if (notify) onBookmarkChange?.(value);
      },
      [pressed, changeLabel, pressedLabel, label, onBookmarkChange],
    );

    React.useEffect(() => {
      const el = labelRef.current;
      if (el) el.textContent = targetLabelRef.current;
    }, []);

    React.useEffect(() => {
      const view = labelRef.current?.ownerDocument.defaultView;
      const motion = view?.matchMedia("(prefers-reduced-motion: reduce)");
      if (!motion) return;
      const onChange = () => {
        if (motion.matches) settleLabel(pressed ? pressedLabel : label);
      };
      motion.addEventListener("change", onChange);
      return () => motion.removeEventListener("change", onChange);
    }, [pressed, pressedLabel, label, settleLabel]);

    React.useEffect(() => {
      return () => {
        destroyedRef.current = true;
      };
    }, []);

    React.useImperativeHandle(ref, () => ({
      setPressed: (value: boolean) => setPressed(value, false),
      reset: () => {
        setPressed(false, false);
        settleLabel(label);
      },
    }));

    const handleClick = () => {
      if (!disabled) setPressed(!pressed, true);
    };

    return (
      <button
        type="button"
        className={["sl-bookmark", className].filter(Boolean).join(" ")}
        aria-label={ariaLabel ?? "Bookmark"}
        aria-pressed={pressed}
        disabled={disabled}
        onClick={handleClick}
        {...rest}
      >
        <span className="sl-bookmark__surface" aria-hidden="true">
          <span className="sl-bookmark__wash" />
          <span className="sl-bookmark__icon">
            <svg
              className="sl-bookmark__ribbon"
              viewBox="0 0 24 24"
              fill="none"
              focusable="false"
            >
              <path
                className="sl-bookmark__outline"
                d="M6 20V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v15l-6-4-6 4Z"
              />
              <path
                className="sl-bookmark__fill"
                d="M6 20V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v15l-6-4-6 4Z"
              />
            </svg>
          </span>
          <span className="sl-bookmark__label" ref={labelRef}>
            {targetLabelRef.current}
          </span>
        </span>
      </button>
    );
  },
);

MatteBookmark.displayName = "MatteBookmark";

export default MatteBookmark;
