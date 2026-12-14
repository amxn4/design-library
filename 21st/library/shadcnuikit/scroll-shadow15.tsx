import { ScrollShadow } from "@/components/ui/scroll-shadow";

const notifications = [
  { id: "n1", title: "Invoice #1042 was paid", time: "2 min ago" },
  { id: "n2", title: "Lena joined the Design team", time: "18 min ago" },
  { id: "n3", title: "Your export is ready to download", time: "1 hour ago" },
  { id: "n4", title: "New comment on Homepage redesign", time: "2 hours ago" },
  { id: "n5", title: "Storage is 80 percent full", time: "5 hours ago" },
  { id: "n6", title: "Weekly report was generated", time: "Yesterday" },
  { id: "n7", title: "Password changed successfully", time: "Yesterday" },
  { id: "n8", title: "Two new sign ups from the waitlist", time: "2 days ago" },
];

export default function ScrollShadowOffset() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <ScrollShadow
        offset={24}
        aria-label="Notifications"
        className="h-64 rounded-xl border bg-card"
      >
        <ul className="flex flex-col divide-y px-4">
          {notifications.map((item) => (
            <li key={item.id} className="flex flex-col gap-0.5 py-3">
              <span className="text-sm">{item.title}</span>
              <span className="text-xs text-muted-foreground">{item.time}</span>
            </li>
          ))}
        </ul>
      </ScrollShadow>
      <p className="text-xs text-muted-foreground">
        The top fade waits until you scroll 24px.
      </p>
    </div>
  );
}
