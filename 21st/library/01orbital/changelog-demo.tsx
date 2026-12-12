import {
  Changelog,
  ChangelogAuthors,
  ChangelogContent,
  ChangelogDate,
  ChangelogDescription,
  ChangelogEntries,
  ChangelogEntry,
  ChangelogEntryDescription,
  ChangelogEntryTitle,
  ChangelogGroup,
  ChangelogGroupTitle,
  ChangelogHeader,
  ChangelogList,
  ChangelogMeta,
  ChangelogTitle,
} from "@/components/changelog/changelog"
import {
  Section,
  SectionContent,
} from "@/components/section/section"

const COPY = {
  title: "Changelog",
  lead: "What changed, release by release.",
  entries: [
    {
      date: "Nov 4, 2026",
      dateTime: "2026-11-04",
      title: "Saved views keep every filter where you left it",
      body: "Name a filter, a sort and a layout together, and come back to it next week exactly as it was.",
      groups: [
        {
          label: "Improvements",
          items: [
            "Recent searches follow you from one device to the next.",
            "The sidebar remembers which sections you collapsed.",
          ],
        },
        {
          label: "Fixes",
          items: ["CSV exports keep leading zeros in ID columns."],
        },
      ],
      authors: "Ines Marlowe and Tomas Reyes",
    },
    {
      date: "Oct 21, 2026",
      dateTime: "2026-10-21",
      title: "Search answers while you type",
      body: "Results now arrive with each letter, so most searches end before the word does.",
      authors: "Priya Nair",
    },
  ],
} as const

export default function ChangelogDemo() {
  return (
    <Section>
      <SectionContent className="max-w-4xl" size="lg">
        <Changelog>
          <ChangelogHeader>
            <ChangelogTitle>{COPY.title}</ChangelogTitle>
            <ChangelogDescription>{COPY.lead}</ChangelogDescription>
          </ChangelogHeader>
          <ChangelogEntries>
            {COPY.entries.map((entry) => (
              <ChangelogEntry key={entry.dateTime}>
                <ChangelogMeta>
                  <ChangelogDate dateTime={entry.dateTime}>
                    {entry.date}
                  </ChangelogDate>
                </ChangelogMeta>
                <ChangelogContent>
                  <ChangelogEntryTitle>
                    <a href="#">{entry.title}</a>
                  </ChangelogEntryTitle>
                  <ChangelogEntryDescription>
                    {entry.body}
                  </ChangelogEntryDescription>
                  {"groups" in entry &&
                    entry.groups.map((group) => (
                      <ChangelogGroup key={group.label}>
                        <ChangelogGroupTitle>{group.label}</ChangelogGroupTitle>
                        <ChangelogList>
                          {group.items.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ChangelogList>
                      </ChangelogGroup>
                    ))}
                  <ChangelogAuthors>{entry.authors}</ChangelogAuthors>
                </ChangelogContent>
              </ChangelogEntry>
            ))}
          </ChangelogEntries>
        </Changelog>
      </SectionContent>
    </Section>
  )
}
