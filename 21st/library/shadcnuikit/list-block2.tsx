import {
  Bell,
  ChevronRight,
  CreditCard,
  KeyRound,
  LogOut,
  Palette,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";

const sections = [
  {
    label: "Account",
    links: [
      {
        title: "Profile",
        description: "Name, photo and public bio",
        icon: UserRound,
      },
      {
        title: "Security",
        description: "Password and two step login",
        icon: ShieldCheck,
        badge: "Review",
      },
      { title: "API keys", description: "3 active keys", icon: KeyRound },
    ],
  },
  {
    label: "Preferences",
    links: [
      {
        title: "Notifications",
        description: "Email, push and digest",
        icon: Bell,
      },
      {
        title: "Appearance",
        description: "Theme, density and font size",
        icon: Palette,
      },
      {
        title: "Billing",
        description: "Team plan, renews on Jan 4",
        icon: CreditCard,
      },
    ],
  },
];

export default function SettingsNavList() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5">
      {sections.map((section) => (
        <section key={section.label} className="flex flex-col gap-2">
          <h3 className="text-muted-foreground px-1 text-xs font-medium">
            {section.label}
          </h3>
          <Card className="gap-0 py-0">
            <ItemGroup className="gap-0 has-data-[size=sm]:gap-0">
              {section.links.map((link) => (
                <Item
                  key={link.title}
                  size="sm"
                  variant="outline"
                  className="rounded-none border-x-0 border-t-0 px-4 last:border-b-0"
                  asChild
                >
                  <a href="#">
                    <ItemMedia className="bg-muted text-muted-foreground size-8 rounded-md border">
                      <link.icon className="size-4" />
                    </ItemMedia>
                    <ItemContent className="gap-0.5">
                      <ItemTitle>
                        {link.title}
                        {link.badge && (
                          <Badge variant="outline">
                            <span className="bg-warning size-1.5 rounded-full" />
                            {link.badge}
                          </Badge>
                        )}
                      </ItemTitle>
                      <ItemDescription className="text-xs">
                        {link.description}
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <ChevronRight className="text-muted-foreground size-4" />
                    </ItemActions>
                  </a>
                </Item>
              ))}
            </ItemGroup>
          </Card>
        </section>
      ))}
      <Card className="py-0">
        <Item size="sm" className="text-destructive px-4" asChild>
          <a href="#">
            <ItemMedia className="size-8 rounded-md border">
              <LogOut className="size-4" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Sign out</ItemTitle>
            </ItemContent>
          </a>
        </Item>
      </Card>
    </div>
  );
}
