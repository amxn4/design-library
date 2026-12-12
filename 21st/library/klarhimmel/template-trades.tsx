// Trades template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone links (`tel:`) call from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: the hero, the before and after, and any gallery slots take your own photographs: replace the `media.src` values (empty now) with real photos of your own work.
//  - Forms: set `action` on the quote form (it is `/replace-with-your-endpoint` now). With `method: 'post'` the form submits natively, with no JavaScript. The live demo never submits.
//  - Forms: the quote form sends name, email and message. Put the postcode and the job in the message, or add them as hidden fields.
//  - Style: a navy and safety-orange palette with Space Grotesk headlines and Inter text, light and dark. Import theme.css after Tailwind.
//  - Reviews: the quotes are examples. The score card shows only when you fill `score`, `scoreStars` and `basis` from your real reviews (your Google rating and its count, as they stand); leave them empty until then.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarUtility, { spec as NavbarUtilitySpec } from '../blocks/navbar-utility';
import HeroCentered, { spec as HeroCenteredSpec } from '../blocks/hero-centered';
import StatsBand, { spec as StatsBandSpec } from '../blocks/stats-band';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import PricingRows, { spec as PricingRowsSpec } from '../blocks/pricing-rows';
import CaseStudyBeforeAfter, { spec as CaseStudyBeforeAfterSpec } from '../blocks/case-study-before-after';
import TestimonialsRating, { spec as TestimonialsRatingSpec } from '../blocks/testimonials-rating';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "light",
  "colors": {
    "canvas": "#f5f6f8",
    "surface": "#ffffff",
    "ink": "#0f1b2d",
    "muted": "#4f5d75",
    "line": "#dde2ea",
    "accent": "#c2410c",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0c1220",
    "surface": "#151e31",
    "ink": "#eef2f8",
    "muted": "#9aa8c0",
    "line": "#2a3752",
    "accent": "#ff8a3d",
    "accentFg": "#1a0b02"
  },
  "fonts": {
    "display": "Space Grotesk",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 6,
  "size": 16
};

export default function TradesTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarUtility
          props={{
            ...NavbarUtilitySpec.defaults,
            ...{
              "brand": "Ironbridge Plumbing",
              "note": "Emergency call-outs 24 hours, every day",
              "utility": [
                {
                  "label": "0161 496 0123",
                  "href": "tel:+441614960123"
                },
                {
                  "label": "Pay an invoice",
                  "href": "https://example.com/pay"
                }
              ],
              "links": [
                {
                  "label": "Services",
                  "href": "#services"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Our work",
                  "href": "#work"
                },
                {
                  "label": "Reviews",
                  "href": "#reviews"
                }
              ],
              "cta": {
                "label": "Get a quote",
                "href": "#quote"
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
              "eyebrow": "Plumbers in Manchester, day and night",
              "title": "A plumber at your door in under an hour",
              "description": "Burst pipe at 2 a.m. or a bathroom you have waited ten years for: one local team, one fixed price quoted before we start, and a 12-month guarantee on every job.",
              "primary": {
                "label": "Call 0161 496 0123",
                "href": "tel:+441614960123"
              },
              "secondary": {
                "label": "Get a fixed-price quote",
                "href": "#quote"
              },
              "note": "Gas Safe registered. Fully insured. Answered by a plumber, not a call centre.",
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-pipe1.avif",
                "alt": "Copper pipes on a wall"
              }
            },
          } as typeof HeroCenteredSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="proof">
        <StatsBand
          props={{
            ...StatsBandSpec.defaults,
            ...{
              "title": "Fast, fixed, guaranteed",
              "description": "Manchester homes and landlords have trusted us since 2009.",
              "items": [
                {
                  "value": "24/7",
                  "label": "emergency line, a person answers"
                },
                {
                  "value": "17 yrs",
                  "label": "on Manchester pipes"
                },
                {
                  "value": "12 mo",
                  "label": "guarantee on all work"
                }
              ]
            },
          } as typeof StatsBandSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="services">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "What we fix",
              "title": "Every plumbing job, from a dripping tap to a new bathroom",
              "description": "Most jobs are finished on the first visit because the van carries the common parts.",
              "columns": "3",
              "items": [
                {
                  "icon": "clock",
                  "title": "Emergency call-outs",
                  "description": "Burst pipes, flooding and no water. A plumber on the way within the hour, 24 hours a day."
                },
                {
                  "icon": "zap",
                  "title": "Leaks and repairs",
                  "description": "Taps, toilets, stopcocks and hidden leaks found with a thermal camera, not by lifting the floor."
                },
                {
                  "icon": "gauge",
                  "title": "Boilers and heating",
                  "description": "Servicing, repairs and new boilers, radiators and powerflushes by Gas Safe engineers."
                },
                {
                  "icon": "box",
                  "title": "Bathroom renovations",
                  "description": "Strip-out to the last tile in 8 to 12 days, with one project manager and a fixed price."
                },
                {
                  "icon": "settings",
                  "title": "Blocked drains",
                  "description": "Sinks, toilets and outside drains cleared with a camera check so it stays clear."
                },
                {
                  "icon": "shield",
                  "title": "Landlord certificates",
                  "description": "Gas safety records and compliance checks for rental homes, issued the same day."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices">
        <PricingRows
          props={{
            ...PricingRowsSpec.defaults,
            ...{
              "eyebrow": "Fixed prices",
              "title": "You know the price before we pick up a spanner",
              "description": "No hourly meter and no surprises. These are our starting prices, confirmed in writing after a free look.",
              "plans": [
                {
                  "name": "Emergency call-out",
                  "description": "Fast arrival, first hour of labour and the repair of most leaks.",
                  "highlights": [
                    "Within the hour",
                    "Day and night",
                    "Parts carried"
                  ],
                  "price": "£89",
                  "period": "first hour, all in",
                  "cta": {
                    "label": "Call now",
                    "href": "tel:+441614960123"
                  },
                  "featured": true
                },
                {
                  "name": "Boiler service",
                  "description": "Full service, safety check and a certificate.",
                  "highlights": [
                    "Gas Safe",
                    "Certificate",
                    "Fixed 60 min"
                  ],
                  "price": "£79",
                  "period": "per boiler",
                  "cta": {
                    "label": "Book a service",
                    "href": "#quote"
                  },
                  "featured": false
                },
                {
                  "name": "Bathroom renovation",
                  "description": "A standard bathroom: new suite, tiling, plumbing and waste, fitted.",
                  "highlights": [
                    "8 to 12 days",
                    "One manager",
                    "12-month guarantee"
                  ],
                  "price": "from £4,950",
                  "period": "supplied and fitted",
                  "cta": {
                    "label": "Get a quote",
                    "href": "#quote"
                  },
                  "featured": false
                },
                {
                  "name": "Drain unblocking",
                  "description": "Clear a blocked sink, toilet or outside drain, with a camera check.",
                  "highlights": [
                    "Same day",
                    "Camera check",
                    "No clear, no fee"
                  ],
                  "price": "£95",
                  "period": "per drain",
                  "cta": {
                    "label": "Book now",
                    "href": "#quote"
                  },
                  "featured": false
                }
              ],
              "note": "Prices include VAT and the call-out. Larger jobs get a written quote after a free visit."
            },
          } as typeof PricingRowsSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="work">
        <CaseStudyBeforeAfter
          props={{
            ...CaseStudyBeforeAfterSpec.defaults,
            ...{
              "eyebrow": "Our work",
              "title": "A 1970s bathroom in Chorlton, finished in nine days",
              "client": "The Patel family, Chorlton",
              "date": "September 2026",
              "metric": "Days from strip-out to first shower",
              "showComparison": true,
              "before": {
                "label": "Quoted by others",
                "value": "3 weeks"
              },
              "after": {
                "label": "Ironbridge",
                "value": "9 days"
              },
              "summary": "A leaking bath, a cracked floor and pipes older than the house extension. We re-piped, levelled the floor, fitted a walk-in shower and a heated rail, and left the fixed price where it started: £5,480.",
              "link": {
                "label": "See more finished bathrooms",
                "href": "https://example.com/gallery"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-pipe2.avif",
                "alt": "Two adjustable pipe wrenches"
              }
            },
          } as typeof CaseStudyBeforeAfterSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="reviews">
        <TestimonialsRating
          props={{
            ...TestimonialsRatingSpec.defaults,
            ...{
              "eyebrow": "Reviews",
              "title": "What Manchester says after we have gone",
              "score": "",
              "outOf": "out of 5 stars",
              "basis": "",
              "reviews": [
                {
                  "stars": "5",
                  "headline": "Here in 40 minutes at midnight",
                  "text": "A pipe went under the stairs at ten to twelve. Dean arrived before I had finished moving the furniture and had it fixed by one. The price was what he said on the phone.",
                  "name": "Hannah R., Withington",
                  "when": "2 weeks ago"
                },
                {
                  "stars": "5",
                  "headline": "The bathroom is better than the drawings",
                  "text": "Nine days, as promised, and they tidied every evening. Our one change cost exactly what they quoted for it.",
                  "name": "Sanjay P., Chorlton",
                  "when": "1 month ago"
                },
                {
                  "stars": "5",
                  "headline": "Finally a landlord-friendly firm",
                  "text": "Gas certificates for my four flats, booked and done on one afternoon, with the paperwork emailed before they left.",
                  "name": "Mark O., Salford",
                  "when": "2 months ago"
                }
              ]
            },
          } as typeof TestimonialsRatingSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="quote" tone="muted">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Free quote",
              "title": "Tell us the job, get a fixed price today",
              "description": "Write a line or two and your postcode. We reply within two hours in the daytime. For anything wet and urgent, ring.",
              "details": [
                {
                  "label": "Call, 24 hours",
                  "value": "0161 496 0123"
                },
                {
                  "label": "Areas",
                  "value": "Manchester, Salford, Stockport, Trafford, Sale, Altrincham, Didsbury, Chorlton"
                },
                {
                  "label": "Yard",
                  "value": "14 Ironworks Lane, Manchester M12"
                },
                {
                  "label": "Office hours",
                  "value": "Monday to Saturday, 7:30 to 18:00"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "messageLabel": "The job and your postcode",
              "submit": "Get my quote",
              "consent": "We use your details to quote for this job and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your details and will send a fixed price within two hours.",
                "error": "Something went wrong. Please try again, or call 0161 496 0123."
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
              "brand": "Ironbridge Plumbing",
              "links": [
                {
                  "label": "Services",
                  "href": "#services"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Reviews",
                  "href": "#reviews"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Ironbridge Plumbing Ltd, Manchester. Gas Safe registered."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
