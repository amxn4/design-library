import {
  Post,
  PostAuthor,
  PostContent,
  PostDate,
  PostDescription,
  PostGroup,
  PostMedia,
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
  title: "Rover notes",
  body: "Case studies from the first rovers on Mars, and what each one taught the next.",
} as const

const POSTS = [
  {
    image: "https://01orbital.dev/art/kit/layered-currents-180965.png",
    title: "Sojourner, the first wheels on Mars",
    description:
      "A rover the size of a microwave, landed on airbags in 1997 and planned for a week of driving. It ran for nearly three months and proved that a small machine could think for itself between commands.",
    datetime: "2026-08-20",
    date: "Aug 20, 2026",
    author: "Peggy Whitson",
    href: "#",
  },
  {
    image: "https://01orbital.dev/art/kit/newman-blue.png",
    title: "Spirit and Opportunity outlived their plan",
    description:
      "Built for ninety days, Opportunity drove for nearly fifteen years. Martian wind kept clearing dust from its solar panels, and the team learned to plan around the weather.",
    datetime: "2026-08-06",
    date: "Aug 6, 2026",
    author: "Tim Peake",
    href: "#",
  },
  {
    image: "https://01orbital.dev/art/kit/fluid-forms-831492.png",
    title: "Curiosity and the sky crane",
    description:
      "A rover too heavy for airbags was lowered on cables from a hovering stage in 2012. The landing taught the team to trust a sequence no one could watch live.",
    datetime: "2026-07-23",
    date: "Jul 23, 2026",
    author: "Jim Lovell",
    href: "#",
  },
] as const

export default function Blog03() {
  return (
    <Section>
      {/* The header shares the list's column, so both start on one edge. */}
      <SectionContent className="max-w-4xl" size="lg">
        <SectionHeader>
          <SectionTitle>{COPY.title}</SectionTitle>
          <SectionDescription>{COPY.body}</SectionDescription>
        </SectionHeader>
        <PostGroup cols={1}>
          {POSTS.map((post) => (
            <Post variant="card" key={post.title} orientation="horizontal">
              <PostMedia>
                <img src={post.image} alt="" loading="lazy" />
              </PostMedia>
              <PostContent>
                <PostTitle>
                  <a href={post.href}>{post.title}</a>
                </PostTitle>
                <PostDescription>{post.description}</PostDescription>
                <PostMeta>
                  <PostAuthor>{post.author}</PostAuthor>
                  <PostDate dateTime={post.datetime}>{post.date}</PostDate>
                </PostMeta>
              </PostContent>
            </Post>
          ))}
        </PostGroup>
      </SectionContent>
    </Section>
  )
}
