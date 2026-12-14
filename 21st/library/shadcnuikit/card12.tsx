import { BookOpen, Clock, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function CardHorizontal() {
  return (
    <div className="@container w-full max-w-xl">
      <Card className="flex-col overflow-hidden py-0 @sm:flex-row @sm:gap-0">
        <div className="aspect-video @sm:aspect-auto @sm:w-40 @sm:shrink-0">
          <img
            src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&h=600&fit=crop&q=80"
            alt="Code editor open on a laptop"
            width={600}
            height={600}
            className="size-full object-cover"
          />
        </div>
        <div className="flex flex-1 flex-col gap-4 py-4">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Course</Badge>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Star className="size-3.5 fill-current" />
                4.8
              </span>
            </div>
            <CardTitle>Modern TypeScript in Practice</CardTitle>
            <CardDescription>
              Build type safe APIs and UI with patterns used in real teams.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <BookOpen className="size-3.5" />
                14 of 32 lessons
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="size-3.5" />
                3h 20m left
              </span>
            </div>
            <Progress value={44} aria-label="Course progress" />
          </CardContent>
          <CardContent className="flex justify-end">
            <Button size="sm">Continue learning</Button>
          </CardContent>
        </div>
      </Card>
    </div>
  );
}
