"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  ArrowDown01Icon,
  Search01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import parsePhoneNumber, {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  type CountryCode,
} from "libphonenumber-js";
import Icon from "@/components/ui/phone-input-utils/icon";
import { announce, isApple } from "@/components/ui/phone-input-utils/announce";
import { anchored } from "@/components/ui/phone-input-utils/floating";
import { glide } from "@/components/ui/phone-input-utils/glide";
import {
  flag,
  guessCountry,
  matches,
} from "@/components/ui/phone-input-utils/phone";
import { useScrollEdges } from "@/components/ui/phone-input-utils/scroll-edges";

export interface PhoneInputProps {
  label: string;
  /** The number in international (E.164) form, e.g. "+8801712345678"; empty until it's valid. */
  value?: string;
  /** Called whenever the international value changes (the React counterpart of `bind:value`). */
  onValueChange?: (value: string) => void;
  /** Whether the number is a real one for its country. */
  valid?: boolean;
  /** Called whenever validity changes. */
  onValidChange?: (valid: boolean) => void;
  /** ISO code of the chosen country. Guessed from the browser's language when left out. */
  country?: string;
  /** Called whenever the chosen country changes. */
  onCountryChange?: (country: string) => void;
  /** Countries listed first, e.g. ['BD', 'MY']. */
  preferred?: string[];
  /** Form field name: the international number is sent under it. */
  name?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  hint?: string;
  /** Your own message; replaces the built-in ones. */
  error?: string;
  className?: string;
}

type Country = { iso: string; name: string; code: string };

/** A phone number field for any country: pick or search a country, and the number formats as you
 * type. Paste a full international number and the country follows. Ported from Sina UI's
 * PhoneInput.svelte (https://ebnsina.github.io/sinaui/components/phone-input) by ebnsina, MIT. */
export default function PhoneInput({
  label,
  value: valueProp,
  onValueChange,
  valid: validProp,
  onValidChange,
  country: countryProp,
  onCountryChange,
  preferred = [],
  name,
  required = false,
  disabled = false,
  placeholder,
  hint,
  error,
  className,
}: PhoneInputProps) {
  const id = useId();
  const all = useMemo(() => getCountries(), []);

  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);
  const viaPointerRef = useRef(false);
  const floatRef = useRef<ReturnType<typeof anchored> | null>(null);

  const [text, setText] = useState("");
  const [touched, setTouched] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  // The flag swaps with a small fade, but not on the first draw.
  const [settled, setSettled] = useState(false);
  const [names, setNames] = useState<Intl.DisplayNames | undefined>(undefined);
  const [countryState, setCountryState] = useState<string | undefined>(
    countryProp,
  );
  const [validState, setValidState] = useState(validProp ?? false);
  const [valueState, setValueState] = useState(valueProp ?? "");

  const iso = (countryState ?? "US") as CountryCode;
  // Names in the reader's language, only in the browser (the list renders only when open).
  const nameOf = useCallback((c: string) => names?.of(c) ?? c, [names]);

  const countries = useMemo<Country[]>(() => {
    if (!names) return [];
    const rows = all.map((c) => ({
      iso: c,
      name: nameOf(c),
      code: getCountryCallingCode(c),
    }));
    const collate = new Intl.Collator(names.resolvedOptions().locale).compare;
    rows.sort((a, b) => collate(a.name, b.name));
    const pinned = preferred.flatMap((p) => rows.filter((r) => r.iso === p));
    return [...pinned, ...rows.filter((r) => !preferred.includes(r.iso))];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [names, all, preferred.join(",")]);

  const shown = useMemo(
    () => countries.filter((c) => matches(c, query)),
    [countries, query],
  );
  const pinnedCount = query.trim() ? 0 : preferred.length;

  // Plain-language problems, shown once the field has been left (or the form submitted).
  const problem = !text.trim()
    ? required
      ? "Enter a phone number."
      : ""
    : validState
      ? ""
      : `That number doesn\u2019t look right for ${nameOf(iso)}.`;
  const message = error ?? (touched ? problem : "");
  const describedby =
    [hint && `${id}-hint`, message && `${id}-error`]
      .filter(Boolean)
      .join(" ") || undefined;

  // The form won't submit while it's wrong; its invalid event shows the message instead of a bubble.
  useEffect(() => {
    inputRef.current?.setCustomValidity(error ?? problem);
  }, [error, problem]);

  const runCheck = useCallback(
    (t: string, isoCode: CountryCode) => {
      const parsed = t.trim() ? parsePhoneNumber(t, isoCode) : undefined;
      const v = !!parsed?.isValid();
      const val = v ? parsed!.number : "";
      setValidState(v);
      onValidChange?.(v);
      setValueState(val);
      onValueChange?.(val);
    },
    [onValidChange, onValueChange],
  );

  const optionId = useCallback((i: number) => `${id}-opt-${i}`, [id]);

  // onMount: a starting value decides the country and fills the box.
  useEffect(() => {
    const lang = document.documentElement.lang || navigator.language;
    setNames(
      new Intl.DisplayNames([lang, navigator.language, "en"], {
        type: "region",
      }),
    );
    const start = valueProp ? parsePhoneNumber(valueProp) : undefined;
    let initCountry = countryProp;
    let initText = "";
    if (start?.country) {
      initCountry = start.country;
      initText = start.formatNational();
    } else if (!initCountry) {
      initCountry = guessCountry(navigator.language, all);
    }
    setCountryState(initCountry);
    setText(initText);
    runCheck(initText, (initCountry ?? "US") as CountryCode);
    requestAnimationFrame(() => setSettled(true));
    // Mount-only: mirrors the Svelte component's onMount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleInput(e: ChangeEvent<HTMLInputElement>) {
    const el = e.currentTarget;
    const raw = el.value;
    const native = e.nativeEvent as InputEvent;
    const deleting =
      typeof native?.inputType === "string" &&
      native.inputType.startsWith("delete");
    let newText: string;
    let newCountry = countryState;
    // Reformat only when typing at the end: never move a caret that's mid-number, never undo a deletion.
    if (!deleting && el.selectionStart === raw.length) {
      if (raw.trim().startsWith("+")) {
        // A full international number (usually pasted) switches the country to match.
        const typed = new AsYouType();
        const formatted = typed.input(raw);
        const found = typed.getCountry();
        const parsed = typed.getNumber();
        if (found && parsed?.isPossible()) {
          newCountry = found;
          newText = parsed.formatNational();
          announce(nameOf(found));
        } else {
          newText = formatted;
        }
      } else {
        newText = new AsYouType(iso).input(raw);
      }
    } else {
      newText = raw;
    }
    if (newCountry !== countryState) {
      setCountryState(newCountry);
      if (newCountry) onCountryChange?.(newCountry);
    }
    setText(newText);
    runCheck(newText, (newCountry ?? iso) as CountryCode);
  }

  function choose(c: string) {
    setCountryState(c);
    onCountryChange?.(c);
    // The digits stay; they're reformatted for the new country.
    const digits = text.replace(/\D/g, "");
    const newText = digits ? new AsYouType(c as CountryCode).input(digits) : "";
    setText(newText);
    runCheck(newText, c as CountryCode);
    setOpen(false);
    inputRef.current?.focus();
  }

  useEffect(() => {
    floatRef.current = anchored(
      () => buttonRef.current!,
      () => popupRef.current!,
      () => setOpen(false),
    );
    return () => floatRef.current?.destroy();
  }, []);

  useEffect(() => {
    const float = floatRef.current;
    if (!float) return;
    if (!open) {
      if (popupRef.current?.contains(document.activeElement))
        buttonRef.current?.focus();
      float.close();
      return;
    }
    float.open();
    Promise.resolve().then(() => searchRef.current?.focus());
  }, [open]);

  useScrollEdges(listRef, [open]);

  useEffect(() => {
    const el = open
      ? (listRef.current?.querySelector<HTMLElement>(
          `#${CSS.escape(optionId(active))}`,
        ) ?? null)
      : null;
    if (highlightRef.current)
      glide(highlightRef.current, el, viaPointerRef.current);
    el?.scrollIntoView({ block: "nearest" });
    if (el && isApple() && shown[active]) announce(shown[active].name);
  }, [open, active, shown, optionId]);

  function show() {
    const idx = Math.max(
      0,
      countries.findIndex((c) => c.iso === iso),
    );
    setQuery("");
    setActive(idx);
    setOpen(true);
  }

  function onListKeyDown(e: ReactKeyboardEvent) {
    viaPointerRef.current = false;
    const last = shown.length - 1;
    if (e.key === "ArrowDown") setActive((a) => Math.min(last, a + 1));
    else if (e.key === "ArrowUp") setActive((a) => Math.max(0, a - 1));
    else if (e.key === "PageDown") setActive((a) => Math.min(last, a + 10));
    else if (e.key === "PageUp") setActive((a) => Math.max(0, a - 10));
    else if (e.key === "Enter" && shown[active]) choose(shown[active].iso);
    else if (e.key === "Escape") setOpen(false);
    else return;
    e.preventDefault();
  }

  return (
    <div
      className={["field", className].filter(Boolean).join(" ")}
      data-phone-input-root="true"
    >
      <label htmlFor={id}>{label}</label>
      {/* One box: the country button at the start, the number after it. */}
      <div
        className={["control", message && "invalid", disabled && "off"]
          .filter(Boolean)
          .join(" ")}
      >
        <button
          ref={buttonRef}
          type="button"
          className="country"
          aria-label={`Country: ${nameOf(iso)} +${getCountryCallingCode(iso)}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          disabled={disabled}
          onClick={() => (open ? setOpen(false) : show())}
          onKeyDown={(e) => {
            if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
              e.preventDefault();
              show();
            }
          }}
        >
          <span
            key={iso}
            className={["cc", settled && "swap"].filter(Boolean).join(" ")}
            aria-hidden="true"
          >
            <span className="flag">{flag(iso)}</span>
            <span className="code">+{getCountryCallingCode(iso)}</span>
          </span>
          <span
            className={["chev", open && "up"].filter(Boolean).join(" ")}
            aria-hidden="true"
          >
            <Icon icon={ArrowDown01Icon} size={14} />
          </span>
        </button>
        <input
          ref={inputRef}
          id={id}
          type="tel"
          dir="ltr"
          inputMode="tel"
          autoComplete="tel-national"
          value={text}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={message ? true : undefined}
          aria-describedby={describedby}
          onChange={handleInput}
          onBlur={() => setTouched(true)}
          onInvalid={(e) => {
            e.preventDefault();
            setTouched(true);
          }}
        />
      </div>
      {name && <input type="hidden" name={name} value={valueState} readOnly />}
      {hint && (
        <p id={`${id}-hint`} className="hint">
          {hint}
        </p>
      )}
      {message && (
        <p id={`${id}-error`} className="error">
          {message}
        </p>
      )}

      <div
        ref={popupRef}
        // @ts-expect-error -- the native Popover API attribute, not yet in every React DOM typing.
        popover="manual"
        className="popup"
        onPointerDown={(e) => {
          if (e.target !== searchRef.current) e.preventDefault();
        }}
      >
        {open && (
          <>
            <div className="search">
              <Icon icon={Search01Icon} size={16} />
              <input
                ref={searchRef}
                type="text"
                role="combobox"
                aria-label="Search countries"
                aria-autocomplete="list"
                aria-expanded="true"
                aria-controls={`${id}-list`}
                aria-activedescendant={
                  shown[active] ? optionId(active) : undefined
                }
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(e) => {
                  setQuery(e.currentTarget.value);
                  setActive(0);
                }}
                onKeyDown={onListKeyDown}
                onBlur={(e) => {
                  if (
                    !popupRef.current?.contains(e.relatedTarget as Node | null)
                  )
                    setOpen(false);
                }}
              />
            </div>
            <div
              ref={listRef}
              id={`${id}-list`}
              role="listbox"
              aria-label="Countries"
              className="list"
              data-fade-over=""
            >
              <span
                className="highlight"
                aria-hidden="true"
                ref={highlightRef}
              />
              {shown.map((c, i) => (
                <div
                  key={c.iso}
                  id={optionId(i)}
                  role="option"
                  tabIndex={-1}
                  aria-selected={c.iso === iso}
                  className={["option", i === pinnedCount - 1 && "last-pinned"]
                    .filter(Boolean)
                    .join(" ")}
                  onPointerMove={() => {
                    viaPointerRef.current = true;
                    setActive(i);
                  }}
                  onClick={() => choose(c.iso)}
                >
                  <span className="flag" aria-hidden="true">
                    {flag(c.iso)}
                  </span>
                  <span className="name">{c.name}</span>
                  <span className="dial">+{c.code}</span>
                  <span className="tick" aria-hidden="true">
                    {c.iso === iso && <Icon icon={Tick02Icon} size={16} />}
                  </span>
                </div>
              ))}
            </div>
            {!shown.length && (
              <p className="none">No country matches \u201C{query}\u201D</p>
            )}
            <span className="sr-only" role="status">
              {query.trim()
                ? `${shown.length} ${shown.length === 1 ? "country" : "countries"}`
                : ""}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
