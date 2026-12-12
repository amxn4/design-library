"use client";

import { BellIcon, RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Banner,
  BannerClose,
  BannerContent,
  BannerDescription,
  BannerIcon,
  BannerTitle,
  useBannerDismissed,
} from "@/components/ui/banner";

const storageKey = "banner-demo-weekly-digest";

export default function BannerRememberDismissal() {
  const { dismissed, reset } = useBannerDismissed(storageKey);

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-4">
      <Banner variant="outline" storageKey={storageKey} className="rounded-lg">
        <BannerIcon>
          <BellIcon />
        </BannerIcon>
        <BannerContent>
          <BannerTitle>Weekly digest is live</BannerTitle>
          <BannerDescription>
            Dismiss it once and it stays hidden after a reload.
          </BannerDescription>
        </BannerContent>
        <BannerClose />
      </Banner>
      {dismissed && (
        <Button variant="outline" size="sm" onClick={reset}>
          <RotateCcwIcon data-icon="inline-start" />
          Show banner again
        </Button>
      )}
    </div>
  );
}
