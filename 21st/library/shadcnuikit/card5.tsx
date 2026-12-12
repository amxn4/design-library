import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const pages = [
  { path: "/pricing", views: "12,480", change: 18 },
  { path: "/docs/getting-started", views: "9,216", change: 7 },
  { path: "/blog/release-notes", views: "6,034", change: -4 },
  { path: "/changelog", views: "3,870", change: 12 },
];

export default function CardCustomSpacing() {
  return (
    <Card className="w-full max-w-md pb-0 [--card-spacing:--spacing(6)]">
      <CardHeader>
        <CardTitle>Top pages</CardTitle>
        <CardDescription>Most visited pages in the last 30 days.</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm">
            Full report
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="-mx-(--card-spacing) divide-y border-t">
          {pages.map((page) => (
            <li
              key={page.path}
              className="flex items-center gap-3 px-(--card-spacing) py-3"
            >
              <span className="min-w-0 flex-1 truncate font-mono text-xs">{page.path}</span>
              <span className="font-medium tabular-nums">{page.views}</span>
              <span
                className={cn(
                  "flex w-12 items-center justify-end gap-0.5 text-xs tabular-nums",
                  page.change < 0 ? "text-destructive" : "text-muted-foreground"
                )}
              >
                {page.change < 0 ? (
                  <ArrowDownRight className="size-3.5" />
                ) : (
                  <ArrowUpRight className="size-3.5" />
                )}
                {Math.abs(page.change)}%
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
