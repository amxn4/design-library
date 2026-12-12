"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Rating } from "@/components/ui/rating";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const initialVendors = [
  { id: "northwind", name: "Northwind Supply", category: "Packaging", score: 4.5 },
  { id: "acme", name: "Acme Logistics", category: "Shipping", score: 3 },
  { id: "globex", name: "Globex Components", category: "Electronics", score: 4 },
  { id: "initech", name: "Initech Print", category: "Marketing", score: 2 },
];

function status(score: number | null) {
  if (score === null) return { label: "Unrated", variant: "outline" as const };
  if (score >= 4) return { label: "Preferred", variant: "default" as const };
  if (score >= 3) return { label: "Approved", variant: "secondary" as const };
  return { label: "Under review", variant: "destructive" as const };
}

export default function RatingTable() {
  const [scores, setScores] = React.useState<Record<string, number | null>>(
    Object.fromEntries(initialVendors.map((vendor) => [vendor.id, vendor.score])),
  );

  return (
    <div className="w-full max-w-2xl rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Vendor</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Score</TableHead>
            <TableHead className="text-end">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {initialVendors.map((vendor) => {
            const { label, variant } = status(scores[vendor.id]);
            return (
              <TableRow key={vendor.id}>
                <TableCell className="font-medium">{vendor.name}</TableCell>
                <TableCell className="text-muted-foreground">
                  {vendor.category}
                </TableCell>
                <TableCell>
                  <Rating
                    aria-label={`${vendor.name} score`}
                    size="sm"
                    value={scores[vendor.id]}
                    onValueChange={(value) =>
                      setScores((current) => ({ ...current, [vendor.id]: value }))
                    }
                    deselectable
                  />
                </TableCell>
                <TableCell className="text-end">
                  <Badge variant={variant}>{label}</Badge>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
