import { Button } from "@/components/ui/button";
import { Ripple } from "@/components/ui/ripple";

const colors = [
  { label: "Blue", color: "var(--color-blue-500)" },
  { label: "Emerald", color: "var(--color-emerald-500)" },
  { label: "Violet", color: "var(--color-violet-500)" },
];

export default function RippleColors() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {colors.map((item) => (
        <Button
          key={item.label}
          variant="outline"
          className="relative overflow-hidden"
        >
          <Ripple color={item.color} opacity={0.35} />
          {item.label}
        </Button>
      ))}
    </div>
  );
}
