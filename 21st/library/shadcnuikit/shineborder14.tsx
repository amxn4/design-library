import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ShineBorder } from "@/components/ui/shine-border";

export default function ShineBorderStoryRing() {
  return (
    <button type="button" className="flex flex-col items-center gap-2 text-sm">
      {/* Görülmemiş hikaye: avatarın etrafında dönen renkli halka. */}
      <span className="relative rounded-full p-1">
        <ShineBorder
          variant="aurora"
          borderWidth={2.5}
          duration={5}
          color={[
            "var(--color-amber-400)",
            "var(--color-rose-500)",
            "var(--color-fuchsia-500)",
          ]}
        />
        <Avatar className="size-20">
          <AvatarImage src="https://i.pravatar.cc/150?img=47" alt="Olivia" />
          <AvatarFallback>O</AvatarFallback>
        </Avatar>
      </span>
      Olivia
    </button>
  );
}
