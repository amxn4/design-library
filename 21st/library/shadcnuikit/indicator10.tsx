import { GiftIcon, MessageCircleIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";

export default function IndicatorBounceDemo() {
  return (
    <div className="flex items-center gap-10 pt-4">
      <Indicator>
        <Button variant="outline" size="icon-lg" aria-label="Messages, 5 unread">
          <MessageCircleIcon />
        </Button>
        <IndicatorBadge count={5} effect="bounce" />
      </Indicator>
      <Indicator>
        <Button variant="outline">
          <GiftIcon />
          Rewards
        </Button>
        <IndicatorBadge tone="success" effect="bounce" label="New reward">
          New
        </IndicatorBadge>
      </Indicator>
    </div>
  );
}
