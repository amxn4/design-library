"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from "react";

export type SettingsValues = {
    /** Photo URL. Empty shows initials. */
    avatar: string;
    name: string;
    username: string;
    email: string;
    bio: string;
    timezone: string;
    notifyMentions: boolean;
    notifyDigest: boolean;
    notifyProduct: boolean;
};

export type SettingsFormProps = {
    title?: string;
    description?: string;
    defaultValues?: SettingsValues;
    timezones?: { value: string; label: string }[];
    /** Shown before the username, e.g. "example.com/". */
    usernamePrefix?: string;
    bioMax?: number;
    /** Saves the changes. Throw or reject to show an error in the bar; the edits are kept. */
    onSave?: (values: SettingsValues) => unknown;
};

type Key = keyof SettingsValues;
type Values = Record<string, string | number | boolean>;
export type SaveStatus = "idle" | "saving" | "saved" | "discarded" | "error";

// Why the TypeScript here avoids angle brackets where it can: type parameters end in a trailing comma, and
// hooks take typed initial values instead of type arguments. 21st's publishing tool reads a bare generic, or a
// tag written in a comment, as the start of a JSX element, and enough of them make it hang.

export type UnsavedChangesOptions<T extends Values,> = {
    /** Returns a message for each broken field, keyed like the values. Fields are matched by their name attribute. */
    validate?: (values: T) => Partial<Record<keyof T, string>>;
    /** Saves the changes; may return a promise. Throw or reject to show an error in the bar; the edits are kept. */
    onSave?: (values: T) => unknown;
};

/**
 * Everything behind a save bar, for any form: tracks what changed, validates, saves, discards with undo,
 * saves on Cmd/Ctrl+S and warns before the tab closes. Spread `formProps` on your form element, give each
 * field a `name` matching its key, and render SaveBar inside the form, passing it what this hook returns.
 */
export function useUnsavedChanges<T extends Values,>(initial: T, { validate, onSave }: UnsavedChangesOptions<T> = {}) {
    const [saved, setSaved] = useState(initial);
    const [values, setValues] = useState(initial);
    const [status, setStatus] = useState("idle" as SaveStatus);
    // Errors show once a field is left, or for every field after a save attempt, never while typing the first time.
    const [shown, setShown] = useState([] as (keyof T)[]);
    const [discarded, setDiscarded] = useState(null as { values: T; count: number } | null);
    const formRef = useRef(null as HTMLFormElement | null);
    const barRef = useRef(null as HTMLDivElement | null);
    // The field last edited, so focus has somewhere sensible to go when the bar's buttons disappear.
    const lastField = useRef(null as HTMLElement | null);

    const errors: Partial<Record<keyof T, string>> = validate?.(values) ?? {};
    const broken = (Object.keys(errors) as (keyof T)[]).filter((k) => errors[k]);
    const changed = (Object.keys(values) as (keyof T)[]).filter((k) => values[k] !== saved[k]);
    const dirty = changed.length > 0;

    const set = <K extends keyof T,>(k: K, v: T[K]) => {
        setValues((p) => ({ ...p, [k]: v }));
        if (status !== "saving") setStatus("idle");
    };
    const touch = (k: keyof T) => setShown((s) => (s.includes(k) ? s : [...s, k]));
    const error = (k: keyof T) => (shown.includes(k) ? errors[k] : undefined);

    const save = async () => {
        if (!dirty || status === "saving") return;
        if (broken.length) {
            setShown(Object.keys(values) as (keyof T)[]);
            // Form elements come in page order, so this is the first broken field on screen.
            const el = [...(formRef.current?.elements ?? [])].find((e) => broken.includes((e as HTMLInputElement).name)) as HTMLElement | undefined;
            el?.focus({ preventScroll: true });
            el?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
            return;
        }
        setStatus("saving");
        try {
            await onSave?.(values);
            // "Saved" has no buttons. If keyboard focus was on Save, hand it back to the form before the button goes.
            if (barRef.current?.querySelector(":focus-visible")) lastField.current?.focus({ preventScroll: true });
            setSaved(values);
            setStatus("saved");
        } catch {
            setStatus("error");
        }
    };
    const discard = () => {
        if (status === "saving") return;
        setDiscarded({ values, count: changed.length });
        setValues(saved);
        setShown([]);
        setStatus("discarded");
    };
    const undo = () => {
        if (discarded) setValues(discarded.values);
        setStatus("idle");
    };

    // Cmd/Ctrl+S saves, as in every desktop app.
    const saveRef = useRef(save);
    saveRef.current = save;
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
                e.preventDefault();
                saveRef.current();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    useEffect(() => {
        const form = formRef.current;
        if (!form) return;
        const onFocus = (e: FocusEvent) => {
            const t = e.target as HTMLElement;
            if (!barRef.current?.contains(t) && t.matches("input, textarea, select")) lastField.current = t;
        };
        form.addEventListener("focusin", onFocus);
        return () => form.removeEventListener("focusin", onFocus);
    }, []);

    // The browser asks before closing or reloading the tab while there are unsaved changes.
    useEffect(() => {
        if (!dirty) return;
        const warn = (e: BeforeUnloadEvent) => e.preventDefault();
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, [dirty]);

    // "Saved" and "Discarded" clear themselves, but not while a mouse is over the bar or keyboard focus is in it,
    // so there is always time to reach Undo. Touch screens are left out of the hover check, as a tap
    // leaves a lasting hover there.
    useEffect(() => {
        if (status !== "saved" && status !== "discarded") return;
        let t = 0;
        const tick = () => {
            const bar = barRef.current;
            const held = bar && ((window.matchMedia("(hover: hover)").matches && bar.matches(":hover")) || bar.querySelector(":focus-visible"));
            if (held) t = window.setTimeout(tick, 500);
            else setStatus("idle");
        };
        t = window.setTimeout(tick, status === "saved" ? 2000 : 6000);
        return () => window.clearTimeout(t);
    }, [status]);

    return {
        values,
        set,
        touch,
        error,
        isEdited: (k: keyof T) => values[k] !== saved[k],
        dirty,
        status,
        changedCount: changed.length,
        blockingCount: broken.filter((k) => shown.includes(k)).length,
        discardedCount: discarded?.count ?? 0,
        save,
        discard,
        undo,
        barRef,
        formProps: { ref: formRef, noValidate: true, onSubmit: (e: FormEvent) => { e.preventDefault(); save(); } },
    };
}

/** What SaveBar needs from useUnsavedChanges. */
export type SaveBarState = {
    dirty: boolean;
    status: SaveStatus;
    changedCount: number;
    blockingCount: number;
    discardedCount: number;
    save: () => unknown;
    discard: () => void;
    undo: () => void;
    barRef: { current: HTMLDivElement | null };
};

/** The bar itself. Pass it the result of useUnsavedChanges. */
export function SaveBar({ form }: { form: SaveBarState }) {
    const { status, dirty, changedCount, blockingCount, discardedCount } = form;
    const message =
        status === "saving" ? "Saving…"
        : status === "saved" ? "Changes saved"
        : status === "discarded" ? `${plural(discardedCount, "change")} discarded`
        : status === "error" ? "Couldn't save your changes. Try again."
        : blockingCount ? `Fix ${plural(blockingCount, "field")} to save`
        : dirty ? plural(changedCount, "unsaved change")
        : "";
    const visible = dirty || status !== "idle";

    return (
        <>
            {/* Announced separately: a live region inside a hidden bar is not reliably read out. */}
            <p className="sr-only" aria-live="polite">{message}</p>
            <div
                ref={form.barRef}
                className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] transition-[transform,opacity,visibility] duration-200 [transition-timing-function:cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-[opacity,visibility] ${visible ? "visible translate-y-0 opacity-100" : "invisible translate-y-[calc(100%+1rem)] opacity-0 motion-reduce:translate-y-0"}`}
            >
                {/* As wide as a form's content, and opaque so text scrolling behind it never shows through.
                    Corners are the buttons' radius plus the bar's padding, so the curves nest. In dark mode a
                    shadow barely shows, so the bar sits on a lighter surface instead. */}
                <div role="region" aria-label="Save changes" className="pointer-events-auto flex w-full max-w-[45rem] items-center gap-2 rounded-2xl border border-border bg-background p-2 pl-4 shadow-lg dark:border-foreground/10 dark:bg-muted dark:shadow-black/50">
                    <p className={`flex min-w-0 flex-1 items-center gap-2 text-sm ${blockingCount || status === "error" ? "font-medium text-destructive" : "text-foreground"}`}>
                        {status === "saved" && (
                            <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.25} viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="m5 13 4 4L19 7" /></svg>
                        )}
                        {message}
                    </p>
                    {/* Undo is the Discard button relabelled, so keyboard focus stays on it. */}
                    {status !== "saved" && (
                        <>
                            <Button onClick={status === "discarded" ? form.undo : form.discard} busy={status === "saving"}>
                                {status === "discarded" ? "Undo" : "Discard"}
                            </Button>
                            {status !== "discarded" && (
                                // Inside a form, Save submits it, so Enter in a field saves too; outside one, the click saves.
                                <Button primary type="submit" busy={status === "saving"} onClick={(e) => { if (!(e.currentTarget as HTMLButtonElement).form) form.save(); }}>
                                    {status === "saving" ? "Saving…" : status === "error" ? "Try again" : "Save"}
                                </Button>
                            )}
                        </>
                    )}
                </div>
            </div>
        </>
    );
}

const DEFAULT_VALUES: SettingsValues = {
    avatar: "",
    name: "Ada Mensah",
    username: "ada",
    email: "ada@example.com",
    bio: "Designer. I make interfaces that get out of the way.",
    timezone: "Africa/Accra",
    notifyMentions: true,
    notifyDigest: true,
    notifyProduct: false,
};

const DEFAULT_TIMEZONES = [
    { value: "America/Los_Angeles", label: "Pacific Time (Los Angeles)" },
    { value: "America/New_York", label: "Eastern Time (New York)" },
    { value: "Europe/London", label: "London" },
    { value: "Africa/Accra", label: "Accra" },
    { value: "Europe/Berlin", label: "Berlin" },
    { value: "Asia/Singapore", label: "Singapore" },
];

const validate = (v: SettingsValues, bioMax: number) => {
    const e: Partial<Record<Key, string>> = {};
    if (!v.name.trim()) e.name = "Enter a display name.";
    if (v.username.length < 3) e.username = "Use at least 3 characters.";
    else if (!/^[a-z0-9-]+$/.test(v.username)) {
        const bad = [...new Set(v.username.replace(/[a-z0-9-]/g, ""))].map((c) => (c === " " ? "space" : c));
        e.username = `Remove ${bad.length === 1 ? "this character" : "these characters"}: ${bad.map((c) => (c === "space" ? c : `“${c}”`)).join(" ")}`;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = "Enter an email address like name@example.com.";
    if (v.bio.length > bioMax) e.bio = `Shorten your bio by ${v.bio.length - bioMax} ${v.bio.length - bioMax === 1 ? "character" : "characters"}.`;
    return e;
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// Bootstrap's focus style: a soft 4px halo in the primary colour, hugging the control. Fields also darken
// their border, which carries the contrast the pale halo lacks; fields with an error glow red instead.
// Drawn with outline rather than box-shadow, so it survives Windows High Contrast mode and native checkboxes.
const halo = "focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-0";
const focus = `${halo} focus-visible:outline-primary/50`;
// Written out in full, as Tailwind only generates class names it can find whole in the source.
const fieldFocus = (bad: boolean) =>
    bad
        ? `${halo} focus-visible:outline-destructive/25 border-destructive`
        : `${halo} focus-visible:outline-primary/25 focus-visible:border-primary/50 border-input`;
const wrapFocus = (bad: boolean) =>
    bad
        ? "focus-within:outline focus-within:outline-4 focus-within:outline-offset-0 focus-within:outline-destructive/25 border-destructive"
        : "focus-within:outline focus-within:outline-4 focus-within:outline-offset-0 focus-within:outline-primary/25 focus-within:border-primary/50 border-input";
const control = (bad: boolean) =>
    `w-full rounded-lg border bg-background px-3 py-2 text-base text-foreground transition-[border-color,outline-color] sm:text-sm [@media(pointer:coarse)]:min-h-11 ${fieldFocus(bad)}`;

// Marks a field that differs from what is saved, so people can see what Save will change.
const Edited = ({ on }: { on: boolean }) =>
    on ? (
        <>
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-foreground" title="Edited, not saved yet" aria-hidden="true" />
            <span className="sr-only"> (edited)</span>
        </>
    ) : null;

export default function SettingsForm({
    title = "Settings",
    description = "Manage your profile and what we email you about.",
    defaultValues = DEFAULT_VALUES,
    timezones = DEFAULT_TIMEZONES,
    usernamePrefix = "example.com/",
    bioMax = 160,
    onSave,
}: SettingsFormProps) {
    const id = useId();
    const form = useUnsavedChanges(defaultValues, { validate: (v) => validate(v, bioMax), onSave });
    const { values, set, touch: leave, error: errorOf, isEdited } = form;

    const bioLeft = bioMax - values.bio.length;
    const emailNote = isEdited("email") && !errorOf("email");
    const fileRef = useRef(null as HTMLInputElement | null);
    const words = values.name.trim().split(/\s+/).filter(Boolean);
    const initials = ((words[0]?.[0] ?? "") + (words.length > 1 ? words[words.length - 1][0] : "")).toUpperCase() || "?";
    const describe = (k: Key, ...parts: ("hint" | "note")[]) => [...parts.map((x) => `${id}-${k}-${x}`), errorOf(k) && `${id}-${k}-error`].filter(Boolean).join(" ") || undefined;

    return (
        <form
            {...form.formProps}
            aria-labelledby={`${id}-title`}
            className="mx-auto w-full max-w-3xl px-4 pb-36 pt-12 sm:px-6"
        >
            <h2 id={`${id}-title`} className="text-2xl font-semibold tracking-tight text-foreground">{title}</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>

            <Section title="Profile" description="Your photo, name and username are public. Your email stays private.">
                <div className="flex items-center gap-4">
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-lg font-semibold text-muted-foreground">
                        {values.avatar ? <img src={values.avatar} alt="" className="h-full w-full object-cover" /> : <span aria-hidden="true">{initials}</span>}
                    </span>
                    <div>
                        <p id={`${id}-avatar-label`} className="flex items-center gap-2 text-sm font-medium text-foreground">Photo<Edited on={isEdited("avatar")} /></p>
                        <div className="mt-2 flex gap-2">
                            <Button id={`${id}-avatar-upload`} onClick={() => fileRef.current?.click()}>
                                {values.avatar ? "Change photo" : "Upload photo"}
                            </Button>
                            {values.avatar && (
                                // Remove disappears once used, so focus moves to the upload button beside it.
                                <Button ghost onClick={() => { set("avatar", ""); document.getElementById(`${id}-avatar-upload`)?.focus(); }}>Remove</Button>
                            )}
                        </div>
                        <input
                            ref={fileRef}
                            type="file"
                            accept="image/*"
                            tabIndex={-1}
                            aria-hidden="true"
                            className="hidden"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) set("avatar", URL.createObjectURL(file));
                                e.target.value = "";
                            }}
                        />
                    </div>
                </div>
                <Field id={`${id}-name`} label="Display name" edited={isEdited("name")} error={errorOf("name")}>
                    <input
                        id={`${id}-name`}
                        name="name"
                        autoComplete="name"
                        value={values.name}
                        onChange={(e) => set("name", e.target.value)}
                        onBlur={() => leave("name")}
                        aria-invalid={!!errorOf("name") || undefined}
                        aria-describedby={describe("name")}
                        className={control(!!errorOf("name"))}
                    />
                </Field>
                <Field id={`${id}-username`} label="Username" edited={isEdited("username")} error={errorOf("username")} hint="Letters, numbers and hyphens.">
                    <div className={`flex rounded-lg border bg-background text-base transition-[border-color,outline-color] sm:text-sm ${wrapFocus(!!errorOf("username"))}`}>
                        <span className="flex items-center pl-3 text-muted-foreground" aria-hidden="true">{usernamePrefix}</span>
                        <input
                            id={`${id}-username`}
                            name="username"
                            autoComplete="username"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck={false}
                            maxLength={30}
                            value={values.username}
                            // Forgiving input: capitals become lowercase instead of becoming an error.
                            onChange={(e) => set("username", e.target.value.toLowerCase())}
                            onBlur={() => leave("username")}
                            aria-invalid={!!errorOf("username") || undefined}
                            aria-describedby={describe("username", "hint")}
                            className="min-w-0 flex-1 rounded-r-lg bg-transparent py-2 pr-3 text-foreground focus-visible:outline-none [@media(pointer:coarse)]:min-h-11"
                        />
                    </div>
                </Field>
                <Field
                    id={`${id}-email`}
                    label="Email"
                    edited={isEdited("email")}
                    error={errorOf("email")}
                    // A new address only takes effect once confirmed, so say so before Save rather than after.
                    note={emailNote ? "We'll send a link to confirm the new address before it changes." : undefined}
                >
                    <input
                        id={`${id}-email`}
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={values.email}
                        onChange={(e) => set("email", e.target.value)}
                        onBlur={() => leave("email")}
                        aria-invalid={!!errorOf("email") || undefined}
                        aria-describedby={emailNote ? describe("email", "note") : describe("email")}
                        className={control(!!errorOf("email"))}
                    />
                </Field>
                <Field
                    id={`${id}-bio`}
                    label="Bio"
                    optional
                    wide
                    edited={isEdited("bio")}
                    error={errorOf("bio")}
                    // Typing past the limit is allowed and counted, so pasted text is never cut off silently.
                    note={bioLeft >= 0 ? `${plural(bioLeft, "character")} left` : `${plural(-bioLeft, "character")} over`}
                    noteTone={bioLeft < 0 ? "strong" : "muted"}
                >
                    <textarea
                        id={`${id}-bio`}
                        name="bio"
                        rows={3}
                        value={values.bio}
                        onChange={(e) => set("bio", e.target.value)}
                        onBlur={() => leave("bio")}
                        aria-invalid={!!errorOf("bio") || undefined}
                        aria-describedby={describe("bio", "note")}
                        className={`${control(!!errorOf("bio"))} resize-y`}
                    />
                </Field>
            </Section>

            {/* Checkboxes, not switches: a switch implies the change applies at once, and here nothing applies until Save. */}
            <Section title="Email notifications" description="Security alerts and receipts always send, whatever you choose here.">
                <fieldset className="space-y-1">
                    <legend className="sr-only">Email notifications</legend>
                    {([
                        ["notifyMentions", "Mentions", "When someone mentions you in a comment."],
                        ["notifyDigest", "Weekly digest", "A summary of activity, every Monday."],
                        ["notifyProduct", "Product updates", "New features, a few times a year."],
                    ] as const).map(([k, label, hint]) => (
                        <label key={k} className="flex cursor-pointer gap-3 rounded-lg py-2">
                            <input
                                type="checkbox"
                                name={k}
                                checked={values[k]}
                                onChange={(e) => set(k, e.target.checked)}
                                aria-describedby={`${id}-${k}-hint`}
                                className={`mt-0.5 h-4 w-4 shrink-0 rounded border-input accent-primary ${focus}`}
                            />
                            <span>
                                <span className="flex items-center gap-2 text-sm font-medium text-foreground">{label}<Edited on={isEdited(k)} /></span>
                                <span id={`${id}-${k}-hint`} className="mt-0.5 block text-sm text-muted-foreground">{hint}</span>
                            </span>
                        </label>
                    ))}
                </fieldset>
            </Section>

            <Section title="Region" description="Your weekly digest arrives Monday at 9:00 in this time zone.">
                <Field id={`${id}-timezone`} label="Time zone" edited={isEdited("timezone")}>
                    <select id={`${id}-timezone`} name="timezone" value={values.timezone} onChange={(e) => set("timezone", e.target.value)} className={control(false)}>
                        {timezones.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                </Field>
            </Section>

            <SaveBar form={form} />
        </form>
    );
}

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
    return (
        <section className="mt-12 grid gap-5 md:mt-16 md:grid-cols-[13rem_1fr] md:gap-10">
            <div>
                <h3 className="text-base font-semibold text-foreground">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            </div>
            <div className="space-y-5">{children}</div>
        </section>
    );
}

// Instructions (hint) sit above the field so they are read before typing; feedback on what was typed
// (note, error) sits below. Short answers get short fields; free text stops at a readable line length.
function Field({ id, label, optional, wide, edited, hint, error, note, noteTone = "muted", children }: { id: string; label: string; optional?: boolean; wide?: boolean; edited: boolean; hint?: string; error?: string; note?: string; noteTone?: "muted" | "strong"; children: ReactNode }) {
    return (
        <div className={wide ? "max-w-prose" : "max-w-sm"}>
            <label htmlFor={id} className="flex items-center gap-2 text-sm font-medium text-foreground">
                <span>{label}{optional && <span className="font-normal text-muted-foreground"> (optional)</span>}</span>
                <Edited on={edited} />
            </label>
            {hint && <p id={`${id}-hint`} className="mt-0.5 text-sm text-muted-foreground">{hint}</p>}
            <div className="mt-1.5">{children}</div>
            {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-destructive">{error}</p>}
            {note && <p id={`${id}-note`} className={`mt-1.5 text-sm ${noteTone === "strong" ? "font-medium text-destructive" : "text-muted-foreground"}`}>{note}</p>}
        </div>
    );
}

// Outlined by default, so every button looks pressable even without hover, as on touch screens.
// While saving, buttons are aria-disabled rather than disabled: a disabled button drops keyboard focus.
function Button({ id, primary, ghost, busy, type = "button", onClick, children }: { id?: string; primary?: boolean; ghost?: boolean; busy?: boolean; type?: "button" | "submit"; onClick?: (e: MouseEvent) => void; children: ReactNode }) {
    return (
        <button
            id={id}
            type={type}
            onClick={busy ? (e) => e.preventDefault() : onClick}
            aria-disabled={busy || undefined}
            className={`min-h-9 shrink-0 rounded-lg border px-4 text-sm font-semibold transition active:scale-[0.98] aria-disabled:cursor-wait aria-disabled:opacity-60 motion-reduce:active:scale-100 ${focus} [@media(pointer:coarse)]:min-h-11 ${primary ? "border-transparent bg-primary text-primary-foreground hover:bg-primary/90" : ghost ? "border-transparent text-foreground hover:bg-foreground/5" : "border-foreground/20 text-foreground hover:bg-foreground/5"}`}
        >
            {children}
        </button>
    );
}

export { SettingsForm };
