// Bridal shop template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of the gowns on the rail and on a bride in the fitting room, taken in daylight, with the bride's permission.
//  - Forms: set `action` on the booking form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The live demo never submits. The slots are examples that fit the opening hours; replace them with your real free appointments.
//  - Style: warm ivory with a dusty rose accent (a softer rose in dark mode), Geist throughout, Editorial preset with small corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Editorial",
  "mode": "light",
  "colors": {
    "canvas": "#faf5f3",
    "surface": "#fffcfb",
    "ink": "#2a2024",
    "muted": "#665459",
    "line": "#eaddda",
    "accent": "#985c6c",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#1b1417",
    "surface": "#251c20",
    "ink": "#f6ece9",
    "muted": "#c0afb4",
    "line": "#3b2d33",
    "accent": "#cf9aa6",
    "accentFg": "#2a1016"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "JetBrains Mono"
  },
  "radius": 6,
  "size": 16
};

export default function BridalShopTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Ivy & Thread Bridal",
              "links": [
                {
                  "label": "Appointments",
                  "href": "#appointments"
                },
                {
                  "label": "Gowns",
                  "href": "#gowns"
                },
                {
                  "label": "Timeline",
                  "href": "#timeline"
                },
                {
                  "label": "Alterations",
                  "href": "#alterations"
                }
              ],
              "cta": {
                "label": "Book a visit",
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
              "eyebrow": "Independent bridal boutique, Hillhead, Glasgow",
              "title": "Find your wedding dress in a room of your own",
              "description": "Gowns from several small designers, fitted and altered in our own workroom. Every visit is by appointment, so the shop is yours for an hour and a half.",
              "primary": {
                "label": "Book an appointment",
                "href": "#book"
              },
              "secondary": {
                "label": "See the gowns",
                "href": "#gowns"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-lily2.avif",
                "alt": "A group of white lilies"
              },
              "note": "Tuesday to Saturday, by appointment only. Ring 0141 496 0148.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="appointments" tone="muted">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Your appointment",
              "title": "An hour and a half, free, and you bring up to three guests",
              "description": "We keep it small so you can hear yourself think. There is nothing to pay and no pressure to buy on the day.",
              "layout": "cards",
              "items": [
                {
                  "title": "Tell us what you imagine",
                  "description": "Fill in the short form. Send a photo or two if you have them, a budget and your date. We choose gowns to match before you arrive.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Try on six to eight gowns",
                  "description": "Bring up to three people. We help you in and out of each gown, in the closest sample size, and pin it to show the fit.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Take your time",
                  "description": "Leave with notes and photos if you want them. Gowns are held for you for 48 hours, free, while you decide.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Order and measure",
                  "description": "When you say yes we take a 30 per cent deposit and measure you properly. The rest is paid when the gown arrives.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="gowns">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "The gowns",
              "title": "Gowns from around £850 to £2,400",
              "description": "A few of the gowns on the rail now. Every style can be tried in the shop; sizes are fitted from the sample and ordered in yours.",
              "columns": "3",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-tailor1.avif",
                    "alt": "Spools of thread beside scissors and a tape measure"
                  },
                  "caption": "Ada",
                  "price": "£1,150",
                  "note": "Soft crepe, fitted through the hip, with a low back and a short train."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wed1.avif",
                    "alt": "A timber barn hall dressed with white fabric and tables"
                  },
                  "caption": "Elsie",
                  "price": "£1,650",
                  "note": "Lace sleeves, a full tulle skirt and covered buttons down the back."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-lily2.avif",
                    "alt": "A group of white lilies"
                  },
                  "caption": "Maeve",
                  "price": "£2,400",
                  "note": "Silk satin ballgown with a boned bodice and a long cathedral train."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-tailor1.avif",
                    "alt": "Spools of thread beside scissors and a tape measure"
                  },
                  "caption": "Nora",
                  "price": "£850",
                  "note": "Simple chiffon with thin straps and a soft V neck. Light for a summer day."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wed1.avif",
                    "alt": "A timber barn hall dressed with white fabric and tables"
                  },
                  "caption": "Cora",
                  "price": "£1,890",
                  "note": "Embroidered tulle with scattered flowers and a detachable overskirt."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-lily2.avif",
                    "alt": "A group of white lilies"
                  },
                  "caption": "Tilda",
                  "price": "£1,290",
                  "note": "Crepe with a square neck and a pocketed A-line skirt. Easy to dance in."
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="timeline" tone="muted">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Ordering and timing",
              "title": "Come nine months before the day, if you can",
              "description": "These are our own rules, so you know when each step has to happen. A shorter date is often possible; ask us.",
              "columns": "2",
              "items": [
                {
                  "icon": "clock",
                  "title": "Nine months out: choose",
                  "description": "Order by this point and there is no rush fee. A made-to-order gown takes 20 to 24 weeks to arrive."
                },
                {
                  "icon": "check",
                  "title": "Under six months: ask first",
                  "description": "Some designers can rush a gown for a fee of £150. Gowns bought from the rail ready to alter take about four weeks."
                },
                {
                  "icon": "users",
                  "title": "Eight weeks out: first fitting",
                  "description": "Your gown is here and we pin the hem, bust and waist. Bring the shoes and the underwear you will wear."
                },
                {
                  "icon": "heart",
                  "title": "Two weeks out: final fitting",
                  "description": "We check the fit and show you how to bustle. You take the gown home the same day, steamed and boxed."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="alterations">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Alterations and the rest",
              "title": "Fitted in our own workroom",
              "description": "Our seamstress, Shona Gilchrist, does every alteration here. The price is agreed at your first fitting and does not move.",
              "groups": [
                {
                  "title": "Gown alterations",
                  "note": "Gowns bought from us. Others on request",
                  "items": [
                    {
                      "name": "Hem",
                      "description": "Lace and layered skirts cost a little more.",
                      "price": "from £70",
                      "tags": []
                    },
                    {
                      "name": "Take in or let out the sides",
                      "description": "Bodice and waist.",
                      "price": "from £85",
                      "tags": []
                    },
                    {
                      "name": "Bustle",
                      "description": "French or Austrian, with a loop to carry the train.",
                      "price": "£60",
                      "tags": []
                    },
                    {
                      "name": "Straps or sleeves",
                      "description": "Shortened, added or taken off.",
                      "price": "from £45",
                      "tags": []
                    },
                    {
                      "name": "Final steam and box",
                      "description": "Done at the last fitting.",
                      "price": "£25",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Bridesmaids and accessories",
                  "note": "Dresses take 12 to 14 weeks to arrive",
                  "items": [
                    {
                      "name": "Bridesmaid dress",
                      "description": "A range of colours in sizes 6 to 28.",
                      "price": "from £140",
                      "tags": []
                    },
                    {
                      "name": "Bridesmaid hem",
                      "description": "Pinned and sewn to your shoes.",
                      "price": "£30",
                      "tags": []
                    },
                    {
                      "name": "Veils",
                      "description": "Cut to length in the shop.",
                      "price": "£45 to £140",
                      "tags": []
                    },
                    {
                      "name": "Belts and hair pieces",
                      "description": "Pearl, crystal and fabric.",
                      "price": "£35 to £95",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in pounds sterling. Alterations are quoted at the first fitting.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book" tone="muted">
        <ContactBooking
          props={{
            ...ContactBookingSpec.defaults,
            ...{
              "eyebrow": "Book a visit",
              "title": "Choose a time that suits you and your guests",
              "description": "Open Tuesday to Friday 10:00 to 18:00 and Saturday 09:30 to 16:00, by appointment only. Closed Sunday and Monday. We confirm by email or phone the same working day.",
              "options": [
                {
                  "label": "Phone",
                  "description": "0141 496 0148. Leave a message and we ring back.",
                  "link": {
                    "label": "Ring the shop",
                    "href": "tel:01414960148"
                  }
                },
                {
                  "label": "Email",
                  "description": "hello@ivyandthread.example. We reply the same working day.",
                  "link": {
                    "label": "Send an email",
                    "href": "mailto:hello@ivyandthread.example"
                  }
                },
                {
                  "label": "Find us",
                  "description": "Observatory Road, Hillhead, Glasgow. We send the door details with your confirmation.",
                  "link": {
                    "label": "Get directions",
                    "href": "https://example.com/directions"
                  }
                }
              ],
              "choiceLabel": "What is the visit for?",
              "choices": [
                "Wedding dress, 90 minutes",
                "Bridesmaids, 60 minutes",
                "Alterations fitting, 45 minutes",
                "Collect my gown, 30 minutes"
              ],
              "slotsTitle": "Pick a time",
              "slots": [
                "Tue 10:00",
                "Wed 14:30",
                "Thu 11:00",
                "Fri 16:00",
                "Sat 09:30",
                "Sat 13:00"
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone, so we can confirm",
              "submit": "Request this time",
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
              "brand": "Ivy & Thread Bridal",
              "links": [
                {
                  "label": "Appointments",
                  "href": "#appointments"
                },
                {
                  "label": "Gowns",
                  "href": "#gowns"
                },
                {
                  "label": "Alterations",
                  "href": "#alterations"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Ivy & Thread Bridal Ltd, Observatory Road, Hillhead, Glasgow."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
