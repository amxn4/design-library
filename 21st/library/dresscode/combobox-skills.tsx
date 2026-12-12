"use client"

// Skills on a job post, picked with the stock combobox in multiple mode. ComboboxChips holds a chip per
// pick and the text box; Backspace in an empty box removes the last chip, each chip has its own remove
// button, and the popup is anchored to the whole chips row with useComboboxAnchor.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

const SKILLS = [
  "Accessibility",
  "Agile",
  "Analytics",
  "Design systems",
  "Docker",
  "Figma",
  "GraphQL",
  "Kubernetes",
  "Next.js",
  "Node.js",
  "PostgreSQL",
  "Product discovery",
  "Prototyping",
  "Python",
  "React",
  "React Native",
  "Rust",
  "Swift",
  "Tailwind CSS",
  "Testing",
  "TypeScript",
  "User research",
]

export default function ComboboxSkillsExample() {
  const anchor = useComboboxAnchor()
  const [skills, setSkills] = React.useState<string[]>(["React", "TypeScript", "Accessibility"])

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Senior frontend engineer</CardTitle>
        <CardDescription>Remote in Europe · Full time</CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel htmlFor="combobox-skills-input">Skills</FieldLabel>
          <Combobox multiple autoHighlight items={SKILLS} value={skills} onValueChange={setSkills}>
            <ComboboxChips ref={anchor} className="w-full">
              <ComboboxValue>
                {(values: string[]) => (
                  <>
                    {values.map((s) => (
                      <ComboboxChip key={s}>{s}</ComboboxChip>
                    ))}
                    <ComboboxChipsInput id="combobox-skills-input" aria-describedby="combobox-skills-hint" placeholder={values.length ? "Add more" : "Search skills"} />
                  </>
                )}
              </ComboboxValue>
            </ComboboxChips>
            <ComboboxContent anchor={anchor}>
              <ComboboxEmpty>No skill by that name.</ComboboxEmpty>
              <ComboboxList>
                {(s: string) => (
                  <ComboboxItem key={s} value={s}>
                    {s}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          <FieldDescription id="combobox-skills-hint">Candidates see these on the post and can filter by them. Five or fewer reads best.</FieldDescription>
        </Field>
      </CardContent>
      <CardFooter className="justify-between gap-3">
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground tabular-nums">
          {skills.length} {skills.length === 1 ? "skill" : "skills"}
          {skills.length > 5 ? ", consider trimming" : ""}
        </p>
        <Button disabled={!skills.length}>Save post</Button>
      </CardFooter>
    </Card>
  )
}
