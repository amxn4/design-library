"use client";

import { useState } from "react";

import { IconPlaceholder } from "@/registry/icons/icon-placeholder";
import { Button } from "@/components/ui/button";
import { FeaturedIcon } from "@/components/shadcncraft/pro-marketing/featured-icon";

export type Banner3Props = {
  /** Bold lead-in before the message; "" hides it. */
  highlight?: string;
  message?: string;
  secondaryLabel?: string;
  primaryLabel?: string;
  onSecondaryAction?: () => void;
  secondaryDisabled?: boolean;
  onPrimaryAction?: () => void;
  primaryDisabled?: boolean;
  onDismiss?: () => void;
};

export function Banner3({
  highlight = "New from Acme Inc:",
  message = "AI Productivity Suite",
  secondaryLabel = "Explore The Update",
  primaryLabel = "Try It Now",
  onSecondaryAction,
  secondaryDisabled,
  onPrimaryAction,
  primaryDisabled,
  onDismiss,
}: Banner3Props) {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    // To make the banner fixed, add classes like `fixed top-0 inset-x-0 z-50` to the container element
    <aside role="banner" aria-label="Announcement banner" className="w-full py-4">
      {/* Banner Container*/}
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="relative flex flex-col items-start gap-4 rounded-xl border bg-background p-4 shadow-md md:flex-row md:items-center dark:bg-input/30">
          {/* Banner Icon */}
          <FeaturedIcon>
            <IconPlaceholder
              lucide="Sparkles"
              tabler="IconSparkles"
              hugeicons="SparklesIcon"
              phosphor="SparkleIcon"
              remixicon="RiSparklingLine"
            />
          </FeaturedIcon>

          {/* Banner Content */}
          <div className="flex w-full flex-1 flex-col items-start justify-between gap-5 md:flex-row md:items-center lg:gap-9">
            <p className="flex-1 text-pretty">
              {highlight && (
                <span className="text-base font-semibold">{`${highlight} `}</span>
              )}{" "}
              {message}
            </p>

            <div className="flex w-full shrink-0 flex-col gap-4 md:w-auto md:flex-row md:items-center">
              <Button
                variant="secondary"
                onClick={onSecondaryAction}
                disabled={secondaryDisabled}
              >
                {secondaryLabel}
              </Button>
              <Button onClick={onPrimaryAction} disabled={primaryDisabled}>
                {primaryLabel}
              </Button>
            </div>
          </div>

          {/* Close Button */}
          <div className="absolute end-3 top-3 md:static">
            <Button
              size="icon-sm"
              variant="ghost"
              className="size-6 shrink-0"
              aria-label={onDismiss ? "Dismiss announcement" : undefined}
              onClick={() => {
                setIsVisible(false);
                onDismiss?.();
              }}
            >
              <IconPlaceholder
                lucide="X"
                tabler="IconX"
                hugeicons="Cancel01Icon"
                phosphor="XIcon"
                remixicon="RiCloseLine"
              />
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
