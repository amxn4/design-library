"use client";

import type * as React from "react";
import { MonitorSmartphoneIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ScreenSizeGuardMinWidth = "sm" | "md" | "lg" | "xl";

const contentVisibility: Record<ScreenSizeGuardMinWidth, string> = {
  sm: "max-sm:hidden",
  md: "max-md:hidden",
  lg: "max-lg:hidden",
  xl: "max-xl:hidden",
};

const fallbackVisibility: Record<ScreenSizeGuardMinWidth, string> = {
  sm: "sm:hidden",
  md: "md:hidden",
  lg: "lg:hidden",
  xl: "xl:hidden",
};

export function ScreenSizeGuard({
  children,
  minWidth = "lg",
  title = "This component is not optimised for mobile screens yet",
  description = "Check back on a laptop or larger screen to view this component.",
  icon,
  action,
  secondaryAction,
  fallback,
  showDefaultActions = true,
  forceFallback = false,
  className,
  fallbackClassName,
}: {
  children: React.ReactNode;
  minWidth?: ScreenSizeGuardMinWidth;
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  secondaryAction?: React.ReactNode;
  fallback?: React.ReactNode;
  showDefaultActions?: boolean;
  forceFallback?: boolean;
  className?: string;
  fallbackClassName?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <div className={className}>
      <div className={forceFallback ? "hidden" : contentVisibility[minWidth]}>
        {children}
      </div>
      <motion.div
        initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
        className={cn(
          forceFallback ? "grid" : fallbackVisibility[minWidth],
          "min-h-72 place-items-center rounded-md border border-dashed bg-card p-6 text-center",
          fallbackClassName,
        )}
      >
        {fallback ?? (
          <div className="mx-auto grid max-w-md justify-items-center gap-4">
            <div className="inline-flex size-11 items-center justify-center rounded-md bg-muted text-foreground">
              {icon ?? <MonitorSmartphoneIcon className="size-5" />}
            </div>
            <div className="max-w-sm">
              <h3 className="text-base font-semibold tracking-tight">
                {title}
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </div>
            {action || secondaryAction || showDefaultActions ? (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {action ?? (
                  <Button asChild>
                    <a href="/components">Browse components</a>
                  </Button>
                )}
                {secondaryAction ??
                  (showDefaultActions ? (
                    <Button asChild variant="outline">
                      <a href="/">Go home</a>
                    </Button>
                  ) : null)}
              </div>
            ) : null}
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default ScreenSizeGuard;
