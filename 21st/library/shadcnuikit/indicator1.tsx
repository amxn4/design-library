import { BellIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";

export default function IndicatorDemo() {
  return (
    <div className="flex items-center gap-8">
      <Indicator shape="circle">
        <Avatar size="lg">
          <AvatarImage src="https://i.pravatar.cc/150?img=12" alt="Ethan Brooks" />
          <AvatarFallback>EB</AvatarFallback>
        </Avatar>
        <IndicatorBadge count={3} label="3 unread messages" />
      </Indicator>
      <Indicator>
        <Button variant="outline" size="icon" aria-label="Notifications, 8 unread">
          <BellIcon />
        </Button>
        <IndicatorBadge count={8} />
      </Indicator>
      <Indicator>
        <Button variant="outline">Inbox</Button>
        <IndicatorBadge dot label="New activity" />
      </Indicator>
    </div>
  );
}
