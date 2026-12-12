// Window cleaner template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages. The phone number is a placeholder: use your own.
//  - Images: every `media.src` is empty; the alt names the photo that belongs there. Use your own photo of a finished house taken from the street, in daylight, with a clean ladder or pole in view.
//  - Prices: the clean is a price list by house size and storey, with outside only and inside and out side by side, so one price changes in one place. Prices are in Australian dollars and named once under the list.
//  - Forms: set `action` on the quote form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The live demo never submits. The form asks for no phone number, so the page promises a reply by email only.
//  - Style: deep green with white text on buttons (pale mint in dark mode), DM Sans throughout, slightly rounded corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import PricingPackages, { spec as PricingPackagesSpec } from '../blocks/pricing-packages';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FaqColumns, { spec as FaqColumnsSpec } from '../blocks/faq-columns';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Harbor",
  "mode": "light",
  "colors": {
    "canvas": "#f4f7f2",
    "surface": "#ffffff",
    "ink": "#12261a",
    "muted": "#4b5f52",
    "line": "#d9e4da",
    "accent": "#005814",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0c1a12",
    "surface": "#12251a",
    "ink": "#e9f4ec",
    "muted": "#a3b9a9",
    "line": "#25402f",
    "accent": "#a6e3a1",
    "accentFg": "#072010"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function WindowCleanerTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Jarrah Window Cleaning",
              "links": [
                {
                  "label": "What is included",
                  "href": "#included"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "On the day",
                  "href": "#day"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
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
              "eyebrow": "Window cleaning across Perth's inner suburbs",
              "title": "Clear windows for the whole house, from $120",
              "description": "Two of us, a ute and a water tank. We clean homes of one or two storeys by ladder and water-fed pole, and look after a few small shopfronts on a regular round. Send your suburb and house size and we send a price.",
              "primary": {
                "label": "Get a quote",
                "href": "#quote"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-win1.avif",
                "alt": "Raindrops on a window with a spray bottle"
              },
              "note": "Fully insured. We do not go on roofs.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="included" tone="muted">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "What a clean includes",
              "title": "Glass, frames and sills, every window you can reach safely",
              "description": "Every clean covers all windows and glass doors. You choose outside only or inside and out. Flyscreens and tracks are extras.",
              "columns": "2",
              "items": [
                {
                  "title": "Outside only",
                  "description": "Every window and glass door washed with purified water from a water-fed pole or ladder, then left to air dry. Frames and sills rinsed."
                },
                {
                  "title": "Inside and out",
                  "description": "The outside as above, then the inside glass cleaned by hand with a squeegee, with frames and sills wiped. We lay drop cloths on the floor."
                },
                {
                  "title": "Flyscreens",
                  "description": "Taken off, washed, dried and put back. We tell you about any that are torn or bent. Charged per screen."
                },
                {
                  "title": "Window tracks",
                  "description": "Dirt and dead insects vacuumed and wiped out of the tracks, including sliding doors. Charged per window or door."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Prices",
              "title": "Priced by the size of your house and how many storeys",
              "description": "Count bedrooms and storeys, not windows. We confirm your price in writing before we come, and it does not change on the day.",
              "groups": [
                {
                  "title": "Outside only",
                  "note": "Every window and glass door",
                  "items": [
                    {
                      "name": "1 to 2 bedrooms, single storey",
                      "description": "Ground-floor windows and glass doors.",
                      "price": "$120",
                      "tags": []
                    },
                    {
                      "name": "3 bedrooms, single storey",
                      "description": "The usual family house.",
                      "price": "$160",
                      "tags": []
                    },
                    {
                      "name": "4 bedrooms, single storey",
                      "description": "Plus extra glass at the back.",
                      "price": "$200",
                      "tags": []
                    },
                    {
                      "name": "3 bedrooms, double storey",
                      "description": "Upstairs by ladder or water-fed pole.",
                      "price": "$250",
                      "tags": []
                    },
                    {
                      "name": "4 bedrooms, double storey",
                      "description": "Upstairs by ladder or water-fed pole.",
                      "price": "$310",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Inside and out",
                  "note": "Includes frames and sills",
                  "items": [
                    {
                      "name": "1 to 2 bedrooms, single storey",
                      "description": "Ground-floor windows and glass doors.",
                      "price": "$200",
                      "tags": []
                    },
                    {
                      "name": "3 bedrooms, single storey",
                      "description": "The usual family house.",
                      "price": "$260",
                      "tags": []
                    },
                    {
                      "name": "4 bedrooms, single storey",
                      "description": "Plus extra glass at the back.",
                      "price": "$320",
                      "tags": []
                    },
                    {
                      "name": "3 bedrooms, double storey",
                      "description": "Upstairs by ladder or water-fed pole.",
                      "price": "$400",
                      "tags": []
                    },
                    {
                      "name": "4 bedrooms, double storey",
                      "description": "Upstairs by ladder or water-fed pole.",
                      "price": "$490",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Extras and shopfronts",
                  "note": "Added to any clean",
                  "items": [
                    {
                      "name": "Flyscreens washed",
                      "description": "Taken off, washed and put back.",
                      "price": "$3",
                      "tags": [
                        "Each"
                      ]
                    },
                    {
                      "name": "Tracks cleaned",
                      "description": "Windows and sliding doors.",
                      "price": "$5",
                      "tags": [
                        "Each"
                      ]
                    },
                    {
                      "name": "Small shopfront",
                      "description": "Outside glass, regular round only.",
                      "price": "from $45",
                      "tags": [
                        "Per visit"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in Australian dollars. Houses over four bedrooms and homes with a lot of glass get a quote.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="regular" tone="muted">
        <PricingPackages
          props={{
            ...PricingPackagesSpec.defaults,
            ...{
              "eyebrow": "Regular clean",
              "title": "The more often we come, the less there is to wash",
              "description": "Prices here are for outside only on a 3 bedroom single storey house. Regular customers get a set day and the same two people.",
              "label": "",
              "packages": [
                {
                  "name": "Every 4 weeks",
                  "summary": "For houses near the coast or a main road, where salt and dust build up fast.",
                  "duration": "About 1 hour",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$130",
                  "badge": "",
                  "cta": {
                    "label": "Book every 4 weeks",
                    "href": "#quote"
                  }
                },
                {
                  "name": "Every 8 weeks",
                  "summary": "A steady round that keeps glass clear without much build-up.",
                  "duration": "About 1 hour",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$145",
                  "badge": "",
                  "cta": {
                    "label": "Book every 8 weeks",
                    "href": "#quote"
                  }
                },
                {
                  "name": "Every 12 weeks",
                  "summary": "About four times a year, so you see clear glass through the seasons.",
                  "duration": "About 1.5 hours",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$160",
                  "badge": "",
                  "cta": {
                    "label": "Book every 12 weeks",
                    "href": "#quote"
                  }
                }
              ],
              "askLabel": "Ask",
              "durationLabel": "Takes",
              "keep": {
                "label": "",
                "text": ""
              }
            },
          } as typeof PricingPackagesSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="day">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "On the day",
              "title": "You do not need to be home for an outside clean",
              "description": "We email the evening before with a two-hour window.",
              "layout": "cards",
              "items": [
                {
                  "title": "Before we start",
                  "description": "We check gates, pets and any window you want left alone. For an inside clean, someone needs to let us in.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We clean",
                  "description": "Two of us work around the house, outside first, with a water-fed pole or ladder. Most houses take one to two hours.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Before we leave",
                  "description": "We walk the outside with you, or check it ourselves if you are out, and send an invoice by email. You pay by card or bank transfer.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq" tone="muted">
        <FaqColumns
          props={{
            ...FaqColumnsSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "Quick answers before you book",
              "description": "Anything else, add it to your quote request and we reply by email.",
              "items": [
                {
                  "question": "Do you go on the roof?",
                  "answer": "No. We work from the ground with ladders and water-fed poles, and from your balcony or upstairs floor only if there is a safe way to reach the glass. If we cannot reach a window safely, we leave it and tell you."
                },
                {
                  "question": "Do I need to be home?",
                  "answer": "Not for an outside clean. Leave the side gate unlocked. For inside windows, someone should be home to let us in."
                },
                {
                  "question": "What about my dog?",
                  "answer": "Tell us when you book. We will not open a gate with a dog behind it, so shut dogs inside or in the yard we are not working in."
                },
                {
                  "question": "How much water do you use?",
                  "answer": "We bring purified water in a tank on the ute, a few hundred litres for a house. We do not use your tap."
                },
                {
                  "question": "What if it rains?",
                  "answer": "Light rain is fine for outside only. In heavy rain or strong wind we move you to the next dry day and email you."
                },
                {
                  "question": "Which suburbs do you cover?",
                  "answer": "Subiaco, Claremont, Nedlands, Cottesloe, Leederville, Mount Lawley, Victoria Park, South Perth, Applecross and Como. Just outside those? Ask."
                }
              ],
              "align": "start"
            },
          } as typeof FaqColumnsSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="quote">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Free quote",
              "title": "Tell us about your house, get a price",
              "description": "Write your suburb, the number of bedrooms, one or two storeys, and whether you want outside only or inside and out. We reply by email, usually the same day.",
              "details": [
                {
                  "label": "Phone",
                  "value": "08 5550 0142"
                },
                {
                  "label": "Areas",
                  "value": "Subiaco to Cottesloe, Mount Lawley to Como. Ask about yours."
                },
                {
                  "label": "Depot",
                  "value": "Rokeby Road, Subiaco"
                },
                {
                  "label": "Hours",
                  "value": "Monday to Saturday, 7 am to 4 pm"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "messageLabel": "Suburb, bedrooms and storeys",
              "submit": "Get my quote",
              "consent": "We use your details to send this quote and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your details and will email a price.",
                "error": "Something went wrong. Please try again, or call 08 5550 0142."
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
              "brand": "Jarrah Window Cleaning",
              "links": [
                {
                  "label": "What is included",
                  "href": "#included"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Get a quote",
                  "href": "#quote"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Jarrah Window Cleaning Pty Ltd, Perth."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
