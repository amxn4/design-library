"use client";

import * as React from "react";
import { MailIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Member = {
  name: string;
  email: string;
  role: string;
  avatar?: string;
};

const roles = ["Owner", "Admin", "Editor", "Viewer"];

const initialMembers: Member[] = [
  {
    name: "Nadia Okafor",
    email: "nadia@brightloop.io",
    role: "Owner",
    avatar: "https://i.pravatar.cc/150?img=47",
  },
  {
    name: "Leo Marchetti",
    email: "leo@brightloop.io",
    role: "Admin",
    avatar: "https://i.pravatar.cc/150?img=12",
  },
  {
    name: "Hana Sato",
    email: "hana@brightloop.io",
    role: "Editor",
    avatar: "https://i.pravatar.cc/150?img=32",
  },
];

const seatLimit = 10;

export default function CardTeamMembers() {
  const [members, setMembers] = React.useState(initialMembers);
  const [email, setEmail] = React.useState("");

  function invite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMembers((current) => [
      ...current,
      { name: email.split("@")[0], email, role: "Viewer" },
    ]);
    setEmail("");
  }

  function changeRole(target: string, role: string) {
    setMembers((current) =>
      current.map((member) =>
        member.email === target ? { ...member, role } : member,
      ),
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Team members</CardTitle>
        <CardDescription>Manage who can access this workspace.</CardDescription>
        <CardAction>
          <Badge variant="secondary">
            {members.length} of {seatLimit} seats
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ItemGroup className="-mx-3 gap-1">
          {members.map((member) => (
            <Item key={member.email} size="sm" className="py-2">
              <ItemMedia>
                <Avatar>
                  <AvatarImage src={member.avatar} alt={member.name} />
                  <AvatarFallback className="uppercase">
                    {member.name.slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
              </ItemMedia>
              <ItemContent className="min-w-0 gap-0">
                <ItemTitle className="truncate capitalize">
                  {member.name}
                </ItemTitle>
                <ItemDescription className="truncate">
                  {member.email}
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <Select
                  value={member.role}
                  onValueChange={(role) => changeRole(member.email, role)}
                  disabled={member.role === "Owner"}
                >
                  <SelectTrigger
                    size="sm"
                    className="w-24"
                    aria-label={`Role for ${member.name}`}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end">
                    {roles.map((role) => (
                      <SelectItem key={role} value={role}>
                        {role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      </CardContent>
      <CardFooter>
        <form onSubmit={invite} className="flex w-full gap-2">
          <InputGroup className="bg-background">
            <InputGroupAddon>
              <MailIcon />
            </InputGroupAddon>
            <InputGroupInput
              type="email"
              placeholder="teammate@brightloop.io"
              aria-label="Email address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </InputGroup>
          <Button type="submit" disabled={members.length >= seatLimit}>
            Invite
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}
