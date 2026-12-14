"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  ChevronDown,
  CreditCard,
  Info,
  Lock,
  Megaphone,
  Monitor,
  Package,
  Pencil,
  ShieldCheck,
  Star,
  User,
  Users,
} from "lucide-react";

/**
 * Merges conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/**
 * Section identifiers available in the account settings sidebar.
 */
export type PaymentSettingsSectionId =
  | "personal"
  | "professional"
  | "shipping"
  | "payment"
  | "profile"
  | "communication"
  | "refer";

/**
 * Form state submitted when saving payment and billing details.
 */
export interface PaymentSettingsFormValues {
  /** Card number digits or masked value. */
  cardNumber: string;
  /** Name printed on the payment card. */
  cardHolder: string;
  /** Two-digit expiration month. */
  month: string;
  /** Two-digit expiration year. */
  year: string;
  /** Card verification code. */
  cvc: string;
  /** Billing contact first name. */
  firstName: string;
  /** Billing contact last name. */
  lastName: string;
  /** Billing country name. */
  country: string;
  /** Billing city name. */
  city: string;
  /** Billing postal or ZIP code. */
  zipCode: string;
  /** Primary street address line. */
  addressLine1: string;
  /** Secondary apartment or suite line. */
  addressLine2: string;
}

/**
 * Props for the PaymentSettingsPanel component.
 */
export interface PaymentSettingsPanelProps {
  /** Main section title shown above the notice cards. */
  paymentHeading?: string;
  /** Heading for the billing address stack. */
  billingHeading?: string;
  /** Initially selected sidebar section identifier. */
  defaultSection?: PaymentSettingsSectionId;
  /** Initial payment and billing form values. */
  initialValues?: Partial<PaymentSettingsFormValues>;
  /** Optional class name applied to the outer section. */
  className?: string;
  /** Callback fired when the active sidebar section changes. */
  onSectionChange?: (section: PaymentSettingsSectionId) => void;
  /** Callback fired when the user submits the Save changes button. */
  onSave?: (values: PaymentSettingsFormValues) => void;
}

interface SidebarNavItem {
  id: PaymentSettingsSectionId;
  label: string;
  summary: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SIDEBAR_ITEMS: SidebarNavItem[] = [
  {
    id: "personal",
    label: "Personal information",
    summary: "Manage your name, primary email address, and account locale.",
    icon: User,
  },
  {
    id: "professional",
    label: "Professional information",
    summary: "Update your role, company details, and tax registration ID.",
    icon: Star,
  },
  {
    id: "shipping",
    label: "Shipping information",
    summary: "Set default delivery instructions and recipient phone numbers.",
    icon: Package,
  },
  {
    id: "payment",
    label: "Payment information",
    summary: "Manage saved cards, verification details, and billing address.",
    icon: CreditCard,
  },
  {
    id: "profile",
    label: "Profile preferences",
    summary: "Control public profile visibility and workspace display density.",
    icon: Monitor,
  },
  {
    id: "communication",
    label: "Communication preferences",
    summary: "Choose which billing receipts and product updates you receive.",
    icon: Megaphone,
  },
  {
    id: "refer",
    label: "Refer a friend",
    summary: "Share an invite link and track workspace credit rewards.",
    icon: Users,
  },
];

const DEFAULT_VALUES: PaymentSettingsFormValues = {
  cardNumber: "4532 8910 3341 4242",
  cardHolder: "Samet Can Sezer",
  month: "MM",
  year: "YY",
  cvc: "123",
  firstName: "Samet Can",
  lastName: "Sezer",
  country: "United States",
  city: "New York",
  zipCode: "10001",
  addressLine1: "",
  addressLine2: "",
};

const COUNTRY_OPTIONS = [
  "United States",
  "Canada",
  "United Kingdom",
  "Germany",
  "Japan",
];

const CITY_OPTIONS = [
  "New York",
  "San Francisco",
  "Toronto",
  "London",
  "Berlin",
];

function maskCardNumber(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length < 4) return "•••• •••• •••• ••••";
  const last4 = digits.slice(-4);
  return `•••• •••• •••• ${last4}`;
}

interface InlineEditableRowProps {
  id: string;
  label: string;
  value: string;
  placeholder?: string;
  displayValue?: string;
  leadingVisual?: React.ReactNode;
  isEditing: boolean;
  onToggleEdit: () => void;
  onChange: (value: string) => void;
  inputLabel: string;
}

function InlineEditableRow({
  id,
  label,
  value,
  placeholder,
  displayValue,
  leadingVisual,
  isEditing,
  onToggleEdit,
  onChange,
  inputLabel,
}: InlineEditableRowProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
    }
  }, [isEditing]);

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3.5 shadow-sm transition-colors focus-within:border-foreground/30">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <label
          htmlFor={id}
          className="w-28 shrink-0 text-xs font-semibold text-foreground sm:w-32"
        >
          {label}
        </label>
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {leadingVisual}
          {isEditing ? (
            <input
              ref={inputRef}
              id={id}
              type="text"
              value={value}
              placeholder={placeholder}
              aria-label={inputLabel}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === "Escape") {
                  onToggleEdit();
                }
              }}
              className={cn(
                "w-full rounded-md bg-transparent text-sm text-foreground placeholder:text-muted-foreground",
                FOCUS_RING
              )}
            />
          ) : (
            <button
              type="button"
              onClick={onToggleEdit}
              className={cn(
                "truncate rounded-md text-left text-sm transition-colors",
                FOCUS_RING,
                value.trim().length > 0
                  ? "text-muted-foreground hover:text-foreground"
                  : "text-muted-foreground/70 hover:text-foreground"
              )}
            >
              {displayValue ?? (value.trim().length > 0 ? value : placeholder)}
            </button>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onToggleEdit}
        aria-label={isEditing ? `Finish editing ${label}` : `Edit ${label}`}
        className={cn(
          "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
          FOCUS_RING
        )}
      >
        {isEditing ? (
          <Check className="h-4 w-4 text-primary" aria-hidden="true" />
        ) : (
          <Pencil className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

/**
 * Split account and payment settings layout with vertical sidebar navigation,
 * security notice cards, inline-editable card inputs, and billing address fields.
 */
export function PaymentSettingsPanel({
  paymentHeading = "Payment information",
  billingHeading = "Billing address",
  defaultSection = "payment",
  initialValues,
  className,
  onSectionChange,
  onSave,
}: PaymentSettingsPanelProps) {
  const [activeSection, setActiveSection] =
    React.useState<PaymentSettingsSectionId>(defaultSection);
  const [values, setValues] = React.useState<PaymentSettingsFormValues>({
    ...DEFAULT_VALUES,
    ...initialValues,
  });
  const [editingField, setEditingField] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    setActiveSection(defaultSection);
  }, [defaultSection]);

  const updateField = <K extends keyof PaymentSettingsFormValues>(
    field: K,
    nextValue: PaymentSettingsFormValues[K]
  ) => {
    setSaved(false);
    setValues((prev) => ({ ...prev, [field]: nextValue }));
  };

  const handleSelectSection = (id: PaymentSettingsSectionId) => {
    setActiveSection(id);
    setEditingField(null);
    onSectionChange?.(id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setEditingField(null);
    setSaved(true);
    onSave?.(values);
  };

  const activeNav =
    SIDEBAR_ITEMS.find((item) => item.id === activeSection) ?? SIDEBAR_ITEMS[3];

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Account and payment settings"
        className={cn(
          "w-full bg-background px-4 py-12 text-foreground sm:px-6 lg:px-8",
          className
        )}
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left sidebar navigation */}
          <aside className="lg:col-span-3">
            <nav aria-label="Settings sections" className="space-y-1">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSection(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors",
                      FOCUS_RING,
                      isActive
                        ? "border-border bg-card font-medium text-foreground shadow-sm"
                        : "border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isActive ? "text-foreground" : "text-muted-foreground"
                      )}
                      aria-hidden="true"
                    />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Right main content */}
          <div className="lg:col-span-9">
            {activeSection === "payment" ? (
              <motion.form
                key="payment-form"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleSubmit}
                className="space-y-8"
              >
                {/* Payment information block */}
                <div className="space-y-5">
                  <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                    {paymentHeading}
                  </h2>

                  {/* 3 uniform trust/notice cards */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-muted/40 p-5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-sm">
                        <AlertCircle className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        Please{" "}
                        <span className="font-semibold text-foreground">
                          add a shipping address
                        </span>{" "}
                        prior to adding a payment method.
                      </p>
                    </div>

                    <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-muted/40 p-5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-sm">
                        <Lock className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        We take your{" "}
                        <span className="font-semibold text-foreground">
                          security
                        </span>{" "}
                        seriously and use encrypted processing for every
                        transaction.
                      </p>
                    </div>

                    <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-muted/40 p-5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-sm">
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        This form is protected against automated abuse and{" "}
                        <span className="font-semibold text-foreground">
                          Privacy Policy
                        </span>{" "}
                        and{" "}
                        <span className="font-semibold text-foreground">
                          Terms of Service
                        </span>{" "}
                        apply.
                      </p>
                    </div>
                  </div>

                  {/* Card fields */}
                  <div className="space-y-3">
                    <InlineEditableRow
                      id="payment-card-number"
                      label="Card number"
                      value={values.cardNumber}
                      displayValue={maskCardNumber(values.cardNumber)}
                      placeholder="4532 8910 3341 4242"
                      inputLabel="Card number"
                      isEditing={editingField === "cardNumber"}
                      onToggleEdit={() =>
                        setEditingField((prev) =>
                          prev === "cardNumber" ? null : "cardNumber"
                        )
                      }
                      onChange={(val) => updateField("cardNumber", val)}
                      leadingVisual={
                        <span
                          className="inline-flex shrink-0 items-center"
                          aria-hidden="true"
                        >
                          <span className="h-4 w-4 rounded-full bg-primary" />
                          <span className="-ml-1.5 h-4 w-4 rounded-full bg-muted-foreground/45" />
                        </span>
                      }
                    />

                    {/* 4-column card details */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                      <div className="rounded-xl border border-border bg-card px-4 py-3 shadow-sm sm:col-span-5">
                        <label
                          htmlFor="payment-card-holder"
                          className="block text-xs font-semibold text-foreground"
                        >
                          Card holder
                        </label>
                        <input
                          id="payment-card-holder"
                          type="text"
                          value={values.cardHolder}
                          onChange={(e) =>
                            updateField("cardHolder", e.target.value)
                          }
                          placeholder="Full name on card"
                          className={cn(
                            "mt-1 w-full rounded-md bg-transparent text-sm text-muted-foreground focus:text-foreground",
                            FOCUS_RING
                          )}
                        />
                      </div>

                      <div className="rounded-xl border border-border bg-card px-4 py-3 shadow-sm sm:col-span-2">
                        <label
                          htmlFor="payment-card-month"
                          className="block text-xs font-semibold text-foreground"
                        >
                          Month
                        </label>
                        <input
                          id="payment-card-month"
                          type="text"
                          maxLength={2}
                          value={values.month}
                          onChange={(e) => updateField("month", e.target.value)}
                          placeholder="MM"
                          className={cn(
                            "mt-1 w-full rounded-md bg-transparent font-mono text-sm tabular-nums text-muted-foreground focus:text-foreground",
                            FOCUS_RING
                          )}
                        />
                      </div>

                      <div className="rounded-xl border border-border bg-card px-4 py-3 shadow-sm sm:col-span-2">
                        <label
                          htmlFor="payment-card-year"
                          className="block text-xs font-semibold text-foreground"
                        >
                          Year
                        </label>
                        <input
                          id="payment-card-year"
                          type="text"
                          maxLength={2}
                          value={values.year}
                          onChange={(e) => updateField("year", e.target.value)}
                          placeholder="YY"
                          className={cn(
                            "mt-1 w-full rounded-md bg-transparent font-mono text-sm tabular-nums text-muted-foreground focus:text-foreground",
                            FOCUS_RING
                          )}
                        />
                      </div>

                      <div className="rounded-xl border border-border bg-card px-4 py-3 shadow-sm sm:col-span-3">
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor="payment-card-cvc"
                            className="block text-xs font-semibold text-foreground"
                          >
                            CVC
                          </label>
                          <span
                            title="3-digit security code on the back of your card"
                            className="text-muted-foreground"
                          >
                            <Info className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        </div>
                        <input
                          id="payment-card-cvc"
                          type="text"
                          maxLength={4}
                          value={values.cvc}
                          onChange={(e) => updateField("cvc", e.target.value)}
                          placeholder="123"
                          className={cn(
                            "mt-1 w-full rounded-md bg-transparent font-mono text-sm tabular-nums text-muted-foreground focus:text-foreground",
                            FOCUS_RING
                          )}
                        />
                      </div>
                    </div>

                    {/* Authorization note */}
                    <p className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
                      <Info
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        For security purposes, you may see a temporary
                        authorization to validate your identity and payment
                        information.
                      </span>
                    </p>
                  </div>
                </div>

                {/* Billing address block */}
                <div className="space-y-4 pt-2">
                  <h3 className="text-2xl font-semibold tracking-tight text-foreground">
                    {billingHeading}
                  </h3>

                  <div className="space-y-3">
                    <InlineEditableRow
                      id="billing-first-name"
                      label="First name"
                      value={values.firstName}
                      placeholder="First name..."
                      inputLabel="Billing first name"
                      isEditing={editingField === "firstName"}
                      onToggleEdit={() =>
                        setEditingField((prev) =>
                          prev === "firstName" ? null : "firstName"
                        )
                      }
                      onChange={(val) => updateField("firstName", val)}
                    />

                    <InlineEditableRow
                      id="billing-last-name"
                      label="Last name"
                      value={values.lastName}
                      placeholder="Last name..."
                      inputLabel="Billing last name"
                      isEditing={editingField === "lastName"}
                      onToggleEdit={() =>
                        setEditingField((prev) =>
                          prev === "lastName" ? null : "lastName"
                        )
                      }
                      onChange={(val) => updateField("lastName", val)}
                    />

                    {/* 3-col Country / City / ZIP code */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="relative rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
                        <label
                          htmlFor="billing-country"
                          className="block text-xs font-semibold text-foreground"
                        >
                          Country
                        </label>
                        <div className="relative mt-1 flex items-center">
                          <select
                            id="billing-country"
                            value={values.country}
                            onChange={(e) =>
                              updateField("country", e.target.value)
                            }
                            className={cn(
                              "w-full appearance-none rounded-md bg-transparent pr-6 text-sm text-muted-foreground focus:text-foreground",
                              FOCUS_RING
                            )}
                          >
                            {COUNTRY_OPTIONS.map((country) => (
                              <option
                                key={country}
                                value={country}
                                className="bg-card text-foreground"
                              >
                                {country}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            className="pointer-events-none absolute right-0 h-4 w-4 text-muted-foreground"
                            aria-hidden="true"
                          />
                        </div>
                      </div>

                      <div className="relative rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
                        <label
                          htmlFor="billing-city"
                          className="block text-xs font-semibold text-foreground"
                        >
                          City
                        </label>
                        <div className="relative mt-1 flex items-center">
                          <select
                            id="billing-city"
                            value={values.city}
                            onChange={(e) =>
                              updateField("city", e.target.value)
                            }
                            className={cn(
                              "w-full appearance-none rounded-md bg-transparent pr-6 text-sm text-muted-foreground focus:text-foreground",
                              FOCUS_RING
                            )}
                          >
                            {CITY_OPTIONS.map((city) => (
                              <option
                                key={city}
                                value={city}
                                className="bg-card text-foreground"
                              >
                                {city}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            className="pointer-events-none absolute right-0 h-4 w-4 text-muted-foreground"
                            aria-hidden="true"
                          />
                        </div>
                      </div>

                      <div className="rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
                        <label
                          htmlFor="billing-zip"
                          className="block text-xs font-semibold text-foreground"
                        >
                          ZIP code
                        </label>
                        <input
                          id="billing-zip"
                          type="text"
                          value={values.zipCode}
                          onChange={(e) =>
                            updateField("zipCode", e.target.value)
                          }
                          placeholder="10001"
                          className={cn(
                            "mt-1 w-full rounded-md bg-transparent font-mono text-sm tabular-nums text-muted-foreground focus:text-foreground",
                            FOCUS_RING
                          )}
                        />
                      </div>
                    </div>

                    <InlineEditableRow
                      id="billing-address-1"
                      label="Address line 1"
                      value={values.addressLine1}
                      placeholder="Address..."
                      inputLabel="Billing address line 1"
                      isEditing={editingField === "addressLine1"}
                      onToggleEdit={() =>
                        setEditingField((prev) =>
                          prev === "addressLine1" ? null : "addressLine1"
                        )
                      }
                      onChange={(val) => updateField("addressLine1", val)}
                    />

                    <InlineEditableRow
                      id="billing-address-2"
                      label="Address line 2"
                      value={values.addressLine2}
                      placeholder="Address..."
                      inputLabel="Billing address line 2"
                      isEditing={editingField === "addressLine2"}
                      onToggleEdit={() =>
                        setEditingField((prev) =>
                          prev === "addressLine2" ? null : "addressLine2"
                        )
                      }
                      onChange={(val) => updateField("addressLine2", val)}
                    />
                  </div>
                </div>

                {/* Right-aligned Save changes button */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  {saved && (
                    <span
                      role="status"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
                    >
                      <Check
                        className="h-3.5 w-3.5 text-primary"
                        aria-hidden="true"
                      />
                      Payment details updated
                    </span>
                  )}
                  <button
                    type="submit"
                    className={cn(
                      "inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90",
                      FOCUS_RING
                    )}
                  >
                    {saved && (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{saved ? "Saved" : "Save changes"}</span>
                  </button>
                </div>
              </motion.form>
            ) : (
              <motion.div
                key={activeNav.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-6 rounded-2xl border border-border bg-card p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                      {activeNav.label}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {activeNav.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectSection("payment")}
                    className={cn(
                      "rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted",
                      FOCUS_RING
                    )}
                  >
                    Back to payment information
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-border bg-muted/30 p-4">
                    <p className="text-xs font-semibold text-foreground">
                      Account holder
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {values.firstName} {values.lastName}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/30 p-4">
                    <p className="text-xs font-semibold text-foreground">
                      Region and postal code
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {values.city}, {values.country} ({values.zipCode})
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

export default PaymentSettingsPanel;
