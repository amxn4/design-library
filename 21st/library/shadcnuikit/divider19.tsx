import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar";
import { Divider } from "@/components/ui/divider";

const attendees = [
  { name: "Olivia Martin", image: "https://i.pravatar.cc/150?img=5", initials: "OM" },
  { name: "Liam Chen", image: "https://i.pravatar.cc/150?img=12", initials: "LC" },
  { name: "Sofia Rossi", image: "https://i.pravatar.cc/150?img=9", initials: "SR" },
];

export default function DividerVerticalAvatarGroup() {
  return (
    <div className="flex w-full max-w-sm items-stretch gap-3 rounded-xl border p-4">
      <div className="flex w-14 shrink-0 flex-col items-center justify-center gap-0.5">
        <span className="text-muted-foreground text-xs uppercase">Thu</span>
        <span className="text-2xl font-semibold tabular-nums">14</span>
        <span className="text-muted-foreground text-xs">10:00</span>
      </div>
      <Divider orientation="vertical">
        <AvatarGroup className="flex-col space-x-0 -space-y-2">
          {attendees.map((person) => (
            <Avatar key={person.name} size="sm">
              <AvatarImage src={person.image} alt={person.name} />
              <AvatarFallback>{person.initials}</AvatarFallback>
            </Avatar>
          ))}
          <AvatarGroupCount className="text-xs">+2</AvatarGroupCount>
        </AvatarGroup>
      </Divider>
      <div className="flex flex-1 flex-col justify-center gap-1">
        <span className="text-sm font-medium">Team sync</span>
        <span className="text-muted-foreground text-xs">Room 4B</span>
        <span className="text-muted-foreground text-xs">5 attendees</span>
      </div>
    </div>
  );
}
