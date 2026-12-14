"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";

const people = [
  {
    name: "Maya Lindqvist",
    role: "Product Designer at Northwind",
    avatar: "https://i.pravatar.cc/150?img=47",
  },
  {
    name: "Daniel Okafor",
    role: "Staff Engineer at Brightpath",
    avatar: "https://i.pravatar.cc/150?img=12",
  },
  {
    name: "Priya Raman",
    role: "Growth Lead at Fieldnote",
    avatar: "https://i.pravatar.cc/150?img=44",
  },
  {
    name: "Lucas Moreau",
    role: "Founder at Tidewater Labs",
    avatar: "https://i.pravatar.cc/150?img=59",
  },
];

export default function FollowList() {
  const [following, setFollowing] = useState<string[]>(["Priya Raman"]);

  const toggle = (name: string) =>
    setFollowing((current) =>
      current.includes(name)
        ? current.filter((n) => n !== name)
        : [...current, name],
    );

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>Who to follow</CardTitle>
        <CardDescription className="text-xs">
          People working on things you care about.
        </CardDescription>
        <CardAction>
          <Button variant="link" size="sm" className="px-0">
            See all
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ItemGroup className="gap-0 has-data-[size=sm]:gap-0">
          {people.map((person) => {
            const isFollowing = following.includes(person.name);
            return (
              <Item
                key={person.name}
                size="sm"
                variant="outline"
                className="rounded-none border-x-0 border-t-0 px-0 last:border-b-0"
              >
                <ItemMedia>
                  <Avatar>
                    <AvatarImage src={person.avatar} alt={person.name} />
                    <AvatarFallback>
                      {person.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                </ItemMedia>
                <ItemContent className="min-w-0">
                  <ItemTitle>{person.name}</ItemTitle>
                  <ItemDescription className="truncate text-xs">
                    {person.role}
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Button
                    size="sm"
                    variant={isFollowing ? "secondary" : "outline"}
                    aria-pressed={isFollowing}
                    onClick={() => toggle(person.name)}
                  >
                    {isFollowing ? (
                      <Check data-icon="inline-start" />
                    ) : (
                      <Plus data-icon="inline-start" />
                    )}
                    {isFollowing ? "Following" : "Follow"}
                  </Button>
                </ItemActions>
              </Item>
            );
          })}
        </ItemGroup>
      </CardContent>
    </Card>
  );
}
