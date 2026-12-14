import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function CardWithImage() {
  return (
    <Card className="w-full max-w-sm">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&h=450&fit=crop&q=80"
        alt="Misty green hills at sunrise"
        width={800}
        height={450}
        className="aspect-video w-full object-cover"
      />
      <CardHeader>
        <CardTitle>Highland trail</CardTitle>
        <CardDescription>
          A gentle 12 km loop with views over the valley.
        </CardDescription>
      </CardHeader>
    </Card>
  );
}
