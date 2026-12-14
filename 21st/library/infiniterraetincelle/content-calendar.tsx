"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { Check, Clock, Plus, Save, Trash2 } from "lucide-react";

type ClassValue = string | number | null | false | undefined;
function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

export type CalendarChannel = {
  id: string;
  label: string;
};

export type CalendarPost = {
  id: string;
  day: number;
  time: string;
  channelId: string;
  title: string;
  status: "draft" | "scheduled" | "published";
};

export type ContentCalendarProps = React.ComponentProps<"div"> & {
  /** Month name shown in the heading and labels. */
  monthLabel: string;
  /** Four-digit year. */
  year: number;
  /** Month number, 1–12. */
  monthNumber: number;
  /** Weekday index of the first day, 0 = Monday. */
  startWeekday: number;
  /** Number of days in the month. */
  daysInMonth: number;
  /** Channels shown in the filter and editor. */
  channels: CalendarChannel[];
  /** Posts shown on mount. */
  posts: CalendarPost[];
  /** Day number highlighted as today. */
  today?: number;
  /** Heading. @default "Content calendar" */
  title?: string;
  /** Called with the current posts when saved. */
  onSave?: (posts: CalendarPost[]) => void;
};

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const CHART_DOTS = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];
const STATUS_TONE = {
  draft: "bg-muted text-muted-foreground",
  scheduled: "bg-accent text-accent-foreground",
  published: "bg-primary/10 text-primary",
} as const;
/**
 * A month content calendar with channel filters, post chips, a selected-day
 * panel and an inline editor with delete and save. Month geometry and posts
 * come from props so the component stays reusable.
 *
 * @requires react, lucide-react
 */
export function ContentCalendar({
  monthLabel,
  year,
  monthNumber,
  startWeekday,
  daysInMonth,
  channels,
  posts,
  today,
  title = "Content calendar",
  onSave,
  className,
  ...props
}: ContentCalendarProps) {
  const groupName = React.useId();
  const [list, setList] = React.useState<CalendarPost[]>(posts);
  const [channelFilter, setChannelFilter] = React.useState("all");
  const [selectedDay, setSelectedDay] = React.useState<number>(posts[0]?.day ?? 1);
  const [draft, setDraft] = React.useState<CalendarPost | null>(null);
  const [isNew, setIsNew] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");

  const filtered = list.filter((post) => channelFilter === "all" || post.channelId === channelFilter);
  const postsForDay = (day: number) => filtered.filter((post) => post.day === day);
  const selectedPosts = filtered.filter((post) => post.day === selectedDay).sort((a, b) => a.time.localeCompare(b.time));
  const scheduled = list.filter((post) => post.status === "scheduled").length;
  const dotFor = (id: string) =>
    CHART_DOTS[Math.max(0, channels.findIndex((channel) => channel.id === id)) % CHART_DOTS.length];

  const startNew = () => {
    setDraft({
      id: `post-${Date.now()}`,
      day: selectedDay,
      time: "09:00",
      channelId: channels[0]?.id ?? "",
      title: "",
      status: "draft",
    });
    setIsNew(true);
  };

  const editPost = (post: CalendarPost) => {
    setDraft({ ...post });
    setIsNew(false);
    setSelectedDay(post.day);
  };

  const saveDraft = () => {
    if (!draft) return;
    if (!draft.title.trim()) {
      setAnnouncement("Give the post a title before saving.");
      return;
    }
    setList((current) =>
      isNew ? [...current, draft] : current.map((post) => (post.id === draft.id ? draft : post)),
    );
    setSelectedDay(draft.day);
    setAnnouncement(isNew ? "Post added to the calendar." : "Post updated.");
    setDraft(null);
    setIsNew(false);
  };

  const deletePost = (post: CalendarPost) => {
    setList((current) => current.filter((entry) => entry.id !== post.id));
    if (draft?.id === post.id) setDraft(null);
    setAnnouncement(`${post.title || "Draft"} removed from the calendar.`);
  };

  const onDayKeyDown = (event: React.KeyboardEvent, day: number) => {
    const offsets: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: 7,
      ArrowUp: -7,
      Home: 1 - day,
      End: daysInMonth - day,
    };
    const delta = offsets[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    const nextDay = Math.max(1, Math.min(daysInMonth, day + delta));
    setSelectedDay(nextDay);
    event.currentTarget.closest("[data-calendar-days]")?.querySelector<HTMLButtonElement>(`[data-day="${nextDay}"]`)?.focus();
  };

  const cells: Array<number | null> = [
    ...Array.from({ length: startWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div
      data-slot="content-calendar"
      data-month={`${year}-${monthNumber}`}
      data-posts={list.length}
      data-channel={channelFilter}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          <p className="text-sm text-muted-foreground">
            {monthLabel} {year} · {list.length} posts · {scheduled} scheduled
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setAnnouncement(`${list.length} posts saved.`);
              onSave?.(list);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Save className="size-3.5" aria-hidden="true" />
            Save
          </button>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-1.5">
        <div role="radiogroup" aria-label="Channel filter" className="flex flex-wrap gap-1 rounded-lg border bg-muted/30 p-0.5">
          <label
            className={cn(
              "cursor-pointer rounded-md px-2 py-1 text-xs font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
              channelFilter === "all" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground",
            )}
          >
            <input type="radio" name={groupName} className="sr-only" checked={channelFilter === "all"} onChange={() => setChannelFilter("all")} />
            All channels
          </label>
          {channels.map((channel) => (
            <label
              key={channel.id}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                channelFilter === channel.id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground",
              )}
            >
              <input type="radio" name={groupName} className="sr-only" checked={channelFilter === channel.id} onChange={() => setChannelFilter(channel.id)} />
              <span className={cn("size-1.5 rounded-full", dotFor(channel.id))} aria-hidden="true" />
              {channel.label}
            </label>
          ))}
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="overflow-hidden rounded-xl border">
          <div>
            <div className="grid grid-cols-7 border-b bg-muted/40">
              {WEEKDAYS.map((day) => (
                <span key={day} className="px-1 py-1 text-center text-xs font-medium text-muted-foreground">{day}</span>
              ))}
            </div>
            <div className="grid grid-cols-7" data-calendar-days>
              {cells.map((day, index) => {
                if (day === null) {
                  return <div key={`empty-${index}`} className="min-h-16 border-b border-r bg-muted/10 last:border-r-0" />;
                }
                const dayPosts = postsForDay(day);
                const isSelected = selectedDay === day;
                return (
                  <div key={day} className={cn("flex min-h-16 flex-col gap-0.5 border-b border-r p-1 last:border-r-0", isSelected && "bg-primary/5")}>
                    <button
                      type="button"
                      data-day={day}
                      onClick={() => {
                        setSelectedDay(day);
                        setDraft(null);
                      }}
                      onKeyDown={(event) => onDayKeyDown(event, day)}
                      aria-pressed={isSelected}
                      aria-current={today === day ? "date" : undefined}
                      aria-label={`${monthLabel} ${day}, ${dayPosts.length} posts${today === day ? ", today" : ""}`}
                      className={cn(
                        "grid size-5 place-items-center self-start rounded text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isSelected ? "bg-primary text-primary-foreground" : today === day ? "bg-primary/10 text-primary ring-1 ring-primary/40" : "hover:bg-muted",
                      )}
                    >
                      {day}
                    </button>
                    <div className="hidden flex-col gap-0.5 sm:flex">
                      {dayPosts.slice(0, 2).map((post) => (
                        <button
                          key={post.id}
                          type="button"
                          onClick={() => editPost(post)}
                          className="flex items-start gap-1 rounded bg-background px-1 py-0.5 text-left text-xs leading-4 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          title={`${post.time} · ${post.title}`}
                        >
                          <span className={cn("mt-1 size-1.5 shrink-0 rounded-full", dotFor(post.channelId))} aria-hidden="true" />
                          <span className="line-clamp-2">{post.title || "Untitled"}</span>
                        </button>
                      ))}
                      {dayPosts.length > 2 ? (
                        <span className="px-1 text-xs text-muted-foreground">+{dayPosts.length - 2} more</span>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap gap-0.5 sm:hidden" aria-hidden="true">
                      {dayPosts.slice(0, 4).map((post) => (
                        <span key={post.id} className={cn("size-1.5 rounded-full", dotFor(post.channelId))} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <aside className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-medium text-muted-foreground">{monthLabel} {selectedDay}</h3>
            <button
              type="button"
              onClick={startNew}
              className="inline-flex items-center gap-1 rounded-md border border-dashed px-1.5 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="size-2.5" aria-hidden="true" />
              New
            </button>
          </div>

          <div className="flex max-h-36 flex-col gap-1 overflow-y-auto">
            {selectedPosts.length === 0 ? (
              <p className="rounded-lg border border-dashed px-2 py-4 text-center text-xs text-muted-foreground">No posts</p>
            ) : (
              selectedPosts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => editPost(post)}
                  className={cn(
                    "flex flex-col gap-0.5 rounded-lg border px-2 py-1 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    draft?.id === post.id ? "border-primary/50 bg-primary/5" : "hover:bg-muted/50",
                  )}
                >
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="size-2.5" aria-hidden="true" />
                    {post.time}
                    <span className={cn("ml-auto rounded px-1 py-px font-medium capitalize", STATUS_TONE[post.status])}>{post.status}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <span className={cn("size-1.5 shrink-0 rounded-full", dotFor(post.channelId))} aria-hidden="true" />
                    <span className="truncate text-sm font-medium">{post.title || "Untitled"}</span>
                  </span>
                </button>
              ))
            )}
          </div>

          {draft ? (
            <div className="flex flex-col gap-1.5 rounded-xl border bg-background p-2.5">
              <p className="text-xs font-medium text-muted-foreground">{isNew ? "New post" : "Edit post"}</p>
              <input
                value={draft.title}
                onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                placeholder="Post title"
                aria-label="Post title"
                className="rounded border bg-card px-1.5 py-1 text-sm outline-none placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring"
              />
              <label className="flex flex-col gap-0.5 text-xs text-muted-foreground">
                Time
                <input
                  type="time"
                  value={draft.time}
                  onChange={(event) => setDraft({ ...draft, time: event.target.value })}
                  className="rounded border bg-card px-1.5 py-0.5 text-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </label>
              <label className="flex flex-col gap-0.5 text-xs text-muted-foreground">
                Channel
                <select
                  value={draft.channelId}
                  onChange={(event) => setDraft({ ...draft, channelId: event.target.value })}
                  className="rounded border bg-card px-1.5 py-0.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {channels.map((channel) => (
                    <option key={channel.id} value={channel.id}>{channel.label}</option>
                  ))}
                </select>
              </label>
              <div className="flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => {
                    if (isNew) setDraft(null);
                    else deletePost(draft);
                  }}
                  className="inline-flex items-center gap-1 rounded px-1 py-0.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Trash2 className="size-2.5" aria-hidden="true" />
                  {isNew ? "Discard" : "Delete"}
                </button>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setDraft(null)}
                    className="rounded px-1.5 py-0.5 text-xs font-medium text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveDraft}
                    className="inline-flex items-center gap-1 rounded bg-primary px-1.5 py-0.5 text-xs font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Check className="size-2.5" aria-hidden="true" />
                    Save post
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <p className="rounded-lg border border-dashed px-2 py-3 text-center text-xs text-muted-foreground">
              Select a post to edit it, or create a new one for this day.
            </p>
          )}

        </aside>
      </div>

      <p className="sr-only" aria-live="polite">{announcement}</p>
    </div>
  );
}

export default ContentCalendar;
