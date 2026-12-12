import {
  Post,
  PostAuthor,
  PostCategory,
  PostContent,
  PostDate,
  PostDescription,
  PostGroup,
  PostMeta,
  PostTitle,
} from "@/components/post/post"
import {
  Section,
  SectionContent,
  SectionDescription,
  SectionHeader,
  SectionTitle,
} from "@/components/section/section"

// The copy: change text here, not in the markup.
const COPY = {
  title: "Notes from orbit",
  body: "Short pieces about living and working in space, every other week.",
} as const

const POSTS = [
  {
    category: "Station",
    title: "Sleeping without a down",
    description:
      "On the station you sleep in a bag tied to the wall. With no up or down, the hardest part is letting your arms float.",
    datetime: "2026-09-25",
    date: "Sep 25, 2026",
    author: "Mae Jemison",
    href: "#",
  },
  {
    category: "Science",
    title: "Flames burn round in orbit",
    description:
      "Without gravity, hot air does not rise, so a candle flame becomes a dim blue sphere. The experiments taught crews how to fight fire.",
    datetime: "2026-09-11",
    date: "Sep 11, 2026",
    author: "Ellen Ochoa",
    href: "#",
  },
  {
    category: "Crew",
    title: "Sixteen sunrises a day",
    description:
      "The station circles Earth every ninety minutes, so the crew keeps a fixed clock and lets the windows do what they like.",
    datetime: "2026-08-28",
    date: "Aug 28, 2026",
    author: "Chris Hadfield",
    href: "#",
  },
  {
    category: "Spacewalks",
    title: "Six hours outside",
    description:
      "A spacewalk is mostly handholds, tethers and checklists. The view arrives in the few seconds between tasks.",
    datetime: "2026-08-14",
    date: "Aug 14, 2026",
    author: "Sally Ride",
    href: "#",
  },
  {
    category: "Launch",
    title: "Nine minutes to orbit",
    description:
      "From the pad to orbit takes under nine minutes: a long, loud push, then engine cutoff and sudden quiet.",
    datetime: "2026-07-30",
    date: "Jul 30, 2026",
    author: "Peggy Whitson",
    href: "#",
  },
  {
    category: "Return",
    title: "Learning to walk again",
    description:
      "After months in orbit, balance takes days to come back. The first steps on Earth feel heavier than any launch.",
    datetime: "2026-07-16",
    date: "Jul 16, 2026",
    author: "Tim Peake",
    href: "#",
  },
] as const

export default function Blog04() {
  return (
    <Section>
      <SectionHeader>
        <SectionTitle>{COPY.title}</SectionTitle>
        <SectionDescription>{COPY.body}</SectionDescription>
      </SectionHeader>
      <SectionContent>
        <PostGroup cols={3} className="border-t border-foreground/10 pt-16">
          {POSTS.map((post) => (
            <Post key={post.title}>
              <PostContent>
                <PostMeta>
                  <PostDate dateTime={post.datetime}>{post.date}</PostDate>
                  <PostCategory>{post.category}</PostCategory>
                </PostMeta>
                <PostTitle>
                  <a href={post.href}>{post.title}</a>
                </PostTitle>
                <PostDescription>{post.description}</PostDescription>
                <PostMeta>
                  <PostAuthor className="text-foreground">
                    {post.author}
                  </PostAuthor>
                </PostMeta>
              </PostContent>
            </Post>
          ))}
        </PostGroup>
      </SectionContent>
    </Section>
  )
}
