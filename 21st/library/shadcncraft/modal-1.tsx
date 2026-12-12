"use client";

import { IconPlaceholder } from "@/registry/icons/icon-placeholder";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export type Modal1Props = {
  /** "" renders no trigger: open the dialog through `open` instead. */
  triggerLabel?: string;
  /** Controlled open state; omit to let the trigger open it. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: string;
  description?: string;
  body?: string;
  /** A muted second line under the body; "" hides it. */
  bodyHint?: string;
  primaryLabel?: string;
  /** "" hides the outline button. */
  secondaryLabel?: string;
  onPrimaryAction?: () => void;
  onSecondaryAction?: () => void;
  primaryDisabled?: boolean;
  secondaryDisabled?: boolean;
};

export function Modal1({
  triggerLabel = "Publish report",
  open,
  onOpenChange,
  title = "Publish Q3 report",
  description = "Everyone in Northwind Finance will be notified",
  body = "The report and its 14 charts become read-only once published.",
  bodyHint = "You can still unpublish it from the report menu.",
  primaryLabel = "Publish",
  secondaryLabel = "Cancel",
  onPrimaryAction,
  onSecondaryAction,
  primaryDisabled,
  secondaryDisabled,
}: Modal1Props) {
  return (
    <div>
      <Dialog open={open} onOpenChange={onOpenChange}>
        {triggerLabel && (
          <DialogTrigger asChild>
            <Button>{triggerLabel}</Button>
          </DialogTrigger>
        )}

        <DialogContent className="gap-0 border-none p-0 sm:max-w-md">
          {/* Modal Header */}
          <DialogHeader className="flex flex-row items-center gap-4 border-b p-6 pe-12 text-start">
            {/* Icon */}
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-success/25 bg-success-foreground">
              <IconPlaceholder
                lucide="CircleCheck"
                tabler="IconCircleCheck"
                hugeicons="CheckmarkCircle02Icon"
                phosphor="CheckCircleIcon"
                remixicon="RiCheckboxCircleLine"
                className="size-4 shrink-0 text-success"
              />
            </div>

            {/* Title and Description */}
            <div className="flex min-w-0 flex-col gap-1">
              <DialogTitle className="text-sm font-medium">{title}</DialogTitle>
              <DialogDescription className="text-xs">{description}</DialogDescription>
            </div>
          </DialogHeader>

          {/* Modal Content */}
          <div className="flex flex-col gap-2 p-6 text-sm">
            <p className="text-foreground">{body}</p>
            {bodyHint && <p className="text-muted-foreground">{bodyHint}</p>}
          </div>

          {/* Modal Actions */}
          <DialogFooter className="m-0 flex flex-row gap-3 border-t p-6">
            {secondaryLabel && (
              <Button
                variant="outline"
                className="flex-1"
                onClick={onSecondaryAction}
                disabled={secondaryDisabled}
              >
                {secondaryLabel}
              </Button>
            )}
            <Button
              className="flex-1"
              onClick={onPrimaryAction}
              disabled={primaryDisabled}
            >
              {primaryLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
