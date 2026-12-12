"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Clipboard, ClipboardIndicator, ClipboardTrigger } from "@/components/ui/clipboard";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const members = [
  { id: "m1", name: "Ava Morgan", initials: "AM", email: "ava@northwind.dev", role: "Owner" },
  { id: "m2", name: "Jonah Lee", initials: "JL", email: "jonah@northwind.dev", role: "Admin" },
  { id: "m3", name: "Rina Kato", initials: "RK", email: "rina@northwind.dev", role: "Editor" },
  { id: "m4", name: "Leo Duarte", initials: "LD", email: "leo@northwind.dev", role: "Viewer" },
];

export default function ClipboardTableEmails() {
  return (
    <div className="w-full max-w-xl overflow-hidden rounded-xl border">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <div>
          <p className="text-sm font-medium">Team members</p>
          <p className="text-muted-foreground text-xs">{members.length} people in this workspace</p>
        </div>
        <Clipboard
          defaultValue={members.map((member) => member.email).join(", ")}
          aria-label="All member emails"
          className="w-auto"
        >
          <ClipboardTrigger size="sm">
            {({ copied }) => (
              <>
                <ClipboardIndicator />
                {copied ? "Copied" : "Copy all emails"}
              </>
            )}
          </ClipboardTrigger>
        </Clipboard>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead className="pr-4 text-right">Role</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((member) => (
            <TableRow key={member.id}>
              <TableCell className="pl-4">
                <div className="flex items-center gap-2">
                  <Avatar className="size-6">
                    <AvatarFallback className="text-[0.6rem]">{member.initials}</AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{member.name}</span>
                </div>
              </TableCell>
              <TableCell>
                <Clipboard defaultValue={member.email} aria-label={`${member.name} email`} className="group/cell flex-row items-center gap-1">
                  <span className="text-muted-foreground">{member.email}</span>
                  <ClipboardTrigger
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Copy ${member.name} email`}
                    className="opacity-0 group-hover/cell:opacity-100 focus-visible:opacity-100 data-copied:opacity-100"
                  >
                    <ClipboardIndicator />
                  </ClipboardTrigger>
                </Clipboard>
              </TableCell>
              <TableCell className="pr-4 text-right">
                <Badge variant="secondary">{member.role}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
