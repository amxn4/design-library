"use client";

import { useEffect, useId, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Activity,
  ArrowLeftRight,
  Asterisk,
  Camera,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crosshair,
  Database,
  Flag,
  Flame,
  Folder,
  Gauge,
  HelpCircle,
  Layers,
  LayoutGrid,
  MoreHorizontal,
  PawPrint,
  ScanEye,
  Settings,
  ShieldAlert,
  User,
  UserMinus,
  UserPlus,
  Users,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Supported Lucide icon keys for the slim workspace icon rail.
 */
export type AlertRailIconKey =
  | "folder"
  | "database"
  | "grid"
  | "layers"
  | "flag"
  | "help"
  | "settings";

/**
 * Navigation item rendered in the slim left icon rail.
 */
export interface AlertRailItem {
  /** Unique rail identifier. */
  id: string;
  /** Accessible label for the icon button. */
  label: string;
  /** Icon key rendered inside the rail. */
  icon: AlertRailIconKey;
  /** Placement group inside the rail. */
  position?: "top" | "bottom";
}

/**
 * Wizard step metadata in the vertical progress rail.
 */
export interface AlertWizardStep {
  /** 1-based step number. */
  number: number;
  /** Unique step identifier. */
  id: string;
  /** Visible step label. */
  title: string;
}

/**
 * Trackable object icon identifiers.
 */
export type AlertObjectIconKey =
  | "person"
  | "vehicle"
  | "pet"
  | "weapon"
  | "fire"
  | "multiple";

/**
 * Object option displayed in the Configuration object selector.
 */
export interface AlertObjectOption {
  /** Unique object identifier. */
  id: string;
  /** Visible object label. */
  label: string;
  /** Icon identifier for the radio card. */
  icon: AlertObjectIconKey;
}

/**
 * Trigger type icon identifiers.
 */
export type AlertTriggerIconKey =
  | "appearing"
  | "disappearing"
  | "line-crossing"
  | "traffic-control"
  | "motion"
  | "tampering"
  | "loitering"
  | "occupancy"
  | "tailgating";

/**
 * Trigger type option displayed in the 3x3 Configuration grid.
 */
export interface AlertTriggerOption {
  /** Unique trigger type identifier. */
  id: string;
  /** Trigger title. */
  label: string;
  /** Concise trigger condition description. */
  description: string;
  /** Icon identifier for the card. */
  icon: AlertTriggerIconKey;
}

/**
 * Toggleable filter card option in the Configuration view.
 */
export interface AlertFilterOption {
  /** Unique filter identifier. */
  id: string;
  /** Filter heading. */
  label: string;
  /** Concise explanation of the filter rule. */
  description: string;
  /** Initial toggle state. */
  defaultEnabled?: boolean;
}

/**
 * Complete rule configuration payload emitted on Save or Continue.
 */
export interface AlertRuleConfig {
  /** Rule display name from Step 1. */
  ruleName: string;
  /** Selected rule severity from Step 1. */
  severity: "Low" | "Medium" | "High";
  /** Selected tracked object ID from Step 2. */
  objectId: string;
  /** Selected trigger type ID from Step 2. */
  triggerTypeId: string;
  /** Active filter toggle states keyed by filter ID. */
  filters: Record<string, boolean>;
  /** Selected camera IDs from Step 3. */
  cameraIds: string[];
  /** Detection sensitivity setting from Step 4. */
  sensitivity: "Low" | "Balanced" | "High";
  /** Cooldown interval label from Step 4. */
  cooldown: string;
  /** Enabled notification channel IDs from Step 5. */
  notifications: Record<string, boolean>;
  /** Enabled automated action IDs from Step 6. */
  actions: Record<string, boolean>;
}

/**
 * Props for AlertRuleWizard.
 */
export interface AlertRuleWizardProps {
  /** Root breadcrumb label. */
  sectionLabel?: string;
  /** Current page breadcrumb label. */
  pageLabel?: string;
  /** Slim left rail navigation items. */
  railItems?: AlertRailItem[];
  /** Active left rail item ID. */
  defaultActiveRailId?: string;
  /** Wizard steps displayed in the progress rail. */
  steps?: AlertWizardStep[];
  /** Initial 1-based active step number. */
  defaultActiveStep?: number;
  /** Tracked object radio options. */
  objectOptions?: AlertObjectOption[];
  /** Trigger type radio options. */
  triggerOptions?: AlertTriggerOption[];
  /** Filter switch options. */
  filterOptions?: AlertFilterOption[];
  /** Initial selected tracked object ID. */
  defaultObjectId?: string;
  /** Initial selected trigger type ID. */
  defaultTriggerTypeId?: string;
  /** Optional outer container class name. */
  className?: string;
  /** Callback fired when Cancel is clicked. */
  onCancel?: () => void;
  /** Callback fired when Save is clicked. */
  onSave?: (config: AlertRuleConfig) => void;
  /** Callback fired when Continue advances steps or completes the wizard. */
  onContinue?: (stepNumber: number, config: AlertRuleConfig) => void;
}

const DEFAULT_RAIL_ITEMS: AlertRailItem[] = [
  { id: "projects", label: "Projects", icon: "folder", position: "top" },
  { id: "storage", label: "Storage", icon: "database", position: "top" },
  { id: "overview", label: "Overview", icon: "grid", position: "top" },
  { id: "alerts", label: "Alerts & events", icon: "layers", position: "top" },
  { id: "reports", label: "Incidents", icon: "flag", position: "bottom" },
  { id: "help", label: "Documentation", icon: "help", position: "bottom" },
  { id: "settings", label: "System settings", icon: "settings", position: "bottom" },
];

const DEFAULT_STEPS: AlertWizardStep[] = [
  { number: 1, id: "details", title: "Details" },
  { number: 2, id: "configuration", title: "Configuration" },
  { number: 3, id: "cameras", title: "Cameras" },
  { number: 4, id: "settings", title: "Settings" },
  { number: 5, id: "notifications", title: "Notifications" },
  { number: 6, id: "actions", title: "Actions" },
];

const DEFAULT_OBJECTS: AlertObjectOption[] = [
  { id: "person", label: "Person", icon: "person" },
  { id: "vehicle", label: "Vehicle", icon: "vehicle" },
  { id: "pet", label: "Pet", icon: "pet" },
  { id: "weapon", label: "Weapon", icon: "weapon" },
  { id: "fire", label: "Fire", icon: "fire" },
  { id: "multiple", label: "Multiple", icon: "multiple" },
];

const DEFAULT_TRIGGERS: AlertTriggerOption[] = [
  {
    id: "appearing",
    label: "Appearing",
    description: "Alert is sent as soon as the tracked object appears.",
    icon: "appearing",
  },
  {
    id: "disappearing",
    label: "Disappearing",
    description: "Alert is sent as soon as the tracked object disappears.",
    icon: "disappearing",
  },
  {
    id: "line-crossing",
    label: "Line crossing",
    description: "Alert is sent when the tracked object crosses a boundary line.",
    icon: "line-crossing",
  },
  {
    id: "traffic-control",
    label: "Traffic control",
    description: "Alert is sent when directional lane or flow rules are broken.",
    icon: "traffic-control",
  },
  {
    id: "motion",
    label: "Motion",
    description: "Alert is sent when the camera detects movement in frame.",
    icon: "motion",
  },
  {
    id: "tampering",
    label: "Tampering",
    description: "Alert is sent when camera view obstruction or tampering occurs.",
    icon: "tampering",
  },
  {
    id: "loitering",
    label: "Loitering",
    description: "Object remains inside the monitored zone past the set threshold.",
    icon: "loitering",
  },
  {
    id: "occupancy",
    label: "Occupancy",
    description: "Specific count of tracked objects appears within the zone.",
    icon: "occupancy",
  },
  {
    id: "tailgating",
    label: "Tailgating",
    description: "Alert is sent as soon as close-following entry happens.",
    icon: "tailgating",
  },
];

const DEFAULT_FILTERS: AlertFilterOption[] = [
  {
    id: "whitelist",
    label: "Whitelist",
    description:
      "Trigger an alert only when a vehicle license plate matches the approved list and enters the zone.",
    defaultEnabled: true,
  },
  {
    id: "blacklist",
    label: "Blacklist",
    description:
      "Trigger an alert only when a vehicle license plate does not match the blocked list and enters the zone.",
    defaultEnabled: false,
  },
];

const CAMERAS = [
  { id: "cam-north", name: "North Gate - Entry Lane", zone: "Perimeter" },
  { id: "cam-dock", name: "Loading Dock 02", zone: "Freight" },
  { id: "cam-garage", name: "Underground Garage Ramp", zone: "Parking" },
  { id: "cam-lobby", name: "Main Lobby East", zone: "Interior" },
];

const NOTIFICATION_CHANNELS = [
  {
    id: "push",
    label: "Push notification",
    description: "Send instant alerts to on-duty operator mobile devices.",
  },
  {
    id: "email",
    label: "Email digest",
    description: "Deliver snapshot frames and event metadata to security@company.com.",
  },
  {
    id: "webhook",
    label: "Webhook endpoint",
    description: "Post signed JSON payloads to your incident triage integration.",
  },
];

const AUTOMATED_ACTIONS = [
  {
    id: "clip",
    label: "Record 30-second event clip",
    description: "Archive pre-roll and post-roll video footage in encrypted storage.",
  },
  {
    id: "dispatch",
    label: "Flag security dispatch console",
    description: "Pin this feed to the top of the live monitoring wall for 5 minutes.",
  },
  {
    id: "barrier",
    label: "Hold gate barrier closed",
    description: "Keep vehicle access arms locked until an operator verifies the plate.",
  },
];

function renderRailIcon(icon: AlertRailIconKey) {
  const cls = "h-4 w-4 shrink-0";
  switch (icon) {
    case "folder":
      return <Folder className={cls} strokeWidth={2} aria-hidden="true" />;
    case "database":
      return <Database className={cls} strokeWidth={2} aria-hidden="true" />;
    case "grid":
      return <LayoutGrid className={cls} strokeWidth={2} aria-hidden="true" />;
    case "layers":
      return <Layers className={cls} strokeWidth={2} aria-hidden="true" />;
    case "flag":
      return <Flag className={cls} strokeWidth={2} aria-hidden="true" />;
    case "help":
      return <HelpCircle className={cls} strokeWidth={2} aria-hidden="true" />;
    case "settings":
      return <Settings className={cls} strokeWidth={2} aria-hidden="true" />;
  }
}

function renderObjectIcon(icon: AlertObjectIconKey) {
  const cls = "h-4 w-4 shrink-0";
  switch (icon) {
    case "person":
      return <User className={cls} strokeWidth={2} aria-hidden="true" />;
    case "vehicle":
      return <Car className={cls} strokeWidth={2} aria-hidden="true" />;
    case "pet":
      return <PawPrint className={cls} strokeWidth={2} aria-hidden="true" />;
    case "weapon":
      return <Crosshair className={cls} strokeWidth={2} aria-hidden="true" />;
    case "fire":
      return <Flame className={cls} strokeWidth={2} aria-hidden="true" />;
    case "multiple":
      return <MoreHorizontal className={cls} strokeWidth={2} aria-hidden="true" />;
  }
}

function renderTriggerIcon(icon: AlertTriggerIconKey) {
  const cls = "h-4 w-4 shrink-0";
  switch (icon) {
    case "appearing":
      return <ScanEye className={cls} strokeWidth={2} aria-hidden="true" />;
    case "disappearing":
      return <UserMinus className={cls} strokeWidth={2} aria-hidden="true" />;
    case "line-crossing":
      return <ArrowLeftRight className={cls} strokeWidth={2} aria-hidden="true" />;
    case "traffic-control":
      return <Gauge className={cls} strokeWidth={2} aria-hidden="true" />;
    case "motion":
      return <Activity className={cls} strokeWidth={2} aria-hidden="true" />;
    case "tampering":
      return <ShieldAlert className={cls} strokeWidth={2} aria-hidden="true" />;
    case "loitering":
      return <Clock className={cls} strokeWidth={2} aria-hidden="true" />;
    case "occupancy":
      return <Users className={cls} strokeWidth={2} aria-hidden="true" />;
    case "tailgating":
      return <UserPlus className={cls} strokeWidth={2} aria-hidden="true" />;
  }
}

interface SwitchControlProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}

function SwitchCard({ id, label, description, checked, onToggle }: SwitchControlProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 rounded-2xl border p-4 transition-colors",
        checked ? "border-primary/40 bg-primary/5" : "border-border bg-background"
      )}
    >
      <div className="min-w-0">
        <label htmlFor={id} className="block cursor-pointer text-sm font-semibold leading-normal text-foreground">
          {label}
        </label>
        <p className="mt-0.5 text-sm leading-normal text-muted-foreground">{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className="inline-flex min-h-10 shrink-0 cursor-pointer items-center rounded-full px-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <span className="sr-only">{label}</span>
        <span
          className={cn(
            "relative inline-flex h-6 w-11 items-center rounded-full border transition-colors",
            checked
              ? "border-primary bg-primary"
              : "border-border bg-input"
          )}
        >
          <motion.span
            layout
            transition={{ type: "spring", stiffness: 500, damping: 32 }}
            className={cn(
              "block h-5 w-5 rounded-full bg-background shadow-sm ring-1 ring-border/40",
              checked ? "translate-x-5" : "translate-x-0.5"
            )}
          />
        </span>
      </button>
    </div>
  );
}

/**
 * Multi-step security and monitoring alert rule wizard with a slim workspace rail,
 * vertical progress rail, object and trigger radio grids, and filter switches.
 */
export function AlertRuleWizard({
  sectionLabel = "Alerts & events",
  pageLabel = "Add alert",
  railItems = DEFAULT_RAIL_ITEMS,
  defaultActiveRailId = "alerts",
  steps = DEFAULT_STEPS,
  defaultActiveStep = 2,
  objectOptions = DEFAULT_OBJECTS,
  triggerOptions = DEFAULT_TRIGGERS,
  filterOptions = DEFAULT_FILTERS,
  defaultObjectId = "vehicle",
  defaultTriggerTypeId = "appearing",
  className,
  onCancel,
  onSave,
  onContinue,
}: AlertRuleWizardProps) {
  const instanceId = useId();
  const [activeRailId, setActiveRailId] = useState(defaultActiveRailId);
  const [activeStep, setActiveStep] = useState(defaultActiveStep);
  const [completedSteps, setCompletedSteps] = useState<number[]>(() =>
    steps.filter((s) => s.number < defaultActiveStep).map((s) => s.number)
  );

  const [ruleName, setRuleName] = useState("North Gate Vehicle Entry");
  const [severity, setSeverity] = useState<"Low" | "Medium" | "High">("High");
  const [selectedObjectId, setSelectedObjectId] = useState(defaultObjectId);
  const [selectedTriggerId, setSelectedTriggerId] = useState(defaultTriggerTypeId);
  const [filters, setFilters] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const f of filterOptions) {
      initial[f.id] = f.defaultEnabled ?? false;
    }
    return initial;
  });
  const [selectedCameras, setSelectedCameras] = useState<string[]>([
    "cam-north",
    "cam-garage",
  ]);
  const [sensitivity, setSensitivity] = useState<"Low" | "Balanced" | "High">("Balanced");
  const [cooldown, setCooldown] = useState("30 seconds");
  const [notifications, setNotifications] = useState<Record<string, boolean>>({
    push: true,
    email: true,
    webhook: false,
  });
  const [actions, setActions] = useState<Record<string, boolean>>({
    clip: true,
    dispatch: true,
    barrier: false,
  });
  const [bannerNote, setBannerNote] = useState<string | null>(null);

  useEffect(() => {
    setActiveRailId(defaultActiveRailId);
  }, [defaultActiveRailId]);

  useEffect(() => {
    setActiveStep(defaultActiveStep);
    setCompletedSteps(
      steps.filter((s) => s.number < defaultActiveStep).map((s) => s.number)
    );
  }, [defaultActiveStep, steps]);

  useEffect(() => {
    setSelectedObjectId(defaultObjectId);
  }, [defaultObjectId]);

  useEffect(() => {
    setSelectedTriggerId(defaultTriggerTypeId);
  }, [defaultTriggerTypeId]);

  const buildConfig = (): AlertRuleConfig => ({
    ruleName,
    severity,
    objectId: selectedObjectId,
    triggerTypeId: selectedTriggerId,
    filters,
    cameraIds: selectedCameras,
    sensitivity,
    cooldown,
    notifications,
    actions,
  });

  const handleStepJump = (targetStep: number) => {
    setCompletedSteps((prev) =>
      prev.includes(activeStep) ? prev : [...prev, activeStep]
    );
    setActiveStep(targetStep);
    setBannerNote(null);
  };

  const handleContinue = () => {
    const config = buildConfig();
    setCompletedSteps((prev) =>
      prev.includes(activeStep) ? prev : [...prev, activeStep]
    );
    if (activeStep < steps.length) {
      const nextStep = activeStep + 1;
      setActiveStep(nextStep);
      onContinue?.(nextStep, config);
    } else {
      setBannerNote(`Alert rule "${ruleName}" published.`);
      onContinue?.(activeStep, config);
    }
  };

  const handleSave = () => {
    const config = buildConfig();
    setBannerNote(`Draft saved at step ${activeStep}.`);
    onSave?.(config);
  };

  const handleCancel = () => {
    setActiveStep(defaultActiveStep);
    setSelectedObjectId(defaultObjectId);
    setSelectedTriggerId(defaultTriggerTypeId);
    setBannerNote("Changes reset to initial configuration.");
    onCancel?.();
  };

  const topRail = railItems.filter((item) => item.position !== "bottom");
  const bottomRail = railItems.filter((item) => item.position === "bottom");
  const currentStepObj = steps.find((s) => s.number === activeStep) ?? steps[0];

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "w-full overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm",
          className
        )}
      >
        <div className="flex min-w-0 flex-col md:flex-row">
          {/* Slim Left Icon Rail */}
          <aside className="hidden w-16 shrink-0 flex-col items-center justify-between border-r border-border bg-muted/20 py-4 md:flex">
            <div className="flex flex-col items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <Asterisk className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
              </div>

              <nav aria-label="Security workspace navigation" className="mt-2 flex flex-col items-center gap-1.5">
                {topRail.map((item) => {
                  const isActive = activeRailId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveRailId(item.id);
                        setBannerNote(
                          item.id === "alerts"
                            ? null
                            : `Switched workspace context to ${item.label}.`
                        );
                      }}
                      aria-label={item.label}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "relative flex min-h-10 min-w-10 items-center justify-center rounded-xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                        isActive
                          ? "text-foreground"
                          : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId={`${instanceId}-rail-active`}
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl border border-border bg-background shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{renderRailIcon(item.icon)}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="flex flex-col items-center gap-1.5">
              {bottomRail.map((item) => {
                const isActive = activeRailId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveRailId(item.id)}
                    aria-label={item.label}
                    className={cn(
                      "flex min-h-10 min-w-10 items-center justify-center rounded-xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      isActive
                        ? "bg-background text-foreground shadow-sm border border-border"
                        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                    )}
                  >
                    {renderRailIcon(item.icon)}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main Wizard Shell */}
          <div className="flex min-w-0 flex-1 flex-col">
            {/* Top Wizard Action Bar */}
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
              <div className="flex min-w-0 items-center gap-2 text-sm leading-normal">
                <span className="truncate font-semibold text-primary">{sectionLabel}</span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                <span className="truncate font-medium text-muted-foreground">{pageLabel}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {bannerNote && (
                  <span className="hidden rounded-full border border-border bg-muted px-3 py-1 text-sm leading-normal text-muted-foreground lg:inline-flex">
                    {bannerNote}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleCancel}
                  className="inline-flex h-10 min-h-10 items-center justify-center rounded-full px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex h-10 min-h-10 items-center justify-center rounded-full border border-border bg-card px-4 text-sm font-semibold leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Save
                </button>
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleContinue}
                  className="inline-flex h-10 min-h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <span>{activeStep === steps.length ? "Finish" : "Continue"}</span>
                  <ChevronRight className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                </motion.button>
              </div>
            </header>

            {/* Wizard Body: Step Progress Rail + Active Form */}
            <div className="flex min-w-0 flex-1 flex-col sm:flex-row">
              {/* Clickable 6-Step Vertical Progress Rail */}
              <nav
                aria-label="Alert rule creation steps"
                className="w-full shrink-0 border-b border-border bg-muted/20 p-4 sm:w-52 sm:border-b-0 sm:border-r"
              >
                <ol className="grid grid-cols-1 gap-1.5 sm:grid-cols-1">
                  {steps.map((step) => {
                    const isActive = activeStep === step.number;
                    const isDone = !isActive && completedSteps.includes(step.number);
                    return (
                      <li key={step.id}>
                        <button
                          type="button"
                          onClick={() => handleStepJump(step.number)}
                          aria-current={isActive ? "step" : undefined}
                          className={cn(
                            "relative flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                            isActive
                              ? "font-semibold text-foreground"
                              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                          )}
                        >
                          {isActive && (
                            <motion.span
                              layoutId={`${instanceId}-step-pill`}
                              transition={{ type: "spring", stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-xl bg-muted shadow-sm"
                            />
                          )}
                          <span
                            className={cn(
                              "relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors",
                              isDone
                                ? "bg-primary/20 text-primary border border-primary/30"
                                : isActive
                                ? "bg-primary text-primary-foreground"
                                : "border border-border bg-card text-muted-foreground"
                            )}
                          >
                            {isDone ? (
                              <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                            ) : (
                              step.number
                            )}
                          </span>
                          <span className="relative z-10 truncate">{step.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>

              {/* Step Content Area */}
              <div className="min-w-0 flex-1 p-5 sm:p-8">
                <AnimatePresence mode="wait" initial={false}>
                  {activeStep === 1 && (
                    <motion.section
                      key="step-details"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.16 }}
                      className="max-w-3xl space-y-6"
                    >
                      <div>
                        <h2 className="text-2xl font-bold leading-normal tracking-tight text-foreground">
                          {currentStepObj.title}
                        </h2>
                        <p className="mt-1 text-sm leading-normal text-muted-foreground">
                          Name the alert rule and assign an incident severity tier.
                        </p>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label
                            htmlFor={`${instanceId}-rule-name`}
                            className="block text-sm font-semibold leading-normal text-foreground"
                          >
                            Rule name
                          </label>
                          <input
                            id={`${instanceId}-rule-name`}
                            type="text"
                            value={ruleName}
                            onChange={(e) => setRuleName(e.target.value)}
                            className="mt-1.5 min-h-10 w-full rounded-xl border border-input bg-background px-3.5 text-base leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          />
                        </div>

                        <div>
                          <p className="text-sm font-semibold leading-normal text-foreground">
                            Severity level
                          </p>
                          <div
                            role="radiogroup"
                            aria-label="Alert severity"
                            className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3"
                          >
                            {(["Low", "Medium", "High"] as const).map((tier) => {
                              const selected = severity === tier;
                              return (
                                <button
                                  key={tier}
                                  type="button"
                                  role="radio"
                                  aria-checked={selected}
                                  onClick={() => setSeverity(tier)}
                                  className={cn(
                                    "flex min-h-10 items-center justify-between rounded-xl border px-4 py-2.5 text-sm font-semibold leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                                    selected
                                      ? tier === "High"
                                        ? "border-destructive/40 bg-destructive/15 text-foreground"
                                        : "border-primary bg-primary/10 text-foreground"
                                      : "border-border bg-background text-muted-foreground hover:bg-muted/60"
                                  )}
                                >
                                  <span>{tier}</span>
                                  <span
                                    className={cn(
                                      "flex h-4 w-4 items-center justify-center rounded-full border",
                                      selected ? "border-primary bg-primary" : "border-input"
                                    )}
                                  >
                                    {selected && <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </motion.section>
                  )}

                  {activeStep === 2 && (
                    <motion.section
                      key="step-configuration"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.16 }}
                      className="space-y-7"
                    >
                      <h2 className="text-2xl font-bold leading-normal tracking-tight text-foreground">
                        Configuration
                      </h2>

                      {/* Object Selector */}
                      <div className="space-y-3">
                        <div>
                          <h3 className="text-base font-semibold leading-normal text-foreground">
                            Object
                          </h3>
                          <p className="text-sm leading-normal text-muted-foreground">
                            Choose which object you would like to track.
                          </p>
                        </div>

                        <div
                          role="radiogroup"
                          aria-label="Tracked object"
                          className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6"
                        >
                          {objectOptions.map((obj) => {
                            const selected = selectedObjectId === obj.id;
                            return (
                              <motion.button
                                key={obj.id}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                whileHover={{ y: -1 }}
                                whileTap={{ scale: 0.99 }}
                                onClick={() => setSelectedObjectId(obj.id)}
                                className={cn(
                                  "relative flex min-h-10 flex-col items-center justify-center gap-1.5 rounded-2xl border px-3 py-3.5 text-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                                  selected
                                    ? "border-primary bg-primary/10 text-primary shadow-sm"
                                    : "border-border bg-background text-foreground hover:bg-muted/50"
                                )}
                              >
                                <span
                                  className={cn(
                                    "absolute left-3 top-3 flex h-4 w-4 items-center justify-center rounded-full border",
                                    selected
                                      ? "border-primary bg-primary"
                                      : "border-input bg-card"
                                  )}
                                  aria-hidden="true"
                                >
                                  {selected && (
                                    <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />
                                  )}
                                </span>
                                {renderObjectIcon(obj.icon)}
                                <span className="text-sm font-semibold leading-normal">
                                  {obj.label}
                                </span>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Type 3x3 Trigger Grid */}
                      <div className="space-y-3">
                        <div>
                          <h3 className="text-base font-semibold leading-normal text-foreground">
                            Type
                          </h3>
                          <p className="text-sm leading-normal text-muted-foreground">
                            Choose how you would like to trigger an alert.
                          </p>
                        </div>

                        <div
                          role="radiogroup"
                          aria-label="Alert trigger type"
                          className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
                        >
                          {triggerOptions.map((trigger) => {
                            const selected = selectedTriggerId === trigger.id;
                            return (
                              <motion.button
                                key={trigger.id}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                whileHover={{ y: -1 }}
                                whileTap={{ scale: 0.99 }}
                                onClick={() => setSelectedTriggerId(trigger.id)}
                                className={cn(
                                  "relative flex min-h-10 flex-col items-center justify-center rounded-2xl border p-4 text-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                                  selected
                                    ? "border-primary bg-primary/10 shadow-sm"
                                    : "border-border bg-background hover:bg-muted/50"
                                )}
                              >
                                <span
                                  className={cn(
                                    "absolute left-3.5 top-3.5 flex h-4 w-4 items-center justify-center rounded-full border",
                                    selected
                                      ? "border-primary bg-primary"
                                      : "border-input bg-card"
                                  )}
                                  aria-hidden="true"
                                >
                                  {selected && (
                                    <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />
                                  )}
                                </span>

                                <div
                                  className={cn(
                                    "flex items-center gap-2 text-sm font-semibold leading-normal",
                                    selected ? "text-primary" : "text-foreground"
                                  )}
                                >
                                  {renderTriggerIcon(trigger.icon)}
                                  <span>{trigger.label}</span>
                                </div>
                                <p className="mt-1.5 text-sm leading-normal text-muted-foreground">
                                  {trigger.description}
                                </p>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Filters Switch Cards */}
                      <div className="space-y-3">
                        <div>
                          <h3 className="text-base font-semibold leading-normal text-foreground">
                            Filters
                          </h3>
                          <p className="text-sm leading-normal text-muted-foreground">
                            Choose what requirements the tracked object needs to match to trigger an alert.
                          </p>
                        </div>

                        <div className="space-y-3">
                          {filterOptions.map((filter) => (
                            <SwitchCard
                              key={filter.id}
                              id={`${instanceId}-filter-${filter.id}`}
                              label={filter.label}
                              description={filter.description}
                              checked={!!filters[filter.id]}
                              onToggle={() =>
                                setFilters((prev) => ({
                                  ...prev,
                                  [filter.id]: !prev[filter.id],
                                }))
                              }
                            />
                          ))}
                        </div>
                      </div>
                    </motion.section>
                  )}

                  {activeStep === 3 && (
                    <motion.section
                      key="step-cameras"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.16 }}
                      className="max-w-3xl space-y-6"
                    >
                      <div>
                        <h2 className="text-2xl font-bold leading-normal tracking-tight text-foreground">
                          Cameras
                        </h2>
                        <p className="mt-1 text-sm leading-normal text-muted-foreground">
                          Select camera streams monitored by this rule ({selectedCameras.length} active).
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {CAMERAS.map((cam) => {
                          const checked = selectedCameras.includes(cam.id);
                          return (
                            <button
                              key={cam.id}
                              type="button"
                              role="checkbox"
                              aria-checked={checked}
                              onClick={() =>
                                setSelectedCameras((prev) =>
                                  checked
                                    ? prev.filter((id) => id !== cam.id)
                                    : [...prev, cam.id]
                                )
                              }
                              className={cn(
                                "flex min-h-10 items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                                checked
                                  ? "border-primary bg-primary/10"
                                  : "border-border bg-background hover:bg-muted/50"
                              )}
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <Camera className="h-5 w-5 shrink-0 text-primary" strokeWidth={2} aria-hidden="true" />
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold leading-normal text-foreground">
                                    {cam.name}
                                  </p>
                                  <p className="text-sm leading-normal text-muted-foreground">
                                    Zone: {cam.zone}
                                  </p>
                                </div>
                              </div>
                              <span
                                className={cn(
                                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                                  checked
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-input bg-card"
                                )}
                              >
                                {checked && <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </motion.section>
                  )}

                  {activeStep === 4 && (
                    <motion.section
                      key="step-settings"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.16 }}
                      className="max-w-3xl space-y-6"
                    >
                      <div>
                        <h2 className="text-2xl font-bold leading-normal tracking-tight text-foreground">
                          Settings
                        </h2>
                        <p className="mt-1 text-sm leading-normal text-muted-foreground">
                          Tune detection confidence and alert cooldown intervals.
                        </p>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <p className="text-sm font-semibold leading-normal text-foreground">
                            Detection sensitivity
                          </p>
                          <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
                            {(["Low", "Balanced", "High"] as const).map((mode) => (
                              <button
                                key={mode}
                                type="button"
                                onClick={() => setSensitivity(mode)}
                                className={cn(
                                  "h-10 min-h-10 rounded-xl border px-4 text-sm font-semibold leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                                  sensitivity === mode
                                    ? "border-primary bg-primary/10 text-primary"
                                    : "border-border bg-background text-foreground hover:bg-muted/50"
                                )}
                              >
                                {mode}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor={`${instanceId}-cooldown`}
                            className="block text-sm font-semibold leading-normal text-foreground"
                          >
                            Alert cooldown
                          </label>
                          <select
                            id={`${instanceId}-cooldown`}
                            value={cooldown}
                            onChange={(e) => setCooldown(e.target.value)}
                            className="mt-1.5 min-h-10 w-full rounded-xl border border-input bg-background px-3.5 text-base leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          >
                            <option value="15 seconds">15 seconds</option>
                            <option value="30 seconds">30 seconds</option>
                            <option value="1 minute">1 minute</option>
                            <option value="5 minutes">5 minutes</option>
                          </select>
                        </div>
                      </div>
                    </motion.section>
                  )}

                  {activeStep === 5 && (
                    <motion.section
                      key="step-notifications"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.16 }}
                      className="max-w-3xl space-y-6"
                    >
                      <div>
                        <h2 className="text-2xl font-bold leading-normal tracking-tight text-foreground">
                          Notifications
                        </h2>
                        <p className="mt-1 text-sm leading-normal text-muted-foreground">
                          Choose which delivery channels notify operators when this rule fires.
                        </p>
                      </div>

                      <div className="space-y-3">
                        {NOTIFICATION_CHANNELS.map((channel) => (
                          <SwitchCard
                            key={channel.id}
                            id={`${instanceId}-notif-${channel.id}`}
                            label={channel.label}
                            description={channel.description}
                            checked={!!notifications[channel.id]}
                            onToggle={() =>
                              setNotifications((prev) => ({
                                ...prev,
                                [channel.id]: !prev[channel.id],
                              }))
                            }
                          />
                        ))}
                      </div>
                    </motion.section>
                  )}

                  {activeStep === 6 && (
                    <motion.section
                      key="step-actions"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.16 }}
                      className="max-w-3xl space-y-6"
                    >
                      <div>
                        <h2 className="text-2xl font-bold leading-normal tracking-tight text-foreground">
                          Actions
                        </h2>
                        <p className="mt-1 text-sm leading-normal text-muted-foreground">
                          Attach automated responses and review the summary before publishing.
                        </p>
                      </div>

                      <div className="space-y-3">
                        {AUTOMATED_ACTIONS.map((act) => (
                          <SwitchCard
                            key={act.id}
                            id={`${instanceId}-action-${act.id}`}
                            label={act.label}
                            description={act.description}
                            checked={!!actions[act.id]}
                            onToggle={() =>
                              setActions((prev) => ({
                                ...prev,
                                [act.id]: !prev[act.id],
                              }))
                            }
                          />
                        ))}
                      </div>

                      <div className="rounded-2xl border border-border bg-muted/30 p-4 text-sm leading-normal">
                        <p className="font-semibold text-foreground">Rule summary</p>
                        <p className="mt-1 text-muted-foreground">
                          Tracking <span className="font-semibold text-foreground">{selectedObjectId}</span> on{" "}
                          <span className="font-semibold text-foreground">{selectedTriggerId}</span> across{" "}
                          <span className="font-semibold text-foreground">{selectedCameras.length} cameras</span> ({sensitivity} sensitivity, {cooldown} cooldown).
                        </p>
                      </div>
                    </motion.section>
                  )}
                </AnimatePresence>

                {/* Step Footer Navigation */}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                  <button
                    type="button"
                    disabled={activeStep <= 1}
                    onClick={() => handleStepJump(Math.max(1, activeStep - 1))}
                    className="inline-flex h-10 min-h-10 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted disabled:opacity-40 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <ChevronLeft className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>Previous step</span>
                  </button>
                  <span className="text-sm font-medium leading-normal text-muted-foreground">
                    Step {activeStep} of {steps.length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
