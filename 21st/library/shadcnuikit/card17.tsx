import {
  DownloadIcon,
  EllipsisIcon,
  EyeOffIcon,
  PinIcon,
  TrendingUpIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function CardStatTrend() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardDescription>Monthly recurring revenue</CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums">
          $48,290
        </CardTitle>
        <CardAction>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Open menu">
                <EllipsisIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem>
                <PinIcon />
                Pin to overview
              </DropdownMenuItem>
              <DropdownMenuItem>
                <DownloadIcon />
                Export CSV
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <EyeOffIcon />
                Hide metric
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardAction>
      </CardHeader>
      <CardContent className="flex items-center gap-2">
        <Badge className="bg-success/10 text-success">
          <TrendingUpIcon data-icon="inline-start" />
          12.4%
        </Badge>
        <span className="text-muted-foreground">vs $42,960 last month</span>
      </CardContent>
    </Card>
  );
}
