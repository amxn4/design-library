// Multi-location local service template, page "Home" (/) (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
// Links between the pages (/, /services/, /services/service-name/, /locations/, /locations/city-name/, /reviews/, /about/, /careers/, /contact/) are plain paths: point them at your router.
//
// Wire before shipping:
//  - Copy: every string is neutral placeholder text, and the company name, city and contact details are placeholders too. Replace them with the company's own.
//  - Links: links to the template's own pages (`/services/`, `/contact/`) are plain paths: point them at your router. Links to https://example.com are placeholders.
//  - Forms: set `action` on the contact form and the booking panel (it is `/replace-with-your-endpoint` now). With `method: 'post'` they submit natively, with no JavaScript. The live demo never submits.
//  - Images: image slots are empty and carry a description (alt text): add photographs of the company's own work, people and premises.
//  - Style: uses the default Klarhimmel palette, Geist fonts, radius and spacing. Import theme.css after Tailwind.

import { Theme } from '../../tools/theme/style';
import { style } from './style';
import { BlockSurface } from '../../tools/blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../../tools/blocks/navbar-simple';
import HeroCentered, { spec as HeroCenteredSpec } from '../../tools/blocks/hero-centered';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../../tools/blocks/features-grid';
import ContactOffices, { spec as ContactOfficesSpec } from '../../tools/blocks/contact-offices';
import StepsHorizontal, { spec as StepsHorizontalSpec } from '../../tools/blocks/steps-horizontal';
import TestimonialsRating, { spec as TestimonialsRatingSpec } from '../../tools/blocks/testimonials-rating';
import FaqList, { spec as FaqListSpec } from '../../tools/blocks/faq-list';
import CtaBand, { spec as CtaBandSpec } from '../../tools/blocks/cta-band';
import FooterColumns, { spec as FooterColumnsSpec } from '../../tools/blocks/footer-columns';

export default function MultiLocationHomePage() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ search: _search, secondary: _secondary, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Närhet AB",
              "links": [
                {
                  "label": "Services",
                  "href": "/services/"
                },
                {
                  "label": "Locations",
                  "href": "/locations/"
                },
                {
                  "label": "Reviews",
                  "href": "/reviews/"
                },
                {
                  "label": "About us",
                  "href": "/about/"
                },
                {
                  "label": "Careers",
                  "href": "/careers/"
                }
              ],
              "cta": {
                "label": "Book a time",
                "href": "/contact/"
              }
            },
          } as typeof NavbarSimpleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroCentered
          props={{
            ...HeroCenteredSpec.defaults,
            ...{
              "eyebrow": "Närhet AB",
              "title": "Good care, close to where you live",
              "description": "The same standard at every location, and a time that suits you. Book online in a minute.",
              "primary": {
                "label": "Book a time",
                "href": "/contact/"
              },
              "secondary": {
                "label": "Find a location",
                "href": "/locations/"
              },
              "note": "[opening hours] at every location.",
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-office1.avif",
                "alt": "Black chairs around a conference table"
              }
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
              "eyebrow": "Services",
              "title": "What we offer",
              "description": "The same services at every location.",
              "items": [
                {
                  "icon": "heart",
                  "title": "[service name]",
                  "description": "[What it includes], [how long it takes]."
                },
                {
                  "icon": "shield",
                  "title": "[service name]",
                  "description": "For regular upkeep, [how it is priced]."
                },
                {
                  "icon": "gauge",
                  "title": "[service name]",
                  "description": "A thorough check, with a written summary."
                },
                {
                  "icon": "clock",
                  "title": "Quick visit",
                  "description": "No appointment, short wait."
                },
                {
                  "icon": "users",
                  "title": "For families",
                  "description": "Book several people in one visit."
                },
                {
                  "icon": "check",
                  "title": "Follow-up",
                  "description": "We check in after, at no cost."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="locations">
        <ContactOffices
          props={{
            ...ContactOfficesSpec.defaults,
            ...{
              "eyebrow": "Locations",
              "title": "Find us near you",
              "description": "Pick the closest, or the one that has the earliest time.",
              "offices": [
                {
                  "city": "Göteborg",
                  "address": "[street address]",
                  "hours": "[opening hours]",
                  "email": "hello@example.com",
                  "phone": "+46 31 000 00 00"
                },
                {
                  "city": "Mölndal",
                  "address": "[number]",
                  "hours": "[opening hours]",
                  "email": "hello@example.com",
                  "phone": "+46 31 000 00 00"
                },
                {
                  "city": "Partille",
                  "address": "[street address]",
                  "hours": "[opening hours]",
                  "email": "hello@example.com",
                  "phone": "+46 31 000 00 00"
                }
              ],
              "note": "[Parking and access at each location]."
            },
          } as typeof ContactOfficesSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="how" tone="muted">
        <StepsHorizontal
          props={{
            ...StepsHorizontalSpec.defaults,
            ...{
              "eyebrow": "How it works",
              "title": "Booking takes a minute",
              "description": "",
              "steps": [
                {
                  "label": "1",
                  "title": "Pick a service",
                  "description": "Choose what you need, or ask us."
                },
                {
                  "label": "2",
                  "title": "Pick a time",
                  "description": "See free times at all locations."
                },
                {
                  "label": "3",
                  "title": "Get a reminder",
                  "description": "A text the day before."
                },
                {
                  "label": "4",
                  "title": "Come in",
                  "description": "We are ready when you arrive."
                }
              ],
              "cta": {
                "label": "Book a time",
                "href": "/contact/"
              }
            },
          } as typeof StepsHorizontalSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="reviews">
        <TestimonialsRating
          props={{
            ...TestimonialsRatingSpec.defaults,
            ...{
              "eyebrow": "Reviews",
              "title": "Customers rate us [score] out of [maximum]",
              "score": "[value]",
              "scoreStars": "5",
              "outOf": "out of [maximum] stars",
              "basis": "from [number] reviews",
              "reviews": [
                {
                  "stars": "5",
                  "headline": "Friendly and on time",
                  "text": "No waiting, and everything was explained clearly.",
                  "name": "Name S.",
                  "when": "Last month"
                },
                {
                  "stars": "5",
                  "headline": "Easy to book",
                  "text": "Found a time the same evening and the result was great.",
                  "name": "Name S.",
                  "when": "Last month"
                },
                {
                  "stars": "4",
                  "headline": "Good, a bit busy on Saturdays",
                  "text": "Book ahead on Saturdays. Otherwise perfect.",
                  "name": "Name S.",
                  "when": "Two months ago"
                }
              ]
            },
          } as typeof TestimonialsRatingSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq" tone="muted">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "Good to know",
              "description": "",
              "items": [
                {
                  "question": "Do I need an appointment?",
                  "answer": "We recommend booking, but you are welcome to walk in when there is a free time."
                },
                {
                  "question": "Can I change my booking?",
                  "answer": "Yes, [cancellation terms]."
                },
                {
                  "question": "Which payment methods do you accept?",
                  "answer": "Cards, mobile payment and invoice for companies."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="cta" tone="inverse">
        <CtaBand
          props={{
            ...CtaBandSpec.defaults,
            ...{
              "title": "Book your time today",
              "description": "See free times at all our locations.",
              "primary": {
                "label": "Book a time",
                "href": "/contact/"
              },
              "secondary": {
                "label": "Call us",
                "href": "tel:+4631000000"
              }
            },
          } as typeof CtaBandSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="footer">
        <FooterColumns
          props={{
            ...(({ newsletter: _newsletter, ...rest }) => rest)(FooterColumnsSpec.defaults),
            ...{
              "brand": "Närhet AB",
              "tagline": "Close to you in Göteborg, Mölndal and Partille.",
              "columns": [
                {
                  "title": "Services",
                  "links": [
                    {
                      "label": "All services",
                      "href": "/services/"
                    },
                    {
                      "label": "Service detail",
                      "href": "/services/service-name/"
                    },
                    {
                      "label": "Reviews",
                      "href": "/reviews/"
                    }
                  ]
                },
                {
                  "title": "Locations",
                  "links": [
                    {
                      "label": "All locations",
                      "href": "/locations/"
                    },
                    {
                      "label": "One location",
                      "href": "/locations/city-name/"
                    },
                    {
                      "label": "Book a time",
                      "href": "/contact/"
                    }
                  ]
                },
                {
                  "title": "Company",
                  "links": [
                    {
                      "label": "About us",
                      "href": "/about/"
                    },
                    {
                      "label": "Careers",
                      "href": "/careers/"
                    },
                    {
                      "label": "Contact",
                      "href": "/contact/"
                    }
                  ]
                }
              ],
              "legal": "© [year] Närhet AB",
              "legalLinks": [
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                },
                {
                  "label": "Cookies",
                  "href": "https://example.com/cookies"
                }
              ]
            },
          } as typeof FooterColumnsSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
