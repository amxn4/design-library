import { Bell } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function CardStackedDepth() {
  return (
    <div className="group/stack relative w-full max-w-sm pb-10">
      <Card
        aria-hidden
        className="absolute inset-x-0 top-0 bottom-10 origin-bottom translate-y-6 scale-90 bg-muted transition-transform duration-300 ease-out group-hover/stack:translate-y-10 group-focus-within/stack:translate-y-10"
      />
      <Card
        aria-hidden
        className="absolute inset-x-0 top-0 bottom-10 origin-bottom translate-y-3 scale-95 transition-transform duration-300 ease-out group-hover/stack:translate-y-5 group-focus-within/stack:translate-y-5"
      />
      <Card className="relative shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="text-muted-foreground size-4" />
            Notifications
          </CardTitle>
          <CardAction>
            <Badge variant="secondary">3 new</Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="flex gap-3">
          <Avatar>
            <AvatarImage src="https://i.pravatar.cc/150?img=44" alt="Maya Fields" />
            <AvatarFallback>MF</AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate font-medium">Maya Fields</span>
              <span className="text-muted-foreground shrink-0 text-xs">2m ago</span>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Left a comment on <span className="text-foreground">Q2 roadmap</span>: “Can we move
              the onboarding work up a sprint?”
            </p>
          </div>
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <Button variant="ghost" size="sm">
            Mark all read
          </Button>
          <Button size="sm">Reply</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
