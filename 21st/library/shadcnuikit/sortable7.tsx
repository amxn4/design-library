"use client";

import {
  CalendarIcon,
  FolderKanbanIcon,
  HouseIcon,
  InboxIcon,
  LockIcon,
  type LucideIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react";

import { Sortable, SortableContent, SortableItem } from "@/components/ui/sortable";

const links: { id: string; title: string; icon: LucideIcon; pinned?: boolean }[] = [
  { id: "home", title: "Home", icon: HouseIcon, pinned: true },
  { id: "inbox", title: "Inbox", icon: InboxIcon },
  { id: "projects", title: "Projects", icon: FolderKanbanIcon },
  { id: "calendar", title: "Calendar", icon: CalendarIcon },
  { id: "team", title: "Team", icon: UsersIcon },
  { id: "settings", title: "Settings", icon: SettingsIcon },
];

const byId = new Map(links.map((link) => [link.id, link]));

export default function SortableSidebarNavigation() {
  return (
    <div className="bg-sidebar text-sidebar-foreground w-full max-w-60 rounded-xl border p-2">
      <p className="text-muted-foreground px-2 pt-1 pb-2 text-xs font-medium">Customize sidebar</p>
      <Sortable defaultValue={links.map((link) => link.id)} getItemLabel={(id) => byId.get(id)?.title}>
        <SortableContent aria-label="Sidebar links" className="gap-0.5">
          {({ order }) =>
            order.map((id) => {
              const link = byId.get(id)!;
              const Icon = link.icon;
              return (
                <SortableItem
                  key={id}
                  value={id}
                  disabled={link.pinned}
                  className="hover:bg-sidebar-accent data-grabbed:bg-sidebar flex h-8 items-center gap-2 px-2 text-sm data-disabled:hover:bg-transparent"
                >
                  <Icon className="text-muted-foreground size-4" aria-hidden="true" />
                  <span className="flex-1">{link.title}</span>
                  {link.pinned && (
                    <LockIcon className="text-muted-foreground size-3.5" aria-label="Pinned" />
                  )}
                </SortableItem>
              );
            })
          }
        </SortableContent>
      </Sortable>
    </div>
  );
}
