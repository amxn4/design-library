"use client";

import * as React from "react";
import MuiAlert, { type AlertProps as MuiAlertProps } from "@mui/material/Alert";
import MuiAlertTitle from "@mui/material/AlertTitle";
import Collapse from "@mui/material/Collapse";

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface AlertProps extends MuiAlertProps {
  /** Bold heading rendered above the message */
  title?: string;
  /** When true the alert can be dismissed (adds a close button) */
  dismissible?: boolean;
  /** Called when the alert is closed */
  onClose?: () => void;
}

// ─── Component ─────────────────────────────────────────────────────────────────

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  function Alert({ title, dismissible = false, onClose, children, ...props }, ref) {
    const [open, setOpen] = React.useState(true);

    const handleClose = () => {
      setOpen(false);
      onClose?.();
    };

    return (
      <Collapse in={open} unmountOnExit>
        <MuiAlert
          ref={ref}
          onClose={dismissible ? handleClose : undefined}
          {...props}
        >
          {title && <MuiAlertTitle>{title}</MuiAlertTitle>}
          {children}
        </MuiAlert>
      </Collapse>
    );
  }
);

Alert.displayName = "Alert";
