// Nonprofit template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: the illustrations ship with the template (public/klarhimmel/art/nonprofit/). They are artwork, not photographs: replace the `media.src` values with your own photos.
//  - Forms: set `action` on the volunteer sign-up and the footer newsletter (it is `/replace-with-your-endpoint` now). With `method: 'post'` the form submits natively, with no JavaScript. The live demo never submits.
//  - Style: uses the default Klarhimmel palette, Geist fonts, radius and spacing. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import BannerAnnouncement, { spec as BannerAnnouncementSpec } from '../blocks/banner-announcement';
import NavbarMenu, { spec as NavbarMenuSpec } from '../blocks/navbar-menu';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import ContentColumns, { spec as ContentColumnsSpec } from '../blocks/content-columns';
import StatsSplit, { spec as StatsSplitSpec } from '../blocks/stats-split';
import CaseStudyStory, { spec as CaseStudyStorySpec } from '../blocks/case-study-story';
import StatsBars, { spec as StatsBarsSpec } from '../blocks/stats-bars';
import BlogList, { spec as BlogListSpec } from '../blocks/blog-list';
import TeamDepartments, { spec as TeamDepartmentsSpec } from '../blocks/team-departments';
import NewsletterSplit, { spec as NewsletterSplitSpec } from '../blocks/newsletter-split';
import CtaCard, { spec as CtaCardSpec } from '../blocks/cta-card';
import FooterColumns, { spec as FooterColumnsSpec } from '../blocks/footer-columns';

const style: Style = {
  "preset": "Klarhimmel",
  "mode": "light",
  "colors": {
    "canvas": "#faf9f7",
    "surface": "#ffffff",
    "ink": "#17171a",
    "muted": "#6b6b75",
    "line": "#e8e6e1",
    "accent": "#1c6ee0",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0b0b0d",
    "surface": "#1a1a1f",
    "ink": "#f2f1ee",
    "muted": "#8f8f9a",
    "line": "#383842",
    "accent": "#5b9bf5",
    "accentFg": "#0b1a2c"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "Geist Mono"
  },
  "radius": 8,
  "size": 16
};

export default function NonprofitTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface>
        <BannerAnnouncement
          props={{
            ...BannerAnnouncementSpec.defaults,
            ...{
              "text": "Beach clean-up at Askim, Saturday 18 October, 10:00. Gloves provided.",
              "link": {
                "label": "Join us",
                "href": "#events"
              },
              "dismissLabel": "Dismiss"
            },
          } as typeof BannerAnnouncementSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="top">
        <NavbarMenu
          props={{
            ...NavbarMenuSpec.defaults,
            ...{
              "brand": "Havsbandet",
              "groups": [
                {
                  "label": "Our work",
                  "links": [
                    {
                      "label": "Mission",
                      "description": "Why we clean the coast, and how.",
                      "href": "#mission"
                    },
                    {
                      "label": "Impact",
                      "description": "What 11 years of Saturdays add up to.",
                      "href": "#impact"
                    },
                    {
                      "label": "Where the money goes",
                      "description": "Every krona, in plain numbers.",
                      "href": "#funds"
                    }
                  ]
                },
                {
                  "label": "Get involved",
                  "links": [
                    {
                      "label": "Events",
                      "description": "Clean-ups and talks near you.",
                      "href": "#events"
                    },
                    {
                      "label": "Volunteer",
                      "description": "Join the list, come when you can.",
                      "href": "#volunteer"
                    },
                    {
                      "label": "Donate",
                      "description": "Monthly or once.",
                      "href": "#donate"
                    }
                  ]
                }
              ],
              "cta": {
                "label": "Donate",
                "href": "#donate"
              }
            },
          } as typeof NavbarMenuSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroSplit
          props={{
            ...HeroSplitSpec.defaults,
            ...{
              "eyebrow": "A coastal association, since 2015",
              "title": "Clean coasts, one Saturday at a time",
              "description": "We are 2,400 neighbours who pick up what the sea brings in. Join a clean-up, or help us keep the bags, the gloves and the boats coming.",
              "primary": {
                "label": "Donate",
                "href": "#donate"
              },
              "secondary": {
                "label": "Join a clean-up",
                "href": "#events"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-dune1.avif",
                "alt": "Dune grass above a beach and the sea"
              },
              "command": "",
              "note": "92% of every krona goes to the clean-ups."
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="mission">
        <ContentColumns
          props={{
            ...ContentColumnsSpec.defaults,
            ...{
              "eyebrow": "Our mission",
              "title": "Because the sea gives back what we throw in",
              "quote": "Nobody can clean the whole coast. Everyone can clean one stretch for one morning.",
              "attribution": "Siri Dahl, founder",
              "paragraphs": [
                "Havsbandet began with eleven neighbours and a handful of bags on a Saturday in 2015. The beach was cleaner by lunch, and a good deal friendlier.",
                "Today we run clean-ups every weekend from April to October, on twenty-two stretches of the west coast, and we sort and record everything we collect so that the data can be used.",
                "We are an independent association. We take no money from the industries whose waste we pick up, and every member has a vote at the annual meeting.",
                "You do not need experience, a boat or a free weekend. You need a pair of boots and an hour."
              ]
            },
          } as typeof ContentColumnsSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="impact" tone="muted">
        <StatsSplit
          props={{
            ...StatsSplitSpec.defaults,
            ...{
              "eyebrow": "Impact",
              "title": "Eleven years of Saturdays",
              "description": "Counted, sorted and reported, every clean-up since 2015.",
              "highlight": {
                "value": "148 t",
                "label": "of waste taken off the coast",
                "note": "Plastic, rope, glass and fishing gear, weighed and recorded."
              },
              "items": [
                {
                  "value": "2,400",
                  "label": "members"
                },
                {
                  "value": "22",
                  "label": "stretches of coast"
                },
                {
                  "value": "3,900",
                  "label": "volunteer days"
                },
                {
                  "value": "61",
                  "label": "schools visited"
                }
              ]
            },
          } as typeof StatsSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="story">
        <CaseStudyStory
          props={{
            ...CaseStudyStorySpec.defaults,
            ...{
              "eyebrow": "One clean-up",
              "client": "Askim, last April",
              "title": "Forty people, three hours, a beach you can walk barefoot on",
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-dune2.avif",
                "alt": "Coastal dunes with sparse grass"
              },
              "chapters": [
                {
                  "label": "Before",
                  "title": "A winter of rope and plastic",
                  "text": "Storms had piled rope, fish boxes and bottles along 800 metres of shoreline. Walkers had stopped using the path."
                },
                {
                  "label": "During",
                  "title": "Forty neighbours, one plan",
                  "text": "We split the beach into sections, handed out gloves and scales, and sorted as we went. A local bakery fed everyone afterwards."
                },
                {
                  "label": "After",
                  "title": "1.2 tonnes, and the data",
                  "text": "We removed 1.2 tonnes and reported the sorted totals to the municipality, which has since added two bins and a monthly pick-up."
                }
              ],
              "link": {
                "label": "Read more stories",
                "href": "https://example.com/stories"
              }
            },
          } as typeof CaseStudyStorySpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="funds" tone="muted">
        <StatsBars
          props={{
            ...StatsBarsSpec.defaults,
            ...{
              "eyebrow": "Where the money goes",
              "title": "Your krona, in four parts",
              "description": "From last year's audited report.",
              "items": [
                {
                  "label": "Clean-ups: gloves, bags, scales and boats",
                  "value": "62%",
                  "note": "Everything needed for a Saturday."
                },
                {
                  "label": "Education: school visits and materials",
                  "value": "18%",
                  "note": "61 schools last year."
                },
                {
                  "label": "Research and reporting",
                  "value": "12%",
                  "note": "Sorted data, shared openly."
                },
                {
                  "label": "Running the association",
                  "value": "8%",
                  "note": "One part-time coordinator and the accountant."
                }
              ]
            },
          } as typeof StatsBarsSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="events">
        <BlogList
          props={{
            ...BlogListSpec.defaults,
            ...{
              "eyebrow": "Events",
              "title": "Come along",
              "description": "Every clean-up is free and open. Children welcome.",
              "posts": [
                {
                  "date": "Sat 18 Oct",
                  "title": "Beach clean-up at Askim",
                  "excerpt": "Meet at the bathing jetty at 10:00. We bring gloves, bags and coffee.",
                  "category": "Clean-up",
                  "href": "https://example.com/events/askim"
                },
                {
                  "date": "Sat 25 Oct",
                  "title": "Harbour clean-up in Käringön",
                  "excerpt": "A boat clean-up for people with a boat or a seat in one. Lunch included.",
                  "category": "Clean-up",
                  "href": "https://example.com/events/karingon"
                },
                {
                  "date": "Thu 30 Oct",
                  "title": "What the sea brings in: an evening talk",
                  "excerpt": "Sorted data from the year, and what it tells us. Library, 18:30.",
                  "category": "Talk",
                  "href": "https://example.com/events/talk"
                },
                {
                  "date": "Sat 8 Nov",
                  "title": "Season finale and annual meeting",
                  "excerpt": "A last clean-up, soup and the vote on next year's plan.",
                  "category": "Meeting",
                  "href": "https://example.com/events/finale"
                }
              ],
              "more": {
                "label": "All events",
                "href": "https://example.com/events"
              }
            },
          } as typeof BlogListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="people" tone="muted">
        <TeamDepartments
          props={{
            ...TeamDepartmentsSpec.defaults,
            ...{
              "eyebrow": "The people",
              "title": "Run by members, helped by two employees",
              "description": "The board is elected each year at the annual meeting.",
              "departments": [
                {
                  "name": "Board",
                  "members": [
                    {
                      "name": "Siri Dahl",
                      "role": "Chair and founder"
                    },
                    {
                      "name": "Anders Holm",
                      "role": "Treasurer"
                    },
                    {
                      "name": "Mina Aydin",
                      "role": "Secretary"
                    }
                  ]
                },
                {
                  "name": "Coordinators",
                  "members": [
                    {
                      "name": "Karl Ek",
                      "role": "Clean-up coordinator"
                    },
                    {
                      "name": "Frida Berg",
                      "role": "Schools and volunteers"
                    }
                  ]
                },
                {
                  "name": "Local leaders",
                  "members": [
                    {
                      "name": "Per Nord",
                      "role": "Askim"
                    },
                    {
                      "name": "Lisa Strand",
                      "role": "Käringön"
                    },
                    {
                      "name": "Omar Haddad",
                      "role": "Särö"
                    }
                  ]
                }
              ],
              "hiring": {
                "label": "Become a local leader",
                "href": "#volunteer"
              }
            },
          } as typeof TeamDepartmentsSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="volunteer">
        <NewsletterSplit
          props={{
            ...NewsletterSplitSpec.defaults,
            ...{
              "eyebrow": "Volunteer",
              "title": "Hear about the next clean-up first",
              "description": "One short email a week in season, with where we meet and what to bring.",
              "benefits": [
                "Come once or every week, no commitment",
                "Gloves, bags and coffee provided",
                "Families and groups welcome"
              ],
              "formTitle": "Join the volunteer list",
              "placeholder": "you@example.com",
              "submit": "Sign me up",
              "consent": "We only use your address for clean-up notices.",
              "action": "/replace-with-your-endpoint",
              "method": "post"
            },
          } as typeof NewsletterSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="donate" tone="muted">
        <CtaCard
          props={{
            ...CtaCardSpec.defaults,
            ...{
              "eyebrow": "Donate",
              "title": "200 kronor buys gloves and bags for ten volunteers",
              "description": "Give once, or monthly from 50 kronor. Every gift is receipted and every krona is reported.",
              "primary": {
                "label": "Donate 200 kr",
                "href": "https://example.com/donate"
              },
              "secondary": {
                "label": "Give monthly",
                "href": "https://example.com/donate/monthly"
              },
              "points": [
                "Tax receipt on request",
                "Swish, card and bank transfer",
                "Cancel monthly gifts any time"
              ],
              "note": "Org. nr 802000-0000. 90-konto 900-0000."
            },
          } as typeof CtaCardSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterColumns
          props={{
            ...FooterColumnsSpec.defaults,
            ...{
              "brand": "Havsbandet",
              "tagline": "Clean coasts, one Saturday at a time.",
              "columns": [
                {
                  "title": "The association",
                  "links": [
                    {
                      "label": "Mission",
                      "href": "#mission"
                    },
                    {
                      "label": "Impact",
                      "href": "#impact"
                    },
                    {
                      "label": "People",
                      "href": "#people"
                    }
                  ]
                },
                {
                  "title": "Get involved",
                  "links": [
                    {
                      "label": "Events",
                      "href": "#events"
                    },
                    {
                      "label": "Volunteer",
                      "href": "#volunteer"
                    },
                    {
                      "label": "Donate",
                      "href": "#donate"
                    }
                  ]
                },
                {
                  "title": "Contact",
                  "links": [
                    {
                      "label": "Write to us",
                      "href": "mailto:hello@havsbandet.example"
                    },
                    {
                      "label": "Press",
                      "href": "https://example.com/press"
                    },
                    {
                      "label": "Annual reports",
                      "href": "https://example.com/reports"
                    }
                  ]
                }
              ],
              "legal": "© 2026 Föreningen Havsbandet",
              "legalLinks": [
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                },
                {
                  "label": "Accessibility",
                  "href": "https://example.com/accessibility"
                }
              ],
              "newsletter": {
                "title": "The annual report by email",
                "placeholder": "you@example.com",
                "submit": "Subscribe",
                "note": "Once a year, in March.",
                "action": "/replace-with-your-endpoint",
                "method": "post"
              }
            },
          } as typeof FooterColumnsSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
