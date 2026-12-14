"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
} from "react";

// Ported from the Starbase web component <sb-alert> (zweiundeins/starbase,
// components/alert/alert.js), MIT licensed. Original author: zwei und eins
// gmbh and starbase contributors. https://starbase.zweiundeins.gmbh
//
// Alerts tell people what just happened. A pixel status light, a tinted
// surface and an optional dismiss button, in four tones.

export type AlertVariant = "info" | "success" | "warning" | "danger";

export interface AlertHandle {
  /** Imperatively show the alert (mirrors the original's host.show()). */
  show: () => void;
  /** Imperatively hide the alert (mirrors the original's host.hide()). */
  hide: () => void;
}

export interface AlertProps {
  /** Tone of the message. */
  variant?: AlertVariant;
  /** Bold first line. */
  heading?: string;
  /** Show a dismiss button. */
  closable?: boolean;
  /**
   * Shown. Mirrors the web component's `open` attribute: any change the
   * parent makes to it wins, over a prior dismissal too — open={false}
   * hides it, open or omitting it shows it. Unchanged re-renders keep a
   * dismissal. Imperative control: show()/hide() via ref.
   */
  open?: boolean;
  /** The user pressed the close button (not fired for hide() or a parent-driven `open` change). No detail, mirrors the original's `sb-close` event. */
  onClose?: () => void;
  /** Replaces the status light, e.g. with an icon per variant. Mark it aria-hidden="true" when the text already names the severity. */
  icon?: ReactNode;
  /** The message. */
  children?: ReactNode;
  className?: string;
}

const Alert = forwardRef<AlertHandle, AlertProps>(function Alert(
  {
    variant = "info",
    heading,
    closable = false,
    open = true,
    onClose,
    icon,
    children,
    className,
  },
  ref,
) {
  const [closed, setClosed] = useState(!open);

  // The `open` prop is the parent's word, so every change to it wins, over a
  // dismissal too. This mirrors the original's MutationObserver watching the
  // host's `open` attribute for changes made by the server: in React, a prop
  // change already re-renders, so re-applying it here on every genuine change
  // (not on an unrelated re-render) is the idiomatic equivalent.
  const servedOpen = useRef(open);
  useEffect(() => {
    if (servedOpen.current !== open) {
      servedOpen.current = open;
      setClosed(!open);
    }
  }, [open]);

  useImperativeHandle(ref, () => ({
    show: () => setClosed(false),
    hide: () => setClosed(true),
  }));

  // :state(closed) in the original takes no space in the layout, like `hidden`.
  if (closed) return null;

  return (
    <div
      className={`sb-alert ${variant}${className ? ` ${className}` : ""}`}
      role={variant === "danger" || variant === "warning" ? "alert" : "status"}
    >
      {icon ?? <span className="sb-alert-light" aria-hidden="true" />}
      <div>
        {heading ? (
          <strong className="sb-alert-heading">{heading}</strong>
        ) : null}
        <div className="sb-alert-msg">{children}</div>
      </div>
      {closable ? (
        <button
          className="sb-alert-close"
          type="button"
          aria-label="Dismiss"
          onClick={() => {
            setClosed(true);
            onClose?.();
          }}
        >
          <svg
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      ) : null}
    </div>
  );
});

export default Alert;
