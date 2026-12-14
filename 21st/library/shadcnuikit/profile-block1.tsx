"use client";

import * as React from "react";
import { Check, Globe, Mail, MapPin, MessageCircle, Phone, UserPlus } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

const stats = [
  { label: "Posts", value: "126" },
  { label: "Projects", value: "18" },
  { label: "Followers", value: "2.8K" },
];

const contacts = [
  { icon: Mail, label: "daniel@northwind.studio", href: "mailto:daniel@northwind.studio" },
  { icon: Phone, label: "+1 (415) 555 0142", href: "tel:+14155550142" },
  { icon: MapPin, label: "Lisbon, Portugal" },
  { icon: Globe, label: "northwind.studio", href: "https://example.com" },
];

export default function ProfileSummaryCard() {
  const [following, setFollowing] = React.useState(false);

  return (
    <Card className="mx-auto w-full max-w-sm">
      <CardHeader className="justify-items-center gap-0 text-center">
        <Avatar className="mb-3 size-16">
          <AvatarImage src="https://i.pravatar.cc/150?img=12" alt="Daniel Okafor" />
          <AvatarFallback>DO</AvatarFallback>
        </Avatar>
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold">Daniel Okafor</h2>
          <Badge variant="outline">Pro</Badge>
        </div>
        <p className="text-muted-foreground text-xs">Product Designer at Northwind</p>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <dl className="grid grid-cols-3 divide-x rounded-lg border py-3 text-center">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse gap-0.5">
              <dt className="text-muted-foreground text-xs">{stat.label}</dt>
              <dd className="font-semibold tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
        <ul className="flex flex-col gap-2.5">
          {contacts.map((contact) => (
            <li key={contact.label} className="flex items-center gap-3">
              <contact.icon className="text-muted-foreground size-4 shrink-0" />
              {contact.href ? (
                <a href={contact.href} className="truncate hover:underline">
                  {contact.label}
                </a>
              ) : (
                <span className="truncate">{contact.label}</span>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="grid grid-cols-2 gap-2">
        <Button variant="outline" size="sm">
          <MessageCircle />
          Message
        </Button>
        <Button
          size="sm"
          variant={following ? "outline" : "default"}
          aria-pressed={following}
          onClick={() => setFollowing(!following)}
        >
          {following ? <Check /> : <UserPlus />}
          {following ? "Following" : "Follow"}
        </Button>
      </CardFooter>
    </Card>
  );
}
