"use client";

import React, { useState, useId } from "react";
import { Eye, EyeOff, Check, Circle } from "lucide-react";

export interface PasswordStrengthMeterProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  label?: string;
  showRequirements?: boolean;
  className?: string;
}

interface Requirement {
  id: string;
  label: string;
  met: boolean;
}

type StrengthLevel = "empty" | "weak" | "fair" | "good" | "strong";

interface StrengthInfo {
  level: StrengthLevel;
  label: string;
  percentage: number;
  barColor: string;
  textColor: string;
}

export default function PasswordStrengthMeter({
  value: controlledValue,
  onChange,
  placeholder = "Enter your password",
  label,
  showRequirements = true,
  className = "",
}: PasswordStrengthMeterProps) {
  const [internalValue, setInternalValue] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const inputId = useId();
  const meterId = useId();

  const isControlled = controlledValue !== undefined;
  const password = isControlled ? controlledValue : internalValue;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (!isControlled) {
      setInternalValue(newValue);
    }
    onChange?.(newValue);
  };

  // Requirement criteria
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  const requirements: Requirement[] = [
    { id: "length", label: "At least 8 characters", met: hasMinLength },
    { id: "uppercase", label: "Contains uppercase letter", met: hasUppercase },
    { id: "lowercase", label: "Contains lowercase letter", met: hasLowercase },
    { id: "number", label: "Contains number", met: hasNumber },
    { id: "special", label: "Contains special character (!@#$%^&*)", met: hasSpecial },
  ];

  // Calculate strength based on specifications:
  // - Empty: no bar
  // - Weak: < 6 chars
  // - Fair: 6+ chars, meets 1-2 criteria
  // - Good: 6+ chars, meets 3 criteria (or 4 criteria if < 8 chars)
  // - Strong: 8+ chars, meets all 4 criteria
  const getStrength = (): StrengthInfo => {
    if (!password) {
      return {
        level: "empty",
        label: "",
        percentage: 0,
        barColor: "bg-transparent",
        textColor: "text-muted-foreground",
      };
    }

    if (password.length < 6) {
      return {
        level: "weak",
        label: "Weak",
        percentage: 25,
        barColor: "bg-destructive",
        textColor: "text-destructive",
      };
    }

    // Criteria: uppercase, lowercase, number, special (4 possible criteria)
    const criteriaCount = [hasUppercase, hasLowercase, hasNumber, hasSpecial].filter(Boolean).length;

    if (password.length >= 8 && criteriaCount === 4) {
      return {
        level: "strong",
        label: "Strong",
        percentage: 100,
        barColor: "bg-emerald-500 dark:bg-emerald-400",
        textColor: "text-emerald-600 dark:text-emerald-400",
      };
    }

    if (criteriaCount >= 3) {
      return {
        level: "good",
        label: "Good",
        percentage: 75,
        barColor: "bg-yellow-500 dark:bg-yellow-400",
        textColor: "text-yellow-600 dark:text-yellow-400",
      };
    }

    return {
      level: "fair",
      label: "Fair",
      percentage: 50,
      barColor: "bg-amber-500 dark:bg-amber-400",
      textColor: "text-amber-600 dark:text-amber-400",
    };
  };

  const strength = getStrength();

  return (
    <div className={`w-full space-y-3 font-sans ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-foreground leading-none"
        >
          {label}
        </label>
      )}

      {/* Input container with show/hide toggle */}
      <div className="relative">
        <input
          id={inputId}
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={handleInputChange}
          placeholder={placeholder}
          aria-describedby={meterId}
          aria-invalid={password.length > 0 && strength.level === "weak"}
          className="w-full rounded-md border border-border bg-background px-3.5 py-2.5 pr-10 text-sm text-foreground placeholder:text-muted-foreground shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          className="absolute right-0 top-0 flex h-full items-center justify-center px-3 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-r-md"
        >
          {showPassword ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Strength indicator bar and label */}
      <div id={meterId} aria-live="polite" className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Password strength</span>
          <span className={`font-medium transition-colors duration-200 ${strength.textColor}`}>
            {strength.label || "Enter password"}
          </span>
        </div>

        {/* Meter bar background and animated fill */}
        <div
          role="progressbar"
          aria-valuenow={strength.percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Password strength: ${strength.label || "empty"}`}
          className="h-2 w-full overflow-hidden rounded-full bg-muted"
        >
          <div
            className={`h-full transition-all duration-300 ease-out motion-reduce:transition-none ${strength.barColor}`}
            style={{ width: `${strength.percentage}%` }}
          />
        </div>
      </div>

      {/* Requirement checklist */}
      {showRequirements && (
        <ul className="space-y-1.5 pt-1 text-xs" aria-label="Password requirements">
          {requirements.map((req) => (
            <li
              key={req.id}
              className={`flex items-center gap-2 transition-colors duration-150 ${
                req.met ? "text-foreground font-medium" : "text-muted-foreground"
              }`}
            >
              {req.met ? (
                <Check
                  className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400 shrink-0 transition-transform duration-150"
                  aria-hidden="true"
                />
              ) : (
                <Circle
                  className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0"
                  aria-hidden="true"
                />
              )}
              <span>{req.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
