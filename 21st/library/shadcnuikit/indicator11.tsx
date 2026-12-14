import { BellRingIcon, CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";

export default function IndicatorShakeDemo() {
  return (
    <div className="flex items-center gap-10">
      <Indicator>
        <Button variant="outline" size="icon-lg" aria-label="Alerts, 4 unread">
          <BellRingIcon />
        </Button>
        <IndicatorBadge count={4} effect="shake" />
      </Indicator>
      <Indicator>
        <Button variant="outline" size="icon-lg" aria-label="Calendar, event starting">
          <CalendarIcon />
        </Button>
        <IndicatorBadge tone="warning" effect="shake" label="Event starting soon">
          <BellRingIcon />
        </IndicatorBadge>
      </Indicator>
    </div>
  );
}
