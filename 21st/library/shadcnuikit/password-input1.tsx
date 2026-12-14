import {
  Field as FieldPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@/components/ui/password-input";

export default function PasswordInputDemo() {
  return (
    <FieldPrimitive name="password" render={<Field className="w-full max-w-xs" />}>
      <FieldLabelPrimitive render={<FieldLabel />}>Password</FieldLabelPrimitive>
      <PasswordInput>
        <PasswordInputControl placeholder="Enter your password" />
        <PasswordInputToggle />
      </PasswordInput>
      <FieldDescriptionPrimitive render={<FieldDescription />}>
        Use at least 8 characters.
      </FieldDescriptionPrimitive>
    </FieldPrimitive>
  );
}
