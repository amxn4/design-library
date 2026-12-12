import { StarIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Marquee, MarqueeContent, MarqueeEdge, MarqueeItem } from "@/components/ui/marquee";
import { cn } from "@/lib/utils";

const reviews = [
  { name: "Ava Thompson", handle: "@avadesigns", img: 5, text: "The cleanest component kit I have used this year." },
  { name: "Liam Patel", handle: "@liamcodes", img: 11, text: "Copy, paste, ship. Our sprint velocity doubled." },
  { name: "Mia Chen", handle: "@miachen", img: 9, text: "Every block respects our theme without extra work." },
  { name: "Ethan Brooks", handle: "@ebrooks", img: 13, text: "Keyboard support out of the box is a huge win." },
  { name: "Zoe Walker", handle: "@zoewalker", img: 23, text: "Finally a kit that looks great in dark mode too." },
  { name: "Lucas Gray", handle: "@lucasg", img: 53, text: "Documentation is short, clear and always accurate." },
];

const columns = [reviews.slice(0, 3), reviews.slice(3), [...reviews.slice(1, 3), reviews[4]]];

export default function MarqueeTestimonialWall() {
  return (
    <div className="relative grid h-96 w-full grid-cols-1 gap-4 overflow-hidden sm:grid-cols-2 md:grid-cols-3">
      {columns.map((column, index) => (
        <Marquee
          key={index}
          aria-label={`Reviews column ${index + 1}`}
          side={index % 2 === 0 ? "top" : "bottom"}
          speed={25 + index * 5}
          pauseOnHover
          className={cn(index === 1 && "hidden sm:flex", index === 2 && "hidden md:flex")}
        >
          <MarqueeContent>
            {column.map((review) => (
              <MarqueeItem key={review.handle}>
                <Card className="gap-3 py-4">
                  <CardContent className="flex flex-col gap-3 px-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-8">
                        <AvatarImage src={`https://i.pravatar.cc/96?img=${review.img}`} alt={review.name} />
                        <AvatarFallback>{review.name.slice(0, 2)}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{review.name}</span>
                        <span className="text-muted-foreground text-xs">{review.handle}</span>
                      </div>
                    </div>
                    <div className="text-warning flex gap-0.5" aria-label="5 out of 5 stars">
                      {Array.from({ length: 5 }, (_, star) => (
                        <StarIcon key={star} aria-hidden="true" className="size-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="text-muted-foreground text-sm">{review.text}</p>
                  </CardContent>
                </Card>
              </MarqueeItem>
            ))}
          </MarqueeContent>
          <MarqueeEdge side="top" />
          <MarqueeEdge side="bottom" />
        </Marquee>
      ))}
    </div>
  );
}
