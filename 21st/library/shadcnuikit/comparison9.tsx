import {
  Comparison,
  ComparisonHandle,
  ComparisonItem,
  ComparisonLabel,
} from "@/components/ui/comparison";
import { cn } from "@/lib/utils";

type Line = { id: string; text: string; change?: "removed" | "added" };

const before: Line[] = [
  { id: "1", text: "export async function getUser(id) {" },
  { id: "2", text: "  const res = await fetch(`/api/users/${id}`)", change: "removed" },
  { id: "3", text: "  const data = await res.json()", change: "removed" },
  { id: "4", text: "  return data" },
  { id: "5", text: "}" },
];

const after: Line[] = [
  { id: "1", text: "export async function getUser(id: string) {" },
  { id: "2", text: "  const res = await api.get(`users/${id}`)", change: "added" },
  { id: "3", text: "  const data = userSchema.parse(res)", change: "added" },
  { id: "4", text: "  return data" },
  { id: "5", text: "}" },
];

function Code({ lines }: { lines: Line[] }) {
  return (
    <div className="flex size-full flex-col justify-center bg-background py-10 font-mono text-xs sm:text-sm">
      {lines.map((line, index) => (
        <div
          key={line.id}
          className={cn(
            "flex gap-4 px-4 py-0.5 whitespace-pre",
            line.change === "removed" && "bg-destructive/10 text-destructive",
            line.change === "added" && "bg-primary/10",
          )}
        >
          <span className="text-muted-foreground w-4 shrink-0 text-end select-none">
            {index + 1}
          </span>
          <span>{line.text}</span>
        </div>
      ))}
    </div>
  );
}

export default function ComparisonCodeDiff() {
  return (
    <Comparison
      defaultValue={55}
      aria-label="Code before and after refactor"
      className="aspect-auto h-64 max-w-2xl"
    >
      <ComparisonItem position="after">
        <Code lines={after} />
        <ComparisonLabel>v2.0</ComparisonLabel>
      </ComparisonItem>
      <ComparisonItem position="before">
        <Code lines={before} />
        <ComparisonLabel>v1.4</ComparisonLabel>
      </ComparisonItem>
      <ComparisonHandle variant="line" />
    </Comparison>
  );
}
