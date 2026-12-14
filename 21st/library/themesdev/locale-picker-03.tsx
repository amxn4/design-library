"use client"
// Footer selector: two small native selects for a site footer, region (with its currency) and language (each written in
// its own name), as a GET form. Without JavaScript an Update button sends the form; with it, the button stays out of the
// way until you change something, then appears beside the selects.
import { useId, useState, useSyncExternalStore, type FormEvent } from "react"
import { ChevronDown, Languages, MapPin } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export type LocalePickerFooterProps = {
  /** Regions you sell to: a code (sent as `region`) and a label that can carry the currency ("Ireland · EUR"). */
  regions: { code: string; label: string }[]
  /** Languages: a BCP 47 code (sent as `lang`) and the language's name in that language ("Deutsch"). */
  languages: { code: string; ownName: string }[]
  /** The region and language the page is in now. */
  current: { region: string; language: string }
  /** Where the form goes (GET, with `region` and `lang`). */
  action: string
  /** Hidden labels of the two selects, and the button. */
  labels: { region: string; language: string; update: string }
  /** Called with the new choice when Update is pressed; the form is still sent unless you call preventDefault. */
  onChange?: (value: { region: string; language: string }, event: FormEvent<HTMLFormElement>) => void
  className?: string
}

export const localePickerFooterDefaults: LocalePickerFooterProps = {
  regions: [
    { code: "ie", label: "Ireland · EUR" },
    { code: "gb", label: "United Kingdom · GBP" },
    { code: "nl", label: "Netherlands · EUR" },
    { code: "de", label: "Germany · EUR" },
    { code: "se", label: "Sweden · SEK" },
    { code: "ch", label: "Switzerland · CHF" },
  ],
  languages: [
    { code: "en", ownName: "English" },
    { code: "nl", ownName: "Nederlands" },
    { code: "de", ownName: "Deutsch" },
    { code: "fr", ownName: "Français" },
    { code: "sv", ownName: "Svenska" },
  ],
  current: { region: "ie", language: "en" },
  action: "/locale",
  labels: { region: "Region and currency", language: "Language", update: "Update" },
}

const select =
  "h-9 w-full min-w-0 appearance-none truncate rounded-md border border-muted-foreground/80 bg-background pr-8 pl-9 text-sm text-foreground outline-none transition-colors hover:border-foreground focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"

/** Compact region and language selects for a footer, sent as one small form. */
export function LocalePickerFooter(props: Partial<LocalePickerFooterProps>) {
  const c = { ...localePickerFooterDefaults, ...props, labels: { ...localePickerFooterDefaults.labels, ...props.labels } }
  const [region, setRegion] = useState(c.current.region)
  const [language, setLanguage] = useState(c.current.language)
  // False on the server and in the first render, true once hydrated: the Update button stays for no-JS visitors.
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false)
  const id = useId().replace(/[^\w-]/g, "")
  const changed = region !== c.current.region || language !== c.current.language
  const lang = c.languages.find((l) => l.code === language)

  return (
    <form
      method="get"
      action={c.action}
      onSubmit={(e) => c.onChange?.({ region, language }, e)}
      className={cn("flex flex-wrap items-center gap-2 text-sm", c.className)}
    >
      <div className="relative min-w-0 flex-[1_1_12rem]">
        <label htmlFor={`${id}-region`} className="sr-only">{c.labels.region}</label>
        <MapPin aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <select id={`${id}-region`} name="region" value={region} onChange={(e) => setRegion(e.target.value)} className={select}>
          {c.regions.map((r) => (
            <option key={r.code} value={r.code}>{r.label}</option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      </div>
      <div className="relative min-w-0 flex-[1_1_9rem]">
        <label htmlFor={`${id}-lang`} className="sr-only">{c.labels.language}</label>
        <Languages aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <select id={`${id}-lang`} name="lang" lang={lang?.code} value={language} onChange={(e) => setLanguage(e.target.value)} className={select}>
          {c.languages.map((l) => (
            <option key={l.code} value={l.code} lang={l.code}>{l.ownName}</option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      </div>
      <Button type="submit" size="lg" variant={changed ? "default" : "outline"} hidden={hydrated && !changed}>
        {c.labels.update}
      </Button>
    </form>
  )
}

function noSubscribe() {
  return () => {}
}
