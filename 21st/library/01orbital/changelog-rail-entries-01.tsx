import {
  Changelog,
  ChangelogAuthors,
  ChangelogContent,
  ChangelogDate,
  ChangelogEntries,
  ChangelogEntry,
  ChangelogEntryDescription,
  ChangelogEntryTitle,
  ChangelogGroup,
  ChangelogGroupTitle,
  ChangelogHeader,
  ChangelogList,
  ChangelogMedia,
  ChangelogMeta,
  ChangelogTitle,
} from "@/components/changelog/changelog"
import {
  Section,
  SectionContent,
} from "@/components/section/section"

// The copy: change text here, not in the markup.
const COPY = {
  title: "Changelog",
} as const

type Entry = {
  date: string
  dateTime: string
  title: string
  image?: string
  body: string[]
  groups?: { label: string; items: string[] }[]
  authors?: string
}

const ENTRIES: Entry[] = [
  {
    date: "Nov 4, 2026",
    dateTime: "2026-11-04",
    title: "Saved views keep every filter where you left it",
    image: "https://01orbital.dev/art/kit/layered-currents-654353.png",
    body: [
      "Name a filter, a sort and a layout together, and come back to it next week exactly as it was. A saved view lives in the sidebar, one click away.",
      "Share a view with a link. Everyone who opens it sees the same rows in the same order, and their own views stay untouched.",
    ],
    authors: "Ines Marlowe and Tomas Reyes",
  },
  {
    date: "Oct 21, 2026",
    dateTime: "2026-10-21",
    title: "Search answers while you type",
    body: [
      "Results now arrive with each letter, so most searches end before the word does.",
    ],
    groups: [
      {
        label: "Improvements",
        items: [
          "Recent searches follow you from one device to the next.",
          "Typing a person's name finds their comments as well as their tasks.",
          "The sidebar remembers which sections you collapsed.",
        ],
      },
      {
        label: "Fixes",
        items: [
          "CSV exports keep leading zeros in ID columns.",
          "Digest emails no longer repeat items you already read.",
        ],
      },
    ],
  },
  {
    date: "Oct 7, 2026",
    dateTime: "2026-10-07",
    title: "One page for every integration",
    body: [
      "Connect, pause and remove integrations from a single page, with a clear log of each sync beside it.",
    ],
    authors: "Priya Nair",
  },
]

export default function ChangelogRailEntries01() {
  return (
    <Section aria-labelledby="changelog-rail-entries-title">
      <SectionContent className="max-w-4xl" size="lg">
        <Changelog>
          <ChangelogHeader>
            <ChangelogTitle id="changelog-rail-entries-title">
              {COPY.title}
            </ChangelogTitle>
          </ChangelogHeader>
          <ChangelogEntries>
            {ENTRIES.map((entry) => (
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
                  {entry.image && (
                    <ChangelogMedia>
                      <img src={entry.image} alt="" loading="lazy" />
                    </ChangelogMedia>
                  )}
                  {entry.body.map((paragraph) => (
                    <ChangelogEntryDescription key={paragraph}>
                      {paragraph}
                    </ChangelogEntryDescription>
                  ))}
                  {entry.groups?.map((group) => (
                    <ChangelogGroup key={group.label}>
                      <ChangelogGroupTitle>{group.label}</ChangelogGroupTitle>
                      <ChangelogList>
                        {group.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ChangelogList>
                    </ChangelogGroup>
                  ))}
                  {entry.authors && (
                    <ChangelogAuthors>{entry.authors}</ChangelogAuthors>
                  )}
                </ChangelogContent>
              </ChangelogEntry>
            ))}
          </ChangelogEntries>
        </Changelog>
      </SectionContent>
    </Section>
  )
}
