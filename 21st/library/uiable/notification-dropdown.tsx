// shadcn
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ScrollArea } from "@/components/ui/scroll-area"

// third-party
import { cn } from "cn"

// assets
import {
  Bell,
  FileText,
  Layers,
  MessageSquare,
  ShieldCheck,
  User,
  type LucideIcon,
} from "lucide-react"

//  ------------------------------ | NOTIFICATION DATA | ------------------------------  //

type NotificationTone = "primary" | "blue" | "amber" | "emerald" | "rose"

interface NotificationItem {
  id: number
  icon: LucideIcon
  tone: NotificationTone
  title: string
  message: string
  time: string
  unread?: boolean
  action?: boolean
}

const toneStyles: Record<NotificationTone, string> = {
  primary: "bg-primary/10 text-primary",
  blue: "bg-blue-500/10 text-blue-500",
  amber: "bg-amber-500/10 text-amber-500",
  emerald: "bg-emerald-500/10 text-emerald-500",
  rose: "bg-rose-500/10 text-rose-500",
}

const todayNotifications: NotificationItem[] = [
  {
    id: 1,
    icon: Layers,
    tone: "primary",
    title: "UI/UX Design",
    message:
      "Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type",
    time: "2 min ago",
    unread: true,
  },
  {
    id: 2,
    icon: MessageSquare,
    tone: "blue",
    title: "Message",
    message:
      "Lorem Ipsum has been the industry's standard dummy text ever since the 1500.",
    time: "1 hour ago",
    unread: true,
  },
]

const yesterdayNotifications: NotificationItem[] = [
  {
    id: 3,
    icon: FileText,
    tone: "amber",
    title: "Forms",
    message:
      "Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type",
    time: "2 hour ago",
  },
  {
    id: 4,
    icon: User,
    tone: "emerald",
    title: "Challenge invitation",
    message: "Jonny aber invites to join the challenge",
    time: "12 hour ago",
    action: true,
  },
  {
    id: 5,
    icon: ShieldCheck,
    tone: "rose",
    title: "Security",
    message:
      "Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type",
    time: "5 hour ago",
  },
]

//  ------------------------------ | NOTIFICATION CARD | ------------------------------  //

function NotificationCard({ item }: { item: NotificationItem }) {
  const Icon = item.icon

  return (
    <div
      className={cn(
        "group relative flex gap-3 rounded-xl p-3 transition-colors hover:bg-muted/60",
        item.unread && "bg-muted/40"
      )}
    >
      <div className="relative shrink-0">
        <div
          className={cn(
            "flex size-10 items-center justify-center rounded-full",
            toneStyles[item.tone]
          )}
        >
          <Icon className="size-5" />
        </div>
        {item.unread && (
          <span className="absolute -top-0.5 -right-0.5 size-3 rounded-full border-2 border-card bg-primary" />
        )}
      </div>
      <div className="min-w-0 grow">
        <div className="flex items-start justify-between gap-2">
          <h5 className="truncate text-sm font-semibold">{item.title}</h5>
          <span className="shrink-0 text-xs text-muted-foreground">
            {item.time}
          </span>
        </div>
        <p className="mt-1 mb-0 line-clamp-2 text-sm text-muted-foreground">
          {item.message}
        </p>
        {item.action && (
          <div className="mt-3 flex items-center gap-2">
            <Button variant="outline" size="sm">
              Decline
            </Button>
            <Button variant="default" size="sm">
              Accept
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

//  ------------------------------ | LAYOUT - NOTIFICATION DROPDOWN | ------------------------------  //

export default function NotificationDropdown() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="relative inline-flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-primary">
        <Bell className="size-5" />
        <Badge className="absolute top-0 right-0 h-5 w-5 justify-center border-2 border-background bg-green-500 p-0 text-[9px] font-bold hover:bg-green-500">
          3
        </Badge>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-[calc(100vw-8px)] overflow-hidden rounded-xl border-border/40 bg-card p-0 shadow-xl sm:min-w-[450px]"
      >
        <DropdownMenuGroup className="flex items-center justify-between px-5 py-4">
          <DropdownMenuLabel className="flex items-center gap-2 p-0">
            <h5 className="text-base font-semibold">Notifications</h5>
            <Badge className="h-5 rounded-full px-1.5 text-[11px] font-semibold">
              3 new
            </Badge>
          </DropdownMenuLabel>
          <Button
            variant="link"
            size="sm"
            className="h-auto p-0 text-primary hover:no-underline"
          >
            Mark all read
          </Button>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="m-0 bg-border/40" />
        <ScrollArea className="h-[calc(100vh-220px)] max-h-[calc(100vh-220px)]">
          <div className="flex flex-col gap-1 p-2">
            <p className="px-3 pt-2 pb-1 text-[10px] font-bold tracking-widest text-muted-foreground/70 uppercase">
              Today
            </p>
            {todayNotifications.map((item) => (
              <NotificationCard key={item.id} item={item} />
            ))}
            <p className="px-3 pt-4 pb-1 text-[10px] font-bold tracking-widest text-muted-foreground/70 uppercase">
              Yesterday
            </p>
            {yesterdayNotifications.map((item) => (
              <NotificationCard key={item.id} item={item} />
            ))}
          </div>
        </ScrollArea>

        <DropdownMenuSeparator className="m-0 bg-border/40" />
        <div className="p-3 text-center">
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-sm font-semibold text-destructive hover:bg-destructive/5 hover:text-destructive"
          >
            Clear all Notifications
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
