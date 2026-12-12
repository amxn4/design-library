"use client";

import * as React from "react";
import { BellIcon, MinusIcon, PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";

const steps = [0, 1, 9, 10, 42, 99, 100, 1250];

export default function IndicatorMaxDemo() {
  const [index, setIndex] = React.useState(2);
  const count = steps[index];

  return (
    <div className="flex flex-col items-center gap-6">
      <Indicator>
        <Button variant="outline" size="icon-lg" aria-label={`Notifications, ${count} unread`}>
          <BellIcon />
        </Button>
        <IndicatorBadge count={count} max={99} />
      </Indicator>
      <div className="flex items-center gap-3">
        <ButtonGroup>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Decrease"
            disabled={index === 0}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
          >
            <MinusIcon />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Increase"
            disabled={index === steps.length - 1}
            onClick={() => setIndex((i) => Math.min(steps.length - 1, i + 1))}
          >
            <PlusIcon />
          </Button>
        </ButtonGroup>
        <span className="w-20 text-sm text-muted-foreground tabular-nums">
          count: {count}
        </span>
      </div>
    </div>
  );
}
