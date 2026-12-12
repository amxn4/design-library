// Pottery studio template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point Instagram at your own page. The email link opens the visitor's mail app.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos: a hand on a wheel, finished pieces on the shelf, each potter at work, all in daylight.
//  - Forms: set `action` on the booking form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively. The slots are example taster dates: change them to your real ones. The live demo never submits.
//  - Style: warm clay-white with near-black text and a cobalt glaze accent (soft blue in dark mode), DM Sans headlines and Inter text. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PricingPackages, { spec as PricingPackagesSpec } from '../blocks/pricing-packages';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "light",
  "colors": {
    "canvas": "#f5f0ea",
    "surface": "#fffdfa",
    "ink": "#23211f",
    "muted": "#5f5953",
    "line": "#e2d9cf",
    "accent": "#2b4c9b",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#16181d",
    "surface": "#1f222a",
    "ink": "#efeae3",
    "muted": "#b3aea7",
    "line": "#343844",
    "accent": "#9db4ec",
    "accentFg": "#0e1a38"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function PotteryStudioTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Holbeck Clay Studio",
              "links": [
                {
                  "label": "Classes",
                  "href": "#classes"
                },
                {
                  "label": "First class",
                  "href": "#first-class"
                },
                {
                  "label": "Membership",
                  "href": "#membership"
                },
                {
                  "label": "Pieces",
                  "href": "#pieces"
                }
              ],
              "cta": {
                "label": "Book a taster",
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
              "eyebrow": "Wheel throwing classes in Holbeck, Leeds",
              "title": "Try the wheel in one afternoon, from £45",
              "description": "A small studio with eight wheels and two teachers. Come to a taster class, or learn properly over six weeks. You make a cup and a bowl, we glaze and fire them, you take them home.",
              "primary": {
                "label": "Book a taster class",
                "href": "#book"
              },
              "secondary": {
                "label": "See the six-week course",
                "href": "#classes"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-pottery1.avif",
                "alt": "Clay-covered hands shaping the rim of a bowl"
              },
              "note": "No experience needed. Aprons and clay are included.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="classes" tone="muted">
        <PricingPackages
          props={{
            ...PricingPackagesSpec.defaults,
            ...{
              "eyebrow": "Classes",
              "title": "One afternoon or six weeks",
              "description": "Eight people at most, so every student gets time with a teacher. Prices include clay, glazes and firing.",
              "label": "",
              "packages": [
                {
                  "name": "Taster class",
                  "summary": "A 2.5 hour first go on the wheel. You make two pieces, and we glaze and fire them for you to collect.",
                  "duration": "2.5 hours",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "£45",
                  "badge": "Start here",
                  "cta": {
                    "label": "Pick a date",
                    "href": "#book"
                  }
                },
                {
                  "name": "Six weeks, Tuesday evenings",
                  "summary": "Starts Tue 3 Nov, 18:30 to 21:00. Centring, cups, bowls, trimming and glazing.",
                  "duration": "6 weeks",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "£210",
                  "badge": "",
                  "cta": {
                    "label": "Ask for a place",
                    "href": "mailto:classes@holbeckclay.example"
                  }
                },
                {
                  "name": "Six weeks, Saturday mornings",
                  "summary": "Starts Sat 7 Nov, 10:30 to 13:00. The same course as Tuesday, in the morning.",
                  "duration": "6 weeks",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "£210",
                  "badge": "",
                  "cta": {
                    "label": "Ask for a place",
                    "href": "mailto:classes@holbeckclay.example"
                  }
                }
              ],
              "askLabel": "Ask",
              "durationLabel": "Takes",
              "keep": {
                "label": "Gift vouchers",
                "text": "A taster class voucher is £45 and lasts a year. Email us and we post it."
              }
            },
          } as typeof PricingPackagesSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="first-class">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Your first class",
              "title": "What happens when you turn up",
              "description": "You do not need to bring anything. Wear clothes that can get a little muddy.",
              "layout": "cards",
              "items": [
                {
                  "title": "Aprons and a demo",
                  "description": "We hand you an apron and show you how clay behaves on the wheel, slowly, before you try.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Centre the clay",
                  "description": "The hardest part and the most fun. A teacher stands next to you until the lump stops wobbling.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Make a cup and a bowl",
                  "description": "You pull up the walls yourself. It will not be perfect, and that is how it should look.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We glaze and fire",
                  "description": "We trim, glaze and fire your pieces. They are ready to collect in about three weeks.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="membership">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Open studio",
              "title": "A wheel and a shelf, if you already throw",
              "description": "For people who can centre clay and pull up a cylinder. If you are not sure yet, take the six-week course first.",
              "groups": [
                {
                  "title": "Membership",
                  "note": "Includes a shelf, a locker and glazes",
                  "items": [
                    {
                      "name": "Monthly",
                      "description": "Use the studio in any open session. Up to two kiln shelves a month.",
                      "price": "£95",
                      "tags": [
                        "Cancel any time"
                      ]
                    },
                    {
                      "name": "Three months",
                      "description": "The same as monthly, paid once.",
                      "price": "£255",
                      "tags": []
                    },
                    {
                      "name": "Single session",
                      "description": "For course students and visitors. Three hours on a wheel.",
                      "price": "£14",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Extras",
                  "note": "",
                  "items": [
                    {
                      "name": "Clay, 12.5 kg bag",
                      "description": "Stoneware, buff or dark.",
                      "price": "£22",
                      "tags": []
                    },
                    {
                      "name": "Extra kiln shelf",
                      "description": "Bisque and glaze firing included.",
                      "price": "£12",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in pounds sterling. Members get a key card after a short induction with one of us.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="pieces" tone="muted">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "For sale",
              "title": "Pieces made in the studio",
              "description": "Thrown by our teachers and members, one of each. Email us to reserve one, or ask at the desk when you visit.",
              "columns": "3",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-pottery2.avif",
                    "alt": "Clay-stained hands working a lump of clay"
                  },
                  "caption": "Speckled mug",
                  "price": "£22",
                  "note": "Holds about 300 ml. Dishwasher safe."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-pottery1.avif",
                    "alt": "Clay-covered hands shaping the rim of a bowl"
                  },
                  "caption": "Wide serving bowl",
                  "price": "£58",
                  "note": "28 cm across. Green inside, raw clay outside."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-pottery2.avif",
                    "alt": "Clay-stained hands working a lump of clay"
                  },
                  "caption": "Bud vase",
                  "price": "£28",
                  "note": "18 cm tall, watertight."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-pottery1.avif",
                    "alt": "Clay-covered hands shaping the rim of a bowl"
                  },
                  "caption": "Set of four side plates",
                  "price": "£64",
                  "note": "Each 16 cm, no two exactly alike."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-pottery2.avif",
                    "alt": "Clay-stained hands working a lump of clay"
                  },
                  "caption": "Lidded jar",
                  "price": "£36",
                  "note": "For tea or sugar. The lid fits snugly."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-pottery1.avif",
                    "alt": "Clay-covered hands shaping the rim of a bowl"
                  },
                  "caption": "Plant pot with saucer",
                  "price": "£30",
                  "note": "14 cm, with a drainage hole."
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="potters">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "Who teaches",
              "title": "Two potters and the person who runs the kilns",
              "description": "Nell and Tariq teach every class. Bev looks after open studio.",
              "members": [
                {
                  "name": "Nell Ashworth",
                  "role": "Potter and teacher",
                  "bio": "Has thrown for 14 years and started the studio in 2019. Teaches the Tuesday course and most tasters.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-1.svg",
                    "alt": "Portrait of Nell Ashworth",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-1-dark.svg"
                  }
                },
                {
                  "name": "Tariq Mahmood",
                  "role": "Potter and teacher",
                  "bio": "Trained at a pottery in Staffordshire. Makes tableware and teaches the Saturday course.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-5.svg",
                    "alt": "Portrait of Tariq Mahmood",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-5-dark.svg"
                  }
                },
                {
                  "name": "Bev Hollins",
                  "role": "Studio manager",
                  "bio": "Fires the kilns and runs open studio. Ask her about glazes, or why your bowl cracked.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-2.svg",
                    "alt": "Portrait of Bev Hollins",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-2-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book" tone="muted">
        <ContactBooking
          props={{
            ...ContactBookingSpec.defaults,
            ...{
              "eyebrow": "Book",
              "title": "Book a taster class",
              "description": "Pick a date and we will email you to confirm. Six-week courses are booked by email. Eight places in each class.",
              "options": [
                {
                  "label": "Courses and vouchers",
                  "description": "Six-week courses and gift vouchers are booked by email. We reply within a working day.",
                  "link": {
                    "label": "Send an email",
                    "href": "mailto:classes@holbeckclay.example"
                  }
                },
                {
                  "label": "Visit",
                  "description": "Unit 4, Brickyard Arches, Water Lane, Leeds LS11. Call 0113 496 0142.",
                  "link": {
                    "label": "Get directions",
                    "href": "https://example.com/directions"
                  }
                },
                {
                  "label": "Opening hours",
                  "description": "Tuesday to Thursday 10:00 to 21:30, Friday and Saturday 10:00 to 17:00, Sunday 11:00 to 16:00. Closed Monday.",
                  "link": {
                    "label": "",
                    "href": ""
                  }
                }
              ],
              "slotsTitle": "Pick a taster class",
              "slots": [
                "Sat 24 Oct, 10:30",
                "Sat 24 Oct, 14:00",
                "Thu 29 Oct, 18:30",
                "Sat 31 Oct, 10:30",
                "Sat 31 Oct, 14:00",
                "Thu 5 Nov, 18:30"
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone (optional)",
              "submit": "Request this class",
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
              "brand": "Holbeck Clay Studio",
              "links": [
                {
                  "label": "Classes",
                  "href": "#classes"
                },
                {
                  "label": "Membership",
                  "href": "#membership"
                },
                {
                  "label": "Pieces",
                  "href": "#pieces"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Holbeck Clay Studio Ltd, Leeds."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
