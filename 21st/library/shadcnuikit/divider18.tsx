import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Divider } from "@/components/ui/divider";

export default function DividerVerticalAvatar() {
  return (
    <div className="flex w-full max-w-sm items-stretch gap-3 rounded-xl border p-4">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-muted-foreground text-xs">Requested</span>
        <span className="text-sm font-medium">Logo update</span>
        <span className="text-muted-foreground text-xs">Mon, 09:30</span>
      </div>
      <Divider orientation="vertical">
        <Avatar size="sm">
          <AvatarImage src="https://i.pravatar.cc/150?img=12" alt="Liam Chen" />
          <AvatarFallback>LC</AvatarFallback>
        </Avatar>
      </Divider>
      <div className="flex shrink-0 flex-col items-end gap-1 text-end">
        <span className="text-muted-foreground text-xs">Reviewer</span>
        <span className="text-sm font-medium">Liam Chen</span>
        <span className="text-muted-foreground text-xs">Due Thu</span>
      </div>
    </div>
  );
}
