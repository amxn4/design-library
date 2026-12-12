import { GaugeIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Banner,
  BannerClose,
  BannerContent,
  BannerDescription,
  BannerIcon,
  BannerTitle,
} from "@/components/ui/banner";

const usage = [
  { id: "minutes", label: "Build minutes", used: "1,840 / 2,000", value: 92 },
  { id: "bandwidth", label: "Bandwidth", used: "48 / 100 GB", value: 48 },
  { id: "storage", label: "Storage", used: "3.1 / 10 GB", value: 31 },
];

export default function BannerInCard() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Usage</CardTitle>
        <CardDescription>Starter plan, resets on December 1</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <Banner variant="warning" className="items-start rounded-lg">
          <BannerIcon className="mt-0.5">
            <GaugeIcon />
          </BannerIcon>
          <BannerContent className="flex-col items-start gap-2">
            <div>
              <BannerTitle>You have used 92% of build minutes</BannerTitle>
              <BannerDescription>
                Deploys pause when you reach the limit.
              </BannerDescription>
            </div>
            <Button size="xs">Upgrade plan</Button>
          </BannerContent>
          <BannerClose className="my-0 -mt-1 -mr-1.5" />
        </Banner>
        {usage.map((item) => (
          <div key={item.id} className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{item.label}</span>
              <span className="text-muted-foreground tabular-nums">
                {item.used}
              </span>
            </div>
            <Progress value={item.value} aria-label={item.label} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
