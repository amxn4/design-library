import {
  BellIcon,
  ChevronRightIcon,
  LockIcon,
  PaletteIcon,
  UserIcon,
} from "lucide-react";

import { Ripple } from "@/components/ui/ripple";

const items = [
  { icon: UserIcon, label: "Account" },
  { icon: BellIcon, label: "Notifications" },
  { icon: LockIcon, label: "Privacy and security" },
  { icon: PaletteIcon, label: "Appearance" },
];

export default function RippleSettingsList() {
  return (
    <nav
      aria-label="Settings"
      className="bg-card w-full max-w-xs overflow-hidden rounded-xl border"
    >
      {items.map(({ icon: Icon, label }) => (
        <a
          key={label}
          href="#"
          className="hover:bg-muted/50 relative flex items-center gap-3 overflow-hidden border-b px-4 py-3 text-sm last:border-b-0"
        >
          <Ripple />
          <Icon className="text-muted-foreground size-4" />
          <span className="flex-1">{label}</span>
          <ChevronRightIcon className="text-muted-foreground size-4" />
        </a>
      ))}
    </nav>
  );
}
