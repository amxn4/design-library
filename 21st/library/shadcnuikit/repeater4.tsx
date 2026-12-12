"use client";

import { Input } from "@/components/ui/input";
import {
  Repeater,
  RepeaterAdd,
  RepeaterItem,
  RepeaterItemHandle,
  RepeaterItemRemove,
  RepeaterList,
  useRepeaterRows,
} from "@/components/ui/repeater";

type Variable = { id: string; key: string; value: string };

const createVariable = (id: string): Variable => ({ id, key: "", value: "" });

export default function RepeaterKeyValue() {
  const { rows, value, onValueChange, updateRow } = useRepeaterRows<Variable>(
    [
      { id: "e1", key: "DATABASE_URL", value: "postgres://localhost:5432/app" },
      { id: "e2", key: "NEXT_PUBLIC_SITE_URL", value: "https://example.com" },
      { id: "e3", key: "LOG_LEVEL", value: "info" },
    ],
    createVariable,
  );
  const byId = new Map(rows.map((row) => [row.id, row]));

  return (
    <Repeater
      aria-label="Environment variables"
      itemLabel="Variable"
      value={value}
      onValueChange={onValueChange}
      className="max-w-xl"
    >
      <RepeaterList className="gap-1.5">
        {({ order }) => order.map((id) => {
          const variable = byId.get(id) ?? createVariable(id);
          return (
            <RepeaterItem key={id} value={id} className="items-center gap-1.5">
              {({ index }) => (
                <>
                  <RepeaterItemHandle className="size-8" />
                  <Input
                    aria-label={`Key for variable ${index + 1}`}
                    placeholder="KEY"
                    value={variable.key}
                    onChange={(event) =>
                      updateRow(id, { key: event.target.value.toUpperCase().replace(/\s/g, "_") })
                    }
                    className="h-8 w-48 font-mono text-xs"
                  />
                  <span aria-hidden="true" className="text-muted-foreground font-mono text-xs">
                    =
                  </span>
                  <Input
                    aria-label={`Value for variable ${index + 1}`}
                    placeholder="value"
                    value={variable.value}
                    onChange={(event) => updateRow(id, { value: event.target.value })}
                    className="h-8 flex-1 font-mono text-xs"
                  />
                  <RepeaterItemRemove className="size-8" />
                </>
              )}
            </RepeaterItem>
          );
        })}
      </RepeaterList>
      <RepeaterAdd variant="ghost" className="-ms-2 h-8">
        Add variable
      </RepeaterAdd>
    </Repeater>
  );
}
