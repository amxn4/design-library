// Chimney sweep template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone number is a `tel:` link on a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; the alt names the photo that belongs there. Use your own photo of you at a hearth with the dust sheet down and the vacuum running.
//  - Forms: the booking request posts to `action` (`/replace-with-your-endpoint` now), method post. The live demo never submits. Slots are examples: list times inside your own hours.
//  - Style: soot grey and warm paper with a deep pine green accent (pale mint in dark mode), Geist throughout, square-ish corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Mono",
  "mode": "light",
  "colors": {
    "canvas": "#f4f3ef",
    "surface": "#fbfaf7",
    "ink": "#1b1d1b",
    "muted": "#555a55",
    "line": "#dcdad2",
    "accent": "#145440",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#141614",
    "surface": "#1c1f1c",
    "ink": "#efeee9",
    "muted": "#a9aea8",
    "line": "#313531",
    "accent": "#a6e3c4",
    "accentFg": "#0c1f17"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "JetBrains Mono"
  },
  "radius": 6,
  "size": 16
};

export default function ChimneySweepTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Alasdair Strachan Chimney Sweep",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "How often",
                  "href": "#often"
                },
                {
                  "label": "The visit",
                  "href": "#visit"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                }
              ],
              "cta": {
                "label": "Book a sweep",
                "href": "#book"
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
              "eyebrow": "Chimney sweep in Edinburgh",
              "title": "Open fires and stoves swept clean, with a certificate for your records",
              "description": "One sweep, one van, no crew. Sweeping from £60, with dust sheets down and a vacuum on the flue, and about an hour at your house. Autumn fills early, so book ahead.",
              "primary": {
                "label": "Ask for a time",
                "href": "#book"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-fire1.avif",
                "alt": "A living room with a stone fireplace and a fire lit"
              },
              "note": "Sweeping, smoke testing, old nests, cowls and caps.",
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
              "title": "What each job costs, before I turn up",
              "description": "The price is for one flue. If I find something that changes it, I tell you before I start, not after.",
              "groups": [
                {
                  "title": "Sweeping",
                  "note": "Includes dust sheets, vacuum and a sweep certificate",
                  "items": [
                    {
                      "name": "Open fire",
                      "description": "Coal, wood or smokeless on an open grate.",
                      "price": "£60",
                      "tags": [
                        "About 1 hour"
                      ]
                    },
                    {
                      "name": "Wood burner or multi-fuel stove",
                      "description": "Baffle plate and flue pipe taken out and cleaned.",
                      "price": "£70",
                      "tags": [
                        "About 1 hour"
                      ]
                    },
                    {
                      "name": "Second flue, same visit",
                      "description": "A second fire or stove in the same house.",
                      "price": "£45",
                      "tags": []
                    },
                    {
                      "name": "Smoke test",
                      "description": "Smoke sent up the flue to see whether it leaks. Added to a sweep.",
                      "price": "£30",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Repairs and fittings",
                  "note": "Priced per job",
                  "items": [
                    {
                      "name": "Bird nest removal",
                      "description": "An old nest cleared from the pot or the flue once the birds have gone, then swept.",
                      "price": "from £90",
                      "tags": []
                    },
                    {
                      "name": "Cowl or cap fitted",
                      "description": "Keeps birds and rain out. Price includes the cowl.",
                      "price": "£95",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in pounds. Payment by card or bank transfer after the sweep.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="often">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "How often",
              "title": "My advice, by what you burn",
              "description": "This is what I tell customers, based on how much soot each fuel leaves. Burn more than usual, or notice smoke or a smell, and sweep sooner.",
              "columns": "2",
              "items": [
                {
                  "title": "Coal: twice a year",
                  "description": "Coal leaves the most soot. Once before the first fire of autumn, and once mid-winter if you burn most days."
                },
                {
                  "title": "Wood: once a year, twice if daily",
                  "description": "Wood burns cleaner but leaves tar when it is damp. Sweep every year, and twice if the fire is lit most evenings."
                },
                {
                  "title": "Smokeless fuel: once a year",
                  "description": "It leaves the least soot, but it burns hot. One sweep a year, before the first fire."
                },
                {
                  "title": "A fire you rarely light",
                  "description": "Sweep it at least once a year anyway, and always before the first fire after a long gap or a house move."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit" tone="muted">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "The visit",
              "title": "What happens when I come",
              "description": "Roughly an hour for one fire or stove. I do not need to go into the rest of your house.",
              "layout": "cards",
              "items": [
                {
                  "title": "Sheets down",
                  "description": "I cover the floor and the furniture around the hearth with dust sheets before I open anything.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Sweep and vacuum",
                  "description": "I brush the flue from below with rods, with a vacuum on the opening so the soot goes into it, not into the room.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Look and check",
                  "description": "I check the flue is clear, look over the hearth, the pipe and the cowl, and tell you plainly what I see.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Certificate",
                  "description": "You get a sweep certificate with the date and the flue swept, to keep for your records.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Before I come",
              "title": "Getting ready, and booking ahead",
              "description": "Short answers to what people ask most.",
              "items": [
                {
                  "question": "How do I get ready?",
                  "answer": "Let the fire go out and stay out for 12 hours before I arrive. Clear the hearth of ornaments, logs and rugs, and move anything fragile that is near it."
                },
                {
                  "question": "Do I need to be home?",
                  "answer": "Yes, for the start and the end. I need access to the room, and I will show you the flue and talk it through before I leave."
                },
                {
                  "question": "When is the busy season?",
                  "answer": "September to December. Most people think of their chimney when the first cold night comes, so the diary fills early. Book in August or September for the weeks you want."
                },
                {
                  "question": "When is it quietest?",
                  "answer": "Spring and summer. A sweep in April or May is easier to fit in, and the flue is clean and dry before autumn."
                },
                {
                  "question": "Can you fix a crack or damp?",
                  "answer": "I am a sweep, not a builder. If I see a crack, a loose pipe or damp, I say so and what I would do. For repairs inside the wall I will tell you who to ask."
                },
                {
                  "question": "What if you find a bird's nest?",
                  "answer": "I only take out a nest that is no longer in use. A wild bird's active nest is protected by law, so between March and August I check first. If birds are using it I leave it alone and we rebook for after the season. An old, empty nest is cleared and the flue swept, from £90."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book" tone="muted">
        <ContactBooking
          props={{
            ...ContactBookingSpec.defaults,
            ...{
              "eyebrow": "Book",
              "title": "Ask for a time and I will confirm by email",
              "description": "Pick a slot and tell me your name and email. I work Monday to Friday 08:00 to 17:00 and Saturday 08:00 to 12:00, closed Sunday, from Mill Lane in Portobello across Edinburgh and nearby towns. I reply within a day to confirm the time, or to suggest another one.",
              "options": [
                {
                  "label": "Phone",
                  "description": "0131 496 0142. If I am up a roof I will ring back at the end of the day.",
                  "link": {
                    "label": "Call 0131 496 0142",
                    "href": "tel:01314960142"
                  }
                },
                {
                  "label": "Email",
                  "description": "alasdair@strachan-sweep.example. I reply within a day.",
                  "link": {
                    "label": "Send an email",
                    "href": "mailto:alasdair@strachan-sweep.example"
                  }
                }
              ],
              "slotsTitle": "Pick a time",
              "slots": [
                "Mon 09:00",
                "Tue 13:00",
                "Wed 08:30",
                "Thu 14:00",
                "Fri 10:30",
                "Sat 09:00"
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone (optional)",
              "submit": "Ask for this time",
              "action": "/replace-with-your-endpoint",
              "method": "post"
            },
          } as typeof ContactBookingSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "brand": "Alasdair Strachan Chimney Sweep",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "How often",
                  "href": "#often"
                },
                {
                  "label": "Book",
                  "href": "#book"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Alasdair Strachan Chimney Sweep, Edinburgh."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
