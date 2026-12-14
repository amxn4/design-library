"use client";

import * as React from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";

const options = [
  {
    id: "mentions",
    label: "Mentions and replies",
    description: "When someone tags you in a comment or thread.",
  },
  {
    id: "digest",
    label: "Weekly digest",
    description: "A Monday summary of activity across your projects.",
  },
  {
    id: "product",
    label: "Product updates",
    description: "New features, improvements and release notes.",
  },
  {
    id: "security",
    label: "Security alerts",
    description: "New sign ins and changes to your account.",
  },
] as const;

type Preferences = Record<(typeof options)[number]["id"], boolean>;

const defaults: Preferences = {
  mentions: true,
  digest: true,
  product: false,
  security: true,
};

export default function CardSettingsSwitches() {
  const [saved, setSaved] = React.useState(defaults);
  const [draft, setDraft] = React.useState(defaults);
  const changed = options.some(
    (option) => draft[option.id] !== saved[option.id],
  );

  function save() {
    setSaved(draft);
    toast.success("Notification preferences saved");
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Email notifications</CardTitle>
        <CardDescription>Choose what lands in your inbox.</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup className="gap-4">
          {options.map((option, index) => (
            <React.Fragment key={option.id}>
              {index > 0 && <FieldSeparator />}
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel htmlFor={`card-notify-${option.id}`}>
                    {option.label}
                  </FieldLabel>
                  <FieldDescription>{option.description}</FieldDescription>
                </FieldContent>
                <Switch
                  id={`card-notify-${option.id}`}
                  checked={draft[option.id]}
                  onCheckedChange={(checked) =>
                    setDraft((current) => ({
                      ...current,
                      [option.id]: checked,
                    }))
                  }
                />
              </Field>
            </React.Fragment>
          ))}
        </FieldGroup>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button
          variant="ghost"
          disabled={!changed}
          onClick={() => setDraft(saved)}
        >
          Reset
        </Button>
        <Button disabled={!changed} onClick={save}>
          Save changes
        </Button>
      </CardFooter>
    </Card>
  );
}
