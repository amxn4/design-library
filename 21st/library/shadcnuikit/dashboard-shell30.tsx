"use client";

import * as React from "react";
import { format } from "date-fns";
import { ChevronRight, ChevronsUpDown, LogOut, PanelLeft, Plus, Settings, UserRound } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

const groups = [
  { id: "mine", label: "My Calendars", items: ["Personal", "Work", "Family"] },
  { id: "favorites", label: "Favorites", items: ["Holidays", "Birthdays"] },
  { id: "other", label: "Other", items: ["Travel", "Reminders", "Deadlines"] }
];

export default function AppShellCalendarSidebar() {
  const [date, setDate] = React.useState<Date | undefined>(() => new Date());
  const [checked, setChecked] = React.useState<string[]>(["Personal", "Work"]);
  const [openGroups, setOpenGroups] = React.useState<string[]>(["mine"]);
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [sheetOpen, setSheetOpen] = React.useState(false);

  const toggleItem = (item: string) =>
    setChecked((list) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]));

  const toggleGroup = (id: string, value: boolean) =>
    setOpenGroups((list) => (value ? [...list, id] : list.filter((x) => x !== id)));

  const toggleSidebar = () => {
    if (window.matchMedia("(min-width: 768px)").matches) setSidebarOpen((o) => !o);
    else setSheetOpen(true);
  };

  const sidebar = (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b p-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-auto w-full justify-start py-2">
              <Avatar>
                <AvatarImage src="https://i.pravatar.cc/80?img=33" alt="Sam Taylor" />
                <AvatarFallback>ST</AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1 text-left">
                <span className="block truncate">Sam Taylor</span>
                <span className="text-muted-foreground block truncate text-xs font-normal">sam@example.com</span>
              </span>
              <ChevronsUpDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>Sam Taylor</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <UserRound /> Account
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings /> Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">
              <LogOut /> Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <Calendar mode="single" selected={date} onSelect={setDate} className="mx-auto bg-transparent" />
        <Separator />
        {groups.map((group) => {
          const isOpen = openGroups.includes(group.id);
          return (
            <React.Fragment key={group.id}>
              <Collapsible open={isOpen} onOpenChange={(v) => toggleGroup(group.id, v)} className="p-2">
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" className="w-full justify-between">
                    {group.label}
                    <ChevronRight className={isOpen ? "rotate-90" : undefined} />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="grid gap-1 px-2.5 pt-1 pb-1">
                  {group.items.map((item) => (
                    <Label key={item} className="flex h-8 items-center gap-2 font-normal">
                      <Checkbox checked={checked.includes(item)} onCheckedChange={() => toggleItem(item)} />
                      {item}
                    </Label>
                  ))}
                </CollapsibleContent>
              </Collapsible>
              <Separator />
            </React.Fragment>
          );
        })}
      </div>

      <div className="shrink-0 p-2">
        <Button variant="ghost" className="w-full justify-start">
          <Plus /> New Calendar
        </Button>
      </div>
    </div>
  );

  return (
    <div className="h-svh min-h-[560px] w-full">
      <div className="bg-background flex h-full w-full min-w-0 overflow-hidden">
        {sidebarOpen && (
          <aside aria-label="Sidebar" className="bg-muted/40 hidden w-72 shrink-0 border-r md:block">
            {sidebar}
          </aside>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
            <Button variant="ghost" size="icon-sm" aria-label="Toggle sidebar" onClick={toggleSidebar} className="-ml-1">
              <PanelLeft />
            </Button>
            <Separator orientation="vertical" className="mx-1 h-4" />
            <h1 className="truncate font-medium">{date ? format(date, "MMMM yyyy") : "Calendar"}</h1>
          </header>

          <main className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {Array.from({ length: 20 }).map((_, i) => (
                <div key={i} className="bg-muted/50 aspect-square rounded-xl border border-dashed" />
              ))}
            </div>
          </main>
        </div>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="left" className="w-80 gap-0 p-0 sm:max-w-80" onOpenAutoFocus={(e) => e.preventDefault()}>
          <SheetTitle className="sr-only">Calendars</SheetTitle>
          <SheetDescription className="sr-only">Calendar navigation</SheetDescription>
          {sidebar}
        </SheetContent>
      </Sheet>
    </div>
  );
}
