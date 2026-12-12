"use client";
import { type Translator } from "../../runtime/messages";
import { useMessages, dateFormatter } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import { useScreenFormatters } from "../../components/_shared/screen";
import { useLocale } from "../../runtime/localization";

import { useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { BellOff, Check, Lock, Moon, Play } from "lucide-react";
import { Alert } from "../../components/alert/alert";
import { Button } from "../../components/button/button";
import { DropdownMenu } from "../../components/dropdown-menu/dropdown-menu";
import { SegmentedControl } from "../../components/segmented-control/segmented-control";
import { Switch } from "../../components/switch/switch";
import { TimePicker } from "../../components/time-picker/time-picker";
import { ToastStack, ToastStackProvider, useToastStack } from "../../components/toast/toast";
import { ToggleGroup, ToggleGroupItem } from "../../components/toggle-group/toggle-group";
import { Tooltip } from "../../components/tooltip/tooltip";
import { ScreenHeader, ScreenLoading, ScreenProblem, errorText, useControllable } from "../../components/_shared/screen";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useWidthAs } from "../../hooks/use-content-width";
import { useNow } from "../../lib/now";
import { cn } from "../../lib/utils";

export interface NotifyChannel {
  /** Stable identifier used to match this record across updates. Required. */
  id: string;
  /** Text displayed for this item. Required. */
  label: string;
  /** Icon element displayed with this item. Omitted by default. */
  icon?: ReactNode;
  /** Where it goes: an address, a room ("#deals"). */
  detail?: string;
  /** false: not set up yet; shows Connect and its switches wait. */
  connected?: boolean;
}
export interface NotifyEvent {
  /** Stable identifier used to match this record across updates. Required. */
  id: string;
  /** Text displayed for this item. Required. */
  label: string;
  /** Group heading under which this item appears. Required. */
  group: string;
  /** Supporting content describing this item. Omitted by default. */
  description?: string;
  /** Channels this event always goes to (security alerts by email): locked on. */
  required?: string[];
}
export interface QuietHours {
  /** Whether this feature is enabled. Required. */
  enabled: boolean;
  /** Start of quiet hours in 24-hour HH:mm notation. Required. */
  from: string;
  /** End of quiet hours in 24-hour HH:mm notation. Required. */
  to: string;
  /** 0 Monday … 6 Sunday. */
  days: number[];
}
export type NotificationPreferencesClassNames = Partial<
  Record<"root" | "header" | "paused" | "matrix" | "list" | "digest" | "quiet" | "toasts", string>
>;

export interface NotificationPreferencesProps {
  /** Delivery channels offered in the preference matrix. Required. */
  channels: NotifyChannel[];
  /** Notification events shown as rows in the preference matrix. Required. */
  events: NotifyEvent[];
  /** The channels each event goes to, controlled: pass with onValueChange. */
  value?: Record<string, string[]>;
  /** Initial channel ids enabled for each event when uncontrolled. Defaults to an empty object. */
  defaultValue?: Record<string, string[]>;
  /** Reports channel ids enabled for each event after an edit; no callback by default. */
  onValueChange?: (value: Record<string, string[]>) => void;
  /** Saves one change at once (event null: the whole channel); a rejection steps it back. */
  onToggle: (event: string | null, channel: string, on: boolean) => Promise<void>;
  /** Initial digest schedule saved through onDigestChange; omit to hide the digest section. */
  digest?: "off" | "daily" | "weekly";
  /** Reports digest schedule after a change; no callback by default. */
  onDigestChange?: (digest: "off" | "daily" | "weekly") => Promise<void>;
  /** Initial quiet-hours schedule saved through onQuietHoursChange; omit to hide that section. */
  quietHours?: QuietHours;
  /** Reports quiet hours after a change; no callback by default. */
  onQuietHoursChange?: (quietHours: QuietHours) => Promise<void>;
  /** Everything paused until this time (ms); null when not paused. */
  pausedUntil?: number | null;
  /** Pauses notifications until the chosen time; no handler by default. */
  onPause?: (until: number | null) => Promise<void>;
  /** Starts connecting the specified notification channel; no handler by default. */
  onConnectChannel?: (id: string) => void;
  /** Shows the loading state while data or an operation is pending. Defaults to false. */
  loading?: boolean;
  /** Error message shown in place of the usual supporting text. Defaults to no error message. */
  error?: ReactNode;
  /** Runs the retry action for the failed operation; no handler by default. */
  onRetry?: () => void | Promise<unknown>;
  /** Heading level for the page title. Defaults to 1. */
  level?: 1 | 2;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: NotificationPreferencesClassNames;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLDivElement>;
}
function localizedDAYS(i18n: Translator<typeof englishMessages>) {
  return [i18n("mon"), i18n("tue"), i18n("wed"), i18n("thu"), i18n("fri"), i18n("sat"), i18n("sun")];
}
function localizedDIGEST_NOTE(i18n: Translator<typeof englishMessages>) {
  return {
    off: i18n("eachOneAsItHappens"),
    daily: i18n("oneEmailEachMorningAt800"),
    weekly: i18n("oneEmailOnMondayMornings"),
  };
}
const k = (event: string, channel: string) => `${event}\u0000${channel}`;

/**
 * What reaches a person and where: events by channel, each switch saving on its own and stepping back if refused,
 * a column switch per channel, channels to connect, locked alerts, a digest, quiet hours and a pause for everything.
 */
export function NotificationPreferences(props: NotificationPreferencesProps) {
  return (
    <ToastStackProvider>
      <Body {...props} />
    </ToastStackProvider>
  );
}

function Body({
  channels,
  events,
  value: valueProp,
  defaultValue = {},
  onValueChange,
  onToggle,
  digest: digestProp,
  onDigestChange,
  quietHours: quietProp,
  onQuietHoursChange,
  pausedUntil: pausedProp,
  onPause,
  onConnectChannel,
  loading,
  error,
  onRetry,
  level = 1,
  className,
  classNames,
  style,
  ref,
}: NotificationPreferencesProps) {
  const i18n = useMessages("notification-preferences", englishMessages);

  const locale = useLocale();
  const { ago } = useScreenFormatters(locale);

  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [busy, setBusy] = useState<string[]>([]);
  const pending = useRef(new Set<string>());
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [digest, setDigest] = useState(digestProp);
  const [quiet, setQuiet] = useState(quietProp);
  const [paused, setPaused] = useState<number | null>(pausedProp ?? null);
  const [pausing, setPausing] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const attach = useComposedRef(rootRef, ref);
  const narrow = useWidthAs(rootRef, (w) => w < 720, false);
  const now = useNow(true, 30000);
  const { toast } = useToastStack();
  const isPaused = paused !== null && (now === null || paused > now);

  const groups: { name: string; items: NotifyEvent[] }[] = [];
  for (const e of events) {
    const g = groups.find((x) => x.name === e.group);
    if (g) g.items.push(e);
    else groups.push({ name: e.group, items: [e] });
  }
  const on = (e: NotifyEvent, c: NotifyChannel) => !!e.required?.includes(c.id) || !!value[e.id]?.includes(c.id);
  const locked = (e: NotifyEvent, c: NotifyChannel) => !!e.required?.includes(c.id);
  const live = (c: NotifyChannel) => c.connected !== false;

  const apply = (changes: [string, string, boolean][]) =>
    setValue((was) => {
      const out = { ...was };
      for (const [eid, cid, next] of changes) {
        const set = new Set(out[eid] ?? []);
        if (next) set.add(cid);
        else set.delete(cid);
        out[eid] = [...set];
      }
      return out;
    });
  const toggle = async (event: NotifyEvent | null, channel: NotifyChannel, next: boolean) => {
    const targets = event ? [event] : events.filter((e) => !locked(e, channel));
    if (pending.current.has(k("*", channel.id)) || targets.some((e) => pending.current.has(k(e.id, channel.id))))
      return;
    // each pair steps back to exactly what it was if the change is refused
    const back = targets.map(
      (e) => [e.id, channel.id, !!value[e.id]?.includes(channel.id)] as [string, string, boolean],
    );
    const keys = event ? [k(event.id, channel.id)] : [k("*", channel.id)];
    for (const key of keys) pending.current.add(key);
    apply(targets.map((e) => [e.id, channel.id, next]));
    setBusy([...pending.current]);
    try {
      await onToggle(event?.id ?? null, channel.id, next);
      setSavedAt(Date.now());
    } catch (e) {
      apply(back);
      toast({
        type: "error",
        title: event
          ? i18n("byDidNotChange", { label: event.label, value: channel.label.toLowerCase() })
          : i18n("didNotChange", { label: channel.label }),
        description: errorText(e, i18n("tryAgain")),
        action: { label: i18n("retry"), onClick: () => void toggle(event, channel, next) },
      });
    } finally {
      for (const key of keys) pending.current.delete(key);
      setBusy([...pending.current]);
    }
  };
  const columnCount = (c: NotifyChannel) => {
    const free = events.filter((e) => !locked(e, c));
    return { on: free.filter((e) => on(e, c)).length, of: free.length };
  };
  const columnState = (c: NotifyChannel) => {
    const { on: n, of } = columnCount(c);
    return n === 0 ? "off" : n === of ? "on" : "some";
  };
  const save = async <T,>(
    set: (v: T) => void,
    was: T,
    next: T,
    handler: ((v: T) => Promise<void>) | undefined,
    what: string,
  ) => {
    set(next);
    try {
      await handler?.(next);
      setSavedAt(Date.now());
    } catch (e) {
      set(was);
      toast({
        type: "error",
        title: i18n("didNotChange2", { what: what }),
        description: errorText(e, i18n("tryAgain")),
      });
    }
  };
  const pause = async (until: number | null) => {
    setPausing(true);
    const was = paused;
    setPaused(until);
    try {
      await onPause?.(until);
      setSavedAt(Date.now());
    } catch (e) {
      setPaused(was);
      toast({
        type: "error",
        title: until ? i18n("notPaused") : i18n("stillPaused"),
        description: errorText(e, i18n("tryAgain")),
      });
    } finally {
      setPausing(false);
    }
  };
  const until = (t: number) => {
    const d = new Date(t);
    const sameDay = now !== null && new Date(now).toDateString() === d.toDateString();
    return dateFormatter(
      locale,
      sameDay ? { hour: "numeric", minute: "2-digit" } : { weekday: "short", hour: "numeric", minute: "2-digit" },
    ).format(d);
  };

  return (
    <div
      ref={attach}
      style={style}
      data-slot="notification-preferences"
      data-layout={narrow ? "list" : "matrix"}
      data-paused={isPaused || undefined}
      className={cn("@container relative flex min-h-0 w-full flex-col gap-5", classNames?.root, className)}
    >
      <ScreenHeader
        level={level}
        className={classNames?.header}
        title={i18n("notifications")}
        description={i18n("chooseWhatReachesYouAndWhereChanges")}
        meta={
          savedAt ? (
            <span key={savedAt} role="status" className="flex animate-enter-fade items-center gap-1 text-xs text-ink-3">
              <Check className="size-3.5 text-green" />
              {i18n("saved", { value: ago(savedAt, now) })}
            </span>
          ) : null
        }
        actions={
          onPause && !isPaused && !error && !loading ? (
            <DropdownMenu
              label={i18n("pauseAll")}
              variant="secondary"
              icon={<BellOff className="size-4" />}
              showLabel
              items={[
                { label: i18n("for1Hour"), onSelect: () => void pause(Date.now() + 36e5) },
                {
                  label: i18n("untilTomorrow900"),
                  onSelect: () => {
                    const t = new Date();
                    t.setDate(t.getDate() + 1);
                    t.setHours(9, 0, 0, 0);
                    void pause(t.getTime());
                  },
                },
                { label: i18n("forAWeek"), onSelect: () => void pause(Date.now() + 7 * 864e5) },
              ]}
            />
          ) : undefined
        }
      />
      {error ? (
        <ScreenProblem title={i18n("yourNotificationSettingsCouldNotLoad")} error={error} onRetry={onRetry} />
      ) : loading ? (
        <ScreenLoading label={i18n("loadingNotificationSettings")} rows={4} />
      ) : (
        <>
          {isPaused && paused !== null && (
            <Alert
              className={classNames?.paused}
              tone="info"
              icon={<BellOff />}
              title={i18n("pausedUntil", { value: until(paused) })}
              action={
                <Button size="sm" loading={pausing} onClick={() => void pause(null)}>
                  <Play className="size-4" />
                  {i18n("resumeNow")}
                </Button>
              }
            >
              {i18n("nothingIsSentMeanwhileExceptAlertsThat")}
            </Alert>
          )}

          {narrow ? (
            <div
              data-slot="notification-preferences-list"
              className={cn("m-surface flex flex-col rounded-card px-4 py-2", classNames?.list)}
            >
              {groups.map((g) => (
                <section key={g.name} aria-label={g.name} className="py-2">
                  <h2 className="text-overline py-2 text-ink-3">{g.name}</h2>
                  {g.items.map((e) => (
                    <div key={e.id} className="flex flex-col gap-2 border-b border-line-soft py-3 last:border-b-0">
                      <span className="flex flex-col">
                        <span className="text-sm text-ink">{e.label}</span>
                        {e.description && <span className="text-xs text-ink-3">{e.description}</span>}
                      </span>
                      <ToggleGroup
                        type="multiple"
                        variant="outline"
                        size="sm"
                        aria-label={i18n("channelsFor", { label: e.label })}
                        value={channels.filter((c) => on(e, c)).map((c) => c.id)}
                        onValueChange={(ids: string[]) => {
                          const c = channels.find((x) => ids.includes(x.id) !== on(e, x));
                          if (c && live(c) && !locked(e, c)) void toggle(e, c, ids.includes(c.id));
                        }}
                      >
                        {channels.map((c) => (
                          <ToggleGroupItem
                            key={c.id}
                            value={c.id}
                            disabled={
                              !live(c) || locked(e, c) || busy.includes(k(e.id, c.id)) || busy.includes(k("*", c.id))
                            }
                            aria-label={i18n("by", { label: e.label, value: c.label.toLowerCase() })}
                            tooltip={
                              locked(e, c)
                                ? i18n("alwaysSent", { label: c.label })
                                : !live(c)
                                  ? i18n("notConnected2", { label: c.label })
                                  : c.label
                            }
                          >
                            {c.icon}
                          </ToggleGroupItem>
                        ))}
                      </ToggleGroup>
                    </div>
                  ))}
                </section>
              ))}
            </div>
          ) : (
            <div className="m-surface overflow-x-auto rounded-card">
              <table
                className={cn("w-full border-separate border-spacing-0 text-sm", classNames?.matrix)}
                aria-label={i18n("notificationsByChannel")}
              >
                <thead>
                  <tr>
                    <th
                      scope="col"
                      className="border-b border-line-soft p-4 text-start align-bottom text-xs font-normal text-ink-3"
                    >
                      {i18n("event")}
                    </th>
                    {channels.map((c) => {
                      const state = columnState(c);
                      return (
                        <th
                          key={c.id}
                          scope="col"
                          className="min-w-32 border-b border-line-soft p-4 text-center align-bottom font-normal"
                        >
                          <span className="flex flex-col items-center gap-1.5">
                            <span className="flex items-center gap-1.5 text-sm text-ink [&>svg]:size-4 [&>svg]:text-ink-3">
                              {c.icon}
                              {c.label}
                            </span>
                            {/* every head keeps the detail line, so the titles and switches line up across */}
                            <span className="max-w-36 truncate text-xs text-ink-3" aria-hidden={!c.detail || undefined}>
                              {c.detail ?? " "}
                            </span>
                            {live(c) ? (
                              <Switch
                                size="sm"
                                aria-label={`${c.label}: ${state === "some" ? i18n("someEvents") : state === "on" ? i18n("everyEvent") : i18n("noEvents")}`}
                                checked={state === "on"}
                                disabled={busy.some((key) => key.endsWith(`\u0000${c.id}`))}
                                loading={busy.includes(k("*", c.id))}
                                onCheckedChange={(v) => void toggle(null, c, v)}
                              />
                            ) : onConnectChannel ? (
                              <Button size="sm" variant="secondary" onClick={() => onConnectChannel(c.id)}>
                                {i18n("connect")}
                              </Button>
                            ) : (
                              <span className="text-xs text-ink-3">{i18n("notConnected")}</span>
                            )}
                            {live(c) && (
                              // how much of the column is on, so the head reads the channel at a glance
                              <span aria-hidden className="font-numeric text-xs text-ink-3">
                                {i18n("countOn", { count: columnCount(c).on, total: columnCount(c).of })}
                              </span>
                            )}
                          </span>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                {groups.map((g) => (
                  <tbody key={g.name}>
                    <tr>
                      <th
                        scope="rowgroup"
                        colSpan={channels.length + 1}
                        className="text-overline px-4 pt-5 pb-1 text-start font-normal text-ink-3"
                      >
                        {g.name}
                      </th>
                    </tr>
                    {g.items.map((e) => (
                      <tr key={e.id} className="hover:bg-hover">
                        <th scope="row" className="border-b border-line-soft px-4 py-3 text-start font-normal">
                          <span className="flex flex-col">
                            <span className="text-ink">{e.label}</span>
                            {e.description && <span className="text-xs text-ink-3">{e.description}</span>}
                          </span>
                        </th>
                        {channels.map((c) => (
                          <td key={c.id} className="border-b border-line-soft px-4 py-3 text-center">
                            {locked(e, c) ? (
                              <Tooltip
                                content={i18n("alwaysGoesBy", {
                                  label: e.label,
                                  value: c.label.toLowerCase(),
                                })}
                              >
                                <span
                                  tabIndex={0}
                                  aria-label={i18n("byAlwaysOn", {
                                    label: e.label,
                                    value: c.label.toLowerCase(),
                                  })}
                                  className="inline-flex items-center gap-1 rounded-chip text-xs text-ink-3"
                                >
                                  <Lock className="size-3.5" />
                                  {i18n("always")}
                                </span>
                              </Tooltip>
                            ) : (
                              <span className={cn("inline-flex", !live(c) && "opacity-40")}>
                                <Switch
                                  size="sm"
                                  aria-label={i18n("by", { label: e.label, value: c.label.toLowerCase() })}
                                  disabled={!live(c) || busy.includes(k("*", c.id))}
                                  checked={on(e, c)}
                                  loading={busy.includes(k(e.id, c.id))}
                                  onCheckedChange={(v) => void toggle(e, c, v)}
                                />
                              </span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
            </div>
          )}

          {(digest !== undefined || quiet !== undefined) && (
            <div className="grid gap-4 @2xl:grid-cols-2">
              {digest !== undefined && (
                <section
                  aria-label={i18n("digest")}
                  className={cn("m-surface flex flex-col gap-3 rounded-card p-5", classNames?.digest)}
                >
                  <h2 className="text-subheading text-ink">{i18n("emailDigest")}</h2>
                  <SegmentedControl
                    label={i18n("digest")}
                    showLabel={false}
                    value={digest}
                    onValueChange={(v) =>
                      void save(setDigest, digest, v as "off" | "daily" | "weekly", onDigestChange, i18n("theDigest"))
                    }
                    options={[
                      { value: "off", label: i18n("off") },
                      { value: "daily", label: i18n("daily") },
                      { value: "weekly", label: i18n("weekly") },
                    ]}
                  />
                  <p className="text-sm text-ink-2">{localizedDIGEST_NOTE(i18n)[digest]}</p>
                </section>
              )}
              {quiet !== undefined && (
                <section
                  aria-label={i18n("quietHours")}
                  className={cn("m-surface flex flex-col gap-3 rounded-card p-5", classNames?.quiet)}
                >
                  <div className="flex items-center gap-2">
                    <Moon className="size-4 text-ink-3" aria-hidden />
                    <h2 className="text-subheading me-auto text-ink">{i18n("quietHours")}</h2>
                    <Switch
                      aria-label={i18n("quietHours")}
                      checked={quiet.enabled}
                      onCheckedChange={(v) =>
                        void save(setQuiet, quiet, { ...quiet, enabled: v }, onQuietHoursChange, i18n("quietHours"))
                      }
                    />
                  </div>
                  {quiet.enabled ? (
                    <div className="flex animate-enter-fade flex-col gap-3">
                      <div className="grid grid-cols-2 gap-3">
                        <TimePicker
                          label={i18n("from")}
                          value={quiet.from}
                          minuteStep={15}
                          onValueChange={(t) =>
                            void save(setQuiet, quiet, { ...quiet, from: t }, onQuietHoursChange, i18n("quietHours"))
                          }
                        />
                        <TimePicker
                          label={i18n("to")}
                          value={quiet.to}
                          minuteStep={15}
                          onValueChange={(t) =>
                            void save(setQuiet, quiet, { ...quiet, to: t }, onQuietHoursChange, i18n("quietHours"))
                          }
                        />
                      </div>
                      <ToggleGroup
                        type="multiple"
                        variant="outline"
                        size="sm"
                        aria-label={i18n("daysWithQuietHours")}
                        value={quiet.days.map(String)}
                        onValueChange={(d: string[]) =>
                          void save(
                            setQuiet,
                            quiet,
                            { ...quiet, days: d.map(Number).sort() },
                            onQuietHoursChange,
                            i18n("quietHours"),
                          )
                        }
                      >
                        {localizedDAYS(i18n).map((d, i) => (
                          <ToggleGroupItem key={d} value={String(i)} aria-label={d}>
                            {d.slice(0, 2)}
                          </ToggleGroupItem>
                        ))}
                      </ToggleGroup>
                    </div>
                  ) : (
                    <p className="text-sm text-ink-2">{i18n("mutePushAndSlackAtNightOr")}</p>
                  )}
                </section>
              )}
            </div>
          )}
        </>
      )}
      <ToastStack className={classNames?.toasts} contained position="bottom-right" />
    </div>
  );
}

export default NotificationPreferences;
