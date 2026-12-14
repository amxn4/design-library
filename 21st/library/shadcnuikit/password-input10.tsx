"use client";

import * as React from "react";
import {
  Field as FieldPrimitive,
  FieldError as FieldErrorPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";
import { Input as InputPrimitive } from "@ui-sdk/react/input";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@/components/ui/password-input";

export default function PasswordInputSignInForm() {
  const [result, setResult] = React.useState<string | null>(null);

  return (
    <form
      className="w-full max-w-sm"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const length = String(data.get("password")).length;
        setResult(`Signed in as ${data.get("email")} with a ${length} character password.`);
      }}
      onReset={() => setResult(null)}
    >
      <FieldGroup>
        <FieldPrimitive name="email" render={<Field />}>
          <FieldLabelPrimitive render={<FieldLabel />}>Email</FieldLabelPrimitive>
          <InputPrimitive
            type="email"
            required
            autoComplete="username"
            placeholder="name@example.com"
            render={<Input />}
          />
          <FieldErrorPrimitive match="valueMissing" render={<FieldError />}>
            Enter your email address.
          </FieldErrorPrimitive>
          <FieldErrorPrimitive match="typeMismatch" render={<FieldError />}>
            Enter an email like name@example.com.
          </FieldErrorPrimitive>
        </FieldPrimitive>
        <FieldPrimitive name="password" render={<Field />}>
          <div className="flex items-center justify-between">
            <FieldLabelPrimitive render={<FieldLabel />}>Password</FieldLabelPrimitive>
            <a
              href="#"
              className="text-muted-foreground hover:text-foreground text-sm underline-offset-4 hover:underline"
            >
              Forgot password?
            </a>
          </div>
          <PasswordInput required>
            <PasswordInputControl placeholder="Enter your password" />
            <PasswordInputToggle />
          </PasswordInput>
          <FieldErrorPrimitive match="valueMissing" render={<FieldError />}>
            Enter your password.
          </FieldErrorPrimitive>
        </FieldPrimitive>
        <div className="flex gap-2">
          <Button type="submit" className="flex-1">
            Sign in
          </Button>
          <Button type="reset" variant="outline">
            Reset
          </Button>
        </div>
        {result && (
          <p role="status" className="text-muted-foreground text-sm">
            {result}
          </p>
        )}
      </FieldGroup>
    </form>
  );
}
