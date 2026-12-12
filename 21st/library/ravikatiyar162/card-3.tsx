"use client";

import { Copy, Ellipsis, KeyRound, RotateCw, Trash2 } from "lucide-react";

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
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const details = [
  { label: "Created", value: "Jan 8, 2026" },
  { label: "Last used", value: "2 minutes ago" },
  { label: "Requests today", value: "18,402" },
  { label: "Scope", value: "Read and write" },
];

export default function CardHeaderAction() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Production key</CardTitle>
        <CardDescription>Used by the Relay checkout service.</CardDescription>
        <CardAction className="flex items-center gap-1.5">
          <Badge variant="secondary">
            <span className="bg-primary size-1.5 rounded-full" />
            Active
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Key options">
                <Ellipsis />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuGroup>
                <DropdownMenuItem>
                  <Copy />
                  Copy key ID
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <RotateCw />
                  Rotate key
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                <Trash2 />
                Revoke key
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="bg-muted/60 flex items-center gap-2 rounded-lg px-3 py-2">
          <KeyRound className="text-muted-foreground size-4 shrink-0" />
          <code className="text-muted-foreground truncate font-mono text-xs">
            rl_live_••••••••••••••••7f3a
          </code>
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
          {details.map((item) => (
            <div key={item.label} className="flex flex-col gap-0.5">
              <dt className="text-muted-foreground text-xs">{item.label}</dt>
              <dd className="font-medium">{item.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
