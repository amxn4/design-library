import { CheckIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tilt } from "@/components/ui/tilt";

const features = [
  "Unlimited projects",
  "Advanced analytics",
  "Priority support",
];

export default function TiltPricingCard() {
  return (
    <Tilt
      maxTilt={6}
      scale={1.03}
      glare
      glareOpacity={0.15}
      className="bg-card text-card-foreground w-72 space-y-5 rounded-2xl border p-6 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <p className="font-medium">Pro</p>
        <Badge>Popular</Badge>
      </div>
      <p className="flex items-baseline gap-1">
        <span className="text-4xl font-semibold tracking-tight">$19</span>
        <span className="text-muted-foreground text-sm">/ month</span>
      </p>
      <ul className="space-y-2 text-sm">
        {features.map((feature) => (
          <li key={feature} className="flex items-center gap-2">
            <CheckIcon className="text-muted-foreground size-4" />
            {feature}
          </li>
        ))}
      </ul>
      <Button className="w-full">Get started</Button>
    </Tilt>
  );
}
