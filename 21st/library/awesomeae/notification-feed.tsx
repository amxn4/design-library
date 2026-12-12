import type { ComponentProps, ReactNode } from "react";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type GameNotification = {
  id: string;
  title: string;
  description?: string;
  tone?: "info" | "success" | "warning" | "error";
  /** Replaces the default icon of the tone. */
  icon?: ReactNode;
};

const tones = {
  info: { border: "border-l-primary", text: "text-primary", icon: <Info /> },
  success: { border: "border-l-success", text: "text-success", icon: <CircleCheck /> },
  warning: { border: "border-l-warning", text: "text-warning", icon: <TriangleAlert /> },
  error: { border: "border-l-destructive", text: "text-destructive", icon: <CircleAlert /> },
};

/** Newest notification last. Trim `notifications` yourself to expire them. */
export function NotificationFeed({
  notifications,
  onDismiss,
  className,
  ...props
}: ComponentProps<"div"> & {
  notifications: GameNotification[];
  /** Shows a dismiss button on each notification. */
  onDismiss?: (id: string) => void;
}) {
  return (
    <div role="log" aria-label="Notifications" className={cn("w-80 max-w-full", className)} {...props}>
      <ul className="grid grid-cols-1 gap-1.5">
      {notifications.map(({ id, title, description, tone = "info", icon }) => (
        <li
          key={id}
          className={cn(
            "animate-in fade-in slide-in-from-bottom-1 flex items-start gap-2.5 rounded-[var(--crit-radius,var(--radius-sm))] border-[length:var(--crit-border,1px)] border-l-[length:calc(var(--crit-border,1px)*4)] shadow-[var(--crit-shadow,0_0_#0000)] border-border bg-card/90 p-2.5 text-card-foreground motion-reduce:animate-none",
            tones[tone].border,
          )}
        >
          <span aria-hidden className={cn("mt-0.5 shrink-0 [&_svg]:size-4", tones[tone].text)}>
            {icon ?? tones[tone].icon}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-[family-name:var(--crit-font,var(--font-mono))] [font-style:var(--crit-italic,normal)] text-sm font-semibold">
              {title}
            </p>
            {description && <p className="text-xs break-words text-muted-foreground">{description}</p>}
          </div>
          {onDismiss && (
            <button
              type="button"
              aria-label={`Dismiss ${title}`}
              onClick={() => onDismiss(id)}
              className="-m-2.5 flex size-11 shrink-0 items-center justify-center rounded-[var(--crit-radius,var(--radius-sm))] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X aria-hidden className="size-4" />
            </button>
          )}
        </li>
      ))}
      </ul>
    </div>
  );
}
