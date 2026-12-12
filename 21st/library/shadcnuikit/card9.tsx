import { CalendarDays, MapPin, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function CardWorkshop() {
  return (
    <Card className="w-full max-w-sm">
      <img
        src="https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800&h=450&fit=crop&q=80"
        alt="Handmade speckled ceramic vases"
        width={800}
        height={450}
        className="aspect-video w-full object-cover"
      />
      <CardHeader>
        <CardTitle>Handbuilt Ceramics for Beginners</CardTitle>
        <CardDescription>
          Shape, glaze and fire your own speckled vases and cups in a relaxed
          small group session.
        </CardDescription>
        <CardAction>
          <Badge variant="secondary">4 spots left</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 text-muted-foreground">
        <div className="flex items-center gap-2">
          <CalendarDays className="size-4" />
          Sat, Mar 14 · 10:00 AM to 1:00 PM
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="size-4" />
          Kiln &amp; Co. Studio, Portland
        </div>
      </CardContent>
      <CardFooter className="justify-between gap-3">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Users className="size-4" />8 attending
        </div>
        <div className="flex items-baseline gap-3">
          <span className="font-medium">$65</span>
          <Button size="sm">Reserve spot</Button>
        </div>
      </CardFooter>
    </Card>
  );
}
