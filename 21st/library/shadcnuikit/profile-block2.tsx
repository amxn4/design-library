"use client";

import * as React from "react";
import {
  BadgeCheck,
  Briefcase,
  CalendarDays,
  Camera,
  Check,
  Flag,
  Link2,
  MapPin,
  MoreHorizontal,
  Share2,
  UserPlus,
} from "lucide-react";

import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const meta = [
  { icon: Briefcase, label: "Engineering Lead" },
  { icon: MapPin, label: "Toronto, Canada" },
  { icon: CalendarDays, label: "Joined May 2023" },
];

const tabs = [
  { value: "overview", label: "Overview" },
  { value: "projects", label: "Projects", count: 12 },
  { value: "teams", label: "Teams", count: 4 },
  { value: "activity", label: "Activity" },
];

export default function ProfileCoverHeader() {
  const [following, setFollowing] = React.useState(false);

  return (
    <Card className="mx-auto w-full max-w-4xl gap-0 py-0">
      <div className="bg-muted relative h-28 border-b sm:h-36">
        <Button size="sm" variant="outline" className="absolute top-3 right-3">
          <Camera />
          Edit cover
        </Button>
      </div>
      <div className="flex flex-col gap-4 px-4 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:pt-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-5">
          <Avatar className="ring-card -mt-10 size-20 ring-4 sm:-mt-14">
            <AvatarImage src="https://i.pravatar.cc/150?img=47" alt="Leah Moreno" />
            <AvatarFallback>LM</AvatarFallback>
            <AvatarBadge className="bg-success size-3.5!" aria-label="Online" />
          </Avatar>
          <div className="flex flex-col gap-1 sm:pb-1">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold tracking-tight">Leah Moreno</h2>
              <BadgeCheck className="text-muted-foreground size-4" aria-label="Verified" />
            </div>
            <ul className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs">
              {meta.map((item) => (
                <li key={item.label} className="flex items-center gap-1.5">
                  <item.icon className="size-3.5" />
                  {item.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex gap-2 sm:pb-1">
          <Button
            size="sm"
            className="flex-1 sm:flex-none"
            variant={following ? "outline" : "default"}
            aria-pressed={following}
            onClick={() => setFollowing(!following)}
          >
            {following ? <Check /> : <UserPlus />}
            {following ? "Following" : "Follow"}
          </Button>
          <Button variant="outline" size="sm" className="flex-1 sm:flex-none">
            Message
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon-sm" aria-label="More actions">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Link2 />
                Copy profile link
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Share2 />
                Share profile
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                <Flag />
                Report
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <Tabs defaultValue="overview" className="mt-4 border-t px-2 sm:px-4">
        <TabsList variant="line" className="h-11! w-full justify-start overflow-x-auto [scrollbar-width:none]">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="flex-none">
              {tab.label}
              {tab.count && (
                <Badge variant="secondary" className="h-4.5 px-1.5 text-xs tabular-nums">
                  {tab.count}
                </Badge>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </Card>
  );
}
