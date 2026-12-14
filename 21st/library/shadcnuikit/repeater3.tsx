"use client";

import * as React from "react";
import { MailIcon, UserPlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  Repeater,
  RepeaterAdd,
  RepeaterItem,
  RepeaterItemRemove,
  RepeaterList,
  useRepeaterRows,
} from "@/components/ui/repeater";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Invite = { id: string; email: string; role: string };

const max = 5;

const createInvite = (id: string): Invite => ({ id, email: "", role: "member" });

export default function RepeaterTeamInvite() {
  const { rows, value, onValueChange, updateRow } = useRepeaterRows<Invite>(
    [createInvite("i1")],
    createInvite,
  );
  const [sent, setSent] = React.useState<number | null>(null);
  const byId = new Map(rows.map((row) => [row.id, row]));

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Invite your team</CardTitle>
        <CardDescription>Add up to {max} people at once.</CardDescription>
      </CardHeader>
      <form
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          setSent(rows.filter((row) => row.email).length);
        }}
      >
        <CardContent>
          <Repeater
            aria-label="Invites"
            itemLabel="Invite"
            min={1}
            max={max}
            value={value}
            onValueChange={onValueChange}
          >
            <RepeaterList>
              {({ order }) => order.map((id) => {
                const invite = byId.get(id) ?? createInvite(id);
                return (
                  <RepeaterItem key={id} value={id}>
                    {({ index }) => (
                      <>
                        <InputGroup className="flex-1">
                          <InputGroupAddon>
                            <MailIcon aria-hidden="true" />
                          </InputGroupAddon>
                          <InputGroupInput
                            type="email"
                            aria-label={`Email for invite ${index + 1}`}
                            placeholder="name@company.com"
                            value={invite.email}
                            onChange={(event) => updateRow(id, { email: event.target.value })}
                          />
                        </InputGroup>
                        <Select value={invite.role} onValueChange={(role) => updateRow(id, { role })}>
                          <SelectTrigger aria-label={`Role for invite ${index + 1}`} className="w-28">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="member">Member</SelectItem>
                            <SelectItem value="viewer">Viewer</SelectItem>
                          </SelectContent>
                        </Select>
                        <RepeaterItemRemove />
                      </>
                    )}
                  </RepeaterItem>
                );
              })}
            </RepeaterList>
            <RepeaterAdd variant="ghost" className="-ms-2">
              <UserPlusIcon aria-hidden="true" />
              Add another ({value.length}/{max})
            </RepeaterAdd>
          </Repeater>
        </CardContent>
        <CardFooter className="justify-between gap-2 border-t">
          <span className="text-muted-foreground text-sm">
            {sent === null ? null : `${sent} invite${sent === 1 ? "" : "s"} ready to send`}
          </span>
          <Button type="submit">Send invites</Button>
        </CardFooter>
      </form>
    </Card>
  );
}
