"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import {
  Mention,
  MentionContent,
  MentionEmpty,
  MentionInput,
  MentionItem,
  MentionList,
  MentionStatus,
  type MentionTrigger,
} from "@/components/ui/mention";
import { Spinner } from "@/components/ui/spinner";

type User = {
  value: string;
  label: string;
  username: string;
  avatar: string;
};

const directory: User[] = [
  "Olivia Martin", "James Carter", "Sofia Davis", "Liam Johnson", "Emma Wilson",
  "Noah Brown", "Ava Thompson", "Lucas Garcia", "Mia Robinson", "Ethan Clark",
  "Isabella Lewis", "Mason Walker", "Harper Young", "Logan Allen", "Amelia King",
].map((name, index) => ({
  value: name.toLowerCase().replace(" ", "-"),
  label: name,
  username: `@${name.split(" ")[0].toLowerCase()}${index + 1}`,
  avatar: `https://i.pravatar.cc/80?img=${index + 20}`,
}));

function searchUsers(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<User[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      const needle = query.toLowerCase();
      resolve(
        directory
          .filter((user) => user.label.toLowerCase().includes(needle))
          .slice(0, 6),
      );
    }, 700);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

const triggers: MentionTrigger[] = [
  { char: "@", items: searchUsers, spaces: 1 },
];

export default function MentionAsync() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="mention-async">Comment</Label>
      <Mention triggers={triggers}>
        <MentionInput
          id="mention-async"
          placeholder="Type @ to search 15 teammates"
        />
        <MentionContent>
          <MentionStatus className="text-muted-foreground not-sr-only flex items-center gap-2 px-2 py-1.5 text-xs empty:hidden">
            {(state) =>
              state.loading ? (
                <>
                  <Spinner className="size-3" />
                  Searching teammates
                </>
              ) : state.count ? (
                `${state.count} ${state.count === 1 ? "result" : "results"}`
              ) : null
            }
          </MentionStatus>
          <MentionEmpty>
            {(state) =>
              state.loading ? null : `No teammates match "${state.query}".`
            }
          </MentionEmpty>
          <MentionList>
            {(state) =>
              (state.items as User[]).map((user) => (
                <MentionItem key={user.value} value={user.value} label={user.label}>
                  <Avatar className="size-6">
                    <AvatarImage src={user.avatar} alt="" />
                    <AvatarFallback>{user.label[0]}</AvatarFallback>
                  </Avatar>
                  <span className="truncate">{user.label}</span>
                  <span className="text-muted-foreground ms-auto text-xs">
                    {user.username}
                  </span>
                </MentionItem>
              ))
            }
          </MentionList>
        </MentionContent>
      </Mention>
    </div>
  );
}
