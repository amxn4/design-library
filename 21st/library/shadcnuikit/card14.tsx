import { MessageCircle, UserPlus } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const stats = [
  { label: "Projects", value: "48" },
  { label: "Followers", value: "12.4k" },
  { label: "Following", value: "312" },
];

export default function CardProfile() {
  return (
    <Card className="w-full max-w-xs">
      <img
        src="https://images.unsplash.com/photo-1557683316-973673baf926?w=640&h=200&fit=crop&q=80"
        alt=""
        width={640}
        height={200}
        className="h-24 w-full object-cover"
      />
      <CardContent className="-mt-14 flex flex-col items-center gap-4 text-center">
        <Avatar className="size-20 ring-4 ring-card">
          <AvatarImage src="https://i.pravatar.cc/150?img=47" alt="Elena Marsh" />
          <AvatarFallback>EM</AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-0.5">
          <h3 className="font-heading text-base font-medium">Elena Marsh</h3>
          <p className="text-sm text-muted-foreground">
            Product Designer at Lumen Labs
          </p>
        </div>
        <div className="grid w-full grid-cols-3 divide-x rounded-lg bg-muted/50 py-3">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-0.5">
              <span className="font-medium">{stat.value}</span>
              <span className="text-xs text-muted-foreground">{stat.label}</span>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className="gap-2">
        <Button className="flex-1">
          <UserPlus data-icon="inline-start" />
          Follow
        </Button>
        <Button variant="outline" className="flex-1">
          <MessageCircle data-icon="inline-start" />
          Message
        </Button>
      </CardFooter>
    </Card>
  );
}
