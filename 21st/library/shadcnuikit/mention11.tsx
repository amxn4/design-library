import { Label } from "@/components/ui/label";
import {
  Mention,
  MentionInput,
  type MentionTrigger,
} from "@/components/ui/mention";

const triggers: MentionTrigger[] = [
  { char: "@", items: [{ value: "olivia", label: "Olivia Martin" }] },
];

export default function MentionDisabled() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="mention-disabled">Locked thread</Label>
      <Mention triggers={triggers}>
        <MentionInput
          id="mention-disabled"
          disabled
          defaultValue="This thread was archived by @Olivia Martin."
        />
      </Mention>
    </div>
  );
}
