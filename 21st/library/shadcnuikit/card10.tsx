import { Clock } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function CardArticle() {
  return (
    <Card className="group relative w-full max-w-sm">
      <img
        src="https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&h=500&fit=crop&q=80"
        alt="Laptop and notebook on a wooden desk"
        width={800}
        height={500}
        className="aspect-8/5 w-full origin-bottom object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
      />
      <CardHeader className="gap-2">
        <Badge variant="outline">Productivity</Badge>
        <CardTitle className="text-lg">
          <a href="#" className="after:absolute after:inset-0">
            The quiet power of a single focused hour
          </a>
        </CardTitle>
        <CardDescription className="line-clamp-2">
          Why short, protected blocks of deep work beat long days of scattered
          attention, and how to guard them.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Avatar size="sm">
            <AvatarImage src="https://i.pravatar.cc/150?img=32" alt="Nora Whitfield" />
            <AvatarFallback>NW</AvatarFallback>
          </Avatar>
          <span className="font-medium">Nora Whitfield</span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Clock className="size-3.5" />6 min read
        </div>
      </CardContent>
    </Card>
  );
}
