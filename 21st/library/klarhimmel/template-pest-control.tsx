// Pest control template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point them at your own pages. Images: the empty `media.src` takes a real photo of your own technician and unmarked van at a house (with the customer's permission); keep the alt text honest.
//  - Prices: one fixed price per pest, plus the inspection, in a price list, so a price changes in one place. The line about which product is used and how long pets stay out is the owner's own routine: write what you really do and follow the label.
//  - Forms: set `action` on the booking form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively. The form asks for a phone number, so you can call back.
//  - Style: warm paper with ink and a muted khaki-olive accent (pale khaki in dark mode), DM Sans headlines, Inter text, softly rounded corners, light and dark. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarUtility, { spec as NavbarUtilitySpec } from '../blocks/navbar-utility';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Forest",
  "mode": "light",
  "colors": {
    "canvas": "#f5f3e9",
    "surface": "#fbfaf3",
    "ink": "#1c1b12",
    "muted": "#5a573f",
    "line": "#e0dcc5",
    "accent": "#5a5535",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#15150e",
    "surface": "#1d1d14",
    "ink": "#f2f0e2",
    "muted": "#b5b196",
    "line": "#34331f",
    "accent": "#d9d4a8",
    "accentFg": "#1c1b12"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function PestControlTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarUtility
          props={{
            ...NavbarUtilitySpec.defaults,
            ...{
              "brand": "Haskell Pest Control",
              "note": "Monday to Saturday, 7:30 am to 6:00 pm",
              "utility": [
                {
                  "label": "512-555-0148",
                  "href": "tel:+15125550148"
                }
              ],
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "A visit",
                  "href": "#visit"
                },
                {
                  "label": "Kids and pets",
                  "href": "#safety"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                }
              ],
              "cta": {
                "label": "Book a visit",
                "href": "#book"
              }
            },
          } as typeof NavbarUtilitySpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroSplit
          props={{
            ...HeroSplitSpec.defaults,
            ...{
              "eyebrow": "Pest control in Austin and the towns around it",
              "title": "Pests in the house? We can usually come today",
              "description": "Ants, roaches, mice, rats, wasps, bed bugs. Call before noon and we try to be at your door the same day. Otherwise we come the next morning. You get a fixed price before we start.",
              "primary": {
                "label": "Book a visit",
                "href": "#book"
              },
              "secondary": {
                "label": "See what it costs",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-tree1.avif",
                "alt": "An oak canopy seen from below"
              },
              "note": "Family run since 2011. Plain white van, no logo on the side.",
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
              "eyebrow": "Fixed prices",
              "title": "One price per pest, agreed before we start",
              "description": "Each price is for one visit to a house up to 3,000 square feet. For a bigger home we give you the price on the phone.",
              "groups": [
                {
                  "title": "Treatments",
                  "note": "Per visit, taxes included",
                  "items": [
                    {
                      "name": "Ants",
                      "description": "Inside and out, along trails and nests we find.",
                      "price": "$145",
                      "tags": [
                        "1 visit"
                      ]
                    },
                    {
                      "name": "Roaches",
                      "description": "Kitchen, bathrooms and the places they hide.",
                      "price": "$165",
                      "tags": [
                        "Follow-up in 3 weeks"
                      ]
                    },
                    {
                      "name": "Mice and rats",
                      "description": "We find the way in, set traps and seal small gaps.",
                      "price": "$220",
                      "tags": [
                        "Traps checked twice"
                      ]
                    },
                    {
                      "name": "Wasps and hornets",
                      "description": "Nest removal, one nest or the first nest of several.",
                      "price": "$130",
                      "tags": [
                        "1 visit"
                      ]
                    },
                    {
                      "name": "Bed bugs",
                      "description": "Mattress, frame and room. Two visits, two weeks apart.",
                      "price": "$480",
                      "tags": [
                        "2 visits"
                      ]
                    }
                  ]
                },
                {
                  "title": "Inspection",
                  "note": "Looks first, no treatment",
                  "items": [
                    {
                      "name": "Termite inspection",
                      "description": "Foundation, attic, garage and fences, with a written report.",
                      "price": "$85",
                      "tags": [
                        "About 1 hour"
                      ]
                    },
                    {
                      "name": "Not sure what it is?",
                      "description": "We find out what you have before you pay for a treatment.",
                      "price": "$60",
                      "tags": [
                        "Credited if you book"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in US dollars. If the pest is not what you thought, we tell you and quote the right treatment.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "A visit",
              "title": "What happens when we come",
              "description": "Most visits take 45 minutes to 1 hour.",
              "layout": "cards",
              "items": [
                {
                  "title": "You call or book",
                  "description": "Tell us the pest and the zip code. We say the price and the time window.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We look first",
                  "description": "We walk the house and the yard to see where they come from, then tell you the plan.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We treat and seal",
                  "description": "One treatment, plus any gaps we can close that day. You get a note of what we used.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We check back",
                  "description": "If it comes back inside our re-treat window, we return at no charge. Our own rule, written on your receipt.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="safety">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Kids and pets",
              "title": "What we use, and what you do after",
              "description": "The technician tells you the product name before they spray. You can ask to read the label.",
              "columns": "3",
              "items": [
                {
                  "icon": "book",
                  "title": "We name the product",
                  "description": "Every visit, you hear which product goes where. The label is on the van if you want to read it."
                },
                {
                  "icon": "clock",
                  "title": "Keep pets out",
                  "description": "Dogs, cats and small animals stay out of treated rooms until sprays are dry, usually 2 hours. We say the time for each job."
                },
                {
                  "icon": "check",
                  "title": "We follow the label",
                  "description": "Amounts, places and waiting times come from the product label, never from guesswork."
                },
                {
                  "icon": "users",
                  "title": "Tell us who lives here",
                  "description": "Babies, pets, fish tanks. Tell us when you book and we plan around it."
                },
                {
                  "icon": "box",
                  "title": "Traps over sprays, where it works",
                  "description": "For mice and rats we start with traps and sealing, and tell you where each trap goes so you can keep children and pets away from it."
                },
                {
                  "icon": "check",
                  "title": "Move food and bowls first",
                  "description": "We tell you what to cover or put away before we start: dishes, pet bowls, toys and open food."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq" tone="muted">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "Before you book",
              "description": "Anything not here, ask when you call. A person answers.",
              "items": [
                {
                  "question": "Can you really come the same day?",
                  "answer": "Often, yes, if you call before noon. Some days we are full, and then we say so and offer the next morning. We never promise a time we cannot keep."
                },
                {
                  "question": "Will the pests be gone after one visit?",
                  "answer": "We cannot promise that, and pests do not always read the plan. Our own rule: if the same pest is back within 30 days of an ant, roach, mouse or wasp visit, we return and treat again at no charge."
                },
                {
                  "question": "Do I need to leave the house?",
                  "answer": "For most jobs, no. For roaches and bed bugs we ask you to stay out for about 2 hours. We tell you before the visit."
                },
                {
                  "question": "What about termites?",
                  "answer": "We do the inspection and give you a written report. If we find activity, we tell you what we found and the price to treat. We do not treat on the first visit without asking you."
                },
                {
                  "question": "How do I pay?",
                  "answer": "By card or check when the visit is done. We email the receipt with the product names."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Book a visit",
              "title": "Tell us the pest and your zip code",
              "description": "Write what you saw and where. We call you back within the hour during opening hours with a price and a time.",
              "details": [
                {
                  "label": "Call",
                  "value": "512-555-0148"
                },
                {
                  "label": "Hours",
                  "value": "Monday to Saturday, 7:30 am to 6:00 pm"
                },
                {
                  "label": "Area",
                  "value": "Austin, Round Rock, Pflugerville and Bee Cave"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone",
              "messageLabel": "What you saw, where, and your ZIP code",
              "submit": "Book my visit",
              "consent": "We use your details to book this visit and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your details and will call you back within the hour, during opening hours.",
                "error": "Something went wrong. Please try again, or call 512-555-0148."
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
              "brand": "Haskell Pest Control",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "A visit",
                  "href": "#visit"
                },
                {
                  "label": "Book a visit",
                  "href": "#book"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Haskell Pest Control LLC, Austin, Texas. Licensed in Texas."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
