"use client";

import { GlobeIcon, LinkIcon, PlusIcon } from "lucide-react";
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

type Link = { id: string; url: string };

const createLink = (id: string): Link => ({ id, url: "" });

export default function RepeaterSocialLinks() {
  const { rows, value, onValueChange, updateRow } = useRepeaterRows<Link>([], createLink);
  const byId = new Map(rows.map((row) => [row.id, row]));

  return (
    <Repeater
      aria-labelledby="social-links-label"
      itemLabel="Link"
      max={4}
      value={value}
      onValueChange={onValueChange}
      className="max-w-sm"
    >
      <div className="flex flex-col gap-1">
        <span id="social-links-label" className="text-sm font-medium">
          Social links
        </span>
        <span className="text-muted-foreground text-sm">Add up to 4 links to your profile.</span>
      </div>
      <RepeaterList className="data-empty:hidden">
        {({ order }) => order.map((id) => (
          <RepeaterItem key={id} value={id} className="items-center">
            {({ index }) => (
              <>
                <RepeaterItemHandle className="size-8" />
                <InputGroup className="flex-1">
                  <InputGroupAddon>
                    <GlobeIcon aria-hidden="true" />
                  </InputGroupAddon>
                  <InputGroupInput
                    type="url"
                    aria-label={`URL for link ${index + 1}`}
                    placeholder="https://"
                    value={byId.get(id)?.url ?? ""}
                    onChange={(event) => updateRow(id, { url: event.target.value })}
                  />
                </InputGroup>
                <RepeaterItemRemove className="size-8" />
              </>
            )}
          </RepeaterItem>
        ))}
      </RepeaterList>
      {value.length === 0 && (
        <div className="text-muted-foreground flex flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-6 text-center text-sm">
          <LinkIcon aria-hidden="true" className="size-5" />
          No links yet.
        </div>
      )}
      <RepeaterAdd>
        <PlusIcon aria-hidden="true" />
        Add link
      </RepeaterAdd>
    </Repeater>
  );
}
