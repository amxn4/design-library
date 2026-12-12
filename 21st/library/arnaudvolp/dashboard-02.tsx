"use client";

import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Map,
  Users,
  Bell,
  Database,
  Cable,
  FileText,
  ShieldCheck,
  UserCog,
  Lock,
  CreditCard,
  Download,
  Upload,
  BarChart3,
  FileBarChart,
  MessageSquare,
} from "lucide-react";
import {
  Sidebar,
  KpiCard,
  VisitorTrendChart,
  EngagementHeatmap,
  PaymentHistoryTable,
  type Team,
  type User,
  type NavSection,
} from "./components";
import { DEFAULT_KPI_METRICS } from "./data";

import { SidebarProvider } from "@/components/ui/sidebar";
import { LogoIcon } from "../social-icons/icons";

// =============================================================================
// DATA
// =============================================================================

const teams: Team[] = [
  {
    name: "ShadcnShip",
    plan: "Pro",
    logo: <LogoIcon className="size-5 invert dark:invert-0" />,
  },
];

const user: User = {
  name: "Shadcn",
  email: "shadcn@ship.com",
  avatar: "https://www.shadcnship.com/images/avatars/avatar-1.webp",
};

const navigation: NavSection[] = [
  {
    title: "Workspace",
    items: [
      {
        icon: <LayoutDashboard className="size-4" />,
        label: "Overview",
        active: true,
      },
      { icon: <FolderKanban className="size-4" />, label: "Projects" },
      { icon: <CheckSquare className="size-4" />, label: "Tasks" },
      { icon: <Map className="size-4" />, label: "Roadmap" },
      { icon: <Users className="size-4" />, label: "Audience" },
      { icon: <Bell className="size-4" />, label: "Notifications" },
      { icon: <Database className="size-4" />, label: "Database" },
      { icon: <Cable className="size-4" />, label: "Connections" },
      { icon: <FileText className="size-4" />, label: "Documentation" },
    ],
  },
  {
    title: "Ventures",
    items: [
      { icon: <ShieldCheck className="size-4" />, label: "Authentication" },
      { icon: <UserCog className="size-4" />, label: "User Management" },
      { icon: <Lock className="size-4" />, label: "Security" },
      { icon: <CreditCard className="size-4" />, label: "Payments" },
      { icon: <Download className="size-4" />, label: "Import Data" },
      { icon: <Upload className="size-4" />, label: "Export Data" },
    ],
  },
  {
    title: "Insights",
    items: [
      { icon: <BarChart3 className="size-4" />, label: "Analytics" },
      { icon: <FileBarChart className="size-4" />, label: "Reports" },
      { icon: <MessageSquare className="size-4" />, label: "User Feedback" },
    ],
  },
];

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function Dashboard() {
  return (
    <div className="flex h-screen bg-background w-full">
      <SidebarProvider>
        {/* Sidebar */}
        <Sidebar teams={teams} user={user} navigation={navigation} />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-background">
          {/* Header */}
          <header className="px-6 py-4">
            <h1 className="text-xl font-semibold">Good morning, Shadcn</h1>
            <div className="flex gap-4 mt-3">
              {["General", "Members", "Notifications"].map((tab, i) => (
                <button
                  key={tab}
                  className={`text-sm pb-2 border-b-2 transition-colors ${
                    i === 0
                      ? "border-foreground text-foreground font-medium"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </header>

          {/* Content */}
          <div className="px-6 pb-6 space-y-4">
            {/* KPI Row */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {DEFAULT_KPI_METRICS.map((metric) => (
                <KpiCard key={metric.title} {...metric} />
              ))}
            </div>

            {/* Charts Row */}
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <VisitorTrendChart />
              </div>
              <EngagementHeatmap />
            </div>

            {/* Payment History */}
            <PaymentHistoryTable />
          </div>
        </main>
      </SidebarProvider>
    </div>
  );
}
