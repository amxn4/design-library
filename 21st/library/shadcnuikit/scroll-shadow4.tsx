import { ScrollShadow } from "@/components/ui/scroll-shadow";

const sizes = [
  { label: "Small", size: 16 },
  { label: "Default", size: 40 },
  { label: "Large", size: 80 },
];

const tasks = [
  "Review pull requests",
  "Update onboarding copy",
  "Prepare sprint demo",
  "Reply to support tickets",
  "Clean up unused assets",
  "Write release summary",
  "Check analytics events",
  "Plan design critique",
  "Archive old projects",
  "Draft hiring brief",
];

export default function ScrollShadowSizes() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3">
      {sizes.map((item) => (
        <div key={item.label} className="flex flex-col gap-2">
          <span className="text-sm font-medium">
            {item.label}{" "}
            <span className="text-muted-foreground">{item.size}px</span>
          </span>
          <ScrollShadow
            size={item.size}
            aria-label={`${item.label} fade`}
            className="h-48 rounded-xl border bg-card"
          >
            <ul className="flex flex-col p-2">
              {tasks.map((task) => (
                <li key={task} className="rounded-md px-2 py-1.5 text-sm">
                  {task}
                </li>
              ))}
            </ul>
          </ScrollShadow>
        </div>
      ))}
    </div>
  );
}
