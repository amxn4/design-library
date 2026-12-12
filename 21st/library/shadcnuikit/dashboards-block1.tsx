"use client";

import { useState } from "react";
import { PlusIcon, SendIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const users = [
  { name: "Olivia Martin", email: "olivia@northwind.io", avatar: "https://i.pravatar.cc/150?img=5" },
  { name: "Isabella Nguyen", email: "isabella@northwind.io", avatar: "https://i.pravatar.cc/150?img=9" },
  { name: "Emma Wilson", email: "emma@northwind.io", avatar: "https://i.pravatar.cc/150?img=20" },
  { name: "Jackson Lee", email: "jackson@northwind.io", avatar: "https://i.pravatar.cc/150?img=12" },
  { name: "William Kim", email: "william@northwind.io", avatar: "https://i.pravatar.cc/150?img=15" },
];

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { role: "agent", content: "Hi, how can I help you today?" },
    { role: "user", content: "Hey, I am having trouble with my account." },
    { role: "agent", content: "What seems to be the problem?" },
    { role: "user", content: "I cannot log in." },
  ]);

  const selectedUsers = users.filter((user) => selected.includes(user.email));

  return (
    <>
      <Card className="h-full">
        <CardHeader className="flex items-center gap-3">
          <Avatar className="size-8">
            <AvatarImage src="https://i.pravatar.cc/150?img=44" alt="Sofia Davis" />
            <AvatarFallback>SD</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">Sofia Davis</p>
            <p className="text-muted-foreground truncate text-xs">
              sofia@northwind.io
            </p>
          </div>
          <CardAction>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon-sm"
                  onClick={() => setOpen(true)}
                >
                  <PlusIcon />
                  <span className="sr-only">New message</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>New message</TooltipContent>
            </Tooltip>
          </CardAction>
        </CardHeader>
        <CardContent className="flex-1 space-y-2.5 border-t pt-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={cn(
                "w-fit max-w-[80%] rounded-xl px-3 py-2 text-sm",
                message.role === "user"
                  ? "bg-primary text-primary-foreground ml-auto"
                  : "bg-muted",
              )}
            >
              {message.content}
            </div>
          ))}
        </CardContent>
        <CardFooter>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!input.trim()) return;
              setMessages([...messages, { role: "user", content: input.trim() }]);
              setInput("");
            }}
            className="flex w-full items-center gap-2"
          >
            <Input
              placeholder="Type your message..."
              autoComplete="off"
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
            <Button type="submit" size="icon" disabled={!input.trim()}>
              <SendIcon />
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </CardFooter>
      </Card>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New message</DialogTitle>
            <DialogDescription>
              Invite a user to this thread. This will create a new group
              message.
            </DialogDescription>
          </DialogHeader>
          <Command className="rounded-xl border">
            <CommandInput placeholder="Search user..." />
            <CommandList>
              <CommandEmpty>No users found.</CommandEmpty>
              <CommandGroup>
                {users.map((user) => (
                  <CommandItem
                    key={user.email}
                    data-checked={selected.includes(user.email)}
                    onSelect={() =>
                      setSelected((prev) =>
                        prev.includes(user.email)
                          ? prev.filter((email) => email !== user.email)
                          : [...prev, user.email],
                      )
                    }
                  >
                    <Avatar className="size-8">
                      <AvatarImage src={user.avatar} alt={user.name} />
                      <AvatarFallback>{user.name[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{user.name}</p>
                      <p className="text-muted-foreground text-xs">{user.email}</p>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
          <DialogFooter className="items-center sm:justify-between">
            {selectedUsers.length > 0 ? (
              <div className="flex -space-x-2">
                {selectedUsers.map((user) => (
                  <Avatar key={user.email} className="ring-background ring-2">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback>{user.name[0]}</AvatarFallback>
                  </Avatar>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">
                Select users to add to this thread.
              </p>
            )}
            <Button disabled={selected.length < 2} onClick={() => setOpen(false)}>
              Continue
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
