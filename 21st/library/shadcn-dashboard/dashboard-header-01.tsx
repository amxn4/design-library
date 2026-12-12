import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar";
import DashboardHeader from "@/components/shadcn-dashboard/blocks/dashboard-header/dashboard-header-01/dashboard-header-01";

// Demo layout only: a placeholder sidebar so the header previews in context.
export default function Page() {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="px-4 py-4">
          <img
            src="https://images.shadcnspace.com/assets/shadcn-dashboard/logo/fulldark-logo.svg"
            alt="logo"
            width={100}
            height={32}
            className="block dark:hidden"
          />
          <img
            src="https://images.shadcnspace.com/assets/shadcn-dashboard/logo/fullwhite-logo.svg"
            alt="logo"
            width={100}
            height={32}
            className="hidden dark:block"
          />
        </SidebarHeader>
        <SidebarContent className="gap-2 px-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-muted h-8 rounded-md" />
          ))}
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <DashboardHeader />
      </SidebarInset>
    </SidebarProvider>
  );
}
