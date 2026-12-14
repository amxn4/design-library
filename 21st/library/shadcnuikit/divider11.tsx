import { Badge } from "@/components/ui/badge";
import { Divider } from "@/components/ui/divider";

export default function DividerChatDate() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="bg-muted self-start rounded-2xl rounded-bl-sm px-3 py-2 text-sm">
        See you tomorrow!
      </div>
      <Divider className="my-1">
        <Badge variant="secondary">Today</Badge>
      </Divider>
      <div className="bg-muted self-start rounded-2xl rounded-bl-sm px-3 py-2 text-sm">
        Can you send the updated mockups?
      </div>
      <div className="bg-primary text-primary-foreground self-end rounded-2xl rounded-br-sm px-3 py-2 text-sm">
        Sure, uploading them now.
      </div>
    </div>
  );
}
