// Agency template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: the illustrations ship with the template (public/klarhimmel/art/agency/). They are artwork, not photographs: replace the `media.src` values with your own photos.
//  - Style: uses the default Klarhimmel palette, Geist fonts, radius and spacing. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarMenu, { spec as NavbarMenuSpec } from '../blocks/navbar-menu';
import HeroMinimal, { spec as HeroMinimalSpec } from '../blocks/hero-minimal';
import GalleryMasonry, { spec as GalleryMasonrySpec } from '../blocks/gallery-masonry';
import CaseStudyStory, { spec as CaseStudyStorySpec } from '../blocks/case-study-story';
import StepsHorizontal, { spec as StepsHorizontalSpec } from '../blocks/steps-horizontal';
import LogosFeatured, { spec as LogosFeaturedSpec } from '../blocks/logos-featured';
import TeamFeatured, { spec as TeamFeaturedSpec } from '../blocks/team-featured';
import ContactMinimal, { spec as ContactMinimalSpec } from '../blocks/contact-minimal';
import FooterCentered, { spec as FooterCenteredSpec } from '../blocks/footer-centered';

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

export default function AgencyTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarMenu
          props={{
            ...NavbarMenuSpec.defaults,
            ...{
              "brand": "Halvmåne",
              "groups": [
                {
                  "label": "Work",
                  "links": [
                    {
                      "label": "Selected work",
                      "description": "Six projects from this year.",
                      "href": "#work"
                    },
                    {
                      "label": "One story",
                      "description": "A bakery, a menu and a shorter queue.",
                      "href": "#story"
                    }
                  ]
                },
                {
                  "label": "Studio",
                  "links": [
                    {
                      "label": "How we work",
                      "description": "Four steps, a fixed price and a fixed date.",
                      "href": "#process"
                    },
                    {
                      "label": "Clients",
                      "description": "Who we have made things for.",
                      "href": "#clients"
                    },
                    {
                      "label": "The people",
                      "description": "Six of us, one table.",
                      "href": "#studio"
                    }
                  ]
                }
              ],
              "cta": {
                "label": "Start a project",
                "href": "#contact"
              }
            },
          } as typeof NavbarMenuSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroMinimal
          props={{
            ...HeroMinimalSpec.defaults,
            ...{
              "eyebrow": "Halvmåne Studio, Malmö",
              "title": "Brands and websites for people who do the work themselves",
              "description": "We are six designers and developers. We take on about eight projects a year and finish them.",
              "primary": {
                "label": "See the work",
                "href": "#work"
              }
            },
          } as typeof HeroMinimalSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="work" tone="muted">
        <GalleryMasonry
          props={{
            ...GalleryMasonrySpec.defaults,
            ...{
              "eyebrow": "Selected work",
              "title": "Six from this year",
              "description": "Identity, websites and the odd book. Eight projects a year, these are the ones we would show you first.",
              "columns": "3",
              "items": [
                {
                  "shape": "tall",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-desk1.avif",
                    "alt": "An open notebook with a pen and pencils on a desk"
                  },
                  "caption": "Keramikfesten, identity and posters"
                },
                {
                  "shape": "wide",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-desk2.avif",
                    "alt": "A laptop and open notebooks on a wooden desk"
                  },
                  "caption": "Bageri Tre, website and ordering"
                },
                {
                  "shape": "square",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-office2.avif",
                    "alt": "A meeting room with a long table and a window wall"
                  },
                  "caption": "Te & Tid, packaging"
                },
                {
                  "shape": "wide",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-cam1.avif",
                    "alt": "A camera resting in a field"
                  },
                  "caption": "Kustboken, editorial design"
                },
                {
                  "shape": "tall",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-tailor1.avif",
                    "alt": "Spools of thread beside scissors and a tape measure"
                  },
                  "caption": "Gröna Hörnet, signage"
                },
                {
                  "shape": "square",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-desk1.avif",
                    "alt": "An open notebook with a pen and pencils on a desk"
                  },
                  "caption": "Stigfinnaren, app identity"
                }
              ]
            },
          } as typeof GalleryMasonrySpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="story">
        <CaseStudyStory
          props={{
            ...CaseStudyStorySpec.defaults,
            ...{
              "eyebrow": "One story",
              "client": "Bageri Tre",
              "title": "From a chalkboard menu to a queue that moves",
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-desk2.avif",
                "alt": "A laptop and open notebooks on a wooden desk"
              },
              "chapters": [
                {
                  "label": "Brief",
                  "title": "A line out the door, every morning",
                  "text": "Bageri Tre sold out by ten and spent the early hours answering the phone about what was left. They needed a menu people could trust and a way to reserve bread."
                },
                {
                  "label": "Work",
                  "title": "One page, one rule",
                  "text": "We rebuilt the menu as a single page that updates from a spreadsheet, added a pre-order that closes at 22:00, and redrew the sign so you can read it from the tram."
                },
                {
                  "label": "Result",
                  "title": "Calls halved, bread sold",
                  "text": "Phone calls dropped by half in the first month, and the shelves now empty at one instead of ten. The chalkboard is a decoration, as it should be."
                }
              ],
              "link": {
                "label": "Read the full story",
                "href": "https://example.com/work/bageri-tre"
              }
            },
          } as typeof CaseStudyStorySpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="process" tone="muted">
        <StepsHorizontal
          props={{
            ...StepsHorizontalSpec.defaults,
            ...{
              "eyebrow": "How we work",
              "title": "Four steps, no surprises",
              "description": "A fixed price, a fixed date and one person who answers your messages.",
              "steps": [
                {
                  "label": "Week 1",
                  "title": "Listen",
                  "description": "A day with your team. We ask what you do when nobody is looking."
                },
                {
                  "label": "Weeks 2 to 3",
                  "title": "Sketch",
                  "description": "Three directions on paper. You pick one and tell us why."
                },
                {
                  "label": "Weeks 4 to 7",
                  "title": "Build",
                  "description": "Design and code together, shown to you every Friday."
                },
                {
                  "label": "Week 8",
                  "title": "Launch",
                  "description": "We go live with you, then stay on call for a month."
                }
              ],
              "cta": {
                "label": "Ask about a date",
                "href": "#contact"
              }
            },
          } as typeof StepsHorizontalSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="clients">
        <LogosFeatured
          props={{
            ...LogosFeaturedSpec.defaults,
            ...{
              "eyebrow": "Clients",
              "quote": "They finished on the day they promised and the work has not aged a bit. That has never happened to us before.",
              "name": "Lena Strömberg",
              "role": "Owner, Bageri Tre",
              "logosTitle": "Also trusted by",
              "logos": [
                {
                  "name": "Keramikfesten",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/logo-keramikfesten.svg",
                    "alt": "Keramikfesten logo",
                    "srcDark": "https://ui.klarhimmel.com/pictures/logo-keramikfesten-dark.svg"
                  }
                },
                {
                  "name": "Te & Tid",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/logo-te-tid.svg",
                    "alt": "Te & Tid logo",
                    "srcDark": "https://ui.klarhimmel.com/pictures/logo-te-tid-dark.svg"
                  }
                },
                {
                  "name": "Gröna Hörnet",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/logo-gro-na-ho-rnet.svg",
                    "alt": "Gröna Hörnet logo",
                    "srcDark": "https://ui.klarhimmel.com/pictures/logo-gro-na-ho-rnet-dark.svg"
                  }
                },
                {
                  "name": "Kustboken",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/logo-kustboken.svg",
                    "alt": "Kustboken logo",
                    "srcDark": "https://ui.klarhimmel.com/pictures/logo-kustboken-dark.svg"
                  }
                },
                {
                  "name": "Stigfinnaren",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/logo-stigfinnaren.svg",
                    "alt": "Stigfinnaren logo",
                    "srcDark": "https://ui.klarhimmel.com/pictures/logo-stigfinnaren-dark.svg"
                  }
                }
              ]
            },
          } as typeof LogosFeaturedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="studio" tone="muted">
        <TeamFeatured
          props={{
            ...TeamFeaturedSpec.defaults,
            ...{
              "eyebrow": "Studio",
              "title": "Six people, one table",
              "description": "",
              "lead": {
                "name": "Maja Lund",
                "role": "Founder, design director",
                "bio": "Maja started Halvmåne after ten years of working for larger agencies, with one rule: the person who sells the project does the project. She still sketches every logo herself, on paper, first.",
                "photo": {
                  "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                  "alt": "Portrait of Maja Lund",
                  "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                },
                "link": {
                  "label": "Read her notes",
                  "href": "https://example.com/journal"
                }
              },
              "membersTitle": "The rest of us",
              "members": [
                {
                  "name": "Tobias Rydén",
                  "role": "Design",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                    "alt": "Portrait of Tobias Rydén",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
                  }
                },
                {
                  "name": "Ines Carvalho",
                  "role": "Development",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-3.svg",
                    "alt": "Portrait of Ines Carvalho",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-3-dark.svg"
                  }
                },
                {
                  "name": "Jonas Vik",
                  "role": "Development",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-5.svg",
                    "alt": "Portrait of Jonas Vik",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-5-dark.svg"
                  }
                },
                {
                  "name": "Sofie Berg",
                  "role": "Producer",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                    "alt": "Portrait of Sofie Berg",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamFeaturedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="contact">
        <ContactMinimal
          props={{
            ...ContactMinimalSpec.defaults,
            ...{
              "eyebrow": "Contact",
              "title": "Have a project?",
              "email": "hello@halvmane.example",
              "note": "Tell us what you are making and when you need it. We answer within a day, and we say no politely when we are full.",
              "details": [
                {
                  "label": "Studio",
                  "value": "Exempelgatan 4, Malmö",
                  "href": "https://example.com/map"
                },
                {
                  "label": "Phone",
                  "value": "+46 40 000 00 00",
                  "href": "tel:+46400000000"
                },
                {
                  "label": "Hours",
                  "value": "Weekdays 09:00 to 17:00",
                  "href": ""
                }
              ]
            },
          } as typeof ContactMinimalSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterCentered
          props={{
            ...FooterCenteredSpec.defaults,
            ...{
              "brand": "Halvmåne Studio",
              "tagline": "Brands and websites, made in Malmö.",
              "links": [
                {
                  "label": "Work",
                  "href": "#work"
                },
                {
                  "label": "Process",
                  "href": "#process"
                },
                {
                  "label": "Studio",
                  "href": "#studio"
                },
                {
                  "label": "Contact",
                  "href": "#contact"
                }
              ],
              "social": [
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                },
                {
                  "label": "LinkedIn",
                  "href": "https://example.com/linkedin"
                }
              ],
              "legal": "© 2026 Halvmåne Studio AB"
            },
          } as typeof FooterCenteredSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
