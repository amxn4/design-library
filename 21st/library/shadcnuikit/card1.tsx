import { CalendarDays } from "lucide-react";

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const team = [
  { name: "Maya Fields", initials: "MF", src: "https://i.pravatar.cc/150?img=32" },
  { name: "Owen Park", initials: "OP", src: "https://i.pravatar.cc/150?img=12" },
  { name: "Lena Ortiz", initials: "LO", src: "https://i.pravatar.cc/150?img=47" },
];

export default function CardBasic() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Northwind site refresh</CardTitle>
        <CardDescription>Kickoff brief for the marketing site redesign.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-muted-foreground leading-relaxed">
          Rebuild the pricing and product pages with the new brand system, then ship a lighter
          landing page before the spring campaign.
        </p>
        <div className="flex items-center justify-between gap-3">
          <AvatarGroup>
            {team.map((member) => (
              <Avatar key={member.name} size="sm">
                <AvatarImage src={member.src} alt={member.name} />
                <AvatarFallback>{member.initials}</AvatarFallback>
              </Avatar>
            ))}
          </AvatarGroup>
          <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
            <CalendarDays className="size-3.5" />
            Due Mar 14
          </span>
        </div>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="outline">View brief</Button>
        <Button>Accept</Button>
      </CardFooter>
    </Card>
  );
}
