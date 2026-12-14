import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Indicator,
  IndicatorBadge,
  type IndicatorPosition,
} from "@/components/ui/indicator";

const positions: { position: IndicatorPosition; img: number }[] = [
  { position: "top-left", img: 3 },
  { position: "top-right", img: 4 },
  { position: "bottom-left", img: 7 },
  { position: "bottom-right", img: 14 },
];

export default function IndicatorPositionsDemo() {
  return (
    <div className="grid grid-cols-2 gap-x-14 gap-y-8">
      {positions.map(({ position, img }) => (
        <div key={position} className="flex flex-col items-center gap-3">
          <Indicator>
            <Avatar size="lg" className="rounded-lg after:rounded-lg">
              <AvatarImage src={`https://i.pravatar.cc/150?img=${img}`} alt="" className="rounded-lg" />
              <AvatarFallback className="rounded-lg">US</AvatarFallback>
            </Avatar>
            <IndicatorBadge count={6} position={position} />
          </Indicator>
          <span className="text-xs text-muted-foreground">{position}</span>
        </div>
      ))}
    </div>
  );
}
