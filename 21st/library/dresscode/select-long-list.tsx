"use client"

// The language setting, with 42 choices. The popup opens with the current language lined up over the
// trigger, scrolls, and shows scroll arrows at its edges; typing jumps to a match ("Po" lands on Polski),
// even on the closed trigger. Each item shows its own name first, the English name after it.
import * as React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const LANGUAGES = [
  ["id", "Bahasa Indonesia", "Indonesian"],
  ["ms", "Bahasa Melayu", "Malay"],
  ["cs", "Čeština", "Czech"],
  ["da", "Dansk", "Danish"],
  ["de", "Deutsch", "German"],
  ["en-GB", "English (UK)", "English, United Kingdom"],
  ["en-US", "English (US)", "English, United States"],
  ["es", "Español (España)", "Spanish, Spain"],
  ["es-MX", "Español (México)", "Spanish, Mexico"],
  ["fil", "Filipino", "Filipino"],
  ["fr", "Français (France)", "French, France"],
  ["fr-CA", "Français (Canada)", "French, Canada"],
  ["is", "Íslenska", "Icelandic"],
  ["it", "Italiano", "Italian"],
  ["sw", "Kiswahili", "Swahili"],
  ["hu", "Magyar", "Hungarian"],
  ["nl", "Nederlands", "Dutch"],
  ["nb", "Norsk bokmål", "Norwegian"],
  ["pl", "Polski", "Polish"],
  ["pt-BR", "Português (Brasil)", "Portuguese, Brazil"],
  ["pt-PT", "Português (Portugal)", "Portuguese, Portugal"],
  ["ro", "Română", "Romanian"],
  ["sk", "Slovenčina", "Slovak"],
  ["fi", "Suomi", "Finnish"],
  ["sv", "Svenska", "Swedish"],
  ["vi", "Tiếng Việt", "Vietnamese"],
  ["tr", "Türkçe", "Turkish"],
  ["el", "Ελληνικά", "Greek"],
  ["bg", "Български", "Bulgarian"],
  ["ru", "Русский", "Russian"],
  ["uk", "Українська", "Ukrainian"],
  ["he", "עברית", "Hebrew"],
  ["ar", "العربية", "Arabic"],
  ["fa", "فارسی", "Persian"],
  ["hi", "हिन्दी", "Hindi"],
  ["bn", "বাংলা", "Bengali"],
  ["ta", "தமிழ்", "Tamil"],
  ["th", "ไทย", "Thai"],
  ["zh-CN", "中文（简体）", "Chinese, Simplified"],
  ["zh-TW", "中文（繁體）", "Chinese, Traditional"],
  ["ja", "日本語", "Japanese"],
  ["ko", "한국어", "Korean"],
].map(([value, label, english]) => ({ value, label, english }))

export default function SelectLongListExample() {
  const [language, setLanguage] = React.useState<string | null>("en-US")
  const current = LANGUAGES.find((l) => l.value === language)

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Language</CardTitle>
        <CardDescription>For menus, emails and notifications. Your documents stay as they are.</CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel htmlFor="select-long-language">Display language</FieldLabel>
          <Select items={LANGUAGES} value={language} onValueChange={setLanguage}>
            <SelectTrigger id="select-long-language" aria-describedby="select-long-language-hint" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((l) => (
                <SelectItem key={l.value} value={l.value} lang={l.value}>
                  {l.label}
                  {l.english !== l.label ? (
                    <span lang="en" className="ml-auto pl-3 text-xs text-muted-foreground">
                      {l.english}
                    </span>
                  ) : null}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldDescription id="select-long-language-hint" role="status" aria-live="polite">
            {current ? `${current.english}. ` : ""}Missing translations fall back to English.
          </FieldDescription>
        </Field>
      </CardContent>
    </Card>
  )
}
