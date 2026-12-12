import { ScrollShadow } from "@/components/ui/scroll-shadow";

const integrations = [
  { name: "Slack", detail: "Post updates to channels" },
  { name: "GitHub", detail: "Link commits to tasks" },
  { name: "Figma", detail: "Embed live frames" },
  { name: "Linear", detail: "Sync issue status" },
  { name: "Notion", detail: "Mirror project docs" },
  { name: "Stripe", detail: "Track paid invoices" },
  { name: "Zapier", detail: "Automate workflows" },
  { name: "Google Drive", detail: "Attach shared files" },
];

export default function ScrollShadowHorizontal() {
  return (
    <ScrollShadow
      orientation="horizontal"
      aria-label="Integrations"
      className="w-full max-w-sm"
    >
      <div className="flex gap-3 pb-3">
        {integrations.map((item) => (
          <div
            key={item.name}
            className="flex w-36 shrink-0 flex-col gap-1 rounded-xl border bg-card p-3"
          >
            <span className="text-sm font-medium">{item.name}</span>
            <span className="text-xs text-muted-foreground">{item.detail}</span>
          </div>
        ))}
      </div>
    </ScrollShadow>
  );
}
