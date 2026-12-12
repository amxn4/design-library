// Local service template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: the illustrations ship with the template (public/klarhimmel/art/local-service/). They are artwork, not photographs: replace the `media.src` values with your own photos.
//  - Forms: set `action` on the booking panel (it is `/replace-with-your-endpoint` now). With `method: 'post'` the form submits natively, with no JavaScript. The live demo never submits.
//  - Style: uses the default Klarhimmel palette, Geist fonts, radius and spacing. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarUtility, { spec as NavbarUtilitySpec } from '../blocks/navbar-utility';
import HeroCentered, { spec as HeroCenteredSpec } from '../blocks/hero-centered';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import StepsHorizontal, { spec as StepsHorizontalSpec } from '../blocks/steps-horizontal';
import TestimonialsCarousel, { spec as TestimonialsCarouselSpec } from '../blocks/testimonials-carousel';
import FaqColumns, { spec as FaqColumnsSpec } from '../blocks/faq-columns';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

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

export default function LocalServiceTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarUtility
          props={{
            ...NavbarUtilitySpec.defaults,
            ...{
              "brand": "Lindgrens Rör",
              "note": "Open 24 hours, every day",
              "utility": [
                {
                  "label": "031-00 00 00",
                  "href": "tel:03100000"
                },
                {
                  "label": "Text a photo",
                  "href": "sms:0700000000"
                }
              ],
              "links": [
                {
                  "label": "Services",
                  "href": "#services"
                },
                {
                  "label": "How it works",
                  "href": "#how"
                },
                {
                  "label": "Reviews",
                  "href": "#reviews"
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
        <HeroCentered
          props={{
            ...HeroCenteredSpec.defaults,
            ...{
              "eyebrow": "Plumbers in Göteborg, 24 hours",
              "title": "A plumber at your door within two hours",
              "description": "Leaks, blocked drains and broken boilers, fixed by the same two people every time. We tell you the price before we start and the warranty after we finish.",
              "primary": {
                "label": "Book a visit",
                "href": "#book"
              },
              "secondary": {
                "label": "Call 031-00 00 00",
                "href": "tel:03100000"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-pipe1.avif",
                "alt": "Copper pipes on a wall"
              },
              "note": "Fixed price. Two-year warranty. Rot-deduction handled by us."
            },
          } as typeof HeroCenteredSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="services" tone="muted">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "columns": "3",
              "eyebrow": "What we do",
              "title": "The jobs we do every week",
              "description": "Most visits are done in one go. If we need a part, we tell you the day it arrives.",
              "items": [
                {
                  "icon": "zap",
                  "title": "Emergency leaks",
                  "description": "Water off, damage stopped, repair the same day."
                },
                {
                  "icon": "settings",
                  "title": "Drains and pipes",
                  "description": "Blocked sinks, showers and main drains, cleared and filmed so you can see."
                },
                {
                  "icon": "gauge",
                  "title": "Boilers and heating",
                  "description": "Service, repair and replacement for most makes."
                },
                {
                  "icon": "box",
                  "title": "Bathrooms",
                  "description": "From a new tap to a full renovation, one contact throughout."
                },
                {
                  "icon": "shield",
                  "title": "Inspections",
                  "description": "A written report before you buy or sell a house."
                },
                {
                  "icon": "check",
                  "title": "Warranty work",
                  "description": "If something we did fails, we come back free, no questions."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="how">
        <StepsHorizontal
          props={{
            ...StepsHorizontalSpec.defaults,
            ...{
              "eyebrow": "How a job runs",
              "title": "From phone call to finished",
              "description": "You always know what happens next.",
              "steps": [
                {
                  "label": "Call",
                  "title": "Tell us the problem",
                  "description": "A photo by text helps. We say when we can come."
                },
                {
                  "label": "Visit",
                  "title": "We look and quote",
                  "description": "A fixed price in writing before any work starts."
                },
                {
                  "label": "Fix",
                  "title": "We do the work",
                  "description": "Same visit when we can, and we clean up after ourselves."
                },
                {
                  "label": "After",
                  "title": "Invoice and warranty",
                  "description": "Two years on everything. Rot-deduction is applied for you."
                }
              ],
              "cta": {
                "label": "Book a visit",
                "href": "#book"
              }
            },
          } as typeof StepsHorizontalSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="reviews" tone="muted">
        <TestimonialsCarousel
          props={{
            ...TestimonialsCarouselSpec.defaults,
            ...{
              "eyebrow": "Reviews",
              "title": "What the neighbours say",
              "items": [
                {
                  "quote": "Called at seven in the morning with water coming through the ceiling. Johan was here at nine and the leak was fixed by ten.",
                  "name": "Eva Nordin",
                  "role": "Majorna",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-2.svg",
                    "alt": "Portrait of Eva Nordin",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-2-dark.svg"
                  }
                },
                {
                  "quote": "Gave a price over the phone and it was exactly the price on the invoice. I did not expect that.",
                  "name": "Per Alm",
                  "role": "Johanneberg",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-5.svg",
                    "alt": "Portrait of Per Alm",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-5-dark.svg"
                  }
                },
                {
                  "quote": "They filmed the drain so I could see what the problem was. I have never had that from a plumber.",
                  "name": "Hanna Berg",
                  "role": "Linné",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                    "alt": "Portrait of Hanna Berg",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                  }
                },
                {
                  "quote": "Replaced our boiler in a day and left the floor cleaner than they found it.",
                  "name": "Olle Sjö",
                  "role": "Askim",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-3.svg",
                    "alt": "Portrait of Olle Sjö",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-3-dark.svg"
                  }
                }
              ]
            },
          } as typeof TestimonialsCarouselSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq">
        <FaqColumns
          props={{
            ...FaqColumnsSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "Price, warranty and the small print",
              "description": "If yours is not here, call. We answer the phone.",
              "items": [
                {
                  "question": "How much does a visit cost?",
                  "answer": "A call-out is 495 kr, which is taken off the price if you go ahead with the work."
                },
                {
                  "question": "Do you work evenings and weekends?",
                  "answer": "Yes. Emergency visits are available all day, every day, at 1.5 times the normal hourly rate."
                },
                {
                  "question": "Is the price really fixed?",
                  "answer": "Yes. If we find more than we quoted, we stop and ask you before we continue."
                },
                {
                  "question": "What is covered by the warranty?",
                  "answer": "Our work and the parts we supply, for two years from the day of the invoice."
                },
                {
                  "question": "Do you handle rot-deduction?",
                  "answer": "We apply it for you on the invoice, so you pay the reduced amount straight away."
                },
                {
                  "question": "Which areas do you cover?",
                  "answer": "All of Göteborg and Mölndal, and most of Partille and Kungsbacka."
                }
              ]
            },
          } as typeof FaqColumnsSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book" tone="muted">
        <ContactBooking
          props={{
            ...ContactBookingSpec.defaults,
            ...{
              "eyebrow": "Book a visit",
              "title": "Pick a time and we will be there",
              "description": "Choose a slot, and we confirm by text within ten minutes.",
              "options": [
                {
                  "label": "Call us",
                  "description": "Fastest for emergencies, every day 06:00 to 22:00.",
                  "link": {
                    "label": "031-00 00 00",
                    "href": "tel:03100000"
                  }
                },
                {
                  "label": "Send a photo",
                  "description": "Text a picture of the problem and we reply with a time and a rough price.",
                  "link": {
                    "label": "Text 070-000 00 00",
                    "href": "sms:0700000000"
                  }
                }
              ],
              "slotsTitle": "Available this week",
              "slots": [
                "Today 16:00",
                "Tomorrow 08:00",
                "Tomorrow 13:00",
                "Thursday 09:00",
                "Thursday 15:00",
                "Friday 10:00"
              ],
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
              "brand": "Lindgrens Rör",
              "links": [
                {
                  "label": "Services",
                  "href": "#services"
                },
                {
                  "label": "Reviews",
                  "href": "#reviews"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                },
                {
                  "label": "Book",
                  "href": "#book"
                }
              ],
              "legal": "© 2026 Lindgrens Rör AB. Org. nr 000000-0000."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
