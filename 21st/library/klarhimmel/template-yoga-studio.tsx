// Yoga studio template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your booking system and your own pages.
//  - Images: every picture is an empty slot with a description of the photo that belongs there. Use your own photos: the class in morning light, a portrait of each teacher, one of a student.
//  - Timetable: the table is plain text on purpose, so you can edit a class or a time in one place. Point the Start your week and Book a class links at your booking system.
//  - Style: sage green on warm off-white, DM Sans and large, soft corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroCentered, { spec as HeroCenteredSpec } from '../blocks/hero-centered';
import DocsTable, { spec as DocsTableSpec } from '../blocks/docs-table';
import PricingTiers, { spec as PricingTiersSpec } from '../blocks/pricing-tiers';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import TestimonialQuote, { spec as TestimonialQuoteSpec } from '../blocks/testimonial-quote';
import FaqColumns, { spec as FaqColumnsSpec } from '../blocks/faq-columns';
import ContactOffices, { spec as ContactOfficesSpec } from '../blocks/contact-offices';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Forest",
  "mode": "light",
  "colors": {
    "canvas": "#f5f6f1",
    "surface": "#ffffff",
    "ink": "#1d2a22",
    "muted": "#566358",
    "line": "#dfe3d9",
    "accent": "#3f6b52",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#101611",
    "surface": "#19211b",
    "ink": "#e9efe9",
    "muted": "#a1afa4",
    "line": "#2c382f",
    "accent": "#8fc7a5",
    "accentFg": "#0c1a12"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 16,
  "size": 17
};

export default function YogaStudioTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ search: _search, themeToggle: _themeToggle, secondary: _secondary, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Stillwater Yoga",
              "links": [
                {
                  "label": "Timetable",
                  "href": "#timetable"
                },
                {
                  "label": "Teachers",
                  "href": "#teachers"
                },
                {
                  "label": "Pricing",
                  "href": "#pricing"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                }
              ],
              "cta": {
                "label": "Start your week",
                "href": "#pricing"
              },
              "sticky": true
            },
          } as typeof NavbarSimpleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroCentered
          props={{
            ...HeroCenteredSpec.defaults,
            ...{
              "eyebrow": "New here? First week, $30",
              "title": "Start the day slowly, end it softly",
              "description": "A small yoga studio in East Austin. Morning and evening classes every day, teachers who know your name, and a first week of unlimited classes for new students.",
              "primary": {
                "label": "See the timetable",
                "href": "#timetable"
              },
              "secondary": {
                "label": "",
                "href": ""
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-yoga1.avif",
                "alt": "A calm studio with a round relief on the wall"
              },
              "note": "Mats and props provided. No sign-up fee."
            },
          } as typeof HeroCenteredSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="timetable">
        <DocsTable
          props={{
            ...DocsTableSpec.defaults,
            ...{
              "eyebrow": "This week",
              "title": "The timetable",
              "description": "Classes run all year, rain or heat. Arrive ten minutes early for your first one.",
              "columns": [
                {
                  "label": "Day",
                  "variant": "text"
                },
                {
                  "label": "Time",
                  "variant": "mono"
                },
                {
                  "label": "Class",
                  "variant": "text"
                },
                {
                  "label": "Level",
                  "variant": "badge"
                },
                {
                  "label": "Teacher",
                  "variant": "text"
                }
              ],
              "rows": [
                {
                  "cells": [
                    "Mon",
                    "6:30 am",
                    "Morning Flow",
                    "All levels",
                    "Maya"
                  ]
                },
                {
                  "cells": [
                    "Mon",
                    "6:15 pm",
                    "Slow Evening Yin",
                    "All levels",
                    "Daniel"
                  ]
                },
                {
                  "cells": [
                    "Tue",
                    "7:00 am",
                    "Foundations",
                    "Beginner",
                    "Maya"
                  ]
                },
                {
                  "cells": [
                    "Tue",
                    "6:15 pm",
                    "Vinyasa Flow",
                    "Intermediate",
                    "Priya"
                  ]
                },
                {
                  "cells": [
                    "Wed",
                    "6:30 am",
                    "Morning Flow",
                    "All levels",
                    "Maya"
                  ]
                },
                {
                  "cells": [
                    "Wed",
                    "6:15 pm",
                    "Restore and Breathe",
                    "All levels",
                    "Daniel"
                  ]
                },
                {
                  "cells": [
                    "Thu",
                    "7:00 am",
                    "Core and Balance",
                    "Intermediate",
                    "Priya"
                  ]
                },
                {
                  "cells": [
                    "Thu",
                    "6:15 pm",
                    "Slow Evening Yin",
                    "All levels",
                    "Daniel"
                  ]
                },
                {
                  "cells": [
                    "Fri",
                    "6:30 am",
                    "Morning Flow",
                    "All levels",
                    "Maya"
                  ]
                },
                {
                  "cells": [
                    "Sat",
                    "8:30 am",
                    "Weekend Foundations",
                    "Beginner",
                    "Priya"
                  ]
                },
                {
                  "cells": [
                    "Sun",
                    "9:00 am",
                    "Long Sunday Flow",
                    "All levels",
                    "Maya"
                  ]
                },
                {
                  "cells": [
                    "Sun",
                    "5:30 pm",
                    "Yin and Sound",
                    "All levels",
                    "Daniel"
                  ]
                }
              ],
              "action": {
                "label": "Book a class",
                "href": "https://example.com/book"
              },
              "note": "Mats, blocks and blankets are provided. Drop-in is $22; the first week is $30 for everything."
            },
          } as typeof DocsTableSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="pricing" tone="muted">
        <PricingTiers
          props={{
            ...PricingTiersSpec.defaults,
            ...{
              "eyebrow": "Pricing",
              "title": "Start with a week, stay if it fits",
              "description": "No sign-up fee and no contract. Pause or cancel any month by email.",
              "tiers": [
                {
                  "name": "First week",
                  "price": "$30",
                  "period": "7 days, new students",
                  "description": "Unlimited classes from the day you book.",
                  "features": [
                    "Every class on the timetable",
                    "Mat and props provided"
                  ],
                  "cta": {
                    "label": "Start your week",
                    "href": "https://example.com/intro"
                  },
                  "featured": true
                },
                {
                  "name": "Membership",
                  "price": "$129",
                  "period": "per month",
                  "description": "Unlimited classes, morning and evening.",
                  "features": [
                    "Unlimited classes",
                    "Bring a friend once a month",
                    "Member price on workshops",
                    "Pause for up to two months"
                  ],
                  "cta": {
                    "label": "Join the studio",
                    "href": "https://example.com/membership"
                  },
                  "featured": false
                },
                {
                  "name": "Private session",
                  "price": "$95",
                  "period": "per hour, one to one",
                  "description": "A plan built around your body and your goals.",
                  "features": [
                    "In the studio or at home",
                    "Injury and pregnancy friendly",
                    "Written plan to take away"
                  ],
                  "cta": {
                    "label": "Ask about privates",
                    "href": "https://example.com/privates"
                  },
                  "featured": false
                }
              ]
            },
          } as typeof PricingTiersSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="teachers">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "Your teachers",
              "title": "Three teachers, no substitutes you have never met",
              "description": "All trained for 500 hours or more, and all still students.",
              "members": [
                {
                  "name": "Maya Okafor",
                  "role": "Founder, Morning Flow",
                  "bio": "Taught in Lisbon and Austin for twelve years. Opens the studio at 6 am.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                    "alt": "Portrait of Maya Okafor",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
                  }
                },
                {
                  "name": "Daniel Reyes",
                  "role": "Yin, restorative and sound",
                  "bio": "A former physiotherapist who teaches the slow classes and keeps the anatomy simple.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-3.svg",
                    "alt": "Portrait of Daniel Reyes",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-3-dark.svg"
                  }
                },
                {
                  "name": "Priya Raman",
                  "role": "Foundations and vinyasa",
                  "bio": "Teaches the beginner series and believes nobody should feel lost in their first class.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-2.svg",
                    "alt": "Portrait of Priya Raman",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-2-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="voices" tone="muted">
        <TestimonialQuote
          props={{
            ...TestimonialQuoteSpec.defaults,
            ...{
              "quote": "I came for the 6:30 class because it was the only time I had. Eight months later it is the best part of my day, and my back has stopped complaining.",
              "name": "Elena Brooks",
              "role": "Member since February",
              "company": "",
              "photo": {
                "src": "https://ui.klarhimmel.com/pictures/avatar-3.svg",
                "alt": "Portrait of Elena Brooks",
                "srcDark": "https://ui.klarhimmel.com/pictures/avatar-3-dark.svg"
              }
            },
          } as typeof TestimonialQuoteSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="bring">
        <FaqColumns
          props={{
            ...FaqColumnsSpec.defaults,
            ...{
              "eyebrow": "Before you come",
              "title": "What to bring",
              "description": "Short answers for your first class. Anything else, write to us.",
              "items": [
                {
                  "question": "What should I wear?",
                  "answer": "Anything you can move in comfortably. Leggings or shorts and a fitted top work well; no special shoes, we practise barefoot."
                },
                {
                  "question": "I have never done yoga. Is that fine?",
                  "answer": "Yes. Book Foundations or any All levels class and tell the teacher at the door. They will show you options."
                },
                {
                  "question": "Is there parking?",
                  "answer": "Yes, free spots behind the building and plenty of street parking. Bike racks are by the front door."
                },
                {
                  "question": "Can I cancel a booking?",
                  "answer": "Up to three hours before class, free. After that the class counts, unless someone takes your place."
                }
              ]
            },
          } as typeof FaqColumnsSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit" tone="muted">
        <ContactOffices
          props={{
            ...ContactOfficesSpec.defaults,
            ...{
              "eyebrow": "Find us",
              "title": "Come by",
              "description": "A ground-floor studio with a small tea corner and a big window facing east.",
              "offices": [
                {
                  "city": "Stillwater Yoga",
                  "address": "1840 East Cesar Chavez St\nAustin, TX 78702",
                  "hours": "Daily, 6:00 am to 8:00 pm",
                  "email": "",
                  "phone": ""
                }
              ],
              "note": "Book and cancel online. Questions at the front desk before and after class."
            },
          } as typeof ContactOfficesSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "brand": "Stillwater Yoga",
              "links": [
                {
                  "label": "Timetable",
                  "href": "#timetable"
                },
                {
                  "label": "Pricing",
                  "href": "#pricing"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Stillwater Yoga LLC. Austin, Texas."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
