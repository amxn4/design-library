"use client";

import * as React from "react";
import {
  LayoutTemplateIcon,
  MessageSquareQuoteIcon,
  type LucideIcon,
  MailIcon,
  SparklesIcon,
  TagIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Sortable, SortableContent, SortableItem, SortableItemHandle } from "@/components/ui/sortable";

const sections: Record<string, { title: string; description: string; icon: LucideIcon }> = {
  hero: { title: "Hero", description: "Headline, subtitle and call to action", icon: LayoutTemplateIcon },
  features: { title: "Features", description: "Three column feature grid", icon: SparklesIcon },
  testimonials: { title: "Testimonials", description: "Customer quotes carousel", icon: MessageSquareQuoteIcon },
  pricing: { title: "Pricing", description: "Monthly and yearly plans", icon: TagIcon },
  newsletter: { title: "Newsletter", description: "Email sign up form", icon: MailIcon },
};

export default function SortableSaveWithUndo() {
  const [order, setOrder] = React.useState(Object.keys(sections));

  return (
    <Sortable
      handle
      value={order}
      onValueChange={(next) => {
        const previous = order;
        setOrder(next);
        toast.success("Page layout saved", {
          description: `${sections[next[0]].title} is now the first section.`,
          action: { label: "Undo", onClick: () => setOrder(previous) },
        });
      }}
      getItemLabel={(id) => sections[id]?.title}
      className="max-w-md"
    >
      <p className="mb-3 text-sm font-medium">Homepage sections</p>
      <SortableContent aria-label="Homepage sections" className="gap-1.5">
        {({ order }) =>
          order.map((id) => {
            const section = sections[id];
            const Icon = section.icon;
            return (
              <SortableItem key={id} value={id} className="bg-card flex items-center gap-3 border p-2 pe-4">
                <SortableItemHandle />
                <span className="bg-muted flex size-9 shrink-0 items-center justify-center rounded-md">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium">{section.title}</p>
                  <p className="text-muted-foreground truncate text-xs">{section.description}</p>
                </div>
              </SortableItem>
            );
          })
        }
      </SortableContent>
    </Sortable>
  );
}
