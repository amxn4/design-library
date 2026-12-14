"use client";

import * as React from "react";
import {
  Activity,
  Bell,
  BookOpen,
  Check,
  CreditCard,
  FolderKanban,
  Hexagon,
  LayoutDashboard,
  LogOut,
  Menu,
  Plug,
  Search,
  Settings,
  UserRound,
  Users,
  type LucideIcon
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Kbd } from "@/components/ui/kbd";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const links: { title: string; icon: LucideIcon }[] = [
  { title: "Dashboard", icon: LayoutDashboard },
  { title: "Projects", icon: FolderKanban },
  { title: "Team", icon: Users },
  { title: "Reports", icon: Activity }
];

const views: { id: string; title: string; icon: LucideIcon; count?: number }[] = [
  { id: "overview", title: "Overview", icon: LayoutDashboard },
  { id: "activity", title: "Activity", icon: Activity, count: 12 },
  { id: "members", title: "Members", icon: Users, count: 8 },
  { id: "integrations", title: "Integrations", icon: Plug, count: 4 },
  { id: "billing", title: "Billing", icon: CreditCard },
  { id: "settings", title: "Settings", icon: Settings }
];

const notificationsSeed = [
  { id: 1, text: "Leo mentioned you in Token audit", time: "5m ago", read: false },
  { id: 2, text: "Beta rollout is due in 3 days", time: "1h ago", read: false },
  { id: 3, text: "Priya joined the Atlas project", time: "Yesterday", read: true }
];

const user = { name: "Maya Lopez", email: "maya@northstar.io" };

export default function AppShellTopNavbar() {
  const [link, setLink] = React.useState("Projects");
  const [view, setView] = React.useState("overview");
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [notifications, setNotifications] = React.useState(notificationsSeed);

  const unread = notifications.filter((n) => !n.read).length;

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="h-svh min-h-[560px] w-full">
      <div className="bg-background flex h-full w-full min-w-0 flex-col overflow-hidden">
        <header className="bg-muted/30 shrink-0 border-b">
          <div className="flex h-14 items-center gap-2 px-3 md:px-5">
            <Button variant="ghost" size="icon" aria-label="Open menu" className="md:hidden" onClick={() => setMenuOpen(true)}>
              <Menu />
            </Button>
            <div className="flex shrink-0 items-center gap-2">
              <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-md">
                <Hexagon className="size-4" />
              </span>
              <span className="font-semibold tracking-tight">Northstar</span>
            </div>
            <nav aria-label="Primary" className="ml-4 hidden h-full items-stretch gap-1 md:flex">
              {links.map((l) => (
                <button
                  key={l.title}
                  type="button"
                  aria-current={link === l.title ? "page" : undefined}
                  onClick={() => setLink(l.title)}
                  className={cn(
                    "text-muted-foreground hover:text-foreground relative flex items-center px-2.5 text-sm transition-colors outline-none focus-visible:text-foreground",
                    "after:absolute after:inset-x-2.5 after:bottom-0 after:h-0.5 after:rounded-full after:bg-transparent",
                    link === l.title && "text-foreground font-medium after:bg-foreground"
                  )}>
                  {l.title}
                </button>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                className="text-muted-foreground hidden w-48 justify-start gap-2 font-normal lg:inline-flex"
                onClick={() => setSearchOpen(true)}>
                <Search />
                <span className="flex-1 text-left">Search...</span>
                <Kbd>⌘K</Kbd>
              </Button>
              <Button variant="ghost" size="icon" aria-label="Search" className="lg:hidden" onClick={() => setSearchOpen(true)}>
                <Search />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
                    <Bell />
                    {unread > 0 && (
                      <span className="ring-background absolute top-1.5 right-1.5 size-2 rounded-full bg-red-500 ring-2" />
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80">
                  <div className="flex items-center justify-between px-2 py-1.5">
                    <span className="text-sm font-medium">Notifications</span>
                    <Button
                      variant="link"
                      size="sm"
                      className="h-auto px-0 text-xs"
                      disabled={!unread}
                      onClick={() => setNotifications((list) => list.map((n) => ({ ...n, read: true })))}>
                      Mark all read
                    </Button>
                  </div>
                  <DropdownMenuSeparator />
                  {notifications.map((n) => (
                    <DropdownMenuItem
                      key={n.id}
                      onSelect={(e) => {
                        e.preventDefault();
                        setNotifications((list) => list.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
                      }}
                      className="items-start gap-2.5 py-2">
                      <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-primary")} />
                      <span className="min-w-0 flex-1">
                        <span className={cn("block text-sm", !n.read && "font-medium")}>{n.text}</span>
                        <span className="text-muted-foreground block text-xs">{n.time}</span>
                      </span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <DropdownMenu>
                <DropdownMenuTrigger aria-label="Account menu" className="ml-1 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
                  <Avatar className="size-8">
                    <AvatarImage src="https://i.pravatar.cc/80?img=5" alt={user.name} />
                    <AvatarFallback>ML</AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="font-normal">
                    <span className="block truncate text-sm font-medium">{user.name}</span>
                    <span className="text-muted-foreground block truncate text-xs">{user.email}</span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem>
                      <UserRound /> Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setView("billing")}>
                      <CreditCard /> Billing
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <BookOpen /> Help center
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive">
                    <LogOut /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="px-3 pb-2.5 md:px-5">
            <div className="sm:hidden">
              <Select value={view} onValueChange={setView}>
                <SelectTrigger className="w-full" aria-label="Current view">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {views.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      <v.icon /> {v.title}
                      {v.count !== undefined && <span className="text-muted-foreground ml-auto text-xs">{v.count}</span>}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="hidden overflow-x-auto [scrollbar-width:none] sm:block">
              <div role="tablist" aria-label="Project views" className="bg-muted inline-flex min-w-max gap-0.5 rounded-lg p-0.5">
                {views.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    role="tab"
                    aria-selected={view === v.id}
                    onClick={() => setView(v.id)}
                    className={cn(
                      "text-muted-foreground hover:text-foreground flex h-7 items-center gap-1.5 rounded-md px-2.5 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                      view === v.id && "bg-background text-foreground font-medium shadow-xs"
                    )}>
                    <v.icon className="size-3.5" />
                    {v.title}
                    {v.count !== undefined && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 text-[11px] leading-4 tabular-nums",
                          view === v.id ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground"
                        )}>
                        {v.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </header>

        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="bg-muted/50 aspect-video rounded-xl border border-dashed" />
              <div className="bg-muted/50 aspect-video rounded-xl border border-dashed" />
              <div className="bg-muted/50 aspect-video rounded-xl border border-dashed" />
            </div>
            <div className="bg-muted/50 min-h-64 flex-1 rounded-xl border border-dashed" />
          </div>
        </main>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-[16rem] gap-0 p-0 sm:max-w-[16rem]" onOpenAutoFocus={(e) => e.preventDefault()}>
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Primary sections</SheetDescription>
          <div className="flex h-14 items-center gap-2 border-b px-4">
            <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-md">
              <Hexagon className="size-4" />
            </span>
            <span className="font-semibold tracking-tight">Northstar</span>
          </div>
          <nav aria-label="Primary" className="grid gap-0.5 p-2">
            {links.map((l) => (
              <button
                key={l.title}
                type="button"
                onClick={() => {
                  setLink(l.title);
                  setMenuOpen(false);
                }}
                className={cn(
                  "text-muted-foreground hover:bg-muted hover:text-foreground flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm",
                  link === l.title && "bg-muted text-foreground font-medium"
                )}>
                <l.icon className="size-4" />
                <span className="flex-1 text-left">{l.title}</span>
                {link === l.title && <Check className="size-4" />}
              </button>
            ))}
          </nav>
        </SheetContent>
      </Sheet>

      <CommandDialog open={searchOpen} onOpenChange={setSearchOpen} title="Search" description="Jump to a section or view">
        <Command>
          <CommandInput placeholder="Search sections and views..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading="Sections">
              {links.map((l) => (
                <CommandItem
                  key={l.title}
                  onSelect={() => {
                    setLink(l.title);
                    setSearchOpen(false);
                  }}>
                  <l.icon /> {l.title}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Project views">
              {views.map((v) => (
                <CommandItem
                  key={v.id}
                  value={`view ${v.title}`}
                  onSelect={() => {
                    setView(v.id);
                    setSearchOpen(false);
                  }}>
                  <v.icon /> {v.title}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </div>
  );
}
