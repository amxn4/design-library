import { BadgeCheckIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const accounts = [
  { id: "verified", name: "Lucas Gray", img: 33, label: "Verified account", seal: "fill-info" },
  { id: "business", name: "Northwind", img: 36, label: "Verified business", seal: "fill-warning" },
  { id: "official", name: "City Council", img: 38, label: "Official account", seal: "fill-muted-foreground" },
];

export default function IndicatorVerifiedDemo() {
  return (
    <TooltipProvider>
      <div className="flex items-start gap-8">
        {accounts.map((account) => (
          <div key={account.id} className="flex flex-col items-center gap-3">
            <Tooltip>
              <TooltipTrigger asChild>
                <Indicator
                  shape="circle"
                  tabIndex={0}
                  aria-label={`${account.name}, ${account.label}`}
                  className="rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <Avatar className="size-14">
                    <AvatarImage src={`https://i.pravatar.cc/150?img=${account.img}`} alt="" />
                    <AvatarFallback>{account.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <IndicatorBadge
                    position="bottom-right"
                    size="lg"
                    tone="secondary"
                    badgeClassName="bg-background p-0 [&_svg]:size-5"
                  >
                    <BadgeCheckIcon className={cn("stroke-background", account.seal)} />
                  </IndicatorBadge>
                </Indicator>
              </TooltipTrigger>
              <TooltipContent>{account.label}</TooltipContent>
            </Tooltip>
            <span className="text-xs font-medium">{account.name}</span>
          </div>
        ))}
      </div>
    </TooltipProvider>
  );
}
