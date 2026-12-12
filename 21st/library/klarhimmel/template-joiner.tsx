// Joiner template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders for your own pages; change the phone number in the form details and the error message together.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos: finished work in daylight, and each before photo taken from the same spot as its after photo.
//  - Forms: the quote form posts to `/replace-with-your-endpoint` (method post) and asks for a phone number, because the workshop rings back. Prices are written as said on the phone with `from`; the lead time and measure visit fee are your own rules, so change them here when they change.
//  - Style: warm sand with a taupe accent, DM Sans throughout, small corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Sand",
  "mode": "light",
  "colors": {
    "canvas": "#f4eee6",
    "surface": "#fbf8f3",
    "ink": "#2a211b",
    "muted": "#65584d",
    "line": "#e2d7c9",
    "accent": "#966c54",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#17130f",
    "surface": "#211b16",
    "ink": "#f1e9df",
    "muted": "#b3a698",
    "line": "#372e26",
    "accent": "#c9a38f",
    "accentFg": "#1d130c"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 4,
  "size": 16
};

export default function JoinerTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Kershaw & Hesketh Joinery",
              "links": [
                {
                  "label": "What we make",
                  "href": "#prices"
                },
                {
                  "label": "How a job runs",
                  "href": "#job"
                },
                {
                  "label": "Our work",
                  "href": "#work"
                },
                {
                  "label": "Timber",
                  "href": "#timber"
                }
              ],
              "cta": {
                "label": "Get a quote",
                "href": "#quote"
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
              "eyebrow": "Joiners in Heaton Norris, Stockport",
              "title": "Fitted wardrobes, alcove cupboards and doors, made in our own workshop",
              "description": "Eddie and Noor make everything by hand in Stockport and fit it themselves: wardrobes, alcove shelving and cupboards, internal doors, stair repairs and sash window repairs. Homes across Greater Manchester.",
              "primary": {
                "label": "Ask for a quote",
                "href": "#quote"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-wood1.avif",
                "alt": "A hand plane and chisel with wood shavings"
              },
              "note": "Ring 0161 496 0157, Monday to Friday, 7:30am to 4:30pm",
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
              "eyebrow": "What we make",
              "title": "Prices by the job, written as we say them on the phone",
              "description": "Every job is made to the room, so these are starting points. The quote after the measure visit gives one price for the whole job, drawing included.",
              "groups": [
                {
                  "title": "Fitted furniture",
                  "note": "Made to your walls, sloping ceilings and awkward corners",
                  "items": [
                    {
                      "name": "Alcove cupboard",
                      "description": "Per alcove. Doors below, shelves above or open, one side of a chimney breast.",
                      "price": "from £1,100",
                      "tags": []
                    },
                    {
                      "name": "Alcove shelving only",
                      "description": "Per alcove. Fixed shelves with a back and a front edge, ready to paint.",
                      "price": "from £450",
                      "tags": []
                    },
                    {
                      "name": "Fitted wardrobe",
                      "description": "Per metre wide. Floor to ceiling, hinged or sliding doors, rails and shelves inside.",
                      "price": "from £1,800",
                      "tags": []
                    },
                    {
                      "name": "Understairs cupboard",
                      "description": "Drawers, shoe storage or a coat cupboard cut to the stair slope.",
                      "price": "from £1,300",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Doors, stairs and windows",
                  "note": "Repairs keep what is sound and replace only what is not",
                  "items": [
                    {
                      "name": "Internal door, made and hung",
                      "description": "Per door. Panelled or ledged, to match your others, hung with new hinges.",
                      "price": "from £420",
                      "tags": []
                    },
                    {
                      "name": "Stair repair",
                      "description": "Loose or worn treads, split risers, wobbly balusters and newel posts.",
                      "price": "from £300",
                      "tags": []
                    },
                    {
                      "name": "Sash window repair",
                      "description": "Per window. New cords, easing, splice repairs to rotten rails, glazing bars and putty.",
                      "price": "from £280",
                      "tags": []
                    },
                    {
                      "name": "Day rate for small jobs",
                      "description": "Shelves, skirting, door trimming and fixes. Two of us, one van.",
                      "price": "£340 per day",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in pounds sterling, including VAT, timber and fitting. Paint and decorating are not included.",
              "link": {
                "label": "Ask for a quote",
                "href": "#quote"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="job">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "How a job runs",
              "title": "From measure visit to fitting day in four steps",
              "description": "For made-to-measure furniture and doors we are booking about seven weeks from a signed drawing to fitting day. Repairs and day-rate jobs follow a shorter path: ring and we say when we can come.",
              "layout": "cards",
              "items": [
                {
                  "title": "Measure visit",
                  "description": "One of us comes to the house, measures, and talks through doors, shelves and finish. The visit is £60, taken off the price if you go ahead.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Drawing and quote",
                  "description": "Within a week you get a drawing with sizes and one price. Change what you like before you say yes.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Deposit and workshop time",
                  "description": "A 30 percent deposit books your place. We build the job in the workshop and send a photo when it is ready to paint or fit.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Fitting days",
                  "description": "An alcove usually takes one day, a wardrobe two. We cover the floors, take our offcuts away and leave the room clean.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="work" tone="muted">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "Our work",
              "title": "Before and after, three jobs",
              "description": "Each pair is the same wall or window, photographed on the day we measured and the day we finished.",
              "columns": "2",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/scr-calendar.avif",
                    "alt": "A month calendar with one day selected",
                    "srcDark": "https://ui.klarhimmel.com/pictures/scr-calendar-dark.avif"
                  },
                  "caption": "Before: bare alcove, Heaton Moor"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wood2.avif",
                    "alt": "Hand planes on a workbench"
                  },
                  "caption": "After: cupboard and shelves, ready to paint"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wood3.avif",
                    "alt": "A workbench with hand tools on the wall"
                  },
                  "caption": "Before: bedroom with a sloping ceiling"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wood1.avif",
                    "alt": "A hand plane and chisel with wood shavings"
                  },
                  "caption": "After: wardrobe made to the slope"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wood2.avif",
                    "alt": "Hand planes on a workbench"
                  },
                  "caption": "Before: rotten bottom rail"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wood3.avif",
                    "alt": "A workbench with hand tools on the wall"
                  },
                  "caption": "After: spliced repair and new cords, primed"
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="timber">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Timber",
              "title": "What we build with, and why",
              "description": "We choose the timber for the job and tell you what it is on the drawing.",
              "columns": "3",
              "items": [
                {
                  "title": "Redwood and pine",
                  "description": "For anything that will be painted: doors, shelves, stair parts and window repairs. Straight, light and holds paint well."
                },
                {
                  "title": "Oak and ash",
                  "description": "For anything left with a clear finish, such as treads, handrails and open shelves. Harder, and shows the grain."
                },
                {
                  "title": "Plywood and MDF",
                  "description": "For cupboard carcasses and painted panels, where a board stays flatter than solid wood. Moisture-resistant board in kitchens and bathrooms."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="quote" tone="muted">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Ask for a quote",
              "title": "Tell us what you would like built or mended",
              "description": "Say what the job is and which room. We ring back within two working days to book a measure visit.",
              "details": [
                {
                  "label": "Phone",
                  "value": "0161 496 0157"
                },
                {
                  "label": "Workshop",
                  "value": "Heaton Norris, Stockport. Visits by appointment."
                },
                {
                  "label": "Hours",
                  "value": "Monday to Friday, 7:30am to 4:30pm"
                },
                {
                  "label": "Email",
                  "value": "hello@kershawhesketh.example"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone number (we ring you back)",
              "messageLabel": "The job and the room",
              "submit": "Ask for a quote",
              "consent": "We use your details to arrange the measure visit and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your details and will ring you within two working days.",
                "error": "Something went wrong. Please try again, or ring 0161 496 0157."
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
              "brand": "Kershaw & Hesketh Joinery",
              "links": [
                {
                  "label": "What we make",
                  "href": "#prices"
                },
                {
                  "label": "How a job runs",
                  "href": "#job"
                },
                {
                  "label": "Our work",
                  "href": "#work"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Kershaw & Hesketh Joinery, Stockport."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
