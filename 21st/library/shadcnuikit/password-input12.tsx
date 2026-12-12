import {
  Field as FieldPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";
import { LockKeyholeIcon } from "lucide-react";

import { Field, FieldLabel } from "@/components/ui/field";
import { InputGroupAddon } from "@/components/ui/input-group";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@/components/ui/password-input";

export default function PasswordInputWithIcon() {
  return (
    <FieldPrimitive name="password" render={<Field className="w-full max-w-xs" />}>
      <FieldLabelPrimitive render={<FieldLabel />}>Password</FieldLabelPrimitive>
      <PasswordInput>
        <InputGroupAddon>
          <LockKeyholeIcon aria-hidden="true" />
        </InputGroupAddon>
        <PasswordInputControl placeholder="Enter your password" />
        <PasswordInputToggle />
      </PasswordInput>
    </FieldPrimitive>
  );
}
