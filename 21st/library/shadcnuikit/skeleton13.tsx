"use client";

import * as React from "react";
import { RefreshCw } from "lucide-react";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { Skeleton } from "@/components/ui/skeleton";

const members = [
  { name: "Olivia Martin", email: "olivia@northwind.io", role: "Owner", avatar: 47 },
  { name: "Jackson Lee", email: "jackson@northwind.io", role: "Admin", avatar: 12 },
  { name: "Isabella Nguyen", email: "isabella@northwind.io", role: "Editor", avatar: 45 },
  { name: "William Kim", email: "will@northwind.io", role: "Viewer", avatar: 33 },
];

export default function SkeletonTeamReload() {
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Team members</CardTitle>
        <CardDescription>People with access to this workspace.</CardDescription>
        <CardAction>
          <Button
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={() => setLoading(true)}
          >
            <RefreshCw
              className={cn(loading && "animate-spin motion-reduce:animate-none")}
            />
            Reload
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent
        aria-busy={loading}
        className="**:data-[slot=skeleton]:motion-reduce:animate-none"
      >
        {loading && <span className="sr-only">Loading team members...</span>}
        <ul className="flex flex-col gap-4">
          {members.map((member) => (
            <li key={member.email} className="flex items-center gap-3">
              {loading ? (
                <>
                  <Skeleton className="size-8 shrink-0 rounded-full" />
                  <div className="flex flex-1 flex-col">
                    <Skeleton className="my-0.75 h-3.5 w-28" />
                    <Skeleton className="my-0.5 h-3 w-36" />
                  </div>
                  <Skeleton className="h-5 w-14 rounded-4xl" />
                </>
              ) : (
                <>
                  <Avatar>
                    <AvatarImage
                      src={`https://i.pravatar.cc/150?img=${member.avatar}`}
                      alt={member.name}
                    />
                    <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="truncate font-medium">{member.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {member.email}
                    </p>
                  </div>
                  <Badge variant="secondary">{member.role}</Badge>
                </>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
