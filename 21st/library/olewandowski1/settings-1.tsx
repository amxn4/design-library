"use client";

import { type MessageLabels, type Translator, dateFormatter, useMessages } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import { createContext, useContext, useEffect, useId, useRef, useState, useLayoutEffect } from "react";
import type { ReactNode, Ref, CSSProperties } from "react";
import {
  Bell,
  Building2,
  Check,
  Clock,
  CreditCard,
  ImageUp,
  KeyRound,
  Mail,
  MessageSquare,
  MoreHorizontal,
  Plus,
  ShieldAlert,
  Smartphone,
  TriangleAlert,
  User,
  Users,
} from "lucide-react";
import { Alert } from "../../components/alert/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
} from "../../components/alert-dialog/alert-dialog";
import { Avatar } from "../../components/avatar/avatar";
import { Badge } from "../../components/badge/badge";
import { Button } from "../../components/button/button";
import { Combobox } from "../../components/combobox/combobox";
import { CopyButton } from "../../components/copy-button/copy-button";
import { Dialog, DialogContent, DialogTrigger } from "../../components/dialog/dialog";
import { DropdownMenu } from "../../components/dropdown-menu/dropdown-menu";
import { HoldToConfirm } from "../../components/hold-to-confirm/hold-to-confirm";
import { Input } from "../../components/input/input";
import { Item } from "../../components/item/item";
import { RadioCards } from "../../components/radio-cards/radio-cards";
import { SegmentedControl } from "../../components/segmented-control/segmented-control";
import { Select } from "../../components/select/select";
import { SlotText } from "../../components/slot-text/slot-text";
import { Switch } from "../../components/switch/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/table/table";
import { TagInput } from "../../components/tag-input/tag-input";
import { TextMorph } from "../../components/text-morph/text-morph";
import { ToastStack, ToastStackProvider, useToastStack } from "../../components/toast/toast";
import { UsageMeter, type UsageMeterSegment } from "../../components/usage-meter/usage-meter";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { glideProps, useIndicator } from "../../hooks/use-indicator";
import { cn } from "../../lib/utils";
import { useExpiring } from "../../hooks/use-expiring";
import { useElapsed } from "../../hooks/use-elapsed";
import { useControllable } from "../../hooks/use-controllable";
import styles from "./settings.module.css";
import { useNow } from "../../lib/now";

export type SettingsSection = "profile" | "workspace" | "members" | "billing" | "notifications" | "api" | "danger";
export type BillingPeriod = "monthly" | "yearly";

/** Everything the save bar saves: profile, workspace and email notifications. */
export interface SettingsValues {
  /** Human-readable name of this record. Required. */
  name: string;
  /** Email address shown for this person. Required. */
  email: string;
  /** IANA time zone for this person. Required. */
  timeZone: string;
  /** Optional BCP 47 language tag; not restricted to the suggestion list. */
  locale?: string;
  /** Workspace name. Omitted by default. */
  workspace?: string;
  /** Workspace URL slug. Omitted by default. */
  slug?: string;
  /** The person's photo as a URL or data URL; "" for none. Present (even empty) to offer upload in Profile: a chosen
   *  image is cropped to a square, kept in the draft and saved with everything else. */
  avatar?: string;
  /** The chosen appearance (an appearanceOptions value). Present to show the Appearance cards in Profile. */
  appearance?: string;
  /** Workspace security, shown in Workspace when present: everyone signs in with a second step. */
  requireTwoFactor?: boolean;
  /** Workspace security, shown in Workspace when present: only these email domains may join. */
  allowedDomains?: string[];
  /** Additional profile values, keyed by profileFields. */
  profile?: Record<string, string>;
  /** On or off per notification id; with notificationChannels, per `${notification}.${channel}`. */
  notifications: Record<string, boolean>;
}
/** An appearance card: its preview is drawn for the built-in system, dark and light, or pass your own. */
export interface SettingsAppearance {
  value: string;
  label: string;
  detail?: string;
  preview?: ReactNode;
}
/** A notification channel: a column of switches in the notification matrix. */
export interface SettingsChannel {
  id: string;
  label: string;
  icon?: ReactNode;
}
export interface SettingsProfileField {
  /** Stable identifier used to match this record across updates. Required. */
  id: string;
  /** Text displayed for this item. Required. */
  label: string;
  /** Whether an empty value is permitted. Omitted by default. */
  optional?: boolean;
  /** Supporting content describing this item. Omitted by default. */
  description?: string;
  /** Native autocomplete hint for this field. Omitted by default. */
  autoComplete?: string;
  /** Maximum number of characters accepted by the field. Omitted by default. */
  maxLength?: number;
  /** Returns a validation error for this field, or undefined to accept its value. Omitted by default. */
  validate?: (value: string) => string | undefined;
}

export interface SettingsMember {
  /** Stable identifier used to match this record across updates. Required. */
  id: string;
  /** Human-readable name of this record. Required. */
  name: string;
  /** Email address shown for this person. Required. */
  email: string;
  /** Role assigned to this person. Required. */
  role: string;
  /** URL of the person avatar. Omitted by default. */
  avatar?: string;
  /** Whether this member is awaiting invitation acceptance. Omitted by default. */
  pending?: boolean;
}
export interface SettingsRole {
  /** Value represented by this item. Required. */
  value: string;
  /** Text displayed for this item. Required. */
  label: string;
}
/** A plan's price per seat per month for each period; null when it is quoted by sales. */
export interface SettingsPlan {
  /** Stable identifier used to match this record across updates. Required. */
  id: string;
  /** Human-readable name of this record. Required. */
  name: string;
  /** Additional content describing this item. Omitted by default. */
  detail?: string;
  /** Monthly and yearly prices, or null when pricing is unavailable. Required. */
  price: { monthly: number; yearly: number } | null;
}
export interface SettingsUsage {
  /** Stable identifier used to match this record across updates. Required. */
  id: string;
  /** Text displayed for this item. Required. */
  label: string;
  /** Unit printed beside the amount. Omitted by default. */
  unit?: string;
  /** Maximum allowed amount for this allowance. Required. */
  limit: number;
  /** Fraction of the limit at which the usage warning starts. Omitted by default. */
  warnAt?: number;
  /** Parts that make up the measured usage. Required. */
  segments: UsageMeterSegment[];
}
/** A key as listed after creation: only its start is ever shown again. */
export interface SettingsApiKey {
  /** Stable identifier used to match this record across updates. Required. */
  id: string;
  /** Human-readable name of this record. Required. */
  name: string;
  /** Non-secret API key prefix shown for identification. Required. */
  prefix: string;
  /** Creation timestamp in milliseconds since the Unix epoch. Required. */
  created: number;
}
export interface SettingsNotification {
  /** Stable identifier used to match this record across updates. Required. */
  id: string;
  /** Text displayed for this item. Required. */
  label: string;
  /** Supporting content describing this item. Required. */
  description: string;
}

export type SettingsClassNames = Partial<
  Record<
    | "button"
    | "avatar"
    | "name"
    | "email"
    | "profileField"
    | "workspace"
    | "slug"
    | "timeZone"
    | "inviteEmails"
    | "role"
    | "dialog"
    | "table"
    | "tableHeader"
    | "tableBody"
    | "tableRow"
    | "confirmation"
    | "confirmationFooter"
    | "confirmationCancel"
    | "confirmationAction"
    | "memberActions"
    | "badge"
    | "period"
    | "plans"
    | "usage"
    | "notificationSwitch"
    | "copyKey"
    | "alert"
    | "keyName"
    | "delete"
    | "toasts"
    | "root"
    | "layout"
    | "navigation"
    | "heading"
    | "title"
    | "items"
    | "item"
    | "unsavedLabel"
    | "plate"
    | "fieldAttention"
    | "dirty"
    | "viewport"
    | "body"
    | "savedAt"
    | "column"
    | "photoRow"
    | "optional"
    | "domain"
    | "inviteIcon"
    | "inviteForm"
    | "inviteError"
    | "roleHeader"
    | "actionsHeader"
    | "actionsLabel"
    | "personCell"
    | "person"
    | "personBody"
    | "personName"
    | "personEmail"
    | "roleLabel"
    | "memberActionsIcon"
    | "planName"
    | "planChange"
    | "planDescription"
    | "wantedPlan"
    | "notification"
    | "notificationBody"
    | "notificationLabel"
    | "notificationDescription"
    | "keyCreateIcon"
    | "secretBody"
    | "secretRow"
    | "secret"
    | "keyForm"
    | "keysEmpty"
    | "key"
    | "keyIcon"
    | "keyBody"
    | "keyTitle"
    | "keyMeta"
    | "keyPrefix"
    | "keyCreated"
    | "danger"
    | "deleteError"
    | "announcement"
    | "saveRegion"
    | "saveBar"
    | "saveDescription"
    | "saveError"
    | "saved"
    | "invalid"
    | "section"
    | "sectionHeader"
    | "sectionIdentity"
    | "sectionHeading"
    | "sectionDescription"
    | "identity"
    | "identityName"
    | "identityMeta"
    | "group"
    | "panel"
    | "panelHeader"
    | "panelTitle"
    | "panelDescription"
    | "photo"
    | "photoActions"
    | "photoHint"
    | "photoError"
    | "zone"
    | "appearance"
    | "preview"
    | "matrix"
    | "security"
    | "saveIcon",
    string
  >
>;
export interface SettingsProps {
  /** Per-instance copy overrides UIRoot messages. */
  labels?: MessageLabels<typeof englishMessages>;
  /** Suggested language tags; any valid BCP 47 saved value remains supported. */
  localeOptions?: SettingsLocaleOption[];
  /** Currency for built-in plan prices. */
  currency?: string;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: SettingsClassNames;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Use tabs inside an app with its own navigation; none when the host routes sections: then the block sits flush in
   *  the host's page (its background, its left edge, its heading) and shows only the section's form. */
  navigation?: "rail" | "tabs" | "none";
  /** The heading over the section list (rail, tabs). Null leaves it to the host; with navigation none the host's page
   *  has the heading and this is not shown. */
  heading?: ReactNode | null;
  /** Beside the heading, outside it: a status the page owns, such as where saves are kept ("Saves stay in this
   *  browser"). Shown only with a heading. */
  headingAside?: ReactNode;
  /** Extra profile Inputs use the same draft, validation and save handler. */
  profileFields?: SettingsProfileField[];
  /** The section in view, controlled or not. */
  section?: SettingsSection;
  /** Initial visible settings section when uncontrolled. Defaults to "profile". */
  defaultSection?: SettingsSection;
  /** Reports visible settings section after a change; no callback by default. */
  onSectionChange?: (section: SettingsSection) => void;
  /** The saved values, controlled (update them from onValuesChange) or not. */
  values?: SettingsValues;
  /** Initial field values when uncontrolled. Required. */
  defaultValues: SettingsValues;
  /** Controlled pending edits over saved values; omitted by default to keep the draft locally. */
  draft?: Partial<SettingsValues>;
  /** Restored pending edits applied once when uncontrolled; defaults to no pending edits. */
  defaultDraft?: Partial<SettingsValues>;
  /** Reports pending edits on typing, discard or successful save; no callback by default. */
  onDraftChange?: (draft: Partial<SettingsValues>) => void;
  /** Reports field values after a change; no callback by default. */
  onValuesChange?: (values: SettingsValues) => void;
  /** Persist the draft. Reject to keep the save bar with your message. */
  onSave: (values: SettingsValues, changed: string[]) => Promise<void>;
  /** Shows "Change photo" next to the avatar. */
  onPhotoChange?: () => void;
  /** IANA zones for the time zone field; an empty list leaves the field out. */
  timeZones?: string[];
  /** The address the workspace URL sits under: "northline.example". */
  domain?: string;
  /** Email notifications with their switches. */
  notificationOptions?: SettingsNotification[];
  /** Channels (Email, Push, Slack): each notification gets a switch per channel, as a matrix. */
  notificationChannels?: SettingsChannel[];
  /** The Appearance cards, when values carry an appearance. */
  appearanceOptions?: SettingsAppearance[];
  /** Members, controlled or not; the Members section appears with them. */
  members?: SettingsMember[];
  /** Initial member records; omitted by default to hide the members section unless members is supplied. */
  defaultMembers?: SettingsMember[];
  /** Reports member records after a change; no callback by default. */
  onMembersChange?: (members: SettingsMember[]) => void;
  /** Roles that can be given; "owner" is shown but never offered. */
  roles?: SettingsRole[];
  /** Send invitations; resolve with the new (pending) members. */
  onInvite?: (emails: string[], role: string) => Promise<SettingsMember[]>;
  /** Reports role after a change; no callback by default. */
  onRoleChange?: (memberId: string, role: string) => Promise<void>;
  /** Removes the specified workspace member; no handler by default. */
  onRemoveMember?: (memberId: string) => Promise<void>;
  /** Plans; the Billing section appears with them. */
  plans?: SettingsPlan[];
  /** Controlled subscribed plan id; omit to use defaultPlan. */
  plan?: string;
  /** Initial subscribed plan id; defaults to the first offered plan, then an empty string. */
  defaultPlan?: string;
  /** Controlled billing period; omit to use defaultPeriod. */
  period?: BillingPeriod;
  /** Initial billing period when uncontrolled; defaults to yearly. */
  defaultPeriod?: BillingPeriod;
  /** Reports the billing period after onPlanChange succeeds; no callback by default. */
  onPeriodChange?: (period: BillingPeriod) => void;
  /** Change plan or billing period; resolve once billing has it. */
  onPlanChange?: (plan: string, period: BillingPeriod) => Promise<void>;
  /** Seats the plan includes (the seats meter counts members). */
  seats?: number;
  /** Other metered allowances. */
  usage?: SettingsUsage[];
  /** API keys, controlled or not; the API keys section appears with them. */
  apiKeys?: SettingsApiKey[];
  /** Initial API key records; omitted by default to hide that section unless apiKeys is supplied. */
  defaultApiKeys?: SettingsApiKey[];
  /** Reports API keys after a change; no callback by default. */
  onApiKeysChange?: (keys: SettingsApiKey[]) => void;
  /** Create a key; resolve with it and its secret, which is shown once. */
  onCreateKey?: (name: string) => Promise<{ key: SettingsApiKey; secret: string }>;
  /** Revokes the specified API key; no handler by default. */
  onRevokeKey?: (keyId: string) => Promise<void>;
  /** Schedule the workspace for deletion; the Danger zone appears with it. */
  onDeleteWorkspace?: () => Promise<void>;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLDivElement>;
}

export interface SettingsLocaleOption {
  value: string;
  label?: string;
}
export const SETTINGS_LOCALE_OPTIONS: SettingsLocaleOption[] = [
  "en-US",
  "en-GB",
  "de-DE",
  "fr-FR",
  "es-ES",
  "ja-JP",
].map((value) => ({ value }));
const ROLES = (i18n: Translator<typeof englishMessages>): SettingsRole[] => [
  { value: "owner", label: i18n("roleOwner") },
  { value: "admin", label: i18n("roleAdmin") },
  { value: "member", label: i18n("roleMember") },
  { value: "viewer", label: i18n("roleViewer") },
];
const ZONES = [
  "Europe/Berlin",
  "Europe/London",
  "America/New_York",
  "America/Los_Angeles",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
  "UTC",
];
const APPEARANCES = (i18n: Translator<typeof englishMessages>): SettingsAppearance[] => [
  { value: "system", label: i18n("appearanceSystem"), detail: i18n("appearanceSystemDetail") },
  { value: "dark", label: i18n("appearanceDark"), detail: i18n("appearanceDarkDetail") },
  { value: "light", label: i18n("appearanceLight"), detail: i18n("appearanceLightDetail") },
];
/** The channel icons a matrix shows when a channel brings none. */
export const SETTINGS_CHANNEL_ICONS: Record<string, ReactNode> = {
  email: <Mail />,
  push: <Smartphone />,
  slack: <MessageSquare />,
};
const NOTIFICATIONS = (i18n: Translator<typeof englishMessages>): SettingsNotification[] => [
  { id: "digest", label: i18n("digest"), description: i18n("digestDescription") },
  { id: "mentions", label: i18n("mentions"), description: i18n("mentionsDescription") },
  { id: "incidents", label: i18n("incidents"), description: i18n("incidentsDescription") },
  { id: "product", label: i18n("product"), description: i18n("productDescription") },
];
const ICONS: Record<SettingsSection, ReactNode> = {
  profile: <User className="size-4" />,
  workspace: <Building2 className="size-4" />,
  members: <Users className="size-4" />,
  billing: <CreditCard className="size-4" />,
  notifications: <Bell className="size-4" />,
  api: <KeyRound className="size-4" />,
  danger: <ShieldAlert className="size-4" />,
};
const LABELS = (i18n: Translator<typeof englishMessages>): Record<SettingsSection, string> => ({
  profile: i18n("profile"),
  workspace: i18n("workspace"),
  members: i18n("members"),
  billing: i18n("billing"),
  notifications: i18n("notifications"),
  api: i18n("apiKeys"),
  danger: i18n("dangerZone"),
});
function localizedFIELD_NAMES(i18n: Translator<typeof englishMessages>): Record<string, string> {
  return {
    locale: "locale",
    name: "name",
    email: "email",
    timeZone: i18n("timeZone2"),
    workspace: i18n("workspaceName2"),
    slug: i18n("workspaceURL"),
    avatar: "photo",
    appearance: "appearance",
    requireTwoFactor: i18n("twoStepSignIn"),
    allowedDomains: i18n("signInDomains2"),
  };
}
/** The workspace fields; every other draft field belongs to Profile (or Notifications). */
const WORKSPACE_FIELDS = ["workspace", "slug", "requireTwoFactor", "allowedDomains"];
const same = (a: unknown, b: unknown) =>
  Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((v, i) => v === b[i]) : a === b;
/** What it is in a time zone now, in the reader's locale, and its offset: "14:05", "GMT+2". */
function zoneNow(zone: string, now: number | null, locale?: string) {
  if (now === null) return null;
  try {
    const time = dateFormatter(locale, { timeZone: zone, hour: "2-digit", minute: "2-digit" }).format(now);
    const offset =
      dateFormatter("en-US", { timeZone: zone, timeZoneName: "shortOffset" })
        .formatToParts(now)
        .find((p) => p.type === "timeZoneName")?.value ?? "";
    return { time, offset: offset.replace(/^GMT$/, "GMT+0") };
  } catch {
    return null;
  }
}
/** A chosen image, cropped to its centre square and scaled to 192 px, as a data URL small enough to keep. */
async function squarePhoto(file: File) {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 192;
  canvas
    .getContext("2d")
    ?.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 192, 192);
  bitmap.close();
  return canvas.toDataURL("image/webp", 0.86);
}
const validLocale = (value: string) => {
  try {
    return Intl.getCanonicalLocales(value).length === 1;
  } catch {
    return false;
  }
};
const isEmail = (v: string) => /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v.trim());
const message = (e: unknown, fallback: string) => (e instanceof Error && e.message ? e.message : fallback);

/**
 * Workspace settings: a section list and one section at a time. Profile, workspace and notification edits collect in
 * a draft and a save bar offers Save or Discard; your onSave's promise drives it. Invites, role changes, plan changes,
 * keys and deletion each call their own handler and confirm with a toast; destructive ones ask first.
 */
export function Settings(props: SettingsProps) {
  return (
    <ToastStackProvider>
      <SettingsBody {...props} />
    </ToastStackProvider>
  );
}

function SettingsBody({
  labels,
  localeOptions: localeOptionsProp,
  currency = "USD",
  navigation = "rail",
  heading: headingProp,
  headingAside,
  profileFields = [],
  section: sectionProp,
  defaultSection = "profile",
  onSectionChange,
  values,
  defaultValues,
  draft: draftProp,
  defaultDraft = {},
  onDraftChange,
  onValuesChange,
  onSave,
  onPhotoChange,
  timeZones = ZONES,
  domain = "app.example.com",
  notificationOptions: notificationOptionsProp,
  notificationChannels,
  appearanceOptions: appearanceOptionsProp,
  members: membersProp,
  defaultMembers,
  onMembersChange,
  roles: rolesProp,
  onInvite,
  onRoleChange,
  onRemoveMember,
  plans,
  plan: planProp,
  defaultPlan,
  period: periodProp,
  defaultPeriod = "yearly",
  onPeriodChange,
  onPlanChange,
  seats,
  usage = [],
  apiKeys: keysProp,
  defaultApiKeys,
  onApiKeysChange,
  onCreateKey,
  onRevokeKey,
  onDeleteWorkspace,
  className,
  classNames,
  style,
  ref,
}: SettingsProps) {
  const i18n = useMessages("settings", englishMessages, labels);
  const localeOptions = localeOptionsProp ?? SETTINGS_LOCALE_OPTIONS;
  const heading = headingProp === undefined ? i18n("heading") : headingProp;
  const notificationOptions = notificationOptionsProp ?? NOTIFICATIONS(i18n);
  const appearanceOptions = appearanceOptionsProp ?? APPEARANCES(i18n);
  const roles = rolesProp ?? ROLES(i18n);
  const sectionLabels = LABELS(i18n);
  const day = (value: number) => i18n.date(value, { month: "short", day: "numeric", year: "numeric" });

  const { toast } = useToastStack();
  const root = useRef<HTMLDivElement | null>(null);
  const localeField = useRef<HTMLButtonElement>(null);
  const composedRef = useComposedRef(root, ref);
  const pendingFocus = useRef<string | null>(null);
  const hasWorkspace =
    (values ?? defaultValues).workspace !== undefined || (values ?? defaultValues).slug !== undefined;
  const hasMembers = !!(membersProp ?? defaultMembers);
  const hasKeys = !!(keysProp ?? defaultApiKeys);
  const sections: SettingsSection[] = [
    "profile",
    "notifications",
    ...(hasWorkspace ? ["workspace" as const] : []),
    ...(hasMembers ? ["members" as const] : []),
    ...(plans?.length ? ["billing" as const] : []),
    ...(hasKeys ? ["api" as const] : []),
    ...(onDeleteWorkspace ? ["danger" as const] : []),
  ];
  const [sectionRaw, setSection] = useControllable(sectionProp, defaultSection, onSectionChange);
  const section = sections.includes(sectionRaw) ? sectionRaw : "profile";
  // the chosen section's plate travels between items (and stretches toward the new one) instead of switching off here
  // and on there; a reflow (the rail becoming a row of tabs) places it without travel
  const [itemsRef, plate] = useIndicator<HTMLDivElement>('[data-slot="item"][data-state="selected"]');

  // ── the draft: edits over the saved values ─────────────────────────────────
  const [saved, setSaved] = useControllable(values, defaultValues, onValuesChange);
  const [edits, setEdits] = useControllable(draftProp, defaultDraft, onDraftChange);
  const draft: SettingsValues = {
    ...saved,
    ...edits,
    notifications: { ...saved.notifications, ...edits.notifications },
    profile: { ...saved.profile, ...edits.profile },
  };
  const hasAvatar = saved.avatar !== undefined;
  const hasAppearance = saved.appearance !== undefined;
  const hasSecurity = saved.requireTwoFactor !== undefined || saved.allowedDomains !== undefined;
  // with channels each notification has a switch per channel: "digest.email"
  const notificationKeys = notificationChannels?.length
    ? notificationOptions.flatMap((n) => notificationChannels.map((c) => `${n.id}.${c.id}`))
    : notificationOptions.map((n) => n.id);
  const changed = [
    ...(Object.keys(localizedFIELD_NAMES(i18n)) as (keyof ReturnType<typeof localizedFIELD_NAMES>)[]).filter(
      (k) => !same(draft[k as keyof SettingsValues], saved[k as keyof SettingsValues]),
    ),
    ...profileFields
      .filter((field) => (draft.profile?.[field.id] ?? "") !== (saved.profile?.[field.id] ?? ""))
      .map((field) => `profile.${field.id}`),
    ...notificationKeys
      .filter((key) => !!draft.notifications[key] !== !!saved.notifications[key])
      .map((key) => `notifications.${key}`),
  ];
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<{ message: string; field?: string } | null>(null);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [showSaved, setShowSaved] = useExpiring<true>(1600);
  const [announcement, setAnnouncement] = useState("");
  const saveBarRef = useRef<HTMLDivElement>(null);
  const [toastBottom, setToastBottom] = useState(0);
  const saveBarVisible = changed.length > 0 || showSaved;
  const barState = saveError ? "failed" : saving ? "saving" : showSaved && !changed.length ? "saved" : "dirty";
  useLayoutEffect(() => {
    const bar = saveBarRef.current,
      host = root.current;
    if (!saveBarVisible || !bar || !host) return;
    const measure = () =>
      setToastBottom(Math.max(0, host.getBoundingClientRect().bottom - bar.getBoundingClientRect().top));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    observer.observe(host);
    host.addEventListener("scroll", measure, true);
    return () => {
      observer.disconnect();
      host.removeEventListener("scroll", measure, true);
    };
  }, [saveBarVisible]);

  const fieldSection = (key: string): SettingsSection =>
    key.startsWith("notifications.") ? "notifications" : WORKSPACE_FIELDS.includes(key) ? "workspace" : "profile";
  const knownFields = [
    "locale",
    "name",
    "email",
    ...(hasAvatar ? ["avatar"] : []),
    ...(hasWorkspace ? ["workspace", "slug"] : []),
    ...profileFields.map((field) => `profile.${field.id}`),
  ];
  const clearFieldError = (key: string) => setSaveError((error) => (error?.field === key ? null : error));
  const set = <K extends keyof SettingsValues>(key: K, value: SettingsValues[K]) => {
    setEdits((edits) => ({ ...edits, [key]: value }));
    setShowSaved(null);
    clearFieldError(key);
  };
  const setProfile = (key: string, value: string) => {
    setEdits((edits) => ({ ...edits, profile: { ...edits.profile, [key]: value } }));
    setShowSaved(null);
    clearFieldError(`profile.${key}`);
  };
  const errors: Record<string, string | undefined> = {
    locale: draft.locale !== undefined && !validLocale(draft.locale) ? i18n("localeInvalid") : undefined,
    name: draft.name.trim() ? undefined : i18n("nameRequired"),
    email: isEmail(draft.email) ? undefined : i18n("emailInvalid"),
    ...(hasWorkspace
      ? {
          workspace: draft.workspace?.trim() ? undefined : i18n("workspaceRequired"),
          slug: /^[a-z0-9-]{3,32}$/.test(draft.slug ?? "") ? undefined : i18n("slugInvalid"),
        }
      : {}),
    ...Object.fromEntries(
      profileFields.map((field) => {
        const value = draft.profile?.[field.id] ?? "";
        return [
          `profile.${field.id}`,
          !field.optional && !value.trim()
            ? i18n("fieldRequired", { field: field.label })
            : field.optional && !value.trim()
              ? undefined
              : field.validate?.(value),
        ];
      }),
    ),
  };
  const invalid = Object.values(errors).some(Boolean);
  if (saveError?.field) errors[saveError.field] = saveError.message;
  const focusHeading = () =>
    root.current?.querySelector<HTMLElement>('[data-slot="settings-section-heading"]')?.focus({ preventScroll: true });
  const focusField = (field: string) =>
    field === "locale"
      ? localeField.current?.focus()
      : root.current?.querySelector<HTMLElement>(`[data-settings-field="${CSS.escape(field)}"]`)?.focus();
  useEffect(() => {
    const selected = root.current?.querySelector<HTMLElement>('[data-slot="item"][data-state="selected"]');
    const row = selected?.parentElement;
    if (selected && row && row.scrollWidth > row.clientWidth) {
      const target = selected.getBoundingClientRect();
      const viewport = row.getBoundingClientRect();
      // Scroll this row only. scrollIntoView would also move the host page when the block is in a preview frame.
      if (target.left < viewport.left) row.scrollBy({ left: target.left - viewport.left });
      else if (target.right > viewport.right) row.scrollBy({ left: target.right - viewport.right });
    }
    if (pendingFocus.current) {
      focusField(pendingFocus.current);
      pendingFocus.current = null;
    }
  }, [section]);
  const elapsed = useElapsed(saving);
  useEffect(() => {
    if (saving) {
      setAnnouncement(i18n("saving"));
      return;
    }
    if (!changed.length) return;
    const timer = setTimeout(() => setAnnouncement(i18n("unsavedCount", { count: changed.length })), 500);
    return () => clearTimeout(timer);
  }, [changed.length, saving, i18n]);
  async function save() {
    if (invalid || saving) return;
    const submitted = { ...draft, name: draft.name.trim(), email: draft.email.trim() };
    const submittedEdits = edits;
    setSaving(true);
    setSaveError(null);
    try {
      await onSave(submitted, changed);
      setSaved(submitted);
      // A handler may be pending while the person keeps typing. Only remove the edits it actually saved.
      setEdits((latest) => {
        const remaining = { ...latest };
        for (const key of Object.keys(submittedEdits) as (keyof SettingsValues)[]) {
          if (key === "profile" || key === "notifications") {
            const values: Record<string, string | boolean> = { ...latest[key] };
            for (const id of Object.keys(submittedEdits[key] ?? {})) {
              if (latest[key]?.[id] === submittedEdits[key]?.[id]) delete values[id];
            }
            if (Object.keys(values).length) Object.assign(remaining, { [key]: values });
            else delete remaining[key];
          } else if (latest[key] === submittedEdits[key]) delete remaining[key];
        }
        return remaining;
      });
      setSavedAt(new Date());
      setShowSaved(true);
      setAnnouncement(i18n("saved"));
      focusHeading();
    } catch (error) {
      const tagged = error as { field?: string };
      const field = tagged?.field && knownFields.includes(tagged.field) ? tagged.field : undefined;
      setSaveError({ message: message(error, i18n("saveFailed")), field });
      if (field && fieldSection(field) === section) requestAnimationFrame(() => focusField(field));
    } finally {
      setSaving(false);
    }
  }
  const discard = () => {
    setEdits({});
    setSaveError(null);
    setShowSaved(null);
    setAnnouncement(i18n("changesDiscarded"));
    focusHeading();
  };
  const goToField = () => {
    if (!saveError?.field) return;
    pendingFocus.current = saveError.field;
    setSection(fieldSection(saveError.field));
  };

  // ── photo and clock ───────────────────────────────────────────────────────
  const photoInput = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [dropping, setDropping] = useState(false);
  async function pickPhoto(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError(i18n("photoNotImage"));
      return;
    }
    try {
      set("avatar", await squarePhoto(file));
      setPhotoError(null);
    } catch {
      setPhotoError(i18n("photoUnreadable"));
    }
  }
  // the time zone field says what time it is there; it moves on at each new minute, not on a running timer. The clock
  // is read only in the browser (useNow: null on the server and while hydrating), so a server-rendered page can show
  // this screen: Next.js 16 refused to prerender it while the first render read Date.now() (3 Nov free-path run)
  const firstNow = useNow();
  const [tick, setTick] = useState<number | null>(null);
  const now = tick ?? firstNow;
  useEffect(() => {
    if (now === null || section !== "profile" || !timeZones.length) return;
    const timer = setTimeout(() => setTick(Date.now()), 60_000 - (Date.now() % 60_000) + 50);
    return () => clearTimeout(timer);
  }, [now, section, timeZones.length]);
  const zone = zoneNow(draft.timeZone, now, i18n.locale);

  // ── members ───────────────────────────────────────────────────────────────
  const [members, setMembers] = useControllable(membersProp, defaultMembers ?? [], onMembersChange);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invite, setInvite] = useState<string[]>([]);
  const [inviteRole, setInviteRole] = useState(
    roles.find((r) => r.value === "member")?.value ?? roles.at(-1)?.value ?? "",
  );
  const [inviting, setInviting] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<SettingsMember | null>(null);
  const [busyRemove, setBusyRemove] = useState(false);
  const roleLabel = (v: string) => roles.find((r) => r.value === v)?.label ?? v;
  async function sendInvites() {
    if (!onInvite || !invite.length) return;
    setInviting(true);
    setInviteError(null);
    try {
      const added = await onInvite(invite, inviteRole);
      setMembers((current) => [...current, ...added]);
      toast({
        type: "success",
        title: i18n("invitationsSent", { count: added.length }),
        description: i18n("invitationExpiry"),
      });
      setInvite([]);
      setInviteOpen(false);
    } catch (e) {
      setInviteError(message(e, i18n("inviteFailed")));
    } finally {
      setInviting(false);
    }
  }
  const roleRequests = useRef(new Map<string, symbol>());
  async function changeRole(m: SettingsMember, role: string) {
    const request = Symbol();
    roleRequests.current.set(m.id, request);
    setMembers((current) => current.map((x) => (x.id === m.id ? { ...x, role } : x)));
    try {
      await onRoleChange?.(m.id, role);
      if (roleRequests.current.get(m.id) !== request) return;
      toast({ type: "success", title: i18n("roleChanged", { name: m.name, value: roleLabel(role) }) });
    } catch (e) {
      if (roleRequests.current.get(m.id) !== request) return;
      setMembers((current) => current.map((x) => (x.id === m.id && x.role === role ? { ...x, role: m.role } : x)));
      toast({
        type: "error",
        title: i18n("roleChangeFailed", { name: m.name }),
        description: message(e, i18n("retry")),
      });
    } finally {
      if (roleRequests.current.get(m.id) === request) roleRequests.current.delete(m.id);
    }
  }
  async function removeMember() {
    if (!removing) return;
    setBusyRemove(true);
    try {
      await onRemoveMember?.(removing.id);
      setMembers((current) => current.filter((x) => x.id !== removing.id));
      toast({
        type: "success",
        title: removing.pending
          ? i18n("invitationWithdrawn", { email: removing.email })
          : i18n("memberRemoved", { name: removing.name }),
      });
      setRemoving(null);
    } catch (e) {
      toast({ type: "error", title: i18n("removeFailed"), description: message(e, i18n("retry")) });
    } finally {
      setBusyRemove(false);
    }
  }

  // ── billing ───────────────────────────────────────────────────────────────
  const [plan, setPlan] = useControllable(planProp, defaultPlan ?? plans?.[0]?.id ?? "", undefined);
  const [period, setPeriod] = useControllable<BillingPeriod>(periodProp, defaultPeriod, onPeriodChange);
  const [choice, setChoice] = useState<{ plan: string; period: BillingPeriod } | null>(null);
  const [switching, setSwitching] = useState(false);
  const wanted = choice ?? { plan, period };
  const pending = wanted.plan !== plan || wanted.period !== period;
  const planName = (id: string) => plans?.find((p) => p.id === id)?.name ?? id;
  const yearlySaving = Math.max(
    0,
    ...(plans ?? []).map((p) =>
      p.price && p.price.monthly > 0 ? Math.round((1 - p.price.yearly / p.price.monthly) * 100) : 0,
    ),
  );
  async function switchPlan() {
    setSwitching(true);
    try {
      await onPlanChange?.(wanted.plan, wanted.period);
      setPlan(wanted.plan);
      setPeriod(wanted.period);
      setChoice(null);
      toast({
        type: "success",
        title: i18n("planChanged", {
          value: planName(wanted.plan),
          period: i18n(wanted.period === "monthly" ? "monthlyPeriod" : "yearlyPeriod"),
        }),
      });
    } catch (e) {
      toast({ type: "error", title: i18n("planChangeFailed"), description: message(e, i18n("retry")) });
    } finally {
      setSwitching(false);
    }
  }

  // ── API keys ──────────────────────────────────────────────────────────────
  const [keys, setKeys] = useControllable(keysProp, defaultApiKeys ?? [], onApiKeysChange);
  const [keyOpen, setKeyOpen] = useState(false);
  const [keyName, setKeyName] = useState("");
  const [creating, setCreating] = useState(false);
  const [keyError, setKeyError] = useState<string | null>(null);
  const [secret, setSecret] = useState<{ name: string; value: string } | null>(null);
  const [revoking, setRevoking] = useState<SettingsApiKey | null>(null);
  const [busyRevoke, setBusyRevoke] = useState(false);
  const changeKeyOpen = (open: boolean) => {
    setKeyOpen(open);
    if (!open) {
      setSecret(null);
      setKeyError(null);
      setKeyName("");
    }
  };
  async function createKey() {
    if (!onCreateKey) return;
    if (!keyName.trim()) {
      setKeyError(i18n("keyNameRequired"));
      return;
    }
    setCreating(true);
    setKeyError(null);
    try {
      const { key, secret: value } = await onCreateKey(keyName.trim());
      setKeys((current) => [...current, key]);
      setSecret({ name: key.name, value });
      setKeyName("");
    } catch (e) {
      setKeyError(message(e, i18n("keyFailed")));
    } finally {
      setCreating(false);
    }
  }
  async function revokeKey() {
    if (!revoking) return;
    setBusyRevoke(true);
    try {
      await onRevokeKey?.(revoking.id);
      setKeys((current) => current.filter((k) => k.id !== revoking.id));
      toast({
        type: "success",
        title: i18n("revoked", { name: revoking.name }),
        description: i18n("keyRevokedDescription"),
      });
      setRevoking(null);
    } catch (e) {
      toast({
        type: "error",
        title: i18n("keyRevokeFailed", { name: revoking.name }),
        description: message(e, i18n("retry")),
      });
    } finally {
      setBusyRevoke(false);
    }
  }

  // ── danger zone ───────────────────────────────────────────────────────────
  const [deletion, setDeletion] = useState<"idle" | "working" | "scheduled" | "failed">("idle");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  async function deleteWorkspace() {
    if (!onDeleteWorkspace) return;
    setDeletion("working");
    setDeleteError(null);
    try {
      await onDeleteWorkspace();
      setDeletion("scheduled");
      toast({
        type: "warning",
        title: i18n("deletionScheduledToast"),
        description: i18n("deletionCancellationWindow"),
      });
    } catch (e) {
      setDeletion("failed");
      setDeleteError(message(e, i18n("deleteFailed")));
    }
  }

  const active = members.filter((m) => !m.pending).length;
  const invited = members.length - active;

  return (
    <div
      ref={composedRef}
      style={style}
      data-slot="settings"
      data-navigation={navigation}
      data-section={section}
      className={cn(
        "@container relative min-h-0 text-ink",
        // its own screen fills the height and scrolls inside; inside your page it flows with the page
        navigation !== "none" && "h-full bg-canvas",
        styles.root,
        classNames?.root,
        className,
      )}
    >
      <div data-slot="settings-layout" className={cn(styles.layout, classNames?.layout)}>
        {navigation !== "none" && (
          <nav
            data-slot="settings-navigation"
            aria-label={i18n("navigationLabel")}
            className={cn(styles.navigation, classNames?.navigation)}
          >
            {heading != null && (
              <div data-slot="settings-heading" className={cn(styles.heading, classNames?.heading)}>
                <h1
                  data-slot="settings-title"
                  className={cn(
                    "font-display text-2xl font-title tracking-[var(--pui-tracking-display)]",
                    classNames?.title,
                  )}
                >
                  {heading}
                </h1>
                {headingAside}
              </div>
            )}
            {hasWorkspace && (
              // whose settings these are: the workspace, its plan and its people, above the list
              <div data-slot="settings-identity" className={cn(styles.identity, classNames?.identity)}>
                <Avatar className={classNames?.avatar} name={saved.workspace || "?"} shape="square" size="md" />
                <span className="min-w-0">
                  <span
                    data-slot="settings-identityName"
                    className={cn("block truncate text-sm text-ink", classNames?.identityName)}
                  >
                    {saved.workspace}
                  </span>
                  <span
                    data-slot="settings-identityMeta"
                    className={cn("block truncate text-xs text-ink-3", classNames?.identityMeta)}
                  >
                    {[
                      plans?.length ? planName(plan) : null,
                      hasMembers ? i18n("identityMembers", { count: active }) : null,
                    ]
                      .filter(Boolean)
                      .join(" · ") || domain}
                  </span>
                </span>
              </div>
            )}
            <div ref={itemsRef} data-slot="settings-items" className={cn(styles.items, classNames?.items)}>
              {plate && (
                <span
                  aria-hidden="true"
                  data-slot="settings-plate"
                  className={cn("glide glide-2d", styles.plate, classNames?.plate)}
                  {...glideProps(plate)}
                  data-ready={plate.ready && plate.cause === "choice" ? "" : undefined}
                />
              )}
              {sections.map((s) => [
                // in the rail the list falls into the person's own sections and the workspace's
                hasWorkspace && (s === "profile" || s === "workspace") && (
                  <span
                    key={`group-${s}`}
                    aria-hidden="true"
                    data-slot="settings-group"
                    className={cn("text-overline text-ink-3", styles.group, classNames?.group)}
                  >
                    {s === "profile" ? i18n("groupAccount") : i18n("workspace")}
                  </span>
                ),
                <Item
                  key={s}
                  size="sm"
                  media={ICONS[s]}
                  title={
                    <>
                      {sectionLabels[s]}
                      {changed.some((key) => fieldSection(key) === s) && (
                        <span data-slot="settings-unsavedLabel" className={cn("sr-only", classNames?.unsavedLabel)}>
                          {" "}
                          {i18n("unsaved")}
                        </span>
                      )}
                    </>
                  }
                  meta={
                    saveError?.field && fieldSection(saveError.field) === s ? (
                      <span
                        data-slot="settings-fieldAttention"
                        className={cn("text-red", classNames?.fieldAttention)}
                        aria-label={i18n("fieldNeedsAttention")}
                      >
                        ▲
                      </span>
                    ) : changed.some((key) => fieldSection(key) === s) ? (
                      <span
                        data-slot="settings-dirty"
                        data-state="dirty"
                        className={cn("block size-1.5 rounded-full bg-accent", classNames?.dirty)}
                        aria-hidden
                      />
                    ) : undefined
                  }
                  selected={section === s}
                  onSelect={() => setSection(s)}
                  className={cn("shrink-0", styles.item, classNames?.item)}
                />,
              ])}
            </div>
          </nav>
        )}

        <div
          data-slot="settings-viewport"
          className={cn(
            "relative flex min-h-0 min-w-0 flex-col",
            // inside your page the page scrolls, so the save bar floats at the bottom of the window while you edit
            navigation !== "none" && "overflow-y-auto",
            classNames?.viewport,
          )}
        >
          <div data-slot="settings-body" className={cn("min-h-0 flex-1", classNames?.body)}>
            <SavedCaption.Provider
              value={
                savedAt && (
                  <p
                    data-slot="settings-saved-at"
                    className={cn("text-caption text-ink-3 tabular-nums", classNames?.savedAt)}
                  >
                    {i18n("savedAt", { value: i18n.date(savedAt, { hour: "2-digit", minute: "2-digit" }) })}
                  </p>
                )
              }
            >
              <FlatPanels.Provider value={navigation === "none"}>
                <div data-slot="settings-column" className={cn(styles.column, classNames?.column)}>
                  {section === "profile" && (
                    <Section
                      classNames={classNames}
                      title={i18n("profile")}
                      description={hasAppearance ? i18n("profileAppearanceDescription") : i18n("profileDescription")}
                    >
                      <Panel classNames={classNames}>
                        <div className={cn(hasAvatar || onPhotoChange ? styles.identityGrid : "grid gap-4")}>
                          <div
                            data-slot="settings-photoRow"
                            data-state={dropping ? "dropping" : undefined}
                            className={cn(styles.photo, navigation !== "none" && "m-inset", classNames?.photoRow)}
                            onDragOver={
                              hasAvatar
                                ? (e) => {
                                    e.preventDefault();
                                    setDropping(true);
                                  }
                                : undefined
                            }
                            onDragLeave={hasAvatar ? () => setDropping(false) : undefined}
                            onDrop={
                              hasAvatar
                                ? (e) => {
                                    e.preventDefault();
                                    setDropping(false);
                                    void pickPhoto(e.dataTransfer.files[0]);
                                  }
                                : undefined
                            }
                          >
                            <Avatar
                              // a new photo arrives (keyed by it, so typing a name never replays this)
                              key={draft.avatar || "initials"}
                              className={cn(styles.photoAvatar, draft.avatar && "enter-scale", classNames?.avatar)}
                              name={draft.name || "?"}
                              src={draft.avatar || undefined}
                              size="xl"
                            />
                            {hasAvatar ? (
                              <div
                                data-slot="settings-photoActions"
                                className={cn("flex flex-wrap gap-1", classNames?.photoActions)}
                              >
                                <input
                                  ref={photoInput}
                                  type="file"
                                  accept="image/*"
                                  hidden
                                  data-settings-field="avatar"
                                  onChange={(e) => {
                                    void pickPhoto(e.target.files?.[0]);
                                    e.target.value = "";
                                  }}
                                />
                                <Button
                                  className={classNames?.button}
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => photoInput.current?.click()}
                                >
                                  <ImageUp className="size-4" />
                                  {draft.avatar ? i18n("photoChange") : i18n("photoUpload")}
                                </Button>
                                {draft.avatar && (
                                  <Button
                                    className={classNames?.button}
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => set("avatar", "")}
                                  >
                                    {i18n("remove")}
                                  </Button>
                                )}
                              </div>
                            ) : (
                              onPhotoChange && (
                                <Button
                                  className={classNames?.button}
                                  variant="secondary"
                                  size="sm"
                                  onClick={onPhotoChange}
                                >
                                  {i18n("changePhoto")}
                                </Button>
                              )
                            )}
                            {hasAvatar &&
                              (photoError || errors.avatar ? (
                                <p
                                  data-slot="settings-photoError"
                                  role="alert"
                                  className={cn("text-xs text-red", classNames?.photoError)}
                                >
                                  {photoError ?? errors.avatar}
                                </p>
                              ) : (
                                <p
                                  data-slot="settings-photoHint"
                                  className={cn("text-xs text-ink-3", classNames?.photoHint)}
                                >
                                  {i18n("photoHint")}
                                </p>
                              ))}
                          </div>
                          <div className={styles.fields}>
                            <Input
                              className={classNames?.name}
                              label={i18n("name")}
                              data-settings-field="name"
                              required
                              autoComplete="name"
                              value={draft.name}
                              onChange={(e) => set("name", e.target.value)}
                              error={errors.name}
                            />
                            <Input
                              className={classNames?.email}
                              label={i18n("email")}
                              data-settings-field="email"
                              required
                              dir="ltr"
                              type="email"
                              autoComplete="email"
                              value={draft.email}
                              onChange={(e) => set("email", e.target.value)}
                              error={errors.email}
                              description={i18n("emailDescription")}
                            />
                            {profileFields.map((field) => (
                              <Input
                                className={classNames?.profileField}
                                key={field.id}
                                label={
                                  <>
                                    {field.label}
                                    {field.optional && (
                                      <span
                                        data-slot="settings-optional"
                                        className={cn("text-ink-3", classNames?.optional)}
                                      >
                                        {" "}
                                        {i18n("optional")}
                                      </span>
                                    )}
                                  </>
                                }
                                data-settings-field={`profile.${field.id}`}
                                name={field.id}
                                required={!field.optional}
                                autoComplete={field.autoComplete}
                                maxLength={field.maxLength}
                                description={field.description}
                                value={draft.profile?.[field.id] ?? ""}
                                onChange={(event) => setProfile(field.id, event.target.value)}
                                error={errors[`profile.${field.id}`]}
                              />
                            ))}
                            {timeZones.length > 0 && (
                              <Combobox
                                className={classNames?.timeZone}
                                label={i18n("timeZone")}
                                options={timeZones.map((z) => {
                                  const there = zoneNow(z, now, i18n.locale);
                                  return {
                                    value: z,
                                    label: z.replace(/_/g, " "),
                                    description: there ? `${there.time} · ${there.offset}` : undefined,
                                    keywords: there ? [there.offset] : undefined,
                                  };
                                })}
                                value={draft.timeZone}
                                onValueChange={(v) => v && set("timeZone", v)}
                                description={
                                  zone ? (
                                    <span
                                      data-slot="settings-zone"
                                      className={cn("inline-flex items-center gap-1.5", classNames?.zone)}
                                    >
                                      <Clock className="size-3.5" aria-hidden="true" />
                                      <span className="tabular-nums">
                                        {i18n("zoneNow", { time: zone.time, offset: zone.offset })}
                                      </span>
                                    </span>
                                  ) : (
                                    i18n("timeZoneDescription")
                                  )
                                }
                              />
                            )}
                            {(draft.locale !== undefined || localeOptionsProp !== undefined) && (
                              <Select
                                ref={localeField}
                                label={i18n("locale")}
                                description={i18n("localeDescription")}
                                name="locale"
                                value={draft.locale ?? i18n.locale}
                                onValueChange={(value) => set("locale", value)}
                                error={errors.locale}
                                options={[
                                  ...localeOptions,
                                  ...(!localeOptions.some((o) => o.value === (draft.locale ?? i18n.locale))
                                    ? [{ value: draft.locale ?? i18n.locale }]
                                    : []),
                                ].map((option) => ({
                                  value: option.value,
                                  label:
                                    option.label ??
                                    (validLocale(option.value)
                                      ? new Intl.DisplayNames(i18n.locale, { type: "language" }).of(option.value)
                                      : option.value) ??
                                    option.value,
                                }))}
                              />
                            )}
                          </div>
                        </div>
                      </Panel>
                      {hasAppearance && (
                        <Panel
                          classNames={classNames}
                          title={i18n("appearance")}
                          description={i18n("appearanceDescription")}
                        >
                          <RadioCards
                            showLabel={false}
                            label={i18n("appearance")}
                            className={cn(styles.appearance, classNames?.appearance)}
                            layout="grid"
                            value={draft.appearance}
                            onValueChange={(v) => set("appearance", v)}
                            cards={appearanceOptions.map((a) => ({
                              value: a.value,
                              label: a.label,
                              detail: a.detail,
                              media: a.preview ?? <SchemePreview scheme={a.value} className={classNames?.preview} />,
                            }))}
                          />
                        </Panel>
                      )}
                    </Section>
                  )}

                  {section === "workspace" && (
                    <Section
                      classNames={classNames}
                      title={i18n("workspace")}
                      description={i18n("workspaceDescription", { workspace: saved.workspace ?? "" })}
                    >
                      <Panel classNames={classNames}>
                        <div className={styles.fields}>
                          <Input
                            className={classNames?.workspace}
                            label={i18n("workspaceName")}
                            data-settings-field="workspace"
                            value={draft.workspace ?? ""}
                            onChange={(e) => set("workspace", e.target.value)}
                            error={errors.workspace}
                          />
                          <Input
                            className={classNames?.slug}
                            label={i18n("workspaceUrl")}
                            data-settings-field="slug"
                            dir="ltr"
                            value={draft.slug ?? ""}
                            onChange={(e) => set("slug", e.target.value.toLowerCase())}
                            leading={
                              <span data-slot="settings-domain" className={cn("text-ink-3", classNames?.domain)}>
                                {domain}/
                              </span>
                            }
                            error={errors.slug}
                            description={i18n("workspaceUrlDescription")}
                          />
                        </div>
                      </Panel>
                      {hasSecurity && (
                        <Panel
                          classNames={classNames}
                          title={i18n("security")}
                          description={i18n("securityDescription")}
                          className={classNames?.security}
                        >
                          {saved.requireTwoFactor !== undefined && (
                            <Switch
                              label={i18n("requireTwoFactor")}
                              description={i18n("requireTwoFactorDescription")}
                              labelPosition="start"
                              checked={!!draft.requireTwoFactor}
                              onCheckedChange={(v) => set("requireTwoFactor", v)}
                            />
                          )}
                          {saved.allowedDomains !== undefined && (
                            <TagInput
                              label={i18n("signInDomains")}
                              description={i18n("signInDomainsDescription")}
                              value={draft.allowedDomains ?? []}
                              onValueChange={(v) => set("allowedDomains", v)}
                              placeholder={i18n("signInDomainsPlaceholder")}
                              validate={(v) =>
                                /^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(v.trim()) ? undefined : i18n("domainInvalid")
                              }
                              error={errors.allowedDomains}
                            />
                          )}
                        </Panel>
                      )}
                    </Section>
                  )}

                  {section === "members" && (
                    <Section
                      classNames={classNames}
                      title={i18n("members")}
                      description={
                        invited
                          ? i18n("membersInvitedDescription", { active, count: invited })
                          : i18n("membersDescription", { count: active })
                      }
                      action={
                        onInvite && (
                          <Dialog
                            open={inviteOpen}
                            onOpenChange={(o) => {
                              setInviteOpen(o);
                              if (!o) setInviteError(null);
                            }}
                          >
                            <DialogTrigger asChild>
                              <Button className={classNames?.button} size="sm">
                                <Plus
                                  data-slot="settings-inviteIcon"
                                  className={cn("size-4", classNames?.inviteIcon)}
                                />
                                {i18n("invite")}
                              </Button>
                            </DialogTrigger>
                            <DialogContent
                              className={classNames?.dialog}
                              title={i18n("inviteTitle")}
                              description={i18n("inviteDescription")}
                              dismissible={!inviting}
                              footer={
                                <>
                                  <Button
                                    className={classNames?.button}
                                    variant="ghost"
                                    onClick={() => setInviteOpen(false)}
                                    disabled={inviting}
                                  >
                                    {i18n("cancel")}
                                  </Button>
                                  <Button
                                    className={classNames?.button}
                                    disabled={!invite.length}
                                    loading={inviting}
                                    onClick={sendInvites}
                                  >
                                    {i18n("sendInvites", { count: invite.length })}
                                  </Button>
                                </>
                              }
                            >
                              <div data-slot="settings-inviteForm" className={cn("grid gap-4", classNames?.inviteForm)}>
                                <TagInput
                                  className={classNames?.inviteEmails}
                                  label={i18n("inviteEmails")}
                                  value={invite}
                                  onValueChange={setInvite}
                                  placeholder={i18n("invitePlaceholder")}
                                  validate={(v) =>
                                    isEmail(v)
                                      ? members.some((m) => m.email === v.trim())
                                        ? i18n("alreadyMember")
                                        : undefined
                                      : i18n("emailRequired")
                                  }
                                />
                                <Select
                                  className={classNames?.role}
                                  label={i18n("role")}
                                  options={roles.filter((r) => r.value !== "owner")}
                                  value={inviteRole}
                                  onValueChange={setInviteRole}
                                />
                                {inviteError && (
                                  <p
                                    data-slot="settings-inviteError"
                                    role="alert"
                                    className={cn("text-sm text-red", classNames?.inviteError)}
                                  >
                                    {inviteError}
                                  </p>
                                )}
                              </div>
                            </DialogContent>
                          </Dialog>
                        )
                      }
                    >
                      <Panel classNames={classNames} flush>
                        <Table className={classNames?.table}>
                          <TableHeader className={classNames?.tableHeader}>
                            <TableRow className={classNames?.tableRow}>
                              <TableHead>{i18n("person")}</TableHead>
                              <TableHead className={cn("w-[160px]", classNames?.roleHeader)}>{i18n("role")}</TableHead>
                              <TableHead className={cn("w-10", classNames?.actionsHeader)}>
                                <span
                                  data-slot="settings-actionsLabel"
                                  className={cn("sr-only", classNames?.actionsLabel)}
                                >
                                  {i18n("actions")}
                                </span>
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody className={classNames?.tableBody}>
                            {members.map((m) => (
                              <TableRow
                                className={cn("reveal-host", classNames?.tableRow)}
                                key={m.id}
                                data-member={m.id}
                              >
                                <TableCell className={cn("min-w-0", classNames?.personCell)}>
                                  <span
                                    data-slot="settings-person"
                                    className={cn("flex min-w-0 items-center gap-3", classNames?.person)}
                                  >
                                    <Avatar className={classNames?.avatar} name={m.name} src={m.avatar} size="sm" />
                                    <span
                                      data-slot="settings-personBody"
                                      className={cn("flex min-w-0 flex-col", classNames?.personBody)}
                                    >
                                      <span
                                        data-slot="settings-personName"
                                        className={cn(
                                          "flex items-center gap-1.5 truncate text-ink",
                                          classNames?.personName,
                                        )}
                                      >
                                        {m.name}
                                        {m.pending && (
                                          <Badge className={classNames?.badge} tone="warning" size="sm">
                                            {i18n("invited")}
                                          </Badge>
                                        )}
                                      </span>
                                      <span
                                        data-slot="settings-personEmail"
                                        className={cn("truncate text-xs text-ink-3", classNames?.personEmail)}
                                      >
                                        {m.email}
                                      </span>
                                    </span>
                                  </span>
                                </TableCell>
                                <TableCell>
                                  {m.role === "owner" || !onRoleChange ? (
                                    <span
                                      data-slot="settings-roleLabel"
                                      className={cn("text-sm text-ink-2", classNames?.roleLabel)}
                                    >
                                      {roleLabel(m.role)}
                                    </span>
                                  ) : (
                                    <Select
                                      className={classNames?.role}
                                      label={i18n("memberRoleLabel", { name: m.name })}
                                      showLabel={false}
                                      size="sm"
                                      options={roles.filter((r) => r.value !== "owner")}
                                      value={m.role}
                                      onValueChange={(role) => changeRole(m, role)}
                                    />
                                  )}
                                </TableCell>
                                <TableCell>
                                  {/* a row's actions wait for attention (hover, focus, an open menu; always on touch) */}
                                  {m.role !== "owner" && onRemoveMember && (
                                    <span data-slot="settings-memberActionsReveal" className="reveal inline-flex">
                                      <DropdownMenu
                                        className={classNames?.memberActions}
                                        label={i18n("memberActionsLabel", { name: m.name })}
                                        icon={
                                          <MoreHorizontal
                                            data-slot="settings-memberActionsIcon"
                                            className={cn("size-4", classNames?.memberActionsIcon)}
                                          />
                                        }
                                        items={[
                                          {
                                            label: m.pending ? i18n("withdrawInvitation") : i18n("removeFromWorkspace"),
                                            tone: "danger",
                                            onSelect: () => setRemoving(m),
                                          },
                                        ]}
                                      />
                                    </span>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </Panel>
                      <AlertDialog
                        open={!!removing}
                        onOpenChange={(o) => {
                          if (!o && !busyRemove) setRemoving(null);
                        }}
                      >
                        {removing && (
                          <AlertDialogContent
                            className={classNames?.confirmation}
                            title={
                              removing.pending
                                ? i18n("withdrawTitle", { email: removing.email })
                                : i18n("removeTitle", { name: removing.name })
                            }
                            description={removing.pending ? i18n("withdrawDescription") : i18n("removeDescription")}
                          >
                            <AlertDialogFooter className={classNames?.confirmationFooter}>
                              <AlertDialogCancel className={classNames?.confirmationCancel} disabled={busyRemove}>
                                {i18n("cancel")}
                              </AlertDialogCancel>
                              <AlertDialogAction
                                className={classNames?.confirmationAction}
                                loading={busyRemove}
                                onClick={(e) => {
                                  e.preventDefault();
                                  removeMember();
                                }}
                              >
                                {removing.pending ? i18n("withdraw") : i18n("remove")}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        )}
                      </AlertDialog>
                    </Section>
                  )}

                  {section === "billing" && plans && (
                    <Section
                      classNames={classNames}
                      title={i18n("billing")}
                      description={i18n("billingDescription")}
                      action={
                        <SegmentedControl
                          showLabel={false}
                          label={i18n("billingPeriod")}
                          size="sm"
                          className={classNames?.period}
                          value={wanted.period}
                          onValueChange={(p) => setChoice({ plan: wanted.plan, period: p as BillingPeriod })}
                          options={[
                            { value: "monthly", label: i18n("monthly") },
                            {
                              value: "yearly",
                              label: i18n("yearly"),
                              note: yearlySaving ? i18n.number(-yearlySaving / 100, { style: "percent" }) : undefined,
                              activeNote: yearlySaving
                                ? i18n("savingDiscount", {
                                    percent: i18n.number(yearlySaving / 100, { style: "percent" }),
                                  })
                                : undefined,
                            },
                          ]}
                        />
                      }
                    >
                      <RadioCards
                        showLabel={false}
                        className={classNames?.plans}
                        label={i18n("plan")}
                        value={wanted.plan}
                        onValueChange={(p) => setChoice({ plan: p, period: wanted.period })}
                        cards={plans.map((p) => ({
                          value: p.id,
                          detail: p.detail,
                          label: (
                            <span
                              data-slot="settings-planName"
                              className={cn("inline-flex items-center gap-1.5", classNames?.planName)}
                            >
                              {p.name}
                              {p.id === plan && (
                                <Badge className={classNames?.badge} tone="accent" size="sm">
                                  {i18n("current")}
                                </Badge>
                              )}
                            </span>
                          ),
                          // the price rolls when the period changes, as it does on the plan comparison
                          figure: p.price ? (
                            <>
                              <span dir="ltr">
                                <SlotText
                                  value={p.price[wanted.period]}
                                  format={(v) =>
                                    i18n.number(v, {
                                      style: "currency",
                                      currency,
                                      minimumFractionDigits: 0,
                                      maximumFractionDigits: 2,
                                    })
                                  }
                                />
                              </span>{" "}
                              {i18n("priceUnit")}
                            </>
                          ) : (
                            i18n("contactSales")
                          ),
                        }))}
                      />
                      {/* the pending switch grows in under the plans, so the meters below glide down */}
                      {pending && (
                        <div className="enter-grow">
                          <div
                            data-slot="settings-planChange"
                            role="region"
                            aria-label={i18n("planChange")}
                            className={cn(
                              "m-surface flex flex-wrap items-center gap-3 rounded-card px-4 py-3",
                              classNames?.planChange,
                            )}
                          >
                            <p
                              data-slot="settings-planDescription"
                              className={cn("me-auto text-sm text-ink-2", classNames?.planDescription)}
                            >
                              <span data-slot="settings-wantedPlan" className={cn("text-ink", classNames?.wantedPlan)}>
                                {i18n("planChangeDescription", {
                                  plan: planName(wanted.plan),
                                  period: i18n(wanted.period === "monthly" ? "monthlyPeriod" : "yearlyPeriod"),
                                })}
                              </span>
                            </p>
                            <Button
                              className={classNames?.button}
                              variant="ghost"
                              size="sm"
                              onClick={() => setChoice(null)}
                              disabled={switching}
                            >
                              {i18n("keepCurrent")}
                            </Button>
                            <Button
                              className={classNames?.button}
                              size="sm"
                              loading={switching}
                              onClick={switchPlan}
                              disabled={!onPlanChange}
                            >
                              {i18n("switchPlan")}
                            </Button>
                          </div>
                        </div>
                      )}
                      {(seats != null || usage.length > 0) && (
                        <Panel classNames={classNames} title={i18n("usage")} description={i18n("usageDescription")}>
                          <div className={styles.meters}>
                            {seats != null && (
                              <UsageMeter
                                className={classNames?.usage}
                                label={i18n("seats")}
                                limit={seats}
                                segments={[
                                  { id: "active", label: i18n("active"), value: active },
                                  { id: "invited", label: i18n("invited"), value: invited },
                                ]}
                              />
                            )}
                            {usage.map((u) => (
                              <UsageMeter
                                className={classNames?.usage}
                                key={u.id}
                                label={u.label}
                                unit={u.unit}
                                limit={u.limit}
                                warnAt={u.warnAt}
                                segments={u.segments}
                              />
                            ))}
                          </div>
                        </Panel>
                      )}
                    </Section>
                  )}

                  {section === "notifications" && (
                    <Section
                      classNames={classNames}
                      title={i18n("notifications")}
                      description={
                        notificationChannels?.length
                          ? i18n("notificationsByChannelDescription")
                          : i18n("notificationsDescription")
                      }
                    >
                      {notificationChannels?.length ? (
                        // one switch per event and channel: rows are what happened, columns are where it reaches you
                        <Panel classNames={classNames} flush>
                          <table
                            data-slot="settings-matrix"
                            aria-label={i18n("notificationsByChannel")}
                            className={cn(styles.matrix, classNames?.matrix)}
                          >
                            <thead>
                              <tr>
                                <th scope="col">
                                  <span className="sr-only">{i18n("event")}</span>
                                </th>
                                {notificationChannels.map((c) => (
                                  <th key={c.id} scope="col">
                                    <span className={styles.channel}>
                                      {c.icon ?? SETTINGS_CHANNEL_ICONS[c.id]}
                                      {c.label}
                                    </span>
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {notificationOptions.map((n) => (
                                <tr key={n.id} data-slot="settings-notification" className={classNames?.notification}>
                                  <th scope="row">
                                    <span
                                      data-slot="settings-notificationLabel"
                                      className={cn("block text-sm text-ink", classNames?.notificationLabel)}
                                    >
                                      {n.label}
                                    </span>
                                    <span
                                      data-slot="settings-notificationDescription"
                                      className={cn("block text-xs text-ink-3", classNames?.notificationDescription)}
                                    >
                                      {n.description}
                                    </span>
                                  </th>
                                  {notificationChannels.map((c) => {
                                    const key = `${n.id}.${c.id}`;
                                    return (
                                      <td key={c.id}>
                                        <Switch
                                          className={classNames?.notificationSwitch}
                                          size="sm"
                                          aria-label={i18n("notificationByChannel", {
                                            label: n.label,
                                            channel: c.label.toLowerCase(),
                                          })}
                                          checked={!!draft.notifications[key]}
                                          onCheckedChange={(v) =>
                                            set("notifications", { ...edits.notifications, [key]: v })
                                          }
                                        />
                                      </td>
                                    );
                                  })}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </Panel>
                      ) : (
                        <Panel classNames={classNames}>
                          {notificationOptions.map((n) => (
                            <div
                              data-slot="settings-notification"
                              key={n.id}
                              className={cn(styles.row, classNames?.notification)}
                            >
                              <div
                                data-slot="settings-notificationBody"
                                className={cn("min-w-0", classNames?.notificationBody)}
                              >
                                <p
                                  data-slot="settings-notificationLabel"
                                  className={cn("text-base", classNames?.notificationLabel)}
                                >
                                  {n.label}
                                </p>
                                <p
                                  data-slot="settings-notificationDescription"
                                  className={cn("text-sm text-ink-2", classNames?.notificationDescription)}
                                >
                                  {n.description}
                                </p>
                              </div>
                              <Switch
                                className={classNames?.notificationSwitch}
                                aria-label={n.label}
                                checked={!!draft.notifications[n.id]}
                                onCheckedChange={(v) => set("notifications", { ...edits.notifications, [n.id]: v })}
                              />
                            </div>
                          ))}
                        </Panel>
                      )}
                    </Section>
                  )}

                  {section === "api" && (
                    <Section
                      classNames={classNames}
                      title={i18n("apiKeys")}
                      description={i18n("apiDescription")}
                      action={
                        onCreateKey && (
                          <Dialog open={keyOpen} onOpenChange={changeKeyOpen}>
                            <DialogTrigger asChild>
                              <Button className={classNames?.button} size="sm">
                                <Plus
                                  data-slot="settings-keyCreateIcon"
                                  className={cn("size-4", classNames?.keyCreateIcon)}
                                />
                                {i18n("createKey")}
                              </Button>
                            </DialogTrigger>
                            <DialogContent
                              className={classNames?.dialog}
                              title={secret ? i18n("keyReady", { name: secret.name }) : i18n("createKeyTitle")}
                              description={secret ? i18n("keyReadyDescription") : i18n("createKeyDescription")}
                              dismissible={!creating}
                              footer={
                                secret ? (
                                  <Button className={classNames?.button} onClick={() => changeKeyOpen(false)}>
                                    {i18n("done")}
                                  </Button>
                                ) : (
                                  <>
                                    <Button
                                      className={classNames?.button}
                                      variant="ghost"
                                      onClick={() => changeKeyOpen(false)}
                                      disabled={creating}
                                    >
                                      {i18n("cancel")}
                                    </Button>
                                    <Button className={classNames?.button} loading={creating} onClick={createKey}>
                                      {i18n("createKey")}
                                    </Button>
                                  </>
                                )
                              }
                            >
                              {secret ? (
                                <div
                                  data-slot="settings-secretBody"
                                  className={cn("grid gap-3", classNames?.secretBody)}
                                >
                                  <div
                                    data-slot="settings-secretRow"
                                    className={cn(
                                      "m-inset flex items-center gap-2 rounded-control px-3 py-2",
                                      classNames?.secretRow,
                                    )}
                                  >
                                    <code
                                      data-slot="settings-secret"
                                      className={cn("text-code min-w-0 flex-1 truncate text-ink", classNames?.secret)}
                                    >
                                      {secret.value}
                                    </code>
                                    <CopyButton
                                      className={classNames?.copyKey}
                                      value={secret.value}
                                      label={i18n("copyKey")}
                                    />
                                  </div>
                                  <Alert className={classNames?.alert} tone="warning" icon={<TriangleAlert />}>
                                    {i18n("keySecretWarning")}
                                  </Alert>
                                </div>
                              ) : (
                                <form
                                  data-slot="settings-keyForm"
                                  className={cn("grid gap-3", classNames?.keyForm)}
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    createKey();
                                  }}
                                >
                                  <Input
                                    className={classNames?.keyName}
                                    label={i18n("keyName")}
                                    value={keyName}
                                    onChange={(e) => {
                                      setKeyName(e.target.value);
                                      setKeyError(null);
                                    }}
                                    placeholder={i18n("keyNamePlaceholder")}
                                    error={keyError ?? undefined}
                                    autoFocus
                                  />
                                </form>
                              )}
                            </DialogContent>
                          </Dialog>
                        )
                      }
                    >
                      <Panel classNames={classNames} flush>
                        {keys.length === 0 && (
                          <p
                            data-slot="settings-keysEmpty"
                            className={cn("px-4 py-6 text-center text-sm text-ink-2", classNames?.keysEmpty)}
                          >
                            {i18n("keysEmpty")}
                          </p>
                        )}
                        {keys.map((k) => (
                          <div
                            data-slot="settings-key"
                            key={k.id}
                            data-key={k.id}
                            className={cn(styles.row, styles.keyRow, classNames?.key)}
                          >
                            <span data-slot="settings-keyIcon" className={cn(styles.keyIcon, classNames?.keyIcon)}>
                              <KeyRound className="size-4" aria-hidden="true" />
                            </span>
                            <div data-slot="settings-keyBody" className={cn("min-w-0 flex-1", classNames?.keyBody)}>
                              <p
                                data-slot="settings-keyTitle"
                                className={cn("truncate text-base", classNames?.keyTitle)}
                              >
                                {k.name}
                              </p>
                              <p
                                data-slot="settings-keyMeta"
                                className={cn("truncate text-xs text-ink-3", classNames?.keyMeta)}
                              >
                                <code data-slot="settings-keyPrefix" className={cn("font-mono", classNames?.keyPrefix)}>
                                  {k.prefix}…
                                </code>{" "}
                                <span
                                  data-slot="settings-keyCreated"
                                  className={cn("font-numeric", classNames?.keyCreated)}
                                >
                                  {i18n("keyCreated", { date: day(k.created) })}
                                </span>
                              </p>
                            </div>
                            {onRevokeKey && (
                              <Button
                                className={classNames?.button}
                                variant="ghost"
                                size="sm"
                                onClick={() => setRevoking(k)}
                              >
                                {i18n("revoke")}
                              </Button>
                            )}
                          </div>
                        ))}
                      </Panel>
                      <AlertDialog
                        open={!!revoking}
                        onOpenChange={(o) => {
                          if (!o && !busyRevoke) setRevoking(null);
                        }}
                      >
                        {revoking && (
                          <AlertDialogContent
                            className={classNames?.confirmation}
                            title={i18n("revokeTitle", { name: revoking.name })}
                            description={i18n("revokeDescription")}
                          >
                            <AlertDialogFooter className={classNames?.confirmationFooter}>
                              <AlertDialogCancel className={classNames?.confirmationCancel} disabled={busyRevoke}>
                                {i18n("cancel")}
                              </AlertDialogCancel>
                              <AlertDialogAction
                                className={classNames?.confirmationAction}
                                loading={busyRevoke}
                                onClick={(e) => {
                                  e.preventDefault();
                                  revokeKey();
                                }}
                              >
                                {i18n("revokeKey")}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        )}
                      </AlertDialog>
                    </Section>
                  )}

                  {section === "danger" && (
                    <Section
                      classNames={classNames}
                      title={i18n("dangerZone")}
                      description={i18n("dangerDescription", { workspace: saved.workspace ?? "" })}
                    >
                      {deletion === "scheduled" ? (
                        <Alert className={classNames?.alert} tone="danger" title={i18n("deletionScheduled")}>
                          {i18n("deletionScheduledDescription", { workspace: saved.workspace ?? "" })}
                        </Alert>
                      ) : (
                        <Panel classNames={classNames} tone="danger">
                          <div data-slot="settings-danger" className={cn(styles.dangerRow, classNames?.danger)}>
                            <div className="min-w-0">
                              <p className="text-sm text-ink">
                                {i18n("deleteWorkspaceTitle", { workspace: saved.workspace ?? "" })}
                              </p>
                              <p className="text-xs text-ink-3">{i18n("deleteWorkspaceDescription")}</p>
                            </div>
                            <HoldToConfirm
                              className={classNames?.delete}
                              label={
                                deletion === "working"
                                  ? i18n("schedulingDeletion")
                                  : i18n("deleteAction", { workspace: saved.workspace ?? "" })
                              }
                              confirmedLabel={i18n("schedulingDeletion")}
                              confirmed={deletion === "working"}
                              disabled={deletion === "working"}
                              onConfirm={deleteWorkspace}
                            />
                            {deleteError && (
                              <p
                                data-slot="settings-deleteError"
                                role="alert"
                                className={cn("basis-full text-sm text-red", classNames?.deleteError)}
                              >
                                {deleteError}
                              </p>
                            )}
                          </div>
                        </Panel>
                      )}
                    </Section>
                  )}
                </div>
              </FlatPanels.Provider>
            </SavedCaption.Provider>
          </div>

          <span
            data-slot="settings-announcement"
            className={cn("sr-only", classNames?.announcement)}
            role="status"
            aria-live="polite"
          >
            {announcement}
          </span>
          {(changed.length > 0 || showSaved) && (
            <div
              data-slot="settings-saveRegion"
              role="region"
              aria-label={changed.length ? i18n("unsavedChanges") : i18n("saveResult")}
              className={cn(styles.saveBar, classNames?.saveRegion)}
            >
              <div
                ref={saveBarRef}
                data-slot="settings-save-bar"
                data-state={barState}
                className={cn(
                  // it rises into place with the first unsaved change and stays put while its words change
                  "m-overlay pointer-events-auto flex w-full animate-enter-rise flex-wrap items-center gap-x-3 gap-y-2 rounded-panel px-4 py-3",
                  styles.bar,
                  classNames?.saveBar,
                )}
              >
                <span aria-hidden="true" data-slot="settings-saveLine" className={styles.saveLine} />
                {/* one mark that changes with the bar's state: a dot for unsaved work, a ring while saving, a tick, a
                    warning; keyed so each new state arrives instead of switching */}
                <span
                  key={barState}
                  aria-hidden="true"
                  data-slot="settings-saveIcon"
                  className={cn("enter-scale", styles.saveIcon, classNames?.saveIcon)}
                >
                  {barState === "saved" ? (
                    <Check className="size-3.5" />
                  ) : barState === "failed" ? (
                    <TriangleAlert className="size-3.5" />
                  ) : null}
                </span>
                <p
                  data-slot="settings-saveDescription"
                  className={cn("me-auto text-sm text-ink-2", classNames?.saveDescription)}
                >
                  {saveError ? (
                    <span data-slot="settings-saveError" className={cn("text-red", classNames?.saveError)} role="alert">
                      {saveError.field ? i18n("fieldSaveFailed") : saveError.message}
                    </span>
                  ) : saving ? (
                    <TextMorph>{elapsed > 2 ? i18n("savingElapsed", { elapsed }) : i18n("saving")}</TextMorph>
                  ) : showSaved && !changed.length ? (
                    <span data-slot="settings-saved" className={cn("text-green", classNames?.saved)}>
                      <TextMorph>{i18n("saved")}</TextMorph>
                    </span>
                  ) : (
                    <>
                      <TextMorph>{i18n("unsavedCount", { count: changed.length })}</TextMorph>
                      {invalid && (
                        <span data-slot="settings-invalid" className={cn("text-red", classNames?.invalid)}>
                          {" "}
                          {i18n("fixInvalidField")}
                        </span>
                      )}
                    </>
                  )}
                </p>
                {saveError?.field && fieldSection(saveError.field) !== section && (
                  <Button className={classNames?.button} variant="ghost" size="sm" onClick={goToField}>
                    {i18n("goToField")}
                  </Button>
                )}
                {changed.length > 0 && (
                  <>
                    <Button
                      className={classNames?.button}
                      variant="ghost"
                      size="sm"
                      onClick={discard}
                      disabled={saving}
                    >
                      {i18n("discard")}
                    </Button>
                    <Button
                      className={classNames?.button}
                      data-action="save-settings"
                      size="sm"
                      loading={saving}
                      disabled={invalid}
                      onClick={save}
                    >
                      {saveError ? i18n("tryAgain") : i18n("save")}
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      <ToastStack
        className={classNames?.toasts}
        style={saveBarVisible ? { bottom: `calc(${toastBottom}px + var(--pui-space-3))` } : undefined}
        contained
        position="bottom-right"
      />
    </div>
  );
}

/** "Saved 20:41" after a save this session, shown in the current section's header (O4 §3.2). */
const SavedCaption = createContext<ReactNode>(null);

function Section({
  classNames,
  title,
  description,
  action,
  children,
}: {
  title: string;
  classNames?: SettingsClassNames;
  description: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  const caption = useContext(SavedCaption);
  return (
    <section
      data-slot="settings-section"
      className={cn("enter-rise flex flex-col gap-5", classNames?.section)}
      aria-labelledby={id}
    >
      <header
        data-slot="settings-sectionHeader"
        className={cn("flex flex-wrap items-end gap-4 border-b border-line-soft pb-4", classNames?.sectionHeader)}
      >
        <div data-slot="settings-sectionIdentity" className={cn("me-auto min-w-0", classNames?.sectionIdentity)}>
          <h2
            id={id}
            tabIndex={-1}
            data-slot="settings-section-heading"
            className={cn("text-heading", styles.focusTarget, classNames?.sectionHeading)}
          >
            {title}
          </h2>
          <p
            data-slot="settings-sectionDescription"
            className={cn("mt-0.5 text-sm text-ink-2", classNames?.sectionDescription)}
          >
            {description}
          </p>
        </div>
        {/* the last save's time sits in the header it belongs to, so it never pushes the form down */}
        {caption}
        {action}
      </header>
      {children}
    </section>
  );
}

/** Inside your own page (navigation none) a group has no surface of its own: the form sits flush on your page. */
const FlatPanels = createContext(false);

/** One group of a section on its own surface: an optional title row, then its fields or rows. */
function Panel({
  classNames,
  title,
  description,
  flush,
  tone,
  className,
  children,
}: {
  classNames?: SettingsClassNames;
  title?: string;
  description?: string;
  /** Rows and tables run to the panel's edges. */
  flush?: boolean;
  tone?: "danger";
  className?: string;
  children: ReactNode;
}) {
  const flat = useContext(FlatPanels);
  const id = useId();
  return (
    <div
      role={title ? "group" : undefined}
      aria-labelledby={title ? id : undefined}
      data-slot="settings-panel"
      data-tone={tone}
      data-flush={flush || undefined}
      data-flat={flat || undefined}
      className={cn("@container", !flat && "m-surface rounded-card", styles.panel, classNames?.panel, className)}
    >
      {title && (
        <div data-slot="settings-panelHeader" className={cn(styles.panelHeader, classNames?.panelHeader)}>
          <h3 id={id} data-slot="settings-panelTitle" className={cn("text-label text-ink", classNames?.panelTitle)}>
            {title}
          </h3>
          {description && (
            <p data-slot="settings-panelDescription" className={cn("text-xs text-ink-3", classNames?.panelDescription)}>
              {description}
            </p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

/** A small window in the scheme a card offers: system shows both halves. Drawn from the theme's own tokens. */
function SchemePreview({ scheme, className }: { scheme: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      data-slot="settings-preview"
      data-scheme={scheme}
      className={cn(styles.preview, className)}
    >
      <span className={styles.previewRail} />
      <span className={styles.previewBody}>
        <span className={styles.previewLine} />
        <span className={styles.previewLine} />
        <span className={styles.previewAccent} />
      </span>
    </span>
  );
}

export default Settings;
