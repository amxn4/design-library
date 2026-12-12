"use client";

import { TriangleAlert } from "lucide-react";

import {
  Banner,
  BannerAction,
  BannerClose,
  BannerIcon,
  BannerTitle,
} from "@/components/kibo-ui/banner";

export const title = "Warning styling";

const Example = () => (
  <Banner className="w-full max-w-2xl border-amber-500/30 bg-amber-500/15 text-amber-950 dark:text-amber-50">
    <BannerIcon icon={TriangleAlert} />
    <BannerTitle>
      Payment failed. Update your card to keep service running.
    </BannerTitle>
    <BannerAction>Update billing</BannerAction>
    <BannerClose />
  </Banner>
);

export default Example;
