import { TrendingUpIcon } from "lucide-react";

import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ShineBorder } from "@/components/ui/shine-border";

export default function ShineBorderLiveMetric() {
  return (
    <Card className="relative w-full max-w-xs">
      <ShineBorder duration={5} color="var(--color-emerald-500)" />
      <CardHeader>
        <CardDescription className="flex items-center gap-2">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          Live revenue
        </CardDescription>
        <CardTitle className="text-3xl tabular-nums">$48,295</CardTitle>
        <CardAction className="flex items-center gap-1 text-sm text-emerald-600 dark:text-emerald-400">
          <TrendingUpIcon className="size-4" />
          12.4%
        </CardAction>
      </CardHeader>
    </Card>
  );
}
