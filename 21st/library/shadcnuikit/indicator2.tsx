import { CheckIcon, HeartIcon, StarIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";

const items = [
  { id: "dot", name: "Mia Chen", img: 5, badge: <IndicatorBadge dot tone="success" label="Online" /> },
  { id: "number", name: "Leo Park", img: 8, badge: <IndicatorBadge count={12} label="12 notifications" /> },
  {
    id: "icon",
    name: "Ava Reed",
    img: 9,
    badge: (
      <IndicatorBadge tone="info" label="Verified">
        <CheckIcon strokeWidth={3} />
      </IndicatorBadge>
    ),
  },
  {
    id: "heart",
    name: "Noah Diaz",
    img: 11,
    badge: (
      <IndicatorBadge tone="destructive" label="Favorite">
        <HeartIcon className="fill-current" />
      </IndicatorBadge>
    ),
  },
  {
    id: "star",
    name: "Zoe Hart",
    img: 16,
    badge: (
      <IndicatorBadge tone="warning" label="Top contributor">
        <StarIcon className="fill-current" />
      </IndicatorBadge>
    ),
  },
];

export default function IndicatorContentDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      {items.map((item) => (
        <Indicator key={item.id} shape="circle">
          <Avatar size="lg">
            <AvatarImage src={`https://i.pravatar.cc/150?img=${item.img}`} alt={item.name} />
            <AvatarFallback>{item.name.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          {item.badge}
        </Indicator>
      ))}
    </div>
  );
}
