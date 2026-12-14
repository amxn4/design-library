import { Download } from "lucide-react";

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

const orders = [
  { id: "#4821", customer: "Harbor Coffee Co.", total: "$184.00", status: "Paid" },
  { id: "#4820", customer: "Juniper Studio", total: "$92.50", status: "Pending" },
  { id: "#4819", customer: "Atlas Outfitters", total: "$1,240.00", status: "Paid" },
  { id: "#4818", customer: "Pine & Pixel", total: "$58.00", status: "Refunded" },
];

export default function CardSmall() {
  return (
    <Card size="sm" className="w-full max-w-xs">
      <CardHeader>
        <CardTitle>Recent orders</CardTitle>
        <CardDescription className="text-xs">4 orders in the last 24 hours</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-2.5">
          {orders.map((order) => (
            <li key={order.id} className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground w-10 shrink-0 tabular-nums">{order.id}</span>
              <span className="min-w-0 flex-1 truncate font-medium">{order.customer}</span>
              <Badge variant={order.status === "Refunded" ? "outline" : "secondary"}>
                {order.status}
              </Badge>
              <span className="w-16 shrink-0 text-end tabular-nums">{order.total}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <Button variant="ghost" size="xs">
          <Download data-icon="inline-start" />
          Export
        </Button>
        <Button variant="outline" size="xs">
          View all
        </Button>
      </CardFooter>
    </Card>
  );
}
