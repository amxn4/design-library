import { CreditCard } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function CardBorderedSections() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="border-b">
        <CardTitle>Billing overview</CardTitle>
        <CardDescription>Your Lumen workspace subscription.</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="divide-y">
          <div className="flex items-center justify-between gap-4 pb-3">
            <dt className="text-muted-foreground">Plan</dt>
            <dd className="flex items-center gap-2 font-medium">
              Team
              <Badge variant="secondary">Annual</Badge>
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-muted-foreground">Seats</dt>
            <dd className="font-medium tabular-nums">12 of 15 used</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-muted-foreground">Next invoice</dt>
            <dd className="font-medium tabular-nums">$540.00 on Apr 2</dd>
          </div>
          <div className="flex items-center justify-between gap-4 pt-3">
            <dt className="text-muted-foreground">Payment method</dt>
            <dd className="flex items-center gap-1.5 font-medium">
              <CreditCard className="text-muted-foreground size-4" />
              Visa ending 4242
            </dd>
          </div>
        </dl>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="outline">Invoices</Button>
        <Button>Manage plan</Button>
      </CardFooter>
    </Card>
  );
}
