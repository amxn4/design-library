"use client";

import { useState } from "react";
import { Tabs, TabsList, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

const INITIAL = `## What's new in v2.4

This release ships the **new dashboard** layout and several performance improvements.

### Changes
- Redesigned sidebar navigation
- Improved data table with column sorting
- Fixed auth token refresh on mobile
`;

export function Pattern() {
  const [content, setContent] = useState(INITIAL);

  return (
    <div className="w-full max-w-sm">
      <Tabs defaultValue="write">
        <TabsList className="mb-2" variant="line">
          <TabsTrigger value="write">Write</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="write">
          <Textarea
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write markdown here…"
            style={{ minHeight: "10rem" }}
            value={content}
          />
        </TabsContent>

        <TabsContent value="preview">
          <div className="min-h-40 rounded-lg border border-input bg-background p-3">
            {content ? (
              <p className="whitespace-pre-wrap text-foreground/80 text-xs leading-relaxed">
                {content}
              </p>
            ) : (
              <p className="text-muted-foreground text-xs">
                Nothing to preview.
              </p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default Pattern;
