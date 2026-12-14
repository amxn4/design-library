"use client";

import * as React from "react";
import { CalendarIcon, ClockIcon, GlobeIcon, PhoneIcon } from "lucide-react";

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroupAddon, InputGroupText } from "@/components/ui/input-group";
import { MaskInputGroup, MaskInputGroupInput } from "@/components/ui/mask-input";

export default function MaskInputWithAddons() {
  return (
    <FieldGroup className="w-full max-w-xs">
      <Field>
        <FieldLabel htmlFor="addon-phone">Mobile</FieldLabel>
        <MaskInputGroup>
          <InputGroupAddon>
            <PhoneIcon />
            <InputGroupText>+1</InputGroupText>
          </InputGroupAddon>
          <MaskInputGroupInput id="addon-phone" mask="phone" placeholder="(555) 123-4567" />
        </MaskInputGroup>
      </Field>
      <Field>
        <FieldLabel htmlFor="addon-date">Start date</FieldLabel>
        <MaskInputGroup>
          <InputGroupAddon>
            <CalendarIcon />
          </InputGroupAddon>
          <MaskInputGroupInput id="addon-date" mask="date" placeholder="MM/DD/YYYY" />
        </MaskInputGroup>
      </Field>
      <Field>
        <FieldLabel htmlFor="addon-time">Reminder</FieldLabel>
        <MaskInputGroup>
          <InputGroupAddon>
            <ClockIcon />
          </InputGroupAddon>
          <MaskInputGroupInput id="addon-time" mask="time" placeholder="HH:MM" />
          <InputGroupAddon align="inline-end">
            <InputGroupText>UTC</InputGroupText>
          </InputGroupAddon>
        </MaskInputGroup>
      </Field>
      <Field>
        <FieldLabel htmlFor="addon-ip">Server address</FieldLabel>
        <MaskInputGroup>
          <InputGroupAddon>
            <GlobeIcon />
          </InputGroupAddon>
          <MaskInputGroupInput id="addon-ip" mask="ipv4" placeholder="192.168.0.1" />
        </MaskInputGroup>
      </Field>
    </FieldGroup>
  );
}
