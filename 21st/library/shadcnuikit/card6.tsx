"use client";

import * as React from "react";
import { Bookmark, Clock } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function CardLinked() {
  const [saved, setSaved] = React.useState(false);

  return (
    <Card className="group/link relative w-full max-w-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:ring-foreground/20 has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-ring/50">
      <img
        src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=450&fit=crop"
        alt="Analytics dashboard on a laptop screen"
        className="aspect-video w-full object-cover"
      />
      <CardHeader>
        <Badge variant="secondary" className="mb-1">
          Guide
        </Badge>
        <CardTitle>
          <a
            href="#reading-retention-charts"
            className="outline-none after:absolute after:inset-0 after:content-['']"
          >
            Reading retention charts without the guesswork
          </a>
        </CardTitle>
        <CardDescription>
          A practical walkthrough of cohorts, churn curves and the three numbers worth tracking
          every week.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex items-center gap-3">
        <Avatar size="sm">
          <AvatarImage src="https://i.pravatar.cc/150?img=5" alt="Nora Quinn" />
          <AvatarFallback>NQ</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-xs font-medium">Nora Quinn</span>
          <span className="text-muted-foreground flex items-center gap-1 text-xs">
            <Clock className="size-3" />6 min read
          </span>
        </div>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label={saved ? "Remove from saved" : "Save for later"}
          aria-pressed={saved}
          onClick={() => setSaved((value) => !value)}
          className="relative z-10"
        >
          <Bookmark className={cn(saved && "fill-current")} />
        </Button>
      </CardContent>
    </Card>
  );
}
