import {
  CheckCheck,
  ChevronRight,
  CircleCheck,
  Landmark,
  MessageSquareText,
  MousePointerClick,
  X,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Activity = {
  icon: LucideIcon;
  actor: string;
  verb: string;
  rest: string;
  date: string;
  note?: string;
  muted?: boolean;
};

const activities: Activity[] = [
  {
    icon: CheckCheck,
    actor: "Your bank",
    verb: "settled",
    rest: "the payout of $4,820.00.",
    date: "Nov 21, 2026",
  },
  {
    icon: CircleCheck,
    actor: "Ledgerly",
    verb: "processed",
    rest: "the payout.",
    date: "Nov 19, 2026",
  },
  {
    icon: MousePointerClick,
    actor: "The finance bot",
    verb: "scheduled",
    rest: "the payout run.",
    date: "Nov 19, 2026",
  },
  {
    icon: Landmark,
    actor: "Harbor & Co",
    verb: "verified",
    rest: "their bank account.",
    date: "Nov 19, 2026",
  },
  {
    icon: MessageSquareText,
    actor: "Support",
    verb: "left a note.",
    rest: "",
    date: "Nov 17, 2026",
    note: "Asked the client to verify their bank account before the next payout run.",
  },
  {
    icon: X,
    actor: "Payout",
    verb: "failed",
    rest: "because no bank account was verified.",
    date: "Nov 17, 2026",
    muted: true,
  },
];

export default function ActivityLogTimeline() {
  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardTitle>Activity</CardTitle>
        <CardDescription className="text-xs">
          Payout PO-2048 for invoice INV-7712
        </CardDescription>
        <CardAction>
          <Badge variant="outline">
            <span className="bg-success size-1.5 rounded-full" />
            Settled
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ol>
          {activities.map((activity, index) => (
            <li
              key={activity.date + activity.verb}
              className={cn(
                "grid grid-cols-[auto_1fr] gap-x-3",
                activity.muted && "opacity-60",
              )}
            >
              <div className="flex flex-col items-center">
                <span className="bg-background text-muted-foreground flex size-7 items-center justify-center rounded-full border">
                  <activity.icon className="size-3.5" />
                </span>
                {index < activities.length - 1 && (
                  <span className="bg-border w-px flex-1" />
                )}
              </div>
              <div
                className={cn(
                  "flex min-w-0 flex-col gap-2 pt-0.5",
                  index < activities.length - 1 && "pb-5",
                )}
              >
                <a href="#" className="group flex flex-col gap-0.5">
                  <span className="text-sm group-hover:underline group-hover:underline-offset-4">
                    {activity.actor}{" "}
                    <span className="font-medium">{activity.verb}</span>{" "}
                    {activity.rest}
                    <ChevronRight className="text-muted-foreground ml-1 inline size-3.5 align-[-2px]" />
                  </span>
                  <time className="text-muted-foreground text-xs">
                    {activity.date}
                  </time>
                </a>
                {activity.note && (
                  <p className="text-muted-foreground w-fit rounded-lg border px-3 py-2 text-sm">
                    {activity.note}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
