import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Masonry } from "@/components/ui/masonry";

const testimonials = [
  {
    name: "Ava Thompson",
    role: "Design lead at Northwind",
    avatar: 5,
    quote:
      "We replaced three internal libraries with this kit. The components feel consistent and our designers finally trust what ships.",
  },
  {
    name: "Liam Patel",
    role: "Founder of Brightpath",
    avatar: 11,
    quote: "Copy, paste, ship. That is the whole review.",
  },
  {
    name: "Mia Chen",
    role: "Frontend engineer",
    avatar: 9,
    quote:
      "Dark mode, right to left and keyboard support all work out of the box. I used to spend a full sprint on those details for every new product.",
  },
  {
    name: "Ethan Brooks",
    role: "CTO at Fieldnote",
    avatar: 13,
    quote:
      "The blocks are a great starting point and the code is easy to read, so changing them never feels risky.",
  },
  {
    name: "Zoe Walker",
    role: "Indie maker",
    avatar: 23,
    quote: "Launched my landing page in an afternoon.",
  },
  {
    name: "Lucas Gray",
    role: "Product manager at Atlas",
    avatar: 53,
    quote:
      "Our team now prototypes with real components instead of static mockups. Feedback rounds got shorter and the final build looks exactly like the prototype.",
  },
  {
    name: "Nora Kim",
    role: "Agency owner",
    avatar: 44,
    quote:
      "Every client project starts here now. The theme tokens make rebranding a five minute job.",
  },
  {
    name: "Owen Reed",
    role: "Staff engineer",
    avatar: 59,
    quote:
      "Accessible by default, which is rare. Screen reader testing found almost nothing to fix.",
  },
];

export default function MasonryTestimonials() {
  return (
    <section className="flex w-full max-w-4xl flex-col gap-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <h2 className="text-2xl font-semibold tracking-tight">
          Loved by product teams
        </h2>
        <p className="text-muted-foreground text-sm">
          Thousands of teams build faster with our components.
        </p>
      </div>
      <Masonry
        aria-label="Testimonials"
        columns={{ 0: 1, 520: 2, 800: 3 }}
        gap={16}
      >
        {testimonials.map((testimonial) => (
          <Card key={testimonial.name} className="gap-4 py-5 shadow-none">
            <CardContent className="px-5">
              <blockquote className="text-sm leading-relaxed">
                {testimonial.quote}
              </blockquote>
            </CardContent>
            <CardFooter className="gap-3 px-5">
              <Avatar className="size-9">
                <AvatarImage
                  src={`https://i.pravatar.cc/96?img=${testimonial.avatar}`}
                  alt={testimonial.name}
                />
                <AvatarFallback>{testimonial.name.slice(0, 2)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="text-sm font-medium">{testimonial.name}</span>
                <span className="text-muted-foreground text-xs">
                  {testimonial.role}
                </span>
              </div>
            </CardFooter>
          </Card>
        ))}
      </Masonry>
    </section>
  );
}
