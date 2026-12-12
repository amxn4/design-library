"use client";

import * as React from "react";
import { FileImageIcon, FileTextIcon, FileVideoIcon, type LucideIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Sortable, SortableContent, SortableItem, SortableItemHandle } from "@/components/ui/sortable";

type Upload = { id: string; name: string; size: string; progress: number; icon: LucideIcon };

const initialUploads: Upload[] = [
  { id: "u1", name: "brand-guidelines.pdf", size: "4.2 MB", progress: 100, icon: FileTextIcon },
  { id: "u2", name: "hero-banner.png", size: "1.8 MB", progress: 72, icon: FileImageIcon },
  { id: "u3", name: "product-tour.mp4", size: "38.5 MB", progress: 35, icon: FileVideoIcon },
  { id: "u4", name: "pricing-sheet.pdf", size: "640 KB", progress: 0, icon: FileTextIcon },
];

export default function SortableUploadQueue() {
  const [uploads, setUploads] = React.useState(initialUploads);
  const byId = new Map(uploads.map((upload) => [upload.id, upload]));

  return (
    <div className="w-full max-w-md">
      <div className="mb-3 flex items-baseline justify-between">
        <p className="text-sm font-medium">Upload queue</p>
        <p className="text-muted-foreground text-xs">Files upload from top to bottom</p>
      </div>
      <Sortable
        handle
        value={uploads.map((upload) => upload.id)}
        onValueChange={(order) => setUploads(order.map((id) => byId.get(id)!))}
        getItemLabel={(id) => byId.get(id)?.name}
      >
        <SortableContent aria-label="Upload queue">
          {({ order }) =>
            order.map((id) => {
              const upload = byId.get(id);
              if (!upload) return null;
              const Icon = upload.icon;
              const status =
                upload.progress === 100 ? "Done" : upload.progress === 0 ? "Waiting" : `${upload.progress}%`;
              return (
                <SortableItem key={id} value={id} className="bg-card flex items-center gap-2 border p-2">
                  <SortableItemHandle />
                  <span className="bg-muted flex size-9 shrink-0 items-center justify-center rounded-md">
                    <Icon className="text-muted-foreground size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-medium">{upload.name}</span>
                      <span className="text-muted-foreground shrink-0 tabular-nums">
                        {upload.size} · {status}
                      </span>
                    </div>
                    <Progress value={upload.progress} aria-label={`${upload.name} progress`} className="h-1" />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove ${upload.name}`}
                    onClick={() => setUploads((current) => current.filter((item) => item.id !== id))}
                    className="text-muted-foreground"
                  >
                    <XIcon aria-hidden="true" />
                  </Button>
                </SortableItem>
              );
            })
          }
        </SortableContent>
      </Sortable>
      {uploads.length === 0 && (
        <p className="text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm">
          The queue is empty.
        </p>
      )}
    </div>
  );
}
