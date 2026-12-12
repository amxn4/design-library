"use client";

import {
  BarChart3Icon,
  BellIcon,
  FolderIcon,
  HomeIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  SparklesIcon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  Tour,
  TourArrow,
  TourClose,
  TourContent,
  TourDescription,
  TourDots,
  TourFooter,
  TourHeader,
  TourNext,
  TourOverlay,
  TourPrev,
  TourProgress,
  TourSkip,
  TourTitle,
  TourTrigger,
  type TourStep,
} from "@/components/ui/tour";

const steps: TourStep[] = [
  {
    id: "welcome",
    title: "Welcome to Orbit",
    description: "Take a quick look around. This tour takes less than a minute.",
  },
  {
    id: "nav",
    target: "[data-tour=nav]",
    side: "right",
    title: "Find your way",
    description: "Jump between your overview, projects and reports from the sidebar.",
  },
  {
    id: "search",
    target: "[data-tour=search]",
    title: "Search everything",
    description: "Find projects, people and files. Press / from anywhere to focus it.",
  },
  {
    id: "stats",
    target: "[data-tour=stats]",
    side: "top",
    title: "Your numbers at a glance",
    description: "These cards update in real time as your team ships work.",
  },
  {
    id: "create",
    target: "[data-tour=create]",
    side: "left",
    align: "start",
    title: "Start something new",
    description: "Create a project whenever you are ready. That is all for now!",
  },
];

const stats = [
  { label: "Active projects", value: "12", change: "+2 this week" },
  { label: "Open tasks", value: "48", change: "-6 since Monday" },
];

export default function TourDashboardOnboarding() {
  return (
    <Tour steps={steps} className="flex w-full max-w-xl flex-col items-center gap-4">
      <div className="bg-background flex h-80 w-full overflow-hidden rounded-xl border shadow-xs">
        <nav data-tour="nav" aria-label="Main" className="bg-muted/40 flex w-14 flex-col items-center gap-1 border-e py-3">
          <div className="bg-primary text-primary-foreground mb-2 flex size-8 items-center justify-center rounded-lg">
            <SparklesIcon className="size-4" aria-hidden="true" />
          </div>
          {[HomeIcon, FolderIcon, BarChart3Icon, SettingsIcon].map((Icon, index) => (
            <Button key={index} variant={index === 0 ? "secondary" : "ghost"} size="icon" aria-label={["Home", "Projects", "Reports", "Settings"][index]}>
              <Icon aria-hidden="true" />
            </Button>
          ))}
        </nav>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center gap-2 border-b p-3">
            <InputGroup data-tour="search" className="max-w-56">
              <InputGroupAddon>
                <SearchIcon aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput placeholder="Search" aria-label="Search" />
            </InputGroup>
            <div className="ms-auto flex items-center gap-2">
              <Button variant="ghost" size="icon" aria-label="Notifications">
                <BellIcon aria-hidden="true" />
              </Button>
              <Avatar className="size-7">
                <AvatarFallback className="text-xs">JD</AvatarFallback>
              </Avatar>
            </div>
          </header>
          <main className="flex flex-1 flex-col gap-3 p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-medium">Overview</h3>
                <p className="text-muted-foreground text-xs">Good morning, Jamie</p>
              </div>
              <Button data-tour="create" size="sm">
                <PlusIcon aria-hidden="true" />
                New project
              </Button>
            </div>
            <div data-tour="stats" className="grid grid-cols-2 gap-3">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-lg border p-3">
                  <p className="text-muted-foreground text-xs">{stat.label}</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums">{stat.value}</p>
                  <p className="text-muted-foreground text-xs">{stat.change}</p>
                </div>
              ))}
            </div>
            <div className="bg-muted/50 flex-1 rounded-lg" />
          </main>
        </div>
      </div>
      <TourTrigger>
        <SparklesIcon aria-hidden="true" />
        Start tour
      </TourTrigger>
      <TourOverlay />
      <TourContent>
        <TourArrow />
        <TourHeader>
          <TourTitle />
          <TourClose />
        </TourHeader>
        <TourDescription />
        <TourFooter className="mt-1">
          <TourDots />
          <div className="ms-auto flex items-center gap-1">
            <TourPrev />
            <TourNext />
          </div>
        </TourFooter>
        <div className="text-muted-foreground flex items-center justify-between border-t pt-3 text-xs">
          <TourProgress />
          <TourSkip size="xs">Skip tour</TourSkip>
        </div>
      </TourContent>
    </Tour>
  );
}
