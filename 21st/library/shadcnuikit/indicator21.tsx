"use client";

import * as React from "react";
import { motion } from "motion/react";
import { BellIcon, HeartIcon, MessageCircleIcon, UserPlusIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Indicator } from "@/components/ui/indicator";
import { cn } from "@/lib/utils";

const items = [
  { type: "messages", count: 4, icon: MessageCircleIcon, className: "bg-info text-white hover:bg-info/90" },
  { type: "likes", count: 28, icon: HeartIcon, className: "bg-destructive text-white hover:bg-destructive/90" },
  { type: "followers", count: 6, icon: UserPlusIcon, className: "bg-success text-black hover:bg-success/90" },
  { type: "alerts", count: 2, icon: BellIcon, className: "bg-warning text-black hover:bg-warning/90" },
];

const spring = { type: "spring", stiffness: 480, damping: 30 } as const;

export default function IndicatorClusterDemo() {
  const [open, setOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-6 pt-4">
      <Indicator
        shape="circle"
        onPointerEnter={() => setOpen(true)}
        onPointerLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}
      >
        <Avatar className="size-14">
          <AvatarImage src="https://i.pravatar.cc/150?img=68" alt="Theo Banks" />
          <AvatarFallback>TB</AvatarFallback>
        </Avatar>
        <motion.div
          layout
          transition={spring}
          className={cn(
            "absolute top-[14.6%] left-[85.4%] z-10 flex -translate-x-3 -translate-y-1/2",
            open ? "gap-1" : "-space-x-2.5",
          )}
        >
          {items.map((item, index) => (
            <motion.div key={item.type} layout transition={{ ...spring, delay: open ? index * 0.04 : 0 }}>
              <Button
                size="xs"
                aria-label={`${item.count} new ${item.type}`}
                onClick={() => setSelected(item.type)}
                className={cn(
                  "h-6 min-w-6 gap-1 rounded-full px-1.5 ring-2 ring-background",
                  item.className,
                )}
              >
                <item.icon className={cn("size-3", item.type === "likes" && "fill-current")} />
                {open ? <span className="tabular-nums">{item.count}</span> : null}
              </Button>
            </motion.div>
          ))}
        </motion.div>
      </Indicator>
      <p className="text-xs text-muted-foreground">
        {selected ? `Showing ${selected}` : "Hover or focus the stack"}
      </p>
    </div>
  );
}
