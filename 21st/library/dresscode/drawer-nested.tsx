"use client"

// A drawer that opens another on top of it: Settings lists the options, and Language opens its own drawer
// inside the first one's content. The first steps back (smaller and dimmer) while the second is open, Esc or
// a swipe closes only the top one, and picking a language closes it and shows the choice in Settings.
import * as React from "react"
import { Bell, Globe, Lock, Settings } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
  { value: "fr", label: "Français" },
  { value: "de", label: "Deutsch" },
  { value: "ja", label: "日本語" },
]

export default function DrawerNestedExample() {
  const [language, setLanguage] = React.useState("en")
  const [languageOpen, setLanguageOpen] = React.useState(false)
  const [push, setPush] = React.useState(true)
  const current = LANGUAGES.find((l) => l.value === language)?.label

  return (
    <div className="grid w-full max-w-sm justify-items-start gap-3">
      <p className="text-sm text-muted-foreground">
        App language: <span className="font-medium text-foreground">{current}</span>
      </p>
      <Drawer showSwipeHandle>
        <DrawerTrigger render={<Button variant="outline" />}>
          <Settings data-icon="inline-start" />
          Settings
        </DrawerTrigger>
        <DrawerContent className="sm:mx-auto sm:max-w-md">
          <DrawerHeader>
            <DrawerTitle>Settings</DrawerTitle>
            <DrawerDescription>Signed in as maya@northwind.studio</DrawerDescription>
          </DrawerHeader>
          <div className="grid gap-1 p-4">
            <Label className="h-11 justify-between rounded-lg px-2 font-normal hover:bg-muted/60">
              <span className="flex items-center gap-3">
                <Bell className="size-4 text-muted-foreground" aria-hidden />
                Push notifications
              </span>
              <Switch checked={push} onCheckedChange={setPush} />
            </Label>

            <Drawer open={languageOpen} onOpenChange={setLanguageOpen} showSwipeHandle>
              <DrawerTrigger className="flex h-11 items-center gap-3 rounded-lg px-2 text-left text-sm outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50">
                <Globe className="size-4 text-muted-foreground" aria-hidden />
                <span className="flex-1">Language</span>
                <span className="text-muted-foreground">{current}</span>
              </DrawerTrigger>
              <DrawerContent className="sm:mx-auto sm:max-w-md">
                <DrawerHeader>
                  <DrawerTitle>Language</DrawerTitle>
                  <DrawerDescription>Menus and emails use this language.</DrawerDescription>
                </DrawerHeader>
                <RadioGroup
                  aria-label="Language"
                  value={language}
                  onValueChange={(v) => {
                    setLanguage(String(v))
                    setLanguageOpen(false)
                  }}
                  className="gap-0 p-4"
                >
                  {LANGUAGES.map((l) => (
                    <Label key={l.value} className="h-11 justify-between rounded-lg px-2 font-normal hover:bg-muted/60">
                      <span lang={l.value}>{l.label}</span>
                      <RadioGroupItem value={l.value} />
                    </Label>
                  ))}
                </RadioGroup>
                <DrawerFooter>
                  <DrawerClose render={<Button variant="outline" />}>Back</DrawerClose>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>

            <button
              type="button"
              disabled
              className="flex h-11 items-center gap-3 rounded-lg px-2 text-left text-sm text-muted-foreground"
            >
              <Lock className="size-4" aria-hidden />
              <span className="flex-1">Privacy</span>
              <span className="text-xs">Managed by your admin</span>
            </button>
          </div>
          <DrawerFooter>
            <DrawerClose render={<Button variant="outline" />}>Done</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
