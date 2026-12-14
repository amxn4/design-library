"use client";

import * as React from "react";
import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Counter } from "@/components/ui/counter";
import { cn } from "@/lib/utils";

const open = 212.4;

export default function CounterLivePrice() {
  const [price, setPrice] = React.useState(214.38);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setPrice((value) => Math.round((value + (Math.random() - 0.48) * 2.4) * 100) / 100);
    }, 1800);
    return () => clearInterval(timer);
  }, []);

  const change = (price - open) / open;
  const up = change >= 0;

  return (
    <div className="bg-card flex w-full max-w-xs flex-col gap-3 rounded-xl border p-5">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-sm font-medium">NOVA</span>
          <span className="text-muted-foreground text-xs">Nova Robotics Inc.</span>
        </div>
        <Badge
          variant="secondary"
          className={cn(up ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive")}
        >
          {up ? <TrendingUpIcon /> : <TrendingDownIcon />}
          <Counter
            value={change}
            duration={600}
            format={{ style: "percent", minimumFractionDigits: 2, signDisplay: "always" }}
          />
        </Badge>
      </div>
      <Counter
        mode="slide"
        value={price}
        duration={700}
        format={{ style: "currency", currency: "USD" }}
        className="text-3xl font-semibold tracking-tight"
      />
      <span className="text-muted-foreground text-xs">Live price, updates every few seconds</span>
    </div>
  );
}
