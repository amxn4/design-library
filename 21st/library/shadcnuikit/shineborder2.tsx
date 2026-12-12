import { CheckIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ShineBorder } from "@/components/ui/shine-border";

const features = [
  "Unlimited projects",
  "Up to 20 team members",
  "Advanced analytics",
  "Priority support",
];

export default function ShineBorderPricing() {
  return (
    <Card className="relative w-full max-w-xs">
      <ShineBorder
        variant="beam"
        borderWidth={2}
        duration={6}
        color={["var(--color-violet-500)", "var(--color-sky-400)"]}
      />
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Team</CardTitle>
          <Badge>Most popular</Badge>
        </div>
        <CardDescription>
          For growing teams shipping every week.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="flex items-baseline gap-1">
          <span className="text-4xl font-semibold tracking-tight">$49</span>
          <span className="text-muted-foreground text-sm">/ month</span>
        </p>
        <ul className="space-y-2.5 text-sm">
          {features.map((feature) => (
            <li key={feature} className="flex items-center gap-2">
              <CheckIcon className="text-muted-foreground size-4" />
              {feature}
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button className="w-full">Start free trial</Button>
      </CardFooter>
    </Card>
  );
}
