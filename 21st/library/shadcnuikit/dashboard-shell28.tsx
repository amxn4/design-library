"use client";

import * as React from "react";
import {
  Bell,
  ChartColumn,
  CircleHelp,
  CirclePlus,
  CreditCard,
  Database,
  Ellipsis,
  EllipsisVertical,
  FileChartColumn,
  FileText,
  Folder,
  Gauge,
  ListTodo,
  LogOut,
  Mail,
  PanelLeft,
  Search,
  Settings,
  Share,
  Trash2,
  UserRound,
  Users,
  type LucideIcon
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

type NavItem = { id: string; label: string; icon: LucideIcon };

const mainNav: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: Gauge },
  { id: "lifecycle", label: "Lifecycle", icon: ListTodo },
  { id: "analytics", label: "Analytics", icon: ChartColumn },
  { id: "projects", label: "Projects", icon: Folder },
  { id: "team", label: "Team", icon: Users }
];

const documents: NavItem[] = [
  { id: "data-library", label: "Data Library", icon: Database },
  { id: "reports", label: "Reports", icon: FileChartColumn },
  { id: "word-assistant", label: "Word Assistant", icon: FileText }
];

const secondaryNav: NavItem[] = [
  { id: "settings", label: "Settings", icon: Settings },
  { id: "help", label: "Get Help", icon: CircleHelp },
  { id: "search", label: "Search", icon: Search }
];

const allNav = [...mainNav, ...documents, ...secondaryNav];

export default function AppShellInsetSidebar() {
  const [active, setActive] = React.useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [sheetOpen, setSheetOpen] = React.useState(false);

  const navigate = (id: string) => {
    setActive(id);
    setSheetOpen(false);
  };

  const toggleSidebar = () => {
    if (window.matchMedia("(min-width: 768px)").matches) setSidebarOpen((o) => !o);
    else setSheetOpen(true);
  };

  const navButton = (item: NavItem) => (
    <Button
      key={item.id}
      variant={active === item.id ? "secondary" : "ghost"}
      aria-current={active === item.id ? "page" : undefined}
      onClick={() => navigate(item.id)}
      className="w-full justify-start">
      <item.icon /> {item.label}
    </Button>
  );

  const sidebar = (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-12 shrink-0 items-center gap-2 px-4">
        <span className="bg-foreground size-4 rounded-full" aria-hidden />
        <span className="font-semibold">Acme Inc.</span>
      </div>

      <nav aria-label="Main" className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto p-2">
        <div className="mb-2 flex items-center gap-2">
          <Button className="flex-1 justify-start">
            <CirclePlus /> Quick Create
          </Button>
          <Button variant="outline" size="icon" aria-label="Inbox">
            <Mail />
          </Button>
        </div>
        <div className="grid gap-0.5">{mainNav.map(navButton)}</div>

        <div className="text-muted-foreground px-2.5 pt-6 pb-1 text-xs font-medium">Documents</div>
        <div className="grid gap-0.5">
          {documents.map((item) => (
            <div key={item.id} className="group/doc relative">
              {navButton(item)}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`More for ${item.label}`}
                    className="absolute top-0.5 right-1 opacity-0 group-hover/doc:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100">
                    <Ellipsis />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="right" align="start" className="w-36">
                  <DropdownMenuItem onSelect={() => navigate(item.id)}>
                    <Folder /> Open
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Share /> Share
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive">
                    <Trash2 /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ))}
          <Button variant="ghost" className="text-muted-foreground w-full justify-start">
            <Ellipsis /> More
          </Button>
        </div>
      </nav>

      <div className="shrink-0 p-2">
        <div className="grid gap-0.5">{secondaryNav.map(navButton)}</div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="mt-2 h-auto w-full justify-start py-2">
              <Avatar>
                <AvatarImage src="https://i.pravatar.cc/80?img=15" alt="Jordan Lee" />
                <AvatarFallback>JL</AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1 text-left">
                <span className="block truncate">Jordan Lee</span>
                <span className="text-muted-foreground block truncate text-xs font-normal">jordan@acme.com</span>
              </span>
              <EllipsisVertical />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="right" align="end" className="w-56">
            <DropdownMenuLabel className="flex items-center gap-2">
              <Avatar size="sm">
                <AvatarImage src="https://i.pravatar.cc/80?img=15" alt="Jordan Lee" />
                <AvatarFallback>JL</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="truncate">Jordan Lee</div>
                <div className="text-muted-foreground truncate text-xs font-normal">jordan@acme.com</div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <UserRound /> Account
            </DropdownMenuItem>
            <DropdownMenuItem>
              <CreditCard /> Billing
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Bell /> Notifications
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">
              <LogOut /> Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );

  const title = allNav.find((n) => n.id === active)?.label ?? "Dashboard";

  return (
    <div className="h-svh min-h-[560px] w-full">
      <div className="bg-muted/40 flex h-full w-full min-w-0 overflow-hidden">
        {sidebarOpen && (
          <aside aria-label="Sidebar" className="hidden w-64 shrink-0 md:block">
            {sidebar}
          </aside>
        )}

        {/* Inset content card */}
        <div className="bg-background m-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border shadow-xs">
          <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
            <Button variant="ghost" size="icon-sm" aria-label="Toggle sidebar" onClick={toggleSidebar} className="-ml-1">
              <PanelLeft />
            </Button>
            <Separator orientation="vertical" className="mx-1 h-4" />
            <h1 className="min-w-0 flex-1 truncate font-medium">{title}</h1>
            <Button variant="ghost" size="sm" asChild className="max-sm:hidden">
              <a href="https://github.com" target="_blank" rel="noreferrer">
                GitHub
              </a>
            </Button>
          </header>

          <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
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
          <SheetDescription className="sr-only">Main navigation</SheetDescription>
          {sidebar}
        </SheetContent>
      </Sheet>
    </div>
  );
}
