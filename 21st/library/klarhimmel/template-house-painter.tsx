// House painter template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The `tel:` link calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own before and after pairs, taken from the same spot in the same light. Gallery pairs run row by row: before on the left, after on the right.
//  - Forms: set `action` on the estimate form (it is `/replace-with-your-endpoint` now) with `method: 'post'`. It asks for a phone number, so you can call back. The live demo never submits.
//  - Style: deep harbour blue on cool grey, light blue in dark mode, Geist throughout, slightly squared corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Harbor",
  "mode": "light",
  "colors": {
    "canvas": "#f3f5f8",
    "surface": "#ffffff",
    "ink": "#14202b",
    "muted": "#4a5866",
    "line": "#d9e0e8",
    "accent": "#1b4459",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0f1720",
    "surface": "#17222e",
    "ink": "#e9eef5",
    "muted": "#a6b3c3",
    "line": "#26364a",
    "accent": "#7fb3dc",
    "accentFg": "#0b1420"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function HousePainterTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Beaches Painting Co.",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "What is included",
                  "href": "#included"
                },
                {
                  "label": "Colours",
                  "href": "#colours"
                },
                {
                  "label": "Our work",
                  "href": "#work"
                }
              ],
              "cta": {
                "label": "Free estimate",
                "href": "#estimate"
              },
              "sticky": true
            },
          } as typeof NavbarSimpleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroSplit
          props={{
            ...HeroSplitSpec.defaults,
            ...{
              "eyebrow": "House painters in Toronto's east end",
              "title": "Interior and exterior painting, with a free estimate first",
              "description": "An owner and two painters. We come to your home, look at the walls, and send a written price within two days. Rooms from $380, whole floors and exteriors priced by the job.",
              "primary": {
                "label": "Book a free estimate",
                "href": "#estimate"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-paint1.avif",
                "alt": "A roller applying blue paint to a white wall"
              },
              "note": "Written price before we start. Fully insured.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices" tone="muted">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Prices",
              "title": "Per room for small jobs, per job for the rest",
              "description": "Every price is worked out from the estimate visit: the size of the walls, the state they are in, how much needs filling, and how high the ceilings are. The price you get in writing is the price you pay.",
              "groups": [
                {
                  "title": "Interior, per room",
                  "note": "Walls and ceiling, two coats",
                  "items": [
                    {
                      "name": "Bedroom or small office",
                      "description": "Up to 12 by 12 feet, standard ceiling.",
                      "price": "from $380",
                      "tags": []
                    },
                    {
                      "name": "Living or dining room",
                      "description": "Up to 15 by 20 feet. Trim and doors are extra.",
                      "price": "from $620",
                      "tags": []
                    },
                    {
                      "name": "Kitchen",
                      "description": "Walls and ceiling. Cabinets are priced separately.",
                      "price": "from $540",
                      "tags": []
                    },
                    {
                      "name": "Hall and stairs",
                      "description": "Walls and ceiling of a two storey hall.",
                      "price": "from $780",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Whole jobs",
                  "note": "Priced after the estimate visit",
                  "items": [
                    {
                      "name": "Interior, three bedroom house",
                      "description": "All walls, ceilings, trim and doors.",
                      "price": "from $6,800",
                      "tags": [
                        "About 8 working days"
                      ]
                    },
                    {
                      "name": "Exterior, detached house",
                      "description": "Wash, scrape, prime bare wood, two coats on siding and trim.",
                      "price": "from $5,200",
                      "tags": [
                        "Spring to fall"
                      ]
                    },
                    {
                      "name": "Front door and porch",
                      "description": "Sanded, primed and two coats of exterior enamel.",
                      "price": "from $420",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in Canadian dollars, before HST. Paint is included in every price. Ceilings over nine feet and heavy repairs are quoted at the visit.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="included">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "What is included",
              "title": "Every job comes with the same careful prep and clean-up",
              "description": "No extras for the basics. This is in the written price on every job.",
              "columns": "3",
              "items": [
                {
                  "icon": "check",
                  "title": "Prep and sanding",
                  "description": "Walls washed, glossy surfaces sanded, and tape on every edge before a drop of paint goes on."
                },
                {
                  "icon": "box",
                  "title": "Filling and patching",
                  "description": "Nail holes, dents and small cracks filled, sanded and spot primed. Bigger repairs are quoted at the visit."
                },
                {
                  "icon": "palette",
                  "title": "Two coats",
                  "description": "Two full coats of the paint you chose, with the first coat left to dry properly before the second."
                },
                {
                  "icon": "layers",
                  "title": "Drop sheets and covers",
                  "description": "Floors, stairs and fixtures covered. Light switches and outlet covers taken off and put back."
                },
                {
                  "icon": "users",
                  "title": "Furniture moved and put back",
                  "description": "We move it away from the walls and return it to where it was when we finish."
                },
                {
                  "icon": "sparkles",
                  "title": "Clean-up",
                  "description": "Tape, sheets, cans and dust taken away. We leave the room ready to use."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="week" tone="muted">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "How a job goes",
              "title": "A typical job, from first visit to last coat",
              "description": "This is a three bedroom interior, about 8 working days. A single room takes a day or two, and an exterior depends on the weather.",
              "layout": "cards",
              "items": [
                {
                  "title": "The estimate visit",
                  "description": "We measure, look at the walls and ask what you want changed. You get a written price within two days.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Colours and booking",
                  "description": "You choose colours, we paint test patches on your wall, and we agree a start date.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Prep and painting",
                  "description": "Day one is covering, filling and sanding. Then primer, the first coat and the second coat, room by room.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Walk-through",
                  "description": "We walk through the house with you, touch up anything you point out, clean up and put your furniture back.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="colours">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Colours and timing",
              "title": "Choosing colours, and when we paint",
              "description": "Questions we get at almost every estimate visit.",
              "items": [
                {
                  "question": "How do I choose a colour?",
                  "answer": "Bring paint chips or a sample pot from any store, or ask us for a few. We paint test patches on your own wall, because the same colour looks different in your light. Look at them in the morning and in the evening before you decide."
                },
                {
                  "question": "Which paint do you use?",
                  "answer": "We use low-odour paint from a local supplier. You can name a brand or a colour code, and we match it. Kitchens and bathrooms get a washable finish."
                },
                {
                  "question": "When can you paint outside?",
                  "answer": "Exteriors run from about May to October, on dry days when it is warm enough for the paint to cure. We book exterior jobs from March and reschedule if the weather turns."
                },
                {
                  "question": "Can you paint inside in winter?",
                  "answer": "Yes. Interior jobs run all year, and winter is often when we can start soonest. We open windows for air when the weather allows, and use low-odour paint."
                },
                {
                  "question": "Do I need to move out while you work?",
                  "answer": "No. We work one room at a time and keep the rest of the house usable. We tell you which rooms we will be in each day."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="work" tone="muted">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "Our work",
              "title": "Before and after, from the same spot",
              "description": "Each pair is one room or one house. Before on the left, after on the right.",
              "columns": "2",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-paint2.avif",
                    "alt": "A paint brush on a blue background"
                  },
                  "caption": "Living room, before"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-paint1.avif",
                    "alt": "A roller applying blue paint to a white wall"
                  },
                  "caption": "Living room, after"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-paint2.avif",
                    "alt": "A paint brush on a blue background"
                  },
                  "caption": "Front of the house, before"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-paint1.avif",
                    "alt": "A roller applying blue paint to a white wall"
                  },
                  "caption": "Front of the house, after"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-paint2.avif",
                    "alt": "A paint brush on a blue background"
                  },
                  "caption": "Stair hall, before"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-paint1.avif",
                    "alt": "A roller applying blue paint to a white wall"
                  },
                  "caption": "Stair hall, after"
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="estimate">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Free estimate",
              "title": "Tell us about the job and we will come and look",
              "description": "Say which rooms or which part of the house, and when you would like it done. We call you to set a time for the visit, usually within one working day.",
              "details": [
                {
                  "label": "Call",
                  "value": "416-555-0142"
                },
                {
                  "label": "Email",
                  "value": "hello@beachespainting.example"
                },
                {
                  "label": "Areas",
                  "value": "The Beaches, Leslieville, Riverdale, East York"
                },
                {
                  "label": "Hours",
                  "value": "Monday to Friday, 7:30 am to 5 pm"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone number",
              "messageLabel": "Rooms or areas to paint, and when",
              "submit": "Request my estimate",
              "consent": "We use your details to arrange the visit and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your request and will call you within one working day.",
                "error": "Something went wrong. Please try again, or call 416-555-0142."
              }
            },
          } as typeof ContactFormSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "brand": "Beaches Painting Co.",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "What is included",
                  "href": "#included"
                },
                {
                  "label": "Free estimate",
                  "href": "#estimate"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Beaches Painting Co., Toronto."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
