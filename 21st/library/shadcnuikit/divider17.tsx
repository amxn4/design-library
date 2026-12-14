import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar";
import { Divider } from "@/components/ui/divider";

const people = [
  { name: "Olivia Martin", image: "https://i.pravatar.cc/150?img=5", initials: "OM" },
  { name: "Liam Chen", image: "https://i.pravatar.cc/150?img=12", initials: "LC" },
  { name: "Sofia Rossi", image: "https://i.pravatar.cc/150?img=9", initials: "SR" },
];

export default function DividerAvatarGroup() {
  return (
    <div className="w-full max-w-sm">
      <Divider>
        <AvatarGroup>
          {people.map((person) => (
            <Avatar key={person.name} size="sm">
              <AvatarImage src={person.image} alt={person.name} />
              <AvatarFallback>{person.initials}</AvatarFallback>
            </Avatar>
          ))}
          <AvatarGroupCount className="text-xs">+4</AvatarGroupCount>
        </AvatarGroup>
        7 people read this
      </Divider>
    </div>
  );
}
