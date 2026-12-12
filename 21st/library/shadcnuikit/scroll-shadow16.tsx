import {
  BarChart3Icon,
  BellIcon,
  BoxIcon,
  CalendarIcon,
  CreditCardIcon,
  FileTextIcon,
  FolderIcon,
  HomeIcon,
  InboxIcon,
  LifeBuoyIcon,
  MessageSquareIcon,
  SettingsIcon,
  ShieldIcon,
  TagIcon,
  UsersIcon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollShadow } from "@/components/ui/scroll-shadow";

const groups = [
  {
    label: "Workspace",
    items: [
      { label: "Home", icon: HomeIcon, active: true },
      { label: "Inbox", icon: InboxIcon },
      { label: "Calendar", icon: CalendarIcon },
      { label: "Messages", icon: MessageSquareIcon },
      { label: "Notifications", icon: BellIcon },
    ],
  },
  {
    label: "Store",
    items: [
      { label: "Products", icon: BoxIcon },
      { label: "Discounts", icon: TagIcon },
      { label: "Customers", icon: UsersIcon },
      { label: "Payments", icon: CreditCardIcon },
      { label: "Analytics", icon: BarChart3Icon },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Documents", icon: FileTextIcon },
      { label: "Projects", icon: FolderIcon },
      { label: "Security", icon: ShieldIcon },
      { label: "Settings", icon: SettingsIcon },
      { label: "Support", icon: LifeBuoyIcon },
    ],
  },
];

export default function ScrollShadowSidebar() {
  return (
    <aside className="flex h-96 w-60 flex-col overflow-hidden rounded-xl border bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-2 border-b px-4 py-3">
        <div className="flex size-7 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">
          N
        </div>
        <span className="text-sm font-medium">Northwind</span>
      </div>
      <ScrollShadow size={32} className="flex-1" viewportProps={{ render: <nav aria-label="Main" /> }}>
        <div className="flex flex-col gap-4 p-2">
          {groups.map((group) => (
            <div key={group.label} className="flex flex-col gap-0.5">
              <span className="px-2 py-1 text-xs text-muted-foreground">{group.label}</span>
              {group.items.map((item) => (
                <Button
                  key={item.label}
                  variant={item.active ? "secondary" : "ghost"}
                  className="justify-start"
                  aria-current={item.active ? "page" : undefined}
                >
                  <item.icon />
                  {item.label}
                </Button>
              ))}
            </div>
          ))}
        </div>
      </ScrollShadow>
      <div className="flex items-center gap-2 border-t px-4 py-3">
        <Avatar className="size-7">
          <AvatarFallback>JD</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">Jordan Diaz</span>
          <span className="truncate text-xs text-muted-foreground">jordan@northwind.io</span>
        </div>
      </div>
    </aside>
  );
}
