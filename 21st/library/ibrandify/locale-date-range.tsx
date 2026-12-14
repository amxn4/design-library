"use client";

import * as React from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Check, Globe2 } from "lucide-react";

export interface LocaleDateRangeProps {
  initialStart?: string;
  initialEnd?: string;
  referenceDate?: string;
  initialLanguage?: "en" | "ar";
  className?: string;
  onApply?: (range: { start: string; end: string }) => void;
}

type Range = { start: string; end: string };
const dayMs = 86400000;
const focusClass = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
function dateOf(value: string) { return new Date(`${value}T12:00:00Z`); }
function keyOf(value: Date) { return value.toISOString().slice(0, 10); }
function addDays(value: string, count: number) { return keyOf(new Date(dateOf(value).getTime() + count * dayMs)); }
function monthOf(value: string) { return value.slice(0, 7) + "-01"; }
function addMonths(value: string, count: number) { const d = dateOf(monthOf(value)); return keyOf(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + count, 1, 12))); }
function validDate(value: string) { return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(dateOf(value).getTime()) && keyOf(dateOf(value)) === value; }
function shiftMonthDay(value: string, count: number) { const d = dateOf(value); const first = dateOf(addMonths(value, count)); const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0, 12)).getUTCDate(); return keyOf(new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), Math.min(d.getUTCDate(), last), 12))); }

export default function LocaleDateRange({ initialStart = "2026-10-05", initialEnd = "2026-10-12", referenceDate = "2026-10-12", initialLanguage = "en", className = "", onApply }: LocaleDateRangeProps) {
  const reference = validDate(referenceDate) ? referenceDate : "2026-10-12";
  const start = validDate(initialStart) ? initialStart : reference;
  const end = validDate(initialEnd) ? initialEnd : start;
  const initial = { start: start < end ? start : end, end: start < end ? end : start };
  const [language, setLanguage] = React.useState(initialLanguage);
  const [draft, setDraft] = React.useState<Range>(initial);
  const [applied, setApplied] = React.useState<Range>(initial);
  const [selectingEnd, setSelectingEnd] = React.useState(false);
  const [hover, setHover] = React.useState("");
  const [month, setMonth] = React.useState(monthOf(initial.start));
  const [weekStart, setWeekStart] = React.useState(1);
  const [focused, setFocused] = React.useState(initial.start);
  const [message, setMessage] = React.useState("");
  const [pendingFocus, setPendingFocus] = React.useState("");
  const buttons = React.useRef(new Map<string, HTMLButtonElement>());
  const id = React.useId();
  const ar = language === "ar";
  const locale = ar ? "ar-SA" : "en-GB";
  const t = ar ? {
    eyebrow: "فترة زمنية، بأي لغة", title: "اختر نطاقك الزمني.", subtitle: "تقويم واضح، من البداية إلى النهاية.", quick: "اختيار سريع", seven: "آخر ٧ أيام", thirty: "آخر ٣٠ يومًا", thisMonth: "هذا الشهر", lastMonth: "الشهر الماضي", custom: "نطاق مخصص", from: "من", to: "إلى", pickStart: "اختر تاريخ البداية", pickEnd: "اختر تاريخ النهاية", hint: "الأسهم للتنقل · Enter للاختيار · Page Up / Down لتغيير الشهر", apply: "تطبيق النطاق", cancel: "تراجع عن التعديلات", clear: "بدء من جديد", selected: "النطاق المطبق", days: "أيام شاملة", week: "بداية الأسبوع", mon: "الاثنين", sun: "الأحد", sat: "السبت", reference: "مرجع العروض التجريبية", calendar: "ميلادي · تواريخ دون منطقة زمنية", previous: "الشهر السابق", next: "الشهر التالي", applied: "تم تطبيق النطاق.", cancelled: "تمت استعادة النطاق المطبق.", incomplete: "اختر تاريخين لتطبيق النطاق.", startLabel: "تاريخ البداية", endLabel: "تاريخ النهاية"
  } : {
    eyebrow: "A window in any language", title: "Make room for your date range.", subtitle: "A clear calendar, from start to finish.", quick: "Quick selection", seven: "Last 7 days", thirty: "Last 30 days", thisMonth: "This month", lastMonth: "Last month", custom: "Custom range", from: "From", to: "To", pickStart: "Choose a start date", pickEnd: "Choose an end date", hint: "Arrows to navigate · Enter to select · Page Up / Down to change month", apply: "Apply range", cancel: "Discard edits", clear: "Start over", selected: "Applied window", days: "days inclusive", week: "Week starts", mon: "Monday", sun: "Sunday", sat: "Saturday", reference: "Demo preset reference", calendar: "Gregorian · timezone-free dates", previous: "Previous month", next: "Next month", applied: "Date range applied.", cancelled: "Applied range restored.", incomplete: "Choose two dates to apply the range.", startLabel: "Start date", endLabel: "End date"
  };
  const format = (value: string, compact = false) => value ? new Intl.DateTimeFormat(locale, { calendar: "gregory", timeZone: "UTC", day: "numeric", month: compact ? "short" : "long", year: "numeric" }).format(dateOf(value)) : "—";
  const number = (value: number) => new Intl.NumberFormat(locale).format(value);
  const duration = (range: Range) => range.start && range.end ? Math.round((dateOf(range.end).getTime() - dateOf(range.start).getTime()) / dayMs) + 1 : 0;
  const dayCount = duration(draft);
  const dayLabel = ar ? (dayCount === 1 ? "يوم واحد" : dayCount === 2 ? "يومان شاملان" : `${number(dayCount)} ${dayCount % 100 >= 3 && dayCount % 100 <= 10 ? "أيام شاملة" : "يومًا شاملًا"}`) : `${number(dayCount)} ${dayCount === 1 ? "day" : "days"} inclusive`;
  const complete = !!draft.start && !!draft.end && !selectingEnd;
  const dirty = draft.start !== applied.start || draft.end !== applied.end || selectingEnd;
  const presets = [
    { label: t.seven, range: { start: addDays(reference, -6), end: reference } },
    { label: t.thirty, range: { start: addDays(reference, -29), end: reference } },
    { label: t.thisMonth, range: { start: monthOf(reference), end: addDays(addMonths(reference, 1), -1) } },
    { label: t.lastMonth, range: { start: addMonths(reference, -1), end: addDays(monthOf(reference), -1) } }
  ];
  React.useEffect(() => { if (pendingFocus) { buttons.current.get(pendingFocus)?.focus(); setPendingFocus(""); } }, [pendingFocus, month]);
  function choose(value: string) {
    setMessage(""); setHover(""); setFocused(value);
    if (!selectingEnd || !draft.start) { setDraft({ start: value, end: "" }); setSelectingEnd(true); }
    else { setDraft({ start: value < draft.start ? value : draft.start, end: value < draft.start ? draft.start : value }); setSelectingEnd(false); }
  }
  function navigateKey(event: React.KeyboardEvent<HTMLButtonElement>, value: string) {
    let next = value;
    if (event.key === "ArrowRight") next = addDays(value, ar ? -1 : 1);
    else if (event.key === "ArrowLeft") next = addDays(value, ar ? 1 : -1);
    else if (event.key === "ArrowDown") next = addDays(value, 7);
    else if (event.key === "ArrowUp") next = addDays(value, -7);
    else if (event.key === "Home") next = addDays(value, -((dateOf(value).getUTCDay() - weekStart + 7) % 7));
    else if (event.key === "End") next = addDays(value, 6 - ((dateOf(value).getUTCDay() - weekStart + 7) % 7));
    else if (event.key === "PageUp") next = shiftMonthDay(value, -1);
    else if (event.key === "PageDown") next = shiftMonthDay(value, 1);
    else return;
    event.preventDefault();
    if (next < "1900-01-01" || next > "2100-12-31") return;
    setFocused(next); setMonth(monthOf(next)); setPendingFocus(next);
  }
  function calendar(value: string, second = false) {
    const first = dateOf(value);
    const count = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0, 12)).getUTCDate();
    const offset = (first.getUTCDay() - weekStart + 7) % 7;
    const heading = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", calendar: "gregory", timeZone: "UTC" }).format(first);
    const previewEnd = selectingEnd && hover ? hover : draft.end;
    const low = draft.start && previewEnd ? (draft.start < previewEnd ? draft.start : previewEnd) : draft.start;
    const high = draft.start && previewEnd ? (draft.start < previewEnd ? previewEnd : draft.start) : draft.start;
    return <section aria-label={heading} className={second ? "hidden min-w-0 md:block" : "min-w-0"}>
      <h3 className="mb-5 text-center text-sm font-semibold">{heading}</h3>
      <div className="grid grid-cols-7" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <span key={i} className="pb-3 text-center text-[11px] font-medium text-muted-foreground">{new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(dateOf(addDays("2026-10-11", (weekStart + i) % 7)))}</span>)}</div>
      <div role="group" aria-label={heading} className="grid grid-cols-7" onMouseLeave={() => setHover("")}>
        {Array.from({ length: 42 }, (_, i) => {
          const n = i - offset + 1;
          if (n < 1 || n > count) return <span key={i} className="h-10" />;
          const date = `${value.slice(0, 7)}-${String(n).padStart(2, "0")}`;
          const edge = date === draft.start || date === draft.end;
          const inRange = !!low && !!high && date >= low && date <= high;
          return <div key={date} className={`flex h-10 items-center justify-center ${inRange ? "bg-primary/10" : ""} ${date === low ? "rounded-s-lg" : ""} ${date === high ? "rounded-e-lg" : ""}`}><button type="button" ref={node => { if (node) buttons.current.set(date, node); else buttons.current.delete(date); }} tabIndex={date === focused || (!focused.startsWith(month.slice(0, 7)) && !focused.startsWith(addMonths(month, 1).slice(0, 7)) && !second && n === 1) ? 0 : -1} aria-label={format(date)} aria-pressed={inRange} aria-current={date === reference ? "date" : undefined} onFocus={() => setFocused(date)} onClick={() => choose(date)} onMouseEnter={() => { if (selectingEnd) setHover(date); }} onKeyDown={e => navigateKey(e, date)} className={`relative flex h-9 w-9 items-center justify-center rounded-lg text-xs font-medium transition-colors ${focusClass} ${edge ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground hover:bg-muted"}`}>{number(n)}{date === reference && <span className={`absolute bottom-1 h-0.5 w-2 rounded-full ${edge ? "bg-primary-foreground" : "bg-primary"}`} />}</button></div>;
        })}
      </div>
    </section>;
  }
  return <section aria-label="Locale date range" dir={ar ? "rtl" : "ltr"} className={`mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm ${className}`}>
    <header className="flex flex-wrap items-start justify-between gap-5 border-b border-border p-5 sm:p-7"><div><p className="mb-3 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground"><Globe2 aria-hidden="true" className="h-3.5 w-3.5" />{t.eyebrow}</p><h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{t.title}</h2><p className="mt-2 text-sm text-muted-foreground">{t.subtitle}</p></div><div role="group" aria-label="Interface language" className="flex rounded-lg bg-muted p-1">{([['en', 'English'], ['ar', 'العربية']] as const).map(([code, label]) => <button type="button" key={code} aria-pressed={language === code} onClick={() => { setLanguage(code); setMessage(""); }} className={`rounded-md px-3 py-1.5 text-xs ${focusClass} ${language === code ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"}`}>{label}</button>)}</div></header>
    <div className="flex flex-col md:flex-row"><aside className="border-b border-border bg-muted/20 p-5 md:w-44 md:shrink-0 md:border-b-0 md:border-e"><p className="mb-3 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{t.quick}</p><div className="grid grid-cols-2 gap-1 md:grid-cols-1">{presets.map(p => { const active = complete && p.range.start === draft.start && p.range.end === draft.end; return <button type="button" key={p.label} aria-pressed={active} onClick={() => { setDraft(p.range); setMonth(monthOf(p.range.start)); setFocused(p.range.start); setSelectingEnd(false); setHover(""); setMessage(""); }} className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-start text-xs ${focusClass} ${active ? "bg-primary/10 font-medium text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>{p.label}{active && <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />}</button>; })}</div><div className="mt-5 border-t border-border pt-4"><label htmlFor={id} className="mb-2 block text-xs text-muted-foreground">{t.week}</label><select id={id} value={weekStart} onChange={e => setWeekStart(Number(e.target.value))} className={`w-full rounded-lg border border-input bg-background px-2 py-2 text-xs ${focusClass}`}><option value={1}>{t.mon}</option><option value={0}>{t.sun}</option><option value={6}>{t.sat}</option></select><p className="mt-5 text-[10px] leading-5 text-muted-foreground">{t.reference}<br /><bdi dir="ltr">{reference}</bdi></p></div></aside>
      <div className="min-w-0 flex-1 p-5 sm:p-6"><div className="mb-5 grid grid-cols-2 gap-3">{[[t.from, draft.start], [t.to, draft.end]].map(([label, value]) => <div key={label} className="min-w-0 rounded-xl border border-border bg-background px-3 py-3"><p className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p><p className="truncate text-xs font-semibold">{format(value, true)}</p></div>)}</div><div className="mb-4 flex items-center justify-between gap-2"><span className="text-xs text-muted-foreground">{selectingEnd ? t.pickEnd : t.pickStart}</span><div className="flex gap-1"><button type="button" aria-label={t.previous} disabled={month <= "1900-01-01"} onClick={() => { const next = addMonths(month, -1); setMonth(next); setFocused(next); }} className={`rounded-lg border border-border p-2 hover:bg-muted disabled:opacity-40 ${focusClass}`}>{ar ? <ChevronRight aria-hidden="true" className="h-4 w-4" /> : <ChevronLeft aria-hidden="true" className="h-4 w-4" />}</button><button type="button" aria-label={t.next} disabled={month >= "2100-11-01"} onClick={() => { const next = addMonths(month, 1); setMonth(next); setFocused(next); }} className={`rounded-lg border border-border p-2 hover:bg-muted disabled:opacity-40 ${focusClass}`}>{ar ? <ChevronLeft aria-hidden="true" className="h-4 w-4" /> : <ChevronRight aria-hidden="true" className="h-4 w-4" />}</button></div></div><div className="grid gap-7 md:grid-cols-2">{calendar(month)}{calendar(addMonths(month, 1), true)}</div><p className="mt-4 text-[10px] leading-5 text-muted-foreground">{t.hint}</p></div>
    </div>
    <footer className="border-t border-border bg-muted/20 p-5 sm:px-7"><div className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background"><CalendarDays aria-hidden="true" className="h-4 w-4 text-primary" /></span><div><p className="text-xs font-medium">{complete ? dayLabel : t.incomplete}</p><p className="mt-1 text-[10px] text-muted-foreground">{t.calendar}</p></div></div><div className="flex flex-wrap gap-2"><button type="button" onClick={() => { setDraft({ start: "", end: "" }); setSelectingEnd(false); setHover(""); setMessage(""); }} className={`rounded-lg px-3 py-2 text-xs text-muted-foreground hover:bg-muted ${focusClass}`}>{t.clear}</button><button type="button" disabled={!dirty} onClick={() => { setDraft(applied); setMonth(monthOf(applied.start)); setFocused(applied.start); setSelectingEnd(false); setHover(""); setMessage(t.cancelled); }} className={`rounded-lg border border-border bg-background px-3 py-2 text-xs disabled:opacity-40 ${focusClass}`}>{t.cancel}</button><button type="button" disabled={!complete} onClick={() => { setApplied(draft); setMessage(t.applied); onApply?.({ ...draft }); }} className={`rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-40 ${focusClass}`}>{t.apply}</button></div></div><div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-[11px]"><p><span className="text-muted-foreground">{t.selected}: </span>{format(applied.start, true)} <span aria-hidden="true">—</span> {format(applied.end, true)}</p><span role="status" className="min-h-4 text-primary">{message}</span></div></footer>
  </section>;
}
