import { SmartphoneIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Banner,
  BannerClose,
  BannerContent,
  BannerDescription,
  BannerIcon,
  BannerTitle,
} from "@/components/ui/banner";

export default function BannerFloatingBottom() {
  return (
    <div className="bg-muted/40 relative h-80 w-full max-w-2xl overflow-hidden rounded-xl border">
      <div className="flex flex-col gap-3 p-6">
        <div className="bg-muted h-5 w-40 rounded-sm" />
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-muted h-20 rounded-lg" />
          <div className="bg-muted h-20 rounded-lg" />
          <div className="bg-muted h-20 rounded-lg" />
        </div>
        <div className="bg-muted h-3 w-full rounded-sm" />
        <div className="bg-muted h-3 w-4/5 rounded-sm" />
      </div>
      <div className="absolute inset-x-3 bottom-3 sm:left-auto sm:w-96">
        <Banner
          variant="outline"
          className="items-start rounded-xl p-4 shadow-lg"
        >
          <BannerIcon className="text-foreground mt-0.5">
            <SmartphoneIcon />
          </BannerIcon>
          <BannerContent className="flex-col items-start gap-1">
            <BannerTitle>Get the mobile app</BannerTitle>
            <BannerDescription>
              Snap receipts and approve expenses wherever you are.
            </BannerDescription>
            <div className="mt-2 flex gap-2">
              <Button size="sm">Download</Button>
              <BannerClose>Not now</BannerClose>
            </div>
          </BannerContent>
          <BannerClose className="my-0 -mt-1.5 -mr-1.5" />
        </Banner>
      </div>
    </div>
  );
}
