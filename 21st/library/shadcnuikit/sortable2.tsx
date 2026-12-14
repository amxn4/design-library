"use client";

import * as React from "react";
import { BellIcon, MailIcon, MessageSquareIcon, SmartphoneIcon, WebhookIcon } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sortable, SortableContent, SortableItem, SortableItemHandle } from "@/components/ui/sortable";
import { Switch } from "@/components/ui/switch";

const channels = [
  { id: "email", title: "Email", description: "Daily digest and alerts", icon: MailIcon },
  { id: "push", title: "Push", description: "Mobile and desktop", icon: SmartphoneIcon },
  { id: "in-app", title: "In-app", description: "Bell menu in the header", icon: BellIcon },
  { id: "slack", title: "Slack", description: "#product-updates", icon: MessageSquareIcon },
  { id: "webhook", title: "Webhook", description: "POST to your endpoint", icon: WebhookIcon },
];

const byId = new Map(channels.map((channel) => [channel.id, channel]));

export default function SortableNotificationChannels() {
  const [order, setOrder] = React.useState(channels.map((channel) => channel.id));
  const [enabled, setEnabled] = React.useState<Record<string, boolean>>({
    email: true,
    push: true,
    "in-app": true,
    slack: false,
    webhook: false,
  });

  return (
    <Card className="w-full max-w-md gap-4">
      <CardHeader>
        <CardTitle>Notification channels</CardTitle>
        <CardDescription>We try channels from top to bottom until one is delivered.</CardDescription>
      </CardHeader>
      <CardContent>
        <Sortable
          handle
          value={order}
          onValueChange={setOrder}
          getItemLabel={(id) => byId.get(id)?.title}
        >
          <SortableContent aria-label="Notification channels" className="gap-0 divide-y rounded-lg border">
            {({ order }) =>
              order.map((id) => {
                const channel = byId.get(id)!;
                const Icon = channel.icon;
                return (
                  <SortableItem
                    key={id}
                    value={id}
                    className="bg-card flex items-center gap-3 rounded-none px-2 py-2.5 first:rounded-t-lg last:rounded-b-lg"
                  >
                    <SortableItemHandle />
                    <Icon className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{channel.title}</p>
                      <p className="text-muted-foreground truncate text-xs">{channel.description}</p>
                    </div>
                    <Switch
                      aria-label={`Send ${channel.title} notifications`}
                      checked={enabled[id]}
                      onCheckedChange={(checked) =>
                        setEnabled((current) => ({ ...current, [id]: checked }))
                      }
                    />
                  </SortableItem>
                );
              })
            }
          </SortableContent>
        </Sortable>
      </CardContent>
    </Card>
  );
}
