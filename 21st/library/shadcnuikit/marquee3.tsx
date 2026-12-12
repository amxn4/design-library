import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Marquee, MarqueeContent, MarqueeEdge, MarqueeItem } from "@/components/ui/marquee";

const testimonials = [
  {
    name: "Olivia Martin",
    role: "Design Lead at Fieldnote",
    avatar: "https://i.pravatar.cc/96?img=47",
    quote: "We shipped our new marketing site in a week. The blocks just fit together.",
  },
  {
    name: "James Carter",
    role: "Frontend Engineer at Orbit",
    avatar: "https://i.pravatar.cc/96?img=12",
    quote: "Accessible by default, which saved us a full audit cycle before launch.",
  },
  {
    name: "Sofia Ruiz",
    role: "Founder at Paperplane",
    avatar: "https://i.pravatar.cc/96?img=32",
    quote: "Theming took minutes. Every component picked up our brand tokens.",
  },
  {
    name: "Noah Kim",
    role: "Product Manager at Relay",
    avatar: "https://i.pravatar.cc/96?img=14",
    quote: "Our team stopped arguing about spacing. The defaults are that good.",
  },
];

export default function MarqueeVertical() {
  return (
    <Marquee
      aria-label="Customer testimonials"
      side="top"
      pauseOnHover
      speed={30}
      className="h-80 w-full max-w-sm"
    >
      <MarqueeContent>
        {testimonials.map((testimonial) => (
          <MarqueeItem key={testimonial.name}>
            <Card className="gap-3 py-4">
              <CardContent className="flex flex-col gap-3 px-4">
                <p className="text-sm leading-relaxed">&ldquo;{testimonial.quote}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <Avatar className="size-8">
                    <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
                    <AvatarFallback>{testimonial.name.slice(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{testimonial.name}</span>
                    <span className="text-muted-foreground text-xs">{testimonial.role}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </MarqueeItem>
        ))}
      </MarqueeContent>
      <MarqueeEdge side="top" />
      <MarqueeEdge side="bottom" />
    </Marquee>
  );
}
