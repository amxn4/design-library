import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Banner,
  BannerClose,
  BannerContent,
  BannerTitle,
} from "@/components/ui/banner";

export default function BannerWithBadge() {
  return (
    <div className="w-full max-w-2xl">
      <Banner variant="inverted" className="rounded-lg">
        <BannerContent className="justify-center gap-x-3 gap-y-2 text-center">
          <Badge variant="secondary">New</Badge>
          <BannerTitle>AI search now works across every project</BannerTitle>
          <Button
            asChild
            size="xs"
            variant="secondary"
            className="rounded-full"
          >
            <Link href="#">
              Try it
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </Button>
        </BannerContent>
        <BannerClose />
      </Banner>
    </div>
  );
}
