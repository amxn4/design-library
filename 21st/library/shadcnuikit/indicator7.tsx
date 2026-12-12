"use client";

import * as React from "react";
import { ShoppingBagIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function IndicatorShowZeroDemo() {
  const [showZero, setShowZero] = React.useState(true);
  const [visible, setVisible] = React.useState(true);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-8">
        <Indicator>
          <Button variant="outline" size="icon-lg" aria-label="Cart, empty">
            <ShoppingBagIcon />
          </Button>
          <IndicatorBadge count={0} showZero={showZero} show={visible} tone="secondary" />
        </Indicator>
        <Indicator>
          <Button variant="outline" size="icon-lg" aria-label="Saved items, 5">
            <ShoppingBagIcon />
          </Button>
          <IndicatorBadge count={5} show={visible} />
        </Indicator>
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Switch id="indicator-show-zero" checked={showZero} onCheckedChange={setShowZero} />
          <Label htmlFor="indicator-show-zero">Show zero</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch id="indicator-visible" checked={visible} onCheckedChange={setVisible} />
          <Label htmlFor="indicator-visible">Visible</Label>
        </div>
      </div>
    </div>
  );
}
