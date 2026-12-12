import { CloudUploadIcon, RefreshCwIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";

export default function IndicatorSpinDemo() {
  return (
    <div className="flex items-center gap-10">
      <Indicator>
        <Button variant="outline" size="icon-lg" aria-label="Uploading 2 files">
          <CloudUploadIcon />
        </Button>
        <IndicatorBadge count={2} tone="info" effect="spin" />
      </Indicator>
      <Indicator shape="circle">
        <Avatar size="lg">
          <AvatarImage src="https://i.pravatar.cc/150?img=60" alt="Cole Mason" />
          <AvatarFallback>CM</AvatarFallback>
        </Avatar>
        <IndicatorBadge tone="default" effect="spin" position="bottom-right" label="Syncing">
          <RefreshCwIcon />
        </IndicatorBadge>
      </Indicator>
    </div>
  );
}
