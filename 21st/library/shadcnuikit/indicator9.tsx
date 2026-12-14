import { RadioIcon, ServerIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";

export default function IndicatorPingDemo() {
  return (
    <div className="flex items-center gap-10">
      <Indicator>
        <Button variant="outline" size="icon-lg" aria-label="Broadcast, live">
          <RadioIcon />
        </Button>
        <IndicatorBadge dot tone="destructive" effect="ping" label="Live" />
      </Indicator>
      <Indicator>
        <Button variant="outline" aria-label="Server, 3 alerts">
          <ServerIcon />
          Server
        </Button>
        <IndicatorBadge count={3} tone="warning" effect="ping" />
      </Indicator>
    </div>
  );
}
