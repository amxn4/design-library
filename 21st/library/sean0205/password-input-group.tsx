"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

import { Field } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

export default function PasswordInputGroup() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Field className="max-w-xs">
      <InputGroup>
        <InputGroupAddon>
          <Lock className="text-muted-foreground size-4" />
        </InputGroupAddon>
        <InputGroupInput
          type={showPassword ? "text" : "password"}
          placeholder="Enter password"
        />
        <InputGroupButton
          variant="ghost"
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? (
            <EyeOff className="text-muted-foreground size-4" />
          ) : (
            <Eye className="text-muted-foreground size-4" />
          )}
        </InputGroupButton>
      </InputGroup>
    </Field>
  );
}
