"use client";

import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  Repeater,
  RepeaterAdd,
  RepeaterItem,
  RepeaterItemHandle,
  RepeaterItemRemove,
  RepeaterList,
  useRepeaterRows,
} from "@/components/ui/repeater";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PlusIcon } from "lucide-react";

type Variant = { id: string; size: string; color: string; price: string; stock: string };

const sizes = ["XS", "S", "M", "L", "XL"];

const createVariant = (id: string): Variant => ({ id, size: "M", color: "", price: "", stock: "" });

export default function RepeaterProductVariants() {
  const { rows, value, onValueChange, updateRow } = useRepeaterRows<Variant>(
    [
      { id: "v1", size: "S", color: "Black", price: "39.00", stock: "24" },
      { id: "v2", size: "M", color: "Black", price: "39.00", stock: "12" },
    ],
    createVariant,
  );
  const byId = new Map(rows.map((row) => [row.id, row]));

  return (
    <Repeater
      aria-label="Product variants"
      itemLabel="Variant"
      min={1}
      max={8}
      value={value}
      onValueChange={onValueChange}
      className="max-w-2xl"
    >
      <div className="text-muted-foreground hidden grid-cols-[2.25rem_6rem_1fr_7rem_5rem_2.25rem] gap-2 px-0 text-xs font-medium sm:grid">
        <span />
        <span>Size</span>
        <span>Color</span>
        <span>Price</span>
        <span>Stock</span>
        <span />
      </div>
      <RepeaterList>
        {({ order }) => order.map((id) => {
          const row = byId.get(id) ?? createVariant(id);
          return (
            <RepeaterItem key={id} value={id} className="flex-wrap sm:flex-nowrap">
              {({ index }) => (
                <>
                  <RepeaterItemHandle />
                  <Select value={row.size} onValueChange={(size) => updateRow(id, { size })}>
                    <SelectTrigger aria-label={`Size for variant ${index + 1}`} className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {sizes.map((size) => (
                        <SelectItem key={size} value={size}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    aria-label={`Color for variant ${index + 1}`}
                    placeholder="Color"
                    value={row.color}
                    onChange={(event) => updateRow(id, { color: event.target.value })}
                    className="min-w-28 flex-1"
                  />
                  <InputGroup className="w-28">
                    <InputGroupAddon>$</InputGroupAddon>
                    <InputGroupInput
                      aria-label={`Price for variant ${index + 1}`}
                      inputMode="decimal"
                      placeholder="0.00"
                      value={row.price}
                      onChange={(event) => updateRow(id, { price: event.target.value })}
                    />
                  </InputGroup>
                  <Input
                    aria-label={`Stock for variant ${index + 1}`}
                    inputMode="numeric"
                    placeholder="0"
                    value={row.stock}
                    onChange={(event) => updateRow(id, { stock: event.target.value })}
                    className="w-20"
                  />
                  <RepeaterItemRemove />
                </>
              )}
            </RepeaterItem>
          );
        })}
      </RepeaterList>
      <RepeaterAdd>
        <PlusIcon aria-hidden="true" />
        Add variant
      </RepeaterAdd>
    </Repeater>
  );
}
