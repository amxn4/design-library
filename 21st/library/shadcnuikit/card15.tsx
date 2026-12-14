import { Quote } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { StarRating } from "@/components/ui/star-rating";

export default function CardTestimonial() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <StarRating value={5} readOnly size="sm" className="gap-0.5" />
        <CardAction>
          <Quote className="size-8 fill-muted text-muted" />
        </CardAction>
      </CardHeader>
      <CardContent>
        <blockquote className="text-base leading-relaxed text-pretty">
          &ldquo;We moved our whole support flow to Relay in a weekend. Response
          times dropped by half and the team finally stopped dreading
          Mondays.&rdquo;
        </blockquote>
      </CardContent>
      <CardFooter className="gap-3">
        <Avatar size="lg">
          <AvatarImage src="https://i.pravatar.cc/150?img=12" alt="Marcus Ellery" />
          <AvatarFallback>ME</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="font-medium">Marcus Ellery</span>
          <span className="text-xs text-muted-foreground">
            Head of Support, Brightline
          </span>
        </div>
      </CardFooter>
    </Card>
  );
}
