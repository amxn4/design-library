import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";

const sizes = [
  { size: "sm", count: 3 },
  { size: "default", count: 24 },
  { size: "lg", count: 128 },
] as const;

export default function IndicatorSizesDemo() {
  return (
    <div className="flex flex-col gap-6">
      {[false, true].map((dot) => (
        <div key={String(dot)} className="flex items-center gap-10">
          {sizes.map(({ size, count }) => (
            <Indicator key={size} shape="circle">
              <Avatar size={size}>
                <AvatarImage src="https://i.pravatar.cc/150?img=32" alt="Lena Fox" />
                <AvatarFallback>LF</AvatarFallback>
              </Avatar>
              <IndicatorBadge size={size} dot={dot} count={count} tone={dot ? "success" : "destructive"} />
            </Indicator>
          ))}
        </div>
      ))}
    </div>
  );
}
