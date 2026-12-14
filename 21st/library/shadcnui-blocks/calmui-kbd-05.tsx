import { cn } from "@/lib/utils"

// ---- inlined from src/registry/ui/kbd.tsx ----
function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center gap-1 rounded-sm bg-muted px-1 font-sans text-xs font-medium text-muted-foreground select-none in-data-[slot=tooltip-content]:bg-background/20 in-data-[slot=tooltip-content]:text-background dark:in-data-[slot=tooltip-content]:bg-background/10 [&_svg:not([class*='size-'])]:size-3",
        className
      )}
      {...props}
    />
  )
}

function KbdGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  )
}

export { Kbd, KbdGroup }

const shortcuts = [
  { action: "Search", keys: ["⌘", "K"] },
  { action: "New file", keys: ["⌘", "N"] },
  { action: "Toggle sidebar", keys: ["⌘", "B"] },
  { action: "Save", keys: ["⌘", "S"] },
  { action: "Save as", keys: ["⌘", "⇧", "S"] },
  { action: "Close tab", keys: ["⌘", "W"] },
];

export default function KbdShortcutsListDemo() {
  return (
    <ul className="flex w-full max-w-64 flex-col gap-3 text-sm">
      {shortcuts.map(({ action, keys }) => (
        <li className="flex items-center justify-between gap-4" key={action}>
          <span>{action}</span>
          <KbdGroup>
            {keys.map((key) => (
              <Kbd key={key}>{key}</Kbd>
            ))}
          </KbdGroup>
        </li>
      ))}
    </ul>
  );
}
