// Order statuses in a table. Each status is a word in a Badge with an icon, so it reads the same without
// color: Paid and Shipped are outline badges, Pending is secondary, Refunded is a ghost badge and Failed
// is destructive, the one state that needs action.
import { CircleAlert, CircleCheck, Clock, Truck, Undo2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type Status = "Paid" | "Pending" | "Shipped" | "Refunded" | "Failed"

const ORDERS: { id: string; customer: string; total: string; status: Status }[] = [
  { id: "#3210", customer: "Olivia Martin", total: "$129.00", status: "Shipped" },
  { id: "#3209", customer: "Jackson Lee", total: "$39.00", status: "Paid" },
  { id: "#3208", customer: "Isabella Nguyen", total: "$299.00", status: "Pending" },
  { id: "#3207", customer: "William Kim", total: "$99.00", status: "Refunded" },
  { id: "#3206", customer: "Sofia Davis", total: "$54.00", status: "Failed" },
]

const LOOK = {
  Paid: { variant: "outline", Icon: CircleCheck },
  Shipped: { variant: "outline", Icon: Truck },
  Pending: { variant: "secondary", Icon: Clock },
  Refunded: { variant: "ghost", Icon: Undo2 },
  Failed: { variant: "destructive", Icon: CircleAlert },
} as const

export default function BadgeStatusExample() {
  return (
    <div className="w-full max-w-xl rounded-lg border">
      <Table>
        <TableCaption className="mb-3">Orders from the last 24 hours</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-3">Order</TableHead>
            <TableHead className="max-sm:hidden">Customer</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead className="pr-3">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ORDERS.map((o) => {
            const { variant, Icon } = LOOK[o.status]
            return (
              <TableRow key={o.id}>
                <TableCell className="pl-3 font-medium">{o.id}</TableCell>
                <TableCell className="max-sm:hidden">{o.customer}</TableCell>
                <TableCell className="text-right tabular-nums">{o.total}</TableCell>
                <TableCell className="pr-3">
                  <Badge variant={variant}>
                    <Icon data-icon="inline-start" />
                    {o.status}
                  </Badge>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
