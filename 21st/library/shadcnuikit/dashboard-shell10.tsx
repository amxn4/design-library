"use client";

import * as React from "react";
import {
  BarChart3,
  Bell,
  Check,
  ChevronRight,
  ChevronsUpDown,
  CreditCard,
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  MoreHorizontal,
  Palette,
  PanelLeft,
  Pencil,
  PinOff,
  Plus,
  Search,
  Settings,
  SquareArrowOutUpRight,
  SunMoon,
  UserRound,
  type LucideIcon
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  CommandDialog,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Kbd } from "@/components/ui/kbd";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type NavLeaf = { id: string; title: string };
type NavItem = { id: string; title: string; icon: LucideIcon; badge?: number; children?: NavLeaf[] };

const workspaces = [
  { id: "acme", name: "Acme Studio", plan: "Pro plan", initial: "A" },
  { id: "northwind", name: "Northwind", plan: "Team plan", initial: "N" },
  { id: "lumen", name: "Lumen Labs", plan: "Free plan", initial: "L" }
];

const nav: NavItem[] = [
  { id: "overview", title: "Overview", icon: LayoutDashboard },
  {
    id: "projects",
    title: "Projects",
    icon: FolderKanban,
    children: [
      { id: "website", title: "Website redesign" },
      { id: "mobile", title: "Mobile app v2" },
      { id: "brand", title: "Brand refresh" }
    ]
  },
  { id: "inbox", title: "Inbox", icon: Inbox, badge: 4 },
  { id: "reports", title: "Reports", icon: BarChart3 },
  { id: "settings", title: "Settings", icon: Settings }
];

const initialPinned = [
  { id: "roadmap", name: "Q4 roadmap", icon: FileText },
  { id: "tokens", name: "Design tokens", icon: Palette },
  { id: "launch", name: "Launch checklist", icon: ListChecks }
];

const rowClass =
  "group/row flex h-8 w-full items-center gap-2 rounded-md px-2 text-sm text-foreground/80 outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/40";
const railClass =
  "text-muted-foreground hover:bg-accent hover:text-accent-foreground relative flex size-9 items-center justify-center rounded-md outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=open]:bg-accent";

function RailTip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

type BodyProps = {
  collapsed: boolean;
  active: string;
  onNavigate: (id: string) => void;
  workspaceId: string;
  onWorkspace: (id: string) => void;
  onNotice: (msg: string) => void;
};

function SidebarBody({ collapsed, active, onNavigate, workspaceId, onWorkspace, onNotice }: BodyProps) {
  const [pinned, setPinned] = React.useState(initialPinned);
  const [renaming, setRenaming] = React.useState<string | null>(null);
  const [theme, setTheme] = React.useState("system");
  const ws = workspaces.find((w) => w.id === workspaceId) ?? workspaces[0];

  const renamePin = (id: string, name: string) => {
    if (name.trim()) setPinned((p) => p.map((x) => (x.id === id ? { ...x, name: name.trim() } : x)));
    setRenaming(null);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className={cn("flex h-14 shrink-0 items-center border-b", collapsed ? "justify-center" : "px-2")}>
        <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(
              "hover:bg-accent data-[state=open]:bg-accent flex items-center gap-2.5 rounded-md text-left outline-none",
              collapsed ? "size-10 justify-center" : "h-10 w-full min-w-0 px-1.5"
            )}>
            <span className="bg-primary text-primary-foreground flex size-7 shrink-0 items-center justify-center rounded-md text-sm font-semibold">
              {ws.initial}
            </span>
            {!collapsed && (
              <>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-sm font-semibold">{ws.name}</span>
                  <span className="text-muted-foreground block truncate text-xs">{ws.plan}</span>
                </span>
                <ChevronsUpDown className="text-muted-foreground size-4 shrink-0" />
              </>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side={collapsed ? "right" : "bottom"} className="w-60">
            <DropdownMenuLabel className="text-muted-foreground text-xs">Workspaces</DropdownMenuLabel>
            {workspaces.map((w, i) => (
              <DropdownMenuItem key={w.id} onSelect={() => onWorkspace(w.id)}>
                <span className="flex size-6 items-center justify-center rounded-md border text-xs font-semibold">{w.initial}</span>
                <span className="flex-1 truncate">{w.name}</span>
                {w.id === workspaceId ? <Check className="size-4" /> : <span className="text-muted-foreground text-xs">⌘{i + 1}</span>}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => onNotice("New workspace draft created")}>
              <span className="flex size-6 items-center justify-center rounded-md border border-dashed">
                <Plus className="size-3.5" />
              </span>
              Create workspace
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <nav aria-label="Main" className={cn("grid gap-0.5 p-2", collapsed && "justify-items-center")}>
          {nav.map((item) => {
            const isActive = active === item.id || (item.children?.some((c) => c.id === active) ?? false);
            if (collapsed && item.children) {
              return (
                <DropdownMenu key={item.id}>
                  <RailTip label={item.title}>
                    <DropdownMenuTrigger aria-label={item.title} className={cn(railClass, isActive && "bg-accent text-foreground")}>
                      <item.icon className="size-4" />
                    </DropdownMenuTrigger>
                  </RailTip>
                  <DropdownMenuContent side="right" align="start" sideOffset={8} className="w-52">
                    <DropdownMenuLabel>{item.title}</DropdownMenuLabel>
                    {item.children.map((c) => (
                      <DropdownMenuItem key={c.id} onSelect={() => onNavigate(c.id)}>
                        <span className="flex-1">{c.title}</span>
                        {active === c.id && <Check className="size-4" />}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              );
            }
            if (collapsed) {
              return (
                <RailTip key={item.id} label={item.badge ? `${item.title} (${item.badge})` : item.title}>
                  <button
                    type="button"
                    aria-label={item.title}
                    onClick={() => onNavigate(item.id)}
                    className={cn(railClass, isActive && "bg-accent text-foreground")}>
                    <item.icon className="size-4" />
                    {item.badge && <span className="bg-primary ring-background absolute top-1.5 right-1.5 size-1.5 rounded-full ring-2" />}
                  </button>
                </RailTip>
              );
            }
            if (item.children) {
              return (
                <Collapsible key={item.id} defaultOpen>
                  <CollapsibleTrigger className={cn(rowClass, "group/coll", isActive && "text-foreground font-medium")}>
                    <item.icon className="text-muted-foreground size-4 shrink-0" />
                    <span className="flex-1 truncate text-left">{item.title}</span>
                    <ChevronRight className="text-muted-foreground size-3.5 transition-transform group-data-[state=open]/coll:rotate-90" />
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <ul className="border-border ml-4 grid gap-0.5 border-l py-0.5 pl-2">
                      {item.children.map((c) => (
                        <li key={c.id}>
                          <button
                            type="button"
                            aria-current={active === c.id ? "page" : undefined}
                            onClick={() => onNavigate(c.id)}
                            className={cn(rowClass, "h-7", active === c.id && "bg-accent text-accent-foreground font-medium")}>
                            <span className="truncate">{c.title}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </CollapsibleContent>
                </Collapsible>
              );
            }
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => onNavigate(item.id)}
                className={cn(rowClass, isActive && "bg-accent text-accent-foreground font-medium")}>
                <item.icon className="text-muted-foreground size-4 shrink-0" />
                <span className="flex-1 truncate text-left">{item.title}</span>
                {item.badge && (
                  <span className="bg-primary text-primary-foreground rounded-full px-1.5 text-[11px] leading-4 font-medium tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className={cn("p-2 pt-3", collapsed && "grid justify-items-center gap-0.5")}>
          {!collapsed && <div className="text-muted-foreground px-2 pb-1 text-xs font-medium">Pinned</div>}
          {collapsed && <div className="bg-border mb-2 h-px w-6" />}
          {pinned.length === 0 && !collapsed && <p className="text-muted-foreground px-2 py-1 text-xs">Nothing pinned yet</p>}
          {pinned.map((p) =>
            collapsed ? (
              <RailTip key={p.id} label={p.name}>
                <button type="button" aria-label={p.name} onClick={() => onNotice(`Opened ${p.name}`)} className={railClass}>
                  <p.icon className="size-4" />
                </button>
              </RailTip>
            ) : (
              <div key={p.id} className="group/pin relative">
                {renaming === p.id ? (
                  <input
                    autoFocus
                    defaultValue={p.name}
                    aria-label="Rename pinned item"
                    onBlur={(e) => renamePin(p.id, e.currentTarget.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") renamePin(p.id, e.currentTarget.value);
                      if (e.key === "Escape") setRenaming(null);
                    }}
                    className="border-input bg-background focus-visible:ring-ring/40 h-8 w-full rounded-md border px-2 text-sm outline-none focus-visible:ring-2"
                  />
                ) : (
                  <button type="button" onClick={() => onNotice(`Opened ${p.name}`)} className={cn(rowClass, "pr-8")}>
                    <p.icon className="text-muted-foreground size-4 shrink-0" />
                    <span className="truncate">{p.name}</span>
                  </button>
                )}
                {renaming !== p.id && (
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      aria-label={`Actions for ${p.name}`}
                      className="text-muted-foreground hover:bg-background hover:text-foreground data-[state=open]:bg-background absolute top-1 right-1 flex size-6 items-center justify-center rounded opacity-0 outline-none group-hover/pin:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100">
                      <MoreHorizontal className="size-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent side="right" align="start" className="w-44">
                      <DropdownMenuItem onSelect={() => onNotice(`Opened ${p.name}`)}>
                        <SquareArrowOutUpRight /> Open
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => setTimeout(() => setRenaming(p.id), 0)}>
                        <Pencil /> Rename
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onSelect={() => setPinned((list) => list.filter((x) => x.id !== p.id))}>
                        <PinOff /> Unpin
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            )
          )}
        </div>
      </div>

      <div className={cn("shrink-0 border-t p-2", collapsed && "flex justify-center")}>
        <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(
              "hover:bg-accent data-[state=open]:bg-accent flex items-center gap-2.5 rounded-md text-left outline-none",
              collapsed ? "size-10 justify-center" : "h-11 w-full min-w-0 px-1.5"
            )}>
            <Avatar className="size-8">
              <AvatarImage src="https://i.pravatar.cc/80?img=32" alt="" />
              <AvatarFallback>MR</AvatarFallback>
            </Avatar>
            {!collapsed && (
              <>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-sm font-medium">Maya Ross</span>
                  <span className="text-muted-foreground block truncate text-xs">maya@acme.studio</span>
                </span>
                <ChevronsUpDown className="text-muted-foreground size-4 shrink-0" />
              </>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent side={collapsed ? "right" : "top"} align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <span className="block text-sm font-medium">Maya Ross</span>
              <span className="text-muted-foreground block text-xs">maya@acme.studio</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <UserRound /> Account
            </DropdownMenuItem>
            <DropdownMenuItem>
              <CreditCard /> Billing
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <SunMoon /> Theme
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-36">
                <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
                  <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="system">System</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => onNotice("Signed out (demo)")}>
              <LogOut /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

export default function AppShellWorkspaceSidebar() {
  const [collapsed, setCollapsed] = React.useState(false);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [active, setActive] = React.useState("website");
  const [workspaceId, setWorkspaceId] = React.useState("acme");
  const [unread, setUnread] = React.useState(true);
  const [notice, setNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 2400);
    return () => clearTimeout(t);
  }, [notice]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const ws = workspaces.find((w) => w.id === workspaceId) ?? workspaces[0];
  const projects = nav[1].children!;
  const project = projects.find((p) => p.id === active);
  const pageTitle = project?.title ?? nav.find((n) => n.id === active)?.title ?? "Overview";

  const navigate = (id: string) => {
    setActive(id);
    setSheetOpen(false);
    setSearchOpen(false);
  };

  const toggle = () => {
    if (window.matchMedia("(min-width: 768px)").matches) setCollapsed((c) => !c);
    else setSheetOpen(true);
  };

  const bodyProps = { active, onNavigate: navigate, workspaceId, onWorkspace: setWorkspaceId, onNotice: setNotice };

  return (
    <TooltipProvider delayDuration={200}>
      <div className="relative h-svh min-h-[560px] w-full">
        <div className="bg-background flex h-full w-full min-w-0 overflow-hidden">
          <aside
            aria-label="Sidebar"
            className={cn(
              "bg-muted/30 hidden shrink-0 border-r transition-[width] duration-200 md:block",
              collapsed ? "w-14" : "w-60"
            )}>
            <SidebarBody collapsed={collapsed} {...bodyProps} />
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 md:px-4">
              <Button variant="ghost" size="icon" aria-label="Toggle sidebar" onClick={toggle} className="text-muted-foreground -ml-1">
                <PanelLeft className="max-md:hidden" />
                <Menu className="md:hidden" />
              </Button>
              <div className="bg-border h-4 w-px max-sm:hidden" />
              <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
                <ol className="text-muted-foreground flex min-w-0 items-center gap-1.5 text-sm">
                  <li className="truncate max-lg:hidden">{ws.name}</li>
                  {project && (
                    <>
                      <ChevronRight className="size-3.5 shrink-0 max-lg:hidden" />
                      <li className="max-sm:hidden">
                        <button type="button" onClick={() => navigate("projects")} className="hover:text-foreground">
                          Projects
                        </button>
                      </li>
                    </>
                  )}
                  <ChevronRight className={cn("size-3.5 shrink-0", project ? "max-sm:hidden" : "max-lg:hidden")} />
                  <li aria-current="page" className="text-foreground truncate font-medium">
                    {pageTitle}
                  </li>
                </ol>
              </nav>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSearchOpen(true)}
                className="text-muted-foreground max-lg:size-8 max-lg:px-0 lg:w-44 lg:justify-start">
                <Search />
                <span className="flex-1 text-left font-normal max-lg:hidden">Search...</span>
                <Kbd className="max-lg:hidden">⌘K</Kbd>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
                    <Bell />
                    {unread && <span className="ring-background absolute top-2 right-2 size-2 rounded-full bg-red-500 ring-2" />}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72">
                  <div className="flex items-center justify-between px-2 py-1.5">
                    <span className="text-sm font-medium">Notifications</span>
                    <button type="button" onClick={() => setUnread(false)} className="text-muted-foreground hover:text-foreground text-xs">
                      Mark all read
                    </button>
                  </div>
                  <DropdownMenuSeparator />
                  {[
                    ["Leo commented on Hero copy", "4 min ago"],
                    ["Pricing page moved to Review", "1 h ago"],
                    ["Ana assigned you QA navigation", "Yesterday"]
                  ].map(([t, time], i) => (
                    <DropdownMenuItem key={t} className="items-start">
                      <span className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", unread && i < 2 ? "bg-primary" : "bg-transparent")} />
                      <span className="grid">
                        <span className="text-sm">{t}</span>
                        <span className="text-muted-foreground text-xs">{time}</span>
                      </span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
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
        </div>

        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetContent side="left" className="w-72 gap-0 p-0 sm:max-w-72" onOpenAutoFocus={(e) => e.preventDefault()}>
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <SheetDescription className="sr-only">Workspace navigation</SheetDescription>
            <SidebarBody collapsed={false} {...bodyProps} />
          </SheetContent>
        </Sheet>

        <CommandDialog open={searchOpen} onOpenChange={setSearchOpen} title="Search" description="Search pages and projects">
          <Command>
            <CommandInput placeholder="Search pages and projects..." />
            <CommandList>
              <CommandEmpty>No results found.</CommandEmpty>
              <CommandGroup heading="Pages">
                {nav.map((n) => (
                  <CommandItem key={n.id} onSelect={() => navigate(n.id)}>
                    <n.icon /> {n.title}
                  </CommandItem>
                ))}
              </CommandGroup>
              <CommandGroup heading="Projects">
                {projects.map((p) => (
                  <CommandItem key={p.id} onSelect={() => navigate(p.id)}>
                    <FolderKanban /> {p.title}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </CommandDialog>

        {notice && (
          <div
            role="status"
            className="bg-popover text-popover-foreground absolute inset-x-8 bottom-8 rounded-lg border px-4 py-2.5 text-sm shadow-xs sm:inset-x-auto sm:right-10 sm:bottom-10 sm:max-w-sm">
            {notice}
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
