"use client";

import * as React from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import { CheckIcon, ChevronDownIcon, UserIcon, XIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Field } from "@/components/ui/field";
import { Item, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/item";

// ---------------------------------------------------------------------------
// Combobox primitives (local, owned by this component)
// ---------------------------------------------------------------------------

const Combobox = ComboboxPrimitive.Root;

function ComboboxValue({ ...props }: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />;
}

function ComboboxTrigger({
  className,
  children,
  ...props
}: ComboboxPrimitive.Trigger.Props) {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
      {...props}
    >
      {children}
      <ChevronDownIcon
        data-slot="combobox-trigger-icon"
        className="pointer-events-none size-4 text-muted-foreground"
      />
    </ComboboxPrimitive.Trigger>
  );
}

function ComboboxClear({ className, ...props }: ComboboxPrimitive.Clear.Props) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      render={<InputGroupButton variant="ghost" size="icon-xs" />}
      className={cn(className)}
      {...props}
    >
      <XIcon className="pointer-events-none" />
    </ComboboxPrimitive.Clear>
  );
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  ...props
}: ComboboxPrimitive.Input.Props & {
  showTrigger?: boolean;
  showClear?: boolean;
}) {
  return (
    <InputGroup className={cn("w-auto", className)}>
      <ComboboxPrimitive.Input
        render={<InputGroupInput disabled={disabled} />}
        {...props}
      />
      <InputGroupAddon align="inline-end">
        {showTrigger && (
          <InputGroupButton
            size="icon-xs"
            variant="ghost"
            asChild
            data-slot="input-group-button"
            className="group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent"
            disabled={disabled}
          >
            <ComboboxTrigger />
          </InputGroupButton>
        )}
        {showClear && <ComboboxClear disabled={disabled} />}
      </InputGroupAddon>
      {children}
    </InputGroup>
  );
}

function ComboboxContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
  >) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50"
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          data-chips={!!anchor}
          className={cn(
            "group/combobox-content relative max-h-96 w-(--anchor-width) max-w-(--available-width) min-w-[calc(var(--anchor-width)+--spacing(7))] origin-(--transform-origin) overflow-hidden rounded-md bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-[chips=true]:min-w-(--anchor-width) data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-8 *:data-[slot=input-group]:border-input/30 *:data-[slot=input-group]:bg-input/30 *:data-[slot=input-group]:shadow-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className,
          )}
          {...props}
        />
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={cn(
        "max-h-[min(calc(--spacing(96)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-py-1 overflow-y-auto p-1 data-empty:p-0",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxItem({
  className,
  children,
  ...props
}: ComboboxPrimitive.Item.Props) {
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      {children}
      <ComboboxPrimitive.ItemIndicator
        data-slot="combobox-item-indicator"
        render={
          <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center" />
        }
      >
        <CheckIcon className="pointer-events-none size-4 pointer-coarse:size-5" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  );
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
  return (
    <ComboboxPrimitive.Group
      data-slot="combobox-group"
      className={cn(className)}
      {...props}
    />
  );
}

function ComboboxLabel({
  className,
  ...props
}: ComboboxPrimitive.GroupLabel.Props) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={cn(
        "px-2 py-1.5 text-xs text-muted-foreground pointer-coarse:px-3 pointer-coarse:py-2 pointer-coarse:text-sm",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxCollection({ ...props }: ComboboxPrimitive.Collection.Props) {
  return (
    <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />
  );
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn(
        "hidden w-full justify-center py-2 text-center text-sm text-muted-foreground group-data-empty/combobox-content:flex",
        className,
      )}
      {...props}
    />
  );
}

// ---------------------------------------------------------------------------
// Lead combobox example
// ---------------------------------------------------------------------------

type NoLeadOption = {
  type: "none";
  value: "none";
  label: "No lead";
};

type TeamMember = {
  type: "member";
  id: string;
  value: string;
  label: string;
  avatar: string;
  initials: string;
  isCurrentUser?: boolean;
};

type LeadOption = NoLeadOption | TeamMember;

const noLeadOption: NoLeadOption = {
  type: "none",
  value: "none",
  label: "No lead",
};

const teamMembers: TeamMember[] = [
  {
    type: "member",
    id: "member-1",
    value: "shuhrat-saipov",
    label: "Shuhrat Saipov",
    avatar: "https://cdn.21st.dev/assets/stock/avatar/ar.svg",
    initials: "SS",
    isCurrentUser: true,
  },
  {
    type: "member",
    id: "member-2",
    value: "nadia-karimova",
    label: "Nadia Karimova",
    avatar: "https://cdn.21st.dev/assets/stock/avatar/jm.svg",
    initials: "NK",
  },
  {
    type: "member",
    id: "member-3",
    value: "bekzod-rakhimov",
    label: "Bekzod Rakhimov",
    avatar: "https://cdn.21st.dev/assets/stock/avatar/sk.svg",
    initials: "BR",
  },
  {
    type: "member",
    id: "member-4",
    value: "lina-bauer",
    label: "Lina Bauer",
    avatar: "https://cdn.21st.dev/assets/stock/avatar/lt.svg",
    initials: "LB",
  },
  {
    type: "member",
    id: "member-5",
    value: "omar-haddad",
    label: "Omar Haddad",
    avatar: "https://cdn.21st.dev/assets/stock/avatar/mo.svg",
    initials: "OH",
  },
  {
    type: "member",
    id: "member-6",
    value: "priya-nand",
    label: "Priya Nand",
    avatar: "https://cdn.21st.dev/assets/stock/avatar/dn.svg",
    initials: "PN",
  },
  {
    type: "member",
    id: "member-7",
    value: "kenji-watan",
    label: "Kenji Watan",
    avatar: "https://cdn.21st.dev/assets/stock/avatar/ec.svg",
    initials: "KW",
  },
  {
    type: "member",
    id: "member-8",
    value: "ava-sinclair",
    label: "Ava Sinclair",
    avatar: "https://cdn.21st.dev/assets/stock/avatar/rb.svg",
    initials: "AS",
  },
  {
    type: "member",
    id: "member-9",
    value: "nia-okafor",
    label: "Nia Okafor",
    avatar: "https://cdn.21st.dev/assets/stock/avatar/ar.svg",
    initials: "NO",
  },
  {
    type: "member",
    id: "member-10",
    value: "matteo-sosa",
    label: "Matteo Sosa",
    avatar: "https://cdn.21st.dev/assets/stock/avatar/jm.svg",
    initials: "MS",
  },
  {
    type: "member",
    id: "member-11",
    value: "salma-rahman",
    label: "Salma Rahman",
    avatar: "https://cdn.21st.dev/assets/stock/avatar/sk.svg",
    initials: "SR",
  },
  {
    type: "member",
    id: "member-12",
    value: "jonas-meyer",
    label: "Jonas Meyer",
    avatar: "https://cdn.21st.dev/assets/stock/avatar/lt.svg",
    initials: "JM",
  },
];

const leadOptions: LeadOption[] = [noLeadOption, ...teamMembers];

function UserGlyph({ className }: { className?: string }) {
  return <UserIcon className={cn("size-4 shrink-0", className)} />;
}

function LeadTriggerLabel({ option }: { option: LeadOption }) {
  if (option.type === "none") {
    return (
      <span className="flex min-w-0 items-center gap-2">
        <UserGlyph className="text-muted-foreground" />
        <span className="truncate">{option.label}</span>
      </span>
    );
  }

  return (
    <span className="flex min-w-0 items-center gap-2">
      <Avatar className="size-5">
        <AvatarImage src={option.avatar} alt={option.label} />
        <AvatarFallback className="text-[9px]">
          {option.initials}
        </AvatarFallback>
      </Avatar>
      <span className="truncate">{option.label}</span>
    </span>
  );
}

function LeadListRow({ option }: { option: LeadOption }) {
  if (option.type === "none") {
    return (
      <span className="flex min-w-0 items-center gap-2">
        <UserGlyph className="text-muted-foreground" />
        <span className="truncate">{option.label}</span>
      </span>
    );
  }

  return (
    <Item size="xs" className="p-0">
      <ItemMedia>
        <Avatar className="size-5">
          <AvatarImage src={option.avatar} alt={option.label} />
          <AvatarFallback className="text-[9px]">
            {option.initials}
          </AvatarFallback>
        </Avatar>
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="gap-1 whitespace-nowrap">
          <span>{option.label}</span>
          {option.isCurrentUser ? (
            <span className="text-muted-foreground font-normal">(You)</span>
          ) : null}
        </ItemTitle>
      </ItemContent>
    </Item>
  );
}

function LeadCombobox() {
  const [lead, setLead] = React.useState<LeadOption | null>(noLeadOption);

  return (
    <Field className="max-w-xs">
      <Combobox
        items={leadOptions}
        value={lead}
        onValueChange={setLead}
        itemToStringValue={(item: LeadOption) => item.label}
        autoHighlight
      >
        <ComboboxTrigger
          render={
            <Button
              type="button"
              variant="outline"
              className="w-full justify-between font-normal"
            />
          }
        >
          <ComboboxValue placeholder="No lead">
            {(selectedLead: LeadOption | null) =>
              selectedLead ? (
                <LeadTriggerLabel option={selectedLead} />
              ) : (
                <span className="text-muted-foreground">No lead</span>
              )
            }
          </ComboboxValue>
        </ComboboxTrigger>

        <ComboboxContent className="max-w-(--anchor-width) min-w-(--anchor-width)">
          <ComboboxInput
            showTrigger={false}
            placeholder="Select lead"
            className="mb-1"
          />
          <ComboboxEmpty>No team members found.</ComboboxEmpty>
          <ComboboxList>
            <ComboboxItem value={noLeadOption}>
              <LeadListRow option={noLeadOption} />
            </ComboboxItem>

            <ComboboxGroup items={teamMembers}>
              <ComboboxLabel>Team members</ComboboxLabel>
              <ComboboxCollection>
                {(member: TeamMember) => (
                  <ComboboxItem key={member.id} value={member}>
                    <LeadListRow option={member} />
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxGroup>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}

export default LeadCombobox;
