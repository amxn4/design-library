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

export default function PasswordInputDisabled() {
  return (
    <FieldPrimitive
      disabled
      name="password"
      render={<Field className="w-full max-w-xs" />}
    >
      <FieldLabelPrimitive render={<FieldLabel />}>Password</FieldLabelPrimitive>
      <PasswordInput defaultValue="demo-password">
        <PasswordInputControl />
        <PasswordInputToggle />
      </PasswordInput>
      <FieldDescriptionPrimitive render={<FieldDescription />}>
        Your administrator manages this password.
      </FieldDescriptionPrimitive>
    </FieldPrimitive>
  );
}
