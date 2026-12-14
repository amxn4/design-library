import {
  CalendarIcon,
  HouseIcon,
  InboxIcon,
  MessagesSquareIcon,
  SettingsIcon,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const nav = [
  { id: "home", label: "Home", icon: HouseIcon, active: true },
  { id: "inbox", label: "Inbox, 23 unread", icon: InboxIcon, badge: <IndicatorBadge count={23} size="sm" /> },
  { id: "chat", label: "Chat, new messages", icon: MessagesSquareIcon, badge: <IndicatorBadge dot size="sm" tone="info" effect="pulse" /> },
  { id: "calendar", label: "Calendar, 1 event today", icon: CalendarIcon, badge: <IndicatorBadge count={1} size="sm" tone="warning" /> },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

export default function IndicatorSidebarDemo() {
  return (
    <TooltipProvider>
      <nav
        aria-label="Main"
        className="flex flex-col items-center gap-2 rounded-xl border bg-card p-2 shadow-xs"
      >
        {nav.map((item) => (
          <Tooltip key={item.id}>
            <TooltipTrigger asChild>
              <Indicator>
                <Button
                  variant={item.active ? "secondary" : "ghost"}
                  size="icon-lg"
                  aria-label={item.label}
                >
                  <item.icon />
                </Button>
                {item.badge}
              </Indicator>
            </TooltipTrigger>
            <TooltipContent side="right">{item.label}</TooltipContent>
          </Tooltip>
        ))}
        <Separator className="my-1" />
        <Indicator shape="circle">
          <Avatar>
            <AvatarImage src="https://i.pravatar.cc/150?img=13" alt="Dan Rivers" />
            <AvatarFallback>DR</AvatarFallback>
          </Avatar>
          <IndicatorBadge dot size="sm" tone="success" position="bottom-right" label="Online" />
        </Indicator>
      </nav>
    </TooltipProvider>
  );
}
