"use client";

import { PlusIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  Repeater,
  RepeaterAdd,
  RepeaterItem,
  RepeaterItemRemove,
  RepeaterList,
  useRepeaterRows,
} from "@/components/ui/repeater";
import { Separator } from "@/components/ui/separator";

type Line = { id: string; description: string; quantity: string; rate: string };

const createLine = (id: string): Line => ({ id, description: "", quantity: "1", rate: "" });

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const amount = (line: Line) => (Number(line.quantity) || 0) * (Number(line.rate) || 0);

export default function RepeaterInvoiceItems() {
  const { rows, value, onValueChange, updateRow } = useRepeaterRows<Line>(
    [
      { id: "l1", description: "Landing page design", quantity: "1", rate: "1200" },
      { id: "l2", description: "Icon set", quantity: "24", rate: "15" },
    ],
    createLine,
  );
  const byId = new Map(rows.map((row) => [row.id, row]));
  const subtotal = rows.reduce((sum, line) => sum + amount(line), 0);
  const tax = subtotal * 0.08;

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Repeater
        aria-label="Invoice items"
        itemLabel="Line"
        min={1}
        value={value}
        onValueChange={onValueChange}
      >
        <div className="text-muted-foreground grid grid-cols-[1fr_4rem_6rem_5.5rem_2.25rem] gap-2 text-xs font-medium">
          <span>Description</span>
          <span>Qty</span>
          <span>Rate</span>
          <span className="text-end">Amount</span>
          <span />
        </div>
        <RepeaterList>
          {({ order }) => order.map((id) => {
            const line = byId.get(id) ?? createLine(id);
            return (
              <RepeaterItem
                key={id}
                value={id}
                className="grid grid-cols-[1fr_4rem_6rem_5.5rem_2.25rem] items-center gap-2"
              >
                {({ index }) => (
                  <>
                    <Input
                      aria-label={`Description for line ${index + 1}`}
                      placeholder="Item or service"
                      value={line.description}
                      onChange={(event) => updateRow(id, { description: event.target.value })}
                    />
                    <Input
                      aria-label={`Quantity for line ${index + 1}`}
                      inputMode="numeric"
                      value={line.quantity}
                      onChange={(event) => updateRow(id, { quantity: event.target.value })}
                    />
                    <InputGroup>
                      <InputGroupAddon>$</InputGroupAddon>
                      <InputGroupInput
                        aria-label={`Rate for line ${index + 1}`}
                        inputMode="decimal"
                        placeholder="0"
                        value={line.rate}
                        onChange={(event) => updateRow(id, { rate: event.target.value })}
                      />
                    </InputGroup>
                    <span className="text-end text-sm font-medium tabular-nums">
                      {currency.format(amount(line))}
                    </span>
                    <RepeaterItemRemove />
                  </>
                )}
              </RepeaterItem>
            );
          })}
        </RepeaterList>
        <RepeaterAdd>
          <PlusIcon aria-hidden="true" />
          Add line
        </RepeaterAdd>
      </Repeater>
      <Separator />
      <dl className="ms-auto grid w-56 grid-cols-2 gap-y-1.5 text-sm">
        <dt className="text-muted-foreground">Subtotal</dt>
        <dd className="text-end tabular-nums">{currency.format(subtotal)}</dd>
        <dt className="text-muted-foreground">Tax (8%)</dt>
        <dd className="text-end tabular-nums">{currency.format(tax)}</dd>
        <dt className="font-medium">Total</dt>
        <dd className="text-end font-semibold tabular-nums">{currency.format(subtotal + tax)}</dd>
      </dl>
    </div>
  );
}
