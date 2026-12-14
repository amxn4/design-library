import { ScrollShadow } from "@/components/ui/scroll-shadow";

const releases = [
  { version: "v2.8.0", date: "Nov 18", note: "Workspaces can now share saved filters across teams." },
  { version: "v2.7.3", date: "Nov 4", note: "Exports keep column order when a view is duplicated." },
  { version: "v2.7.2", date: "Oct 27", note: "Faster search results on projects with many files." },
  { version: "v2.7.1", date: "Oct 15", note: "Fixed a timezone offset in scheduled reports." },
  { version: "v2.7.0", date: "Oct 2", note: "New activity feed with grouped notifications." },
  { version: "v2.6.4", date: "Sep 21", note: "Drag and drop now works on touch screens." },
  { version: "v2.6.3", date: "Sep 9", note: "Invoices show the billing address on every page." },
  { version: "v2.6.2", date: "Aug 30", note: "Keyboard shortcuts for switching between boards." },
  { version: "v2.6.1", date: "Aug 18", note: "Improved contrast for status badges in dark mode." },
  { version: "v2.6.0", date: "Aug 6", note: "Introduced custom fields for tasks and contacts." },
];

export default function ScrollShadowVertical() {
  return (
    <ScrollShadow
      aria-label="Release notes"
      className="h-72 w-full max-w-sm rounded-xl border bg-card"
    >
      <div className="flex flex-col gap-4 p-4">
        {releases.map((release) => (
          <div key={release.version} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-medium">{release.version}</span>
              <span className="text-xs text-muted-foreground">{release.date}</span>
            </div>
            <p className="text-sm text-muted-foreground">{release.note}</p>
          </div>
        ))}
      </div>
    </ScrollShadow>
  );
}
