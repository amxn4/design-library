import {
  Changelog,
  ChangelogContent,
  ChangelogDate,
  ChangelogEntries,
  ChangelogEntry,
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
import { Badge } from "@/components/ui/badge"

// The copy: change text here, not in the markup.
const COPY = {
  title: "Everything we released",
} as const

const ENTRIES = [
  {
    version: "3.8.0",
    date: "Nov 4, 2026",
    dateTime: "2026-11-04",
    title: "Saved views and shared filters",
    groups: [
      {
        label: "New",
        items: [
          "Save any filter, sort and column set as a named view.",
          "Share a view with your team through a single link.",
          "Pin up to five views to the top of the sidebar.",
        ],
      },
      {
        label: "Fixes",
        items: ["Pinned views keep their order after a rename."],
      },
    ],
  },
  {
    version: "3.7.2",
    date: "Oct 21, 2026",
    dateTime: "2026-10-21",
    title: "Export and notification fixes",
    groups: [
      {
        label: "Fixes",
        items: [
          "CSV exports keep leading zeros in ID columns.",
          "Digest emails no longer repeat items already marked read.",
        ],
      },
    ],
  },
  {
    version: "3.7.0",
    date: "Oct 7, 2026",
    dateTime: "2026-10-07",
    title: "Faster search",
    groups: [
      {
        label: "Improvements",
        items: [
          "Search results now appear in under 80 milliseconds on large workspaces.",
          "Recent searches are remembered across devices.",
        ],
      },
    ],
  },
] as const

export default function ChangelogVersionEntries01() {
  return (
    <Section aria-labelledby="version-entries-title">
      <SectionContent className="max-w-4xl" size="lg">
        <Changelog variant="plain">
          <ChangelogHeader>
            <ChangelogTitle id="version-entries-title">
              {COPY.title}
            </ChangelogTitle>
          </ChangelogHeader>
          <ChangelogEntries>
            {ENTRIES.map((entry) => (
              <ChangelogEntry key={entry.version}>
                <ChangelogMeta>
                  <ChangelogDate dateTime={entry.dateTime}>
                    {entry.date}
                  </ChangelogDate>
                  <Badge variant="secondary">{entry.version}</Badge>
                </ChangelogMeta>
                <ChangelogContent>
                  <ChangelogEntryTitle>{entry.title}</ChangelogEntryTitle>
                  {entry.groups.map((group) => (
                    <ChangelogGroup key={group.label}>
                      <ChangelogGroupTitle>{group.label}</ChangelogGroupTitle>
                      <ChangelogList>
                        {group.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ChangelogList>
                    </ChangelogGroup>
                  ))}
                </ChangelogContent>
              </ChangelogEntry>
            ))}
          </ChangelogEntries>
        </Changelog>
      </SectionContent>
    </Section>
  )
}
