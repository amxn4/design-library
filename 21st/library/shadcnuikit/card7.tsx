import type { LucideIcon } from "lucide-react";
import { ArrowRight, Gauge, ScrollText } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const features: { icon: LucideIcon; title: string; description: string; href: string }[] = [
  {
    icon: Gauge,
    title: "Edge caching",
    description: "Serve pages from 40 regions and purge any route instantly.",
    href: "#edge-caching",
  },
  {
    icon: ScrollText,
    title: "Audit logs",
    description: "Every sign-in, deploy and role change, kept for a full year.",
    href: "#audit-logs",
  },
];

export default function CardIconFeature() {
  return (
    <div className="@container w-full max-w-lg">
      <div className="grid gap-4 @sm:grid-cols-2">
        {features.map((feature) => (
          <Card key={feature.title} className="gap-3">
            <CardHeader className="gap-3">
              <div className="bg-muted flex size-9 items-center justify-center rounded-lg">
                <feature.icon className="size-4.5" />
              </div>
              <div className="flex flex-col gap-1">
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="mt-auto">
              <Button variant="link" asChild className="group/more h-auto px-0">
                <a href={feature.href}>
                  Learn more
                  <ArrowRight
                    data-icon="inline-end"
                    className="transition-transform group-hover/more:translate-x-0.5"
                  />
                </a>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
