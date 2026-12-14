import { Divider } from "@/components/ui/divider";

const stats = [
  { label: "Revenue", value: "$48.2k" },
  { label: "Orders", value: "1,284" },
  { label: "Customers", value: "932" },
];

export default function DividerVerticalDashed() {
  return (
    <div className="flex items-stretch gap-6">
      {stats.map((stat, index) => (
        <div key={stat.label} className="flex items-stretch gap-6">
          {index > 0 && <Divider orientation="vertical" variant="dashed" />}
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">{stat.label}</span>
            <span className="text-2xl font-semibold tabular-nums">{stat.value}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
