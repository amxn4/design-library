"use client";

import { useMessages } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import type { CSSProperties, Ref } from "react";

import { useComponentDefaults } from "../../runtime/appearance";
import type { AlertDefaults } from "./defaults";
export type { AlertDefaults } from "./defaults";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { Button } from "../button/button";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useWidthAs } from "../../hooks/use-content-width";
import { cn } from "../../lib/utils";
import { useControllable } from "../../hooks/use-controllable";
import { focusAfterRemoval } from "../../lib/focus";
import styles from "./alert.module.css";

export type AlertTone = "info" | "success" | "warning" | "danger" | "neutral";

export interface AlertClassNames {
  /** Classes for the root part; no override by default. */
  root?: string;
  /** Classes for the wrap part; no override by default. */
  wrap?: string;
  /** Classes for the clip part; no override by default. */
  clip?: string;
  /** Classes for the icon part; no override by default. */
  icon?: string;
  /** Classes for the body part; no override by default. */
  body?: string;
  /** Classes for the title part; no override by default. */
  title?: string;
  /** Classes for the description part; no override by default. */
  description?: string;
  /** Classes for the action part; no override by default. */
  action?: string;
  /** Classes for the dismiss part; no override by default. */
  dismiss?: string;
}

export interface AlertProps {
  /** Semantic colour of the displayed content. Defaults to "info". */
  tone?: AlertTone;
  /** Heading shown above the content. Defaults to no heading. */
  title?: ReactNode;
  /** What happened and what to do. */
  children?: ReactNode;
  /** Buttons or links: Retry, Update card. */
  action?: ReactNode;
  /** Replace the tone's icon, or false for none. */
  icon?: ReactNode | false;
  /** Controlled visibility; omitted by default to keep visibility locally. */
  open?: boolean;
  /** Initial visibility when uncontrolled; defaults to true. */
  defaultOpen?: boolean;
  /** Reports a request to close; no callback by default. */
  onOpenChange?: (open: boolean) => void;
  /** Shows a close button; defaults to whether onDismiss or onOpenChange is supplied. */
  dismissible?: boolean;
  /** Adds a close button; the alert folds away when open turns false. */
  onDismiss?: () => void;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: AlertClassNames;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLDivElement>;
}

const ICON: Record<AlertTone, ReactNode> = {
  info: <Info />,
  success: <CheckCircle2 />,
  warning: <AlertTriangle />,
  danger: <AlertCircle />,
  neutral: <Info />,
};

/** A message that stays until it is dealt with: what happened, what to do, and the action. Danger and warning are
 *  announced as they appear; a dismissed alert folds its height away. */
export function Alert({
  tone: toneProp,
  title,
  children,
  action,
  icon,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  dismissible,
  onDismiss,
  className,
  style,
  classNames,
  ref,
}: AlertProps) {
  const i18n = useMessages("alert", englishMessages);

  const scopeDefaults = useComponentDefaults<AlertDefaults>("alert", ["tone"]);
  const tone = toneProp ?? scopeDefaults.tone ?? "info";

  // an older caller that only listens to onDismiss decides the removal itself, so closing is guarded and reported beside
  const [open, setOpen] = useControllable(openProp, defaultOpen);
  const canDismiss = dismissible ?? !!(onDismiss || onOpenChange);
  const [shown, setShown] = useState(open);
  useEffect(() => {
    if (open) setShown(true);
  }, [open]);
  const host = useRef<HTMLDivElement>(null);
  const attach = useComposedRef(host, ref);
  // a wide alert keeps its action on the message's line (read once per change of that answer)
  const wide = useWidthAs(host, (w) => w >= 576, false, shown);
  // the glyph of a tone it changed to arrives visibly; the first one is simply there
  const firstTone = useRef(tone);
  if (!shown) return null;
  return (
    <div
      data-slot="alert-wrap"
      data-state={open ? "open" : "closed"}
      className={cn(styles.wrap, classNames?.wrap)}
      onTransitionEnd={(e) => {
        if (!open && e.target === e.currentTarget) setShown(false);
      }}
    >
      <div className={cn(styles.clip, classNames?.clip)} data-slot="alert-clip">
        <div
          ref={attach}
          style={{ "--_rows": (title ? 1 : 0) + (children ? 1 : 0) || 1, ...style } as CSSProperties}
          data-slot="alert"
          data-tone={tone}
          data-wide={wide && action ? "" : undefined}
          role={tone === "danger" || tone === "warning" ? "alert" : "status"}
          className={cn(styles.alert, "text-sm leading-relaxed", classNames?.root, className)}
        >
          {icon !== false && (
            <span
              key={tone}
              aria-hidden
              data-slot="alert-icon"
              data-changed={tone !== firstTone.current ? "" : undefined}
              className={cn(styles.icon, classNames?.icon)}
            >
              {icon ?? ICON[tone]}
            </span>
          )}
          <div data-slot="alert-body" className={cn(styles.body, "grid min-w-0 flex-1 gap-0.5", classNames?.body)}>
            {title && (
              <p data-slot="alert-title" className={cn("font-medium text-ink", classNames?.title)}>
                {title}
              </p>
            )}
            {children && (
              <div data-slot="alert-description" className={classNames?.description}>
                {children}
              </div>
            )}
            {action && (
              <div data-slot="alert-action" className={cn(styles.action, "flex flex-wrap gap-2", classNames?.action)}>
                {action}
              </div>
            )}
          </div>
          {canDismiss && (
            <Button
              variant="ghost"
              size="sm"
              aria-label={i18n("dismiss")}
              data-slot="alert-dismiss"
              className={cn("-me-1.5 -mt-1 shrink-0 text-ink-3", classNames?.dismiss)}
              onClick={(e) => {
                focusAfterRemoval(e.currentTarget.closest("[data-slot=alert-wrap]"));
                // Existing event-only callers still decide when removal happens; the new state API can close locally.
                if (dismissible !== undefined || onOpenChange !== undefined) setOpen(false);
                onOpenChange?.(false);
                onDismiss?.();
              }}
            >
              <X />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Alert;
