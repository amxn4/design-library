import { MailIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Indicator,
  IndicatorBadge,
  type IndicatorTone,
} from "@/components/ui/indicator";

const tones: { tone: IndicatorTone; count: number }[] = [
  { tone: "default", count: 4 },
  { tone: "secondary", count: 7 },
  { tone: "destructive", count: 12 },
  { tone: "success", count: 2 },
  { tone: "warning", count: 9 },
  { tone: "info", count: 5 },
];

export default function IndicatorTonesDemo() {
  return (
    <div className="grid grid-cols-3 gap-x-8 gap-y-6">
      {tones.map(({ tone, count }) => (
        <div key={tone} className="flex flex-col items-center gap-2">
          <Indicator>
            <Button variant="outline" size="icon" aria-label={`Mail, ${count} unread`}>
              <MailIcon />
            </Button>
            <IndicatorBadge count={count} tone={tone} />
          </Indicator>
          <span className="text-xs text-muted-foreground capitalize">{tone}</span>
        </div>
      ))}
    </div>
  );
}
