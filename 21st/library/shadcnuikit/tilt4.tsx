import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tilt } from "@/components/ui/tilt";

const stats = [
  { label: "Posts", value: "128" },
  { label: "Followers", value: "12.4k" },
  { label: "Following", value: "312" },
];

export default function TiltProfileCard() {
  return (
    <Tilt
      maxTilt={8}
      className="bg-card text-card-foreground w-72 rounded-2xl border p-6 text-center shadow-sm"
    >
      <Avatar className="mx-auto size-20">
        <AvatarImage
          src="https://i.pravatar.cc/150?img=47"
          alt="Olivia Martin"
        />
        <AvatarFallback>OM</AvatarFallback>
      </Avatar>
      <p className="mt-3 font-semibold">Olivia Martin</p>
      <p className="text-muted-foreground text-sm">Product designer at Acme</p>
      <div className="my-5 grid grid-cols-3 gap-2">
        {stats.map((stat) => (
          <div key={stat.label}>
            <p className="font-semibold tabular-nums">{stat.value}</p>
            <p className="text-muted-foreground text-xs">{stat.label}</p>
          </div>
        ))}
      </div>
      <Button className="w-full">Follow</Button>
    </Tilt>
  );
}
