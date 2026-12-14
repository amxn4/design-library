"use client";

import { ChartLineIcon, GlobeIcon, KeyRoundIcon, MoonIcon, SmartphoneIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Sortable, SortableContent, SortableItem } from "@/components/ui/sortable";

const features = [
  { id: "dark-mode", title: "Dark mode", votes: 412, icon: MoonIcon },
  { id: "sso", title: "Single sign-on", votes: 386, icon: KeyRoundIcon },
  { id: "mobile", title: "Mobile app", votes: 301, icon: SmartphoneIcon },
  { id: "analytics", title: "Usage analytics", votes: 254, icon: ChartLineIcon },
  { id: "i18n", title: "Localization", votes: 198, icon: GlobeIcon },
];

const byId = new Map(features.map((feature) => [feature.id, feature]));

export default function SortableFeaturePriorities() {
  return (
    <Sortable
      defaultValue={features.map((feature) => feature.id)}
      getItemLabel={(id) => byId.get(id)?.title}
      className="max-w-sm"
    >
      <p className="mb-3 text-sm font-medium">Roadmap priorities</p>
      <SortableContent aria-label="Roadmap priorities">
        {({ order }) =>
          order.map((id) => {
            const feature = byId.get(id)!;
            const Icon = feature.icon;
            return (
              <SortableItem
                key={id}
                value={id}
                className="bg-card flex items-center gap-3 border px-3 py-2.5"
              >
                {({ index }) => (
                  <>
                    <span className="text-muted-foreground w-4 text-center text-xs font-medium tabular-nums">
                      {index + 1}
                    </span>
                    <span className="bg-muted flex size-8 items-center justify-center rounded-md">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="flex-1 text-sm font-medium">{feature.title}</span>
                    <Badge variant="secondary" className="tabular-nums">
                      {feature.votes} votes
                    </Badge>
                  </>
                )}
              </SortableItem>
            );
          })
        }
      </SortableContent>
    </Sortable>
  );
}
