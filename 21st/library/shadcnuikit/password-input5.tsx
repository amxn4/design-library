import {
  Field as FieldPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";
import { TriangleAlertIcon } from "lucide-react";

import { Field, FieldLabel } from "@/components/ui/field";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@/components/ui/password-input";

export default function PasswordInputCapsLock() {
  return (
    <FieldPrimitive name="password" render={<Field className="w-full max-w-xs" />}>
      <FieldLabelPrimitive render={<FieldLabel />}>Password</FieldLabelPrimitive>
      <PasswordInput>
        <PasswordInputControl placeholder="Press Caps Lock to try" />
        <PasswordInputToggle />
      </PasswordInput>
      <p
        aria-live="polite"
        className="text-muted-foreground flex min-h-5 items-center gap-1.5 text-sm"
      >
        <span className="hidden items-center gap-1.5 group-has-data-capslock/field:flex">
          <TriangleAlertIcon aria-hidden="true" className="text-warning size-4" />
          Caps Lock is on.
        </span>
      </p>
    </FieldPrimitive>
  );
}
