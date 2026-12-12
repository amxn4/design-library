"use client"

// A document's header that uses all six variants for the job each one is for: the one main action (default),
// the safe secondary ones (outline, secondary), a quiet icon (ghost), the dangerous one (destructive) and a
// plain link to history (link).
import * as React from "react"
import { Eye, MoreHorizontal, Share2, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export default function ButtonVariantsExample() {
  const [published, setPublished] = React.useState(false)
  return (
    <Card className="w-full max-w-2xl">
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-heading text-lg font-medium">Q3 pricing update</p>
          <Badge variant={published ? "default" : "secondary"}>{published ? "Published" : "Draft"}</Badge>
          <Button variant="link" className="ml-auto h-auto px-0">
            Version history
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">Last edited by Maya Chen, 4 minutes ago. Two comments are still open.</p>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => setPublished((p) => !p)}>{published ? "Unpublish" : "Publish"}</Button>
          <Button variant="outline">
            <Eye data-icon="inline-start" />
            Preview
          </Button>
          <Button variant="secondary">
            <Share2 data-icon="inline-start" />
            Share
          </Button>
          <Button variant="ghost" size="icon" aria-label="More actions">
            <MoreHorizontal />
          </Button>
          <Button variant="destructive" className="sm:ml-auto">
            <Trash2 data-icon="inline-start" />
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
