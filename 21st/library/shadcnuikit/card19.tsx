"use client";

import * as React from "react";
import { ChevronDownIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const meters = [
  { label: "API requests", used: 82400, limit: 100000, unit: "" },
  { label: "Storage", used: 38.2, limit: 50, unit: " GB" },
  { label: "Seats", used: 9, limit: 10, unit: "" },
];

const charges = [
  { label: "Pro plan, monthly", amount: "$49.00" },
  { label: "Extra storage, 10 GB", amount: "$8.00" },
  { label: "Overage, 4,200 requests", amount: "$4.20" },
];

export default function CardUsageBilling() {
  const [open, setOpen] = React.useState(false);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Usage this cycle</CardTitle>
        <CardDescription>Resets on December 18</CardDescription>
        <CardAction>
          <Badge variant="secondary">Pro</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {meters.map((meter) => {
          const percent = Math.round((meter.used / meter.limit) * 100);
          return (
            <div key={meter.label} className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-medium">{meter.label}</span>
                <span className="text-muted-foreground text-xs tabular-nums">
                  {meter.used.toLocaleString("en-US")}
                  {meter.unit} / {meter.limit.toLocaleString("en-US")}
                  {meter.unit}
                </span>
              </div>
              <Progress
                value={percent}
                aria-label={meter.label}
                className={cn(
                  percent >= 90 &&
                    "*:data-[slot=progress-indicator]:bg-warning",
                )}
              />
            </div>
          );
        })}
        <Collapsible open={open} onOpenChange={setOpen}>
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground -ml-2.5"
            >
              {open ? "Hide" : "Show"} invoice preview
              <ChevronDownIcon
                data-icon="inline-end"
                className={cn("transition-transform", open && "rotate-180")}
              />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="flex flex-col gap-2 pt-2">
            {charges.map((charge) => (
              <div
                key={charge.label}
                className="text-muted-foreground flex justify-between"
              >
                <span>{charge.label}</span>
                <span className="tabular-nums">{charge.amount}</span>
              </div>
            ))}
            <Separator />
            <div className="flex justify-between font-medium">
              <span>Estimated total</span>
              <span className="tabular-nums">$61.20</span>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
      <CardFooter className="justify-between gap-4">
        <span className="text-muted-foreground text-xs">Seats almost full</span>
        <Button size="sm">Upgrade to Team</Button>
      </CardFooter>
    </Card>
  );
}
